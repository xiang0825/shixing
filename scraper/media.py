"""动漫、电影、电视剧。只收正版平台的链接。
动漫：AniList（热度、评分、在哪看）＋ Bangumi（中文名、放送日）；电影电视剧：Netflix 官方每周榜（马来西亚、全球）、
Apple 马来西亚电影榜、TVmaze（最近在更新的剧）；中文片名查 Wikidata。"""
import csv, difflib, io, re, time, urllib.parse
from common import *

JSONH = {"Content-Type": "application/json", "Accept": "application/json"}
# Bilibili TV 在马来西亚被网络封了（12/25 查过，跳到封锁页），Tubi 只给美国看：都不放
免费台 = {"YouTube": "YouTube", "iQ": "爱奇艺"}
收费台 = {"Netflix": "Netflix", "Crunchyroll": "Crunchyroll", "Disney Plus": "Disney+", "Amazon Prime Video": "Prime Video", "Max": "HBO Max", "Hulu": "", "HIDIVE": "", "Viu": "Viu", "WeTV": "WeTV"}
片段 = """id idMal title{romaji english native} averageScore popularity trending episodes status format season seasonYear genres
 nextAiringEpisode{episode airingAt} externalLinks{site url type} coverImage{large} siteUrl"""
类名 = {"Action": "动作", "Adventure": "冒险", "Comedy": "搞笑", "Drama": "剧情", "Ecchi": "", "Fantasy": "奇幻", "Horror": "恐怖", "Mahou Shoujo": "魔法少女", "Mecha": "机甲", "Music": "音乐",
      "Mystery": "推理", "Psychological": "心理", "Romance": "恋爱", "Sci-Fi": "科幻", "Slice of Life": "日常", "Sports": "运动", "Supernatural": "超自然", "Thriller": "悬疑",
      "Science-Fiction": "科幻", "Crime": "犯罪", "Family": "家庭", "History": "历史", "Medical": "医疗", "Legal": "律政", "Espionage": "谍战", "War": "战争", "Children": "儿童", "Food": "美食"}


with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "t2s.json"), encoding="utf-8") as _f:
    繁简 = str.maketrans(*json.load(_f))


def 简(s):
    """繁体转简体，去掉「（2026年電影）」这种括号。"""
    return re.sub(r"\s*[(（][^)）]*(?:電影|电影|電視|电视|動畫|动画|劇|剧|年)[^)）]*[)）]\s*$", "", s or "").translate(繁简).strip()


def 类(g):
    return [类名.get(x, "") for x in g or [] if 类名.get(x, "")][:3]


# ---------------------------------------------------------------- 动漫
def anilist(参, n=150):
    """一页最多 50 部，要更多就往下翻。"""
    L = []
    for 页 in range(1, (n + 49) // 50 + 1):
        q = "{Page(page:%d,perPage:50){media(type:ANIME,isAdult:false,%s){%s}}}" % (页, 参, 片段)
        try:
            v = json.loads(get("https://graphql.anilist.co", JSONH, data=json.dumps({"query": q}).encode()))["data"]["Page"]["media"]
        except Exception:
            if not L:
                raise
            break                                    # 后面几页没读到，有前面的就用前面的
        time.sleep(1.6)
        L += v
        if len(v) < 50:
            break
    return L[:n]


def 中文名(要):
    """日文原名 → 中文名和评分，查过的记着（data/bangumi.json），一天最多新查 120 个。"""
    记, 新 = load("bangumi.json", {}), 0
    if now().day == 1:                                     # 每月一号把没查到的再查一次：新番的中文名常常晚一点才有
        记 = {k: v for k, v in 记.items() if v.get("cn")}
    for 名, 年 in 要:
        if not 名 or 名 in 记 or 新 >= int(os.environ.get("BGM_MAX", "250")):
            continue
        体 = json.dumps({"keyword": 名, "sort": "match", "filter": {"type": [2]}}).encode()
        try:
            r = json.loads(get("https://api.bgm.tv/v0/search/subjects?limit=5", JSONH, data=体)).get("data") or []
        except Exception as e:
            print("Bangumi 停下：", str(e)[:80]); break
        新 += 1; time.sleep(0.6)
        净 = lambda s: re.sub(r"劇場版|映画|TVアニメ|[\W_]", "", s or "").lower()
        像 = lambda x: difflib.SequenceMatcher(None, 净(x["name"]), 净(名)).ratio()
        原 = lambda s: re.sub(r"\s+", "", s or "").lower()          # 先连符号一起比：《銀魂゜》和《銀魂》是两部
        同年 = lambda x: not 年 or not x.get("date") or abs(int(x["date"][:4]) - int(年)) <= 1
        不串 = lambda x: ("総集" in 名) == ("総集" in (x.get("name") or ""))
        中 = (next((x for x in r if 原(x["name"]) == 原(名) and 同年(x)), None) or next((x for x in r if 净(x["name"]) == 净(名) and 同年(x) and 不串(x)), None)
             or next((x for x in sorted(r, key=像, reverse=True) if 年 and str(x.get("date") or "")[:4] == str(年) and 不串(x) and 像(x) >= 0.9), None))
        记[名] = {"cn": 简(text(中["name_cn"])), "s": (中.get("rating") or {}).get("score") or 0, "id": 中["id"]} if 中 else {}
    save("bangumi.json", 记)
    return 记


def 动漫(out):
    n = now()
    季 = ("WINTER", "SPRING", "SUMMER", "FALL")[(n.month - 1) // 3]
    榜 = {"anime_hot": anilist("sort:TRENDING_DESC"),
         "anime_now": anilist("season:%s,seasonYear:%d,sort:POPULARITY_DESC" % (季, n.year)),
         "anime_top": anilist("sort:SCORE_DESC,popularity_greater:80000"),
         "anime_movie": anilist("format:MOVIE,sort:SCORE_DESC,popularity_greater:40000", 100)}
    放 = json.loads(get("https://graphql.anilist.co", JSONH, data=json.dumps({"query":
        "{%s}" % " ".join("p%d:Page(page:%d,perPage:50){airingSchedules(airingAt_greater:%d,airingAt_lesser:%d,sort:TIME){airingAt episode media{isAdult %s}}}" % (
            i, i, int(n.replace(hour=0, minute=0, second=0).timestamp()), int(n.replace(hour=0, minute=0, second=0).timestamp()) + 7 * 86400, 片段) for i in (1, 2, 3, 4, 5))}).encode(), timeout=60))
    表 = [a for i in (1, 2, 3, 4, 5) for a in 放["data"]["p%d" % i]["airingSchedules"] if not a["media"]["isAdult"] and a["media"]["popularity"] > 1500 and a["media"]["format"] in ("TV", "TV_SHORT", "ONA")]
    全 = {m["id"]: m for L in 榜.values() for m in L}
    全.update({a["media"]["id"]: a["media"] for a in 表})
    记 = 中文名([(m["title"]["native"], m["seasonYear"]) for m in 全.values()])
    for m in 全.values():
        b = 记.get(m["title"]["native"]) or {}
        看 = {}
        for e in m["externalLinks"] or []:
            if e["type"] == "STREAMING" and e["url"].startswith("https://"):
                k = 免费台.get(e["site"]) or 收费台.get(e["site"])
                if k and k not in 看:
                    看[k] = [k, e["url"], 1 if e["site"] in 免费台 else 0]
        x = {"n": b.get("cn") or m["title"]["english"] or m["title"]["romaji"], "o": m["title"]["native"] or "", "en": m["title"]["english"] or m["title"]["romaji"] or "", "s": round((m["averageScore"] or 0) / 10, 1), "bs": b.get("s", 0),
             "pop": m["popularity"], "ep": m["episodes"] or 0, "y": m["seasonYear"] or 0, "g": 类(m["genres"]), "im": m["coverImage"]["large"], "u": m["siteUrl"],
             "w": sorted(看.values(), key=lambda a: -a[2])[:5]}
        out["items"]["a%d" % m["id"]] = {k: v for k, v in x.items() if v}
    for k, L in 榜.items():
        out["lists"][k] = [["a%d" % m["id"]] for m in L]
    out["lists"]["anime_week"] = [["a%d" % a["media"]["id"], a["airingAt"], a["episode"]] for a in 表]


# ---------------------------------------------------------------- 电影、电视剧
def netflix(out):
    def 读(f):
        return list(csv.DictReader(io.StringIO(get("https://www.netflix.com/tudum/top10/data/%s.tsv" % f, timeout=120)), delimiter="\t"))
    R = [r for r in 读("all-weeks-countries") if r["country_iso2"] == "MY"]
    周 = max(r["week"] for r in R)
    G = 读("all-weeks-global"); 球 = max(r["week"] for r in G)
    out["nf_week"] = 周

    def 放(键, rows, 影):
        L = []
        for r in rows:
            名 = r["show_title"]
            季 = re.search(r"Season (\d+)", r["season_title"] or "")
            k = "n" + ("m" if 影 else "t") + 名 + (":" + 季.group(1) if 季 else "")      # 同一部剧两季同时上榜，要分开
            y = out["items"].setdefault(k, {"n": 名, "u": "https://www.netflix.com/search?q=" + urllib.parse.quote(名), "w": [["Netflix", "https://www.netflix.com/search?q=" + urllib.parse.quote(名), 0]]})
            y["f" if 影 else "t"] = 1
            if 季:
                y["season"] = int(季.group(1))
            L.append([k, int(r["cumulative_weeks_in_top_10"] or 1), int(r.get("weekly_views") or 0)])
        out["lists"][键] = L
    放("nf_my_film", [r for r in R if r["week"] == 周 and r["category"] == "Films"], True)
    放("nf_my_tv", [r for r in R if r["week"] == 周 and r["category"] == "TV"], False)
    全 = [r for r in G if r["week"] == 球]
    按 = lambda c: sorted((r for r in 全 if r["category"].startswith(c)), key=lambda r: -int(r["weekly_views"] or 0))[:20]
    放("nf_film", 按("Films"), True)
    放("nf_tv", 按("TV"), False)
    图, 号 = netflix封面()
    for y in out["items"].values():
        if y["n"] in 图:
            y["wide"] = 图[y["n"]]
        if y["n"] in 号:
            y["u"] = "https://www.netflix.com/title/" + 号[y["n"]]
            y["w"] = [["Netflix", y["u"], 0]]


def netflix封面():
    """官方前十页里每部都有编号和横图：片名 → (编号, 图)。拿不到就算了，照样有榜。"""
    图, 号 = {}, {}
    for u in ("malaysia", "malaysia/tv", "", "tv"):
        try:
            t = get("https://www.netflix.com/tudum/top10/" + u, timeout=60)
        except Exception:
            continue
        for 源, 名 in re.findall(r'<img class="desktop-only" src="([^"]+)"[^>]*/?><button>([^<]+)</button>', t):
            图.setdefault(text(名), text(源))
        for 名, i in re.findall(r'"title":"((?:[^"\\]|\\.)+)","videoId":(\d+)', t):
            try:
                号.setdefault(json.loads('"%s"' % 名), i)
            except ValueError:
                pass
        time.sleep(1)
    return 图, 号


def 戏院(out):
    """GSC 官网：正在上映、快上映的，海报、片长、语言、买票链接。同一部的 IMAX、Infinity Vision 版并在一起。"""
    种 = {"Action": "动作", "Science Fiction": "科幻", "Horror": "恐怖", "Comedy": "喜剧", "Animation": "动画", "Drama": "剧情", "Romance": "爱情", "Thriller": "惊悚", "Adventure": "冒险", "Fantasy": "奇幻", "Family": "合家欢", "Crime": "犯罪", "Concert": "演唱会", "Documentary": "纪录片", "Mystery": "悬疑", "Musical": "歌舞", "War": "战争"}
    语 = {"ENG": "英语", "MAL": "马来语", "BM": "马来语", "MLY": "马来语", "CHI": "中文", "MAN": "华语", "CAN": "粤语", "JPN": "日语", "KOR": "韩语", "TAM": "淡米尔语", "HIN": "印地语", "THA": "泰语", "IND": "印尼语", "TEL": "泰卢固语", "MYL": "马拉雅拉姆语", "ARA": "阿拉伯语"}
    for 键, u in (("cinema", "now-showing"), ("cinema_soon", "coming-soon")):
        t, L, 见 = get("https://www.gsc.com.my/movies/%s/" % u, timeout=60), [], {}
        for c in re.split(r'<div class="movie-poster-card"', t)[1:]:
            名 = text((re.search(r'class="title-text"[^>]*>(.*?)</span>', c, re.S) or [0, ""])[1])
            图 = re.search(r'<img src="(https://poster[^"]+)"', c)
            详 = re.search(r'href="(/movie/[^"]+)"', c)
            买 = re.search(r'href="(https://epaymentwebapp[^"]+)"', c)
            片 = {k: text(v) for k, v in re.findall(r'<img src="/img/i-(\w+)\.svg"[^>]*>(.*?)</span>', c, re.S)}
            净 = re.sub(r"^\s*\([^)]*\)\s*", "", 名).strip()
            if not 净 or not 图:
                continue
            版 = re.match(r"^\s*\(([^)]*)\)", 名)
            if 净.lower() in 见:
                y = out["items"][见[净.lower()]]
                if 版 and 版.group(1) not in y.setdefault("ver", []):
                    y["ver"].append(版.group(1))
                if not 版:                                         # 普通版的海报和链接最合适当封面
                    y.update({"im": 图.group(1), "buy": 买.group(1) if 买 else y.get("buy", "")})
                continue
            长 = re.search(r"(\d+) hrs? (\d+) min", 片.get("clock", ""))
            分 = int(长.group(1)) * 60 + int(长.group(2)) if 长 else 0
            k = "c" + re.sub(r"[^a-z0-9]+", "-", 净.lower())[:50]
            见[净.lower()] = k
            out["items"][k] = {a: b for a, b in {"n": 净, "f": 1, "y": now().year, "im": 图.group(1), "u": "https://www.gsc.com.my" + (详.group(1) if 详 else ""), "buy": 买.group(1) if 买 else "", "min": 分, "g": [种.get(x.strip(), "") for x in 片.get("tag", "").split(",") if 种.get(x.strip())][:2],
                               "lang": 语.get(片.get("chat", "").split(",")[0].strip().upper(), 片.get("chat", "")), "zh": 1 if re.search(r"CHI|MAN", 片.get("keyboard", "") + 片.get("chat", "")) else 0, "age": 片.get("lpf", ""), "ver": [版.group(1)] if 版 else []}.items() if b}
            L.append([k])
        out["lists"][键] = L


def itunes(out):
    L = []
    for e in get_json("https://itunes.apple.com/my/rss/topmovies/limit=50/json")["feed"]["entry"]:
        k = "i" + e["id"]["attributes"]["im:id"]
        名 = e["im:name"]["label"]
        链 = e["link"][0] if isinstance(e["link"], list) else e["link"]
        out["items"][k] = {"n": re.sub(r"\s*\((19|20)\d\d\)$", "", 名), "y": int(e["im:releaseDate"]["label"][:4]), "im": re.sub(r"/\d+x\d+bb\.\w+$", "/340x510bb.jpg", e["im:image"][-1]["label"]), "f": 1, "pr": (e.get("im:rentalPrice") or e["im:price"])["label"], "rent": 1 if e.get("im:rentalPrice") else 0,
                           "u": 链["attributes"]["href"], "w": [["Apple TV", 链["attributes"]["href"], 0]]}
        L.append([k])
    out["lists"]["film_apple"] = L


def tvmaze(out):
    """最近七天有更新的剧，按 TVmaze 的关注度排。"""
    看, 坏 = {}, 0
    for i in range(7):
        d = (now() - dt.timedelta(days=i)).strftime("%Y-%m-%d")
        for u in ("https://api.tvmaze.com/schedule/web?date=" + d, "https://api.tvmaze.com/schedule?country=KR&date=" + d, "https://api.tvmaze.com/schedule?country=US&date=" + d,
                  "https://api.tvmaze.com/schedule?country=GB&date=" + d, "https://api.tvmaze.com/schedule?country=JP&date=" + d):
            try:
                E, 坏 = get_json(u, tries=2, timeout=15), 0
            except Exception:
                坏 += 1
                if 坏 >= 5:                       # 整个坏了就别一个个等，不然拖过 45 分钟，全站都更新不了
                    raise RuntimeError("TVmaze 连着五次读不到")
                continue
            time.sleep(0.6)
            for e in E:
                s = e.get("show") or (e.get("_embedded") or {}).get("show")
                if s and s["type"] == "Scripted" and (s.get("weight") or 0) >= 55 and s["id"] not in 看:
                    看[s["id"]] = (s, e)
    if len(看) < 20:
        raise RuntimeError("最近更新的剧太少：%d" % len(看))
    L = []
    for s, e in sorted(看.values(), key=lambda a: -(a[0].get("weight") or 0))[:300]:
        台 = (s.get("webChannel") or s.get("network") or {}).get("name", "")
        语 = {"English": "欧美", "Korean": "韩剧", "Chinese": "华语", "Japanese": "日剧"}.get(s.get("language"), "其他")
        out["items"]["t%d" % s["id"]] = {k: v for k, v in {"n": s["name"], "t": 1, "s": (s.get("rating") or {}).get("average") or 0, "y": int((s.get("premiered") or "0")[:4]), "g": 类(s.get("genres")), "im": (s.get("image") or {}).get("medium", ""),
                                         "u": s["url"], "ch": 台, "la": 语, "imdb": (s.get("externals") or {}).get("imdb") or "", "e": "第 %s 季第 %s 集" % (e.get("season"), e.get("number")) if e.get("number") and (e.get("season") or 0) < 100 else "", "ed": e.get("airdate", "")}.items() if v}
        L.append(["t%d" % s["id"]])
    out["lists"]["tv_new"] = L


import threading
_查名锁 = threading.Lock()


def 查中文片名(out):
    with _查名锁:                                            # 影视、戏院、各平台的剧共用同一份记录，一个一个来
        _查中文片名(out)


def _查中文片名(out):
    """Wikidata（公共领域）查中文名：有 IMDb 编号的按编号查；没有的按英文片名＋近几年的影视查，对不上就留原名。"""
    记 = load("zh_title.json", {})
    I = out["items"]
    号 = sorted({x["imdb"] for x in I.values() if x.get("imdb") and x["imdb"] not in 记})
    键 = lambda k, x: ("F:" if x.get("f") else "S:") + x["n"]
    片种 = {"F": set("Q11424 Q24862 Q29168811 Q506240 Q202866 Q24869 Q226730 Q18011172 Q20650540 Q93204 Q130232 Q157443 Q200092".split()),
          "S": set("Q5398426 Q1259759 Q526877 Q63952888 Q581714 Q117467246 Q15416 Q21191270 Q3464665 Q1366112 Q113687694 Q98807719 Q7725310".split())}
    名 = sorted({键(k, x) for k, x in I.items() if k[0] in "nic" and 键(k, x) not in 记})

    止 = time.time() + 240                                     # Wikidata 有时很慢：最多查四分钟，没查完的下次接着查

    def 问(q):
        if time.time() > 止:
            raise TimeoutError("查了四分钟，剩下的下次再查")
        r = json.loads(get("https://query.wikidata.org/sparql?format=json&query=" + urllib.parse.quote(q), {"Accept": "application/sparql-results+json"}, timeout=40, tries=2))
        time.sleep(1.5)
        return [{k: v["value"] for k, v in b.items()} for b in r["results"]["bindings"]]
    选 = 'OPTIONAL{?i rdfs:label ?a FILTER(LANG(?a)="zh-hans")} OPTIONAL{?i rdfs:label ?b FILTER(LANG(?b)="zh-cn")} OPTIONAL{?i rdfs:label ?c FILTER(LANG(?c)="zh")} BIND(COALESCE(?a,?b,?c) AS ?z)'
    try:
        for i in range(0, len(号), 80):
            组 = 号[i:i + 80]
            r = {b["m"]: b.get("z", "") for b in 问("SELECT ?m ?z WHERE{VALUES ?m{%s} ?i wdt:P345 ?m. %s}" % (" ".join('"%s"' % x for x in 组), 选))}
            for x in 组:
                记[x] = r.get(x, "")
        for i in range(0, len(名), 40):
            组 = 名[i:i + 40]
            r = {}
            for b in 问("SELECT DISTINCT ?n ?z ?y ?t WHERE{VALUES ?n{%s} ?i rdfs:label ?n; wdt:P345 ?m; wdt:P31 ?t. {?i wdt:P577 ?d} UNION {?i wdt:P580 ?d} BIND(YEAR(?d) AS ?y) %s}" % (" ".join(json.dumps(x, ensure_ascii=False) + "@en" for x in sorted({x[2:] for x in 组})), 选)):
                if b.get("z") and b.get("y"):
                    for 种 in "FS":
                        if b["t"].rsplit("/", 1)[-1] in 片种[种]:
                            r.setdefault(种 + ":" + b["n"], []).append((int(b["y"]), b["z"]))
            for x in 组:
                年 = next((v.get("y") for k, v in I.items() if k[0] in "ic" and 键(k, v) == x), 0)
                合 = sorted(((abs(y - 年) if 年 else now().year - y, z) for y, z in r.get(x, []) if (abs(y - 年) <= 1 if 年 else y >= now().year - 2)))
                记[x] = 合[0][1] if 合 else ""
    except Exception as e:
        print("中文片名这次没查完：", str(e)[:100])
    if now().day == 1:                                     # 每月一号把没查到的再查一次，新片的中文名常常晚几个月才有
        记 = {k: v for k, v in 记.items() if v}
    for k, x in I.items():
        z = "" if x.get("o") else 简(记.get(x.get("imdb") or "") or 记.get(键(k, x)) or "")
        if z and re.search(r"[\u4e00-\u9fff]", z) and z != x["n"]:
            x["o"], x["n"] = x["n"], z
        x.pop("imdb", None)
    save("zh_title.json", 记)


def run():
    旧, out, 新 = load("media.json", {}), {"items": {}, "lists": {}, "nf_week": ""}, 0
    组 = {"动漫": (动漫, ("anime_hot", "anime_now", "anime_top", "anime_movie", "anime_week")), "Netflix": (netflix, ("nf_my_film", "nf_my_tv", "nf_film", "nf_tv")),
         "Apple 电影": (itunes, ("film_apple",)), "戏院（GSC）": (戏院, ("cinema", "cinema_soon")), "电视剧": (tvmaze, ("tv_new",))}
    时 = 旧.get("times", {})
    for 名, (f, 键) in 组.items():
        一 = {"items": {}, "lists": {}, "nf_week": ""}
        try:
            f(一)
            if any(len(一["lists"].get(k, [])) < 5 for k in 键):
                raise ValueError("太少：%s" % {k: len(一["lists"].get(k, [])) for k in 键})
            时[名] = now().strftime("%Y-%m-%d %H:%M"); 新 += 1
        except Exception as e:
            print(名, "没抓到，用上次的：", str(e)[:140])
            一["lists"] = {k: 旧.get("lists", {}).get(k, []) for k in 键}
            一["items"] = {a[0]: 旧["items"][a[0]] for L in 一["lists"].values() for a in L if a[0] in 旧.get("items", {})}
            一["nf_week"] = 旧.get("nf_week", "") if 名 == "Netflix" else ""
        out["items"].update(一["items"]); out["lists"].update(一["lists"]); out["nf_week"] = 一["nf_week"] or out["nf_week"]
    if not 新:
        raise RuntimeError("影视这次都没抓到")
    查中文片名(out)
    out["times"] = 时; out["updated"] = now().strftime("%Y-%m-%d %H:%M")
    save("media.json", out)
    print("影视：", {k: len(v) for k, v in out["lists"].items()}, "有中文名", sum(1 for x in out["items"].values() if re.search(r"[\u4e00-\u9fff]", x["n"])), "/", len(out["items"]))


if __name__ == "__main__":
    run()
