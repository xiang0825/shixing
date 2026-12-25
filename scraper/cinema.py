"""戏院：马来西亚全部戏院和今天的场次（Cinema Online），别的地区的戏院位置和官网（OpenStreetMap）。
Cinema Online 的读取规则写明一般程序可以读这几页；每页之间停一下。"""
import concurrent.futures as F, re, sys, time, urllib.parse
from common import *

站 = "https://www.cinema.com.my"
官网 = {"GSC": "https://www.gsc.com.my", "TGV": "https://www.tgv.com.my/movies/now-showing", "FST": "https://www.fst.com.my", "10Star": "https://www.10star.com.my", "Mega C'plex": "https://www.megacineplex.com.my", "LBK": "https://www.lbkcinemas.com", "AE": "https://www.aecinemas.com.my", "TSR": "https://www.tsrcinemax.com"}
# 地图资料里查不到的地区名（纬度、经度）
地 = {"City Center": (3.148, 101.71), "Mid Valley City": (3.118, 101.677), "Mont Kiara": (3.17, 101.652), "Bukit Jalil": (3.058, 101.69), "Damansara Town Centre": (3.151, 101.665), "Genting": (3.424, 101.793), "Langkawi": (6.32, 99.85), "Kepala Batas": (5.517, 100.426), "Kuala Langat": (2.81, 101.5), "Seberang Jaya": (5.395, 100.398), "Prai": (5.36, 100.41),
     "Sunway": (3.073, 101.607), "Subang": (3.081, 101.585), "Tebrau": (1.55, 103.796), "Nusajaya": (1.43, 103.63), "Terengganu": (5.33, 103.14), "Setiawangsa": (3.18, 101.74), "Gelugor": (5.37, 100.31), "Seri Iskandar": (4.36, 100.97), "Mentakab": (3.48, 102.35), "Kota Marudu": (6.49, 116.74), "Papar": (5.73, 115.93), "Parit Buntar": (5.12, 100.49), "Wangsa Maju": (3.205, 101.737), "Kuala Selangor": (3.34, 101.25),
     "Kampar": (4.31, 101.15), "Nilai": (2.82, 101.8), "Malacca": (2.2, 102.25), "Putrajaya": (2.93, 101.69)}


def 找地(区, 州):
    if 区 in 地:
        return 地[区]
    m = next((a for a in 城们.get(区.lower(), []) if a[0] == "MY"), None)
    return (m[1], m[2]) if m else 州们.get(州, (0, 0))


城们 = load("geo.json", {"t": {}})["t"]
州们 = {"Johor": (1.49, 103.74), "Kedah": (6.12, 100.37), "Kelantan": (6.13, 102.24), "Malacca": (2.2, 102.25), "Negeri Sembilan": (2.73, 101.94), "Pahang": (3.82, 103.33), "Perak": (4.58, 101.08), "Perlis": (6.44, 100.2), "Penang": (5.41, 100.34), "Sarawak": (1.55, 110.33), "Selangor": (3.08, 101.52), "Terengganu": (5.33, 103.14), "Wilayah Persekutuan": (3.14, 101.69), "Sabah": (5.98, 116.07)}


def 名单():
    t = re.sub(r"<script.*?</script>|<style.*?</style>", "", get(站 + "/cinemas/cinemas.aspx"), flags=re.S)
    选 = get(站 + "/showtimes/cinema.aspx?id=1")
    州 = {a.strip(): b.strip() for a, b in re.findall(r"<option[^>]*>([^<,]+),\s*([^<]+)</option>", 选) if b.strip() in 州们}
    out, 区 = [], ""
    for a, i, 牌, 名 in re.findall(r'class="lvCinemasAreas"><h2>(.*?)</h2>|class="lvCinemasItems"><a href="/showtimes/cinema\.aspx\?id=(\d+)">([^<]*?)-<i>([^<]+)', t):
        if a:
            区 = text(a)
            continue
        la, lo = 找地(区, 州.get(区, ""))
        out.append({"id": int(i), "ch": text(牌), "n": text(名), "a": 区, "st": 州.get(区, ""), "la": la, "lo": lo})
    return out


def 场次(u):
    """一部片今天在每家戏院的场次：({戏院编号: [[时间, 版本]…]}, 哪一天)。一页就有全部戏院，比一家一家读省很多。"""
    t = get("%s/movies/details.aspx?search=%s&section=showtimes" % (站, u), timeout=90, tries=2)
    日 = re.search(r'<option selected="selected" value="(\d+)/(\d+)/(\d{4})', t)
    out = {}
    for 块 in t.split('<div id="ShowtimesList">')[1:]:
        c = re.search(r"cinema\.aspx\?id=(\d+)", 块)
        if not c:
            continue
        段 = re.split(r"<div>([^<>]+)<br\s*/?>", 块.split("<hr")[0])
        for 名, 内 in zip(段[1::2], 段[2::2]):
            别 = " ".join(x for x in [正名(text(名))[1], re.sub(r"^.*\)", "", text(名)).strip() if ")" in 名 else ""] if x and x.lower() not in ("normal", "2d", "standard", "digital"))
            for h, mm, p in re.findall(r"(\d{1,2}):(\d{2})\s*([AP]M)", 内):
                点 = "%02d:%s" % (int(h) % 12 + (12 if p == "PM" else 0), mm)
                out.setdefault(int(c.group(1)), []).append([点, 别[:14]] if 别 else [点])
    return out, "%s-%02d-%02d" % (日.group(3), int(日.group(1)), int(日.group(2))) if 日 else ""


版 = re.compile(r"\s*\(((?:[^()]*\b)?(?:IMAX|3D|4DX|2D|ATMOS|DOLBY|SCREENX|ONYX|LASER|MX4D|D-?BOX|BIG|MAX|JAPANESE|ENGLISH|MANDARIN|CANTONESE|MALAY|TAMIL|HINDI|DUB|SUB)[^()]*)\)", re.I)


def 正名(n):
    """「Dune: Part Three (IMAX)」→ ("Dune: Part Three", "IMAX")：不同版本算同一部片。"""
    v = " ".join(m.group(1).strip() for m in 版.finditer(n))
    return 版.sub("", n).strip(), v


def 代号(n):
    return re.sub(r"[^a-z0-9]+", "-", n.lower()).strip("-")[:50] or "x"


def 影单(页):
    """正在上映／即将上映的整张单：海报、片长、语言、类型、简介。"""
    out, t = {}, get(站 + 页)
    for 块 in re.split(r'<div class="MovieWrap[^"]*">', t)[1:]:
        块 = 块.split('<div class="mov-sm">')[0]
        m = re.search(r'search=([\w.]+)[^>]*style="font-weight:bold;">([^<]+)</a>\s*(?:&nbsp;)*\(?([^)&<]*)\)?', 块)
        if not m:
            continue
        名, 别 = 正名(text(m.group(2)))
        g = lambda k: text((re.search(r"<b>%s:\s*</b>(.*?)<br" % k, 块, re.S) or [0, ""])[1])
        时, 图 = re.search(r"(?:(\d+) Hours?)?\s*(?:(\d+) Minutes?)?", g("Running Time")), re.search(r'data-original="(https://[^"]+)"', 块)
        try:
            日 = dt.datetime.strptime(re.sub(r"^\D+", "", g("Release Date")), "%d %b %Y").strftime("%Y-%m-%d")
        except ValueError:
            日 = ""
        说 = re.search(r"<b>Distributor:\s*</b>.*?<br\s*/?>(.*?)<a href", 块, re.S)
        out.setdefault(代号(名), {k: v for k, v in {"n": 名, "r": m.group(3).strip(), "min": int(时.group(1) or 0) * 60 + int(时.group(2) or 0), "lang": g("Language"), "g": [x.strip() for x in g("Genre").split("/") if x.strip()][:3], "im": 图.group(1) if 图 and "noposter" not in 图.group(1) else "", "d": 日, "s": text(说.group(1))[:220] if 说 else "", "u": m.group(1)}.items() if v})
        out[代号(名)].setdefault("us", []).append([m.group(1), 别])
    return out


晚 = lambda s: (int(s[:2]) + (24 if int(s[:2]) < 6 else 0), s[3:5])          # 凌晨的场算当天最晚


牌子 = {"GSC": r"\bgsc|golden screen", "TGV": r"\btgv", "Mega C'plex": r"\bmega c", "FST": r"\bfst|lotus five|\blfs", "Paragon": r"paragon", "MBO": r"\bmbo", "mm": r"mmcineplex"}


def 大马(图上):
    L = 名单()
    if len(L) < 80:
        raise ValueError("戏院名单只有 %d 家" % len(L))
    字 = lambda s: {w for w in re.findall(r"[a-z0-9]+", s.lower()) if len(w) > 1 and w not in ("the", "mall", "gsc", "tgv", "cinemas", "cinema", "city", "kl", "jb", "shopping", "centre", "center", "aeon")}
    for c in L:                                                  # 地区只认得到城市；地图上找得到同一家的就用准确的位置
        我, 好 = 字(c["n"]), None
        for x in 图上:
            近 = abs(x["la"] - c["la"]) + abs(x["lo"] - c["lo"])
            他 = (x["n"] + " " + x.get("ch", "")).lower()
            if any(re.search(r, 他) for k, r in 牌子.items() if k != c["ch"]) and not re.search(牌子.get(c["ch"], "$^"), 他):
                continue                                         # 地图上写明是别家的
            同 = len(我 & 字(x["n"]))
            if 近 < 0.2 and 我 and 同 >= (len(我) if len(我) <= 2 else len(我) - 1) and (好 is None or (同, -近) > 好[0]):
                好 = ((同, -近), x)
        if not 好:                                           # 名字对不上，可是附近刚好只有一家同品牌的，就是它
            牌 = 牌子.get(c["ch"], re.escape(c["ch"].lower()))
            近的 = [x for x in 图上 if abs(x["la"] - c["la"]) + abs(x["lo"] - c["lo"]) < 0.13 and re.search(牌, (x["n"] + " " + x.get("ch", "")).lower())]
            同区 = sum(1 for d in L if d["ch"] == c["ch"] and abs(d["la"] - c["la"]) + abs(d["lo"] - c["lo"]) < 0.13)
            if len(近的) == 1 and 同区 == 1:
                好 = (0, 近的[0])
        if 好:
            c["la"], c["lo"], c["ok"] = 好[1]["la"], 好[1]["lo"], 1
    现, 快 = 影单("/movies/nowshowing.aspx"), 影单("/movies/comingsoon.aspx")
    if len(现) < 5:
        raise ValueError("正在上映只有 %d 部" % len(现))
    片, 演, 日, 错 = {}, {c["id"]: {} for c in L}, "", 0
    活 = [(k, u, 别) for k, f in 现.items() for u, 别 in f["us"]]
    with F.ThreadPoolExecutor(2) as p:                     # 它有些页要半分钟才回，两页一起等
        结 = [(k, 别, p.submit(场次, u)) for k, u, 别 in 活]
        for k, 别, f in 结:
            try:
                S, 日2 = f.result()
            except Exception as e:
                错 += 1; print("  场次", k, "没读到：", str(e)[:60]); continue
            日 = max(日, 日2)
            for c, 点 in S.items():
                if c in 演:
                    演[c].setdefault(k, []).extend([[x[0], " ".join(dict.fromkeys((别 + " " + (x[1] if len(x) > 1 else "")).split()))] if 别 or len(x) > 1 else x for x in 点])
    for c in 演:
        演[c] = {k: [list(y) for y in sorted({tuple(x) for x in v}, key=lambda x: 晚(x[0]))] for k, v in 演[c].items()}
    if 错 > len(活) * 0.4 or sum(map(len, 演.values())) < 100:
        raise ValueError("场次太少（%d 部里有 %d 部没读到）" % (len(活), 错))
    有 = {k for v in 演.values() for k in v}
    片 = {k: {a: b for a, b in f.items() if a != "us"} for k, f in 现.items() if k in 有}
    快 = {k: {a: b for a, b in f.items() if a != "us"} for k, f in 快.items()}
    if len(片) < 5:
        raise ValueError("只有 %d 部片" % len(片))
    return {"day": 日, "cinemas": L, "films": 片, "show": 演, "soon": [dict(v, id=k) for k, v in sorted(快.items(), key=lambda a: a[1].get("d") or "9") if k not in 片]}


# ---------- 别的地区：OpenStreetMap 上标着的戏院，一星期查一次 ----------
国们 = "MY SG TW HK PH TH ID VN GB AU KR IN JP US".split()


def 地图(cc):
    q = '[out:json][timeout:170];area["ISO3166-1"="%s"][admin_level=2]->.a;nwr["amenity"="cinema"](area.a);out center tags;' % cc
    E = json.loads(get("https://overpass-api.de/api/interpreter", {"Accept": "application/json"}, tries=2, timeout=200, data=urllib.parse.urlencode({"data": q}).encode()))["elements"]
    out, 见 = [], set()
    for x in E:
        g = x["tags"]
        n = g.get("name:zh") or g.get("name")
        la, lo = x.get("lat") or (x.get("center") or {}).get("lat"), x.get("lon") or (x.get("center") or {}).get("lon")
        if not n or la is None or lo is None or g.get("disused") == "yes" or g.get("cinema:adult") or re.search(r"adult|sex", n, re.I):
            continue
        k = (n, round(la, 2), round(lo, 2))
        if k in 见:
            continue
        见.add(k)
        w = g.get("website") or g.get("contact:website") or g.get("brand:website") or ""
        out.append({k2: v for k2, v in {"n": n[:60], "ch": (g.get("brand") or g.get("operator") or "")[:30], "a": (g.get("addr:city") or g.get("addr:suburb") or "")[:30], "la": round(la, 4), "lo": round(lo, 4), "w": w if w.startswith("https://") else w.replace("http://", "https://", 1) if w.startswith("http://") else ""}.items() if v or k2 in ("la", "lo")})
    return out


语名 = {"English": "英语", "Malay": "马来语", "Bahasa Malaysia": "马来语", "Bahasa Melayu": "马来语", "Mandarin": "华语", "Cantonese": "粤语", "Tamil": "淡米尔语", "Hindi": "印地语", "Japanese": "日语", "Korean": "韩语", "Thai": "泰语", "Indonesian": "印尼语", "Bahasa Indonesia": "印尼语", "Telugu": "泰卢固语", "Malayalam": "马拉雅拉姆语", "Punjabi": "旁遮普语", "Vietnamese": "越南语", "Hokkien": "福建话", "French": "法语", "Spanish": "西班牙语"}
型名 = {"Action": "动作", "Adventure": "冒险", "Animation": "动画", "Comedy": "喜剧", "Crime": "犯罪", "Drama": "剧情", "Family": "家庭", "Fantasy": "奇幻", "Horror": "恐怖", "Romance": "爱情", "Sci-Fi": "科幻", "Science Fiction": "科幻", "Thriller": "惊悚", "Mystery": "悬疑", "Musical": "音乐", "Music": "音乐", "Documentary": "纪录片", "War": "战争", "Biography": "传记", "Historical": "历史", "History": "历史", "Sports": "运动", "Sport": "运动", "Suspense": "悬疑", "Concert": "演唱会", "Anime": "动画", "Martial Arts": "武打", "Supernatural": "灵异"}


def 中文(my):
    """片名、语言、类型换成中文。片名查 Wikidata，查不到就留原名。"""
    import media
    全 = dict(my["films"]); 全.update({x["id"]: x for x in my["soon"]})
    临 = {"items": {"c" + k: {"n": v["n"], "f": 1, "y": int((v.get("d") or str(now().year))[:4])} for k, v in 全.items()}}
    try:
        media.查中文片名(临)
    except Exception as e:
        print("戏院中文片名没查到：", str(e)[:80])
    for k, v in 全.items():
        x = 临["items"]["c" + k]
        if x.get("o"):
            v["zh"] = x["n"]
        v["lang"] = "、".join(语名.get(a.strip(), a.strip()) for a in re.split(r"[/,]", v.get("lang", "")) if a.strip())
        v["g"] = [型名.get(a, a) for a in v.get("g", [])]


def run():
    旧, 好 = load("live/cinema.json", {}), 0
    out = {"my": 旧.get("my", {}), "osm": 旧.get("osm", {}), "times": dict(旧.get("times", {}))}
    for cc in 国们:
        t = out["times"].get(cc, "")
        if out["osm"].get(cc) and t > (now() - dt.timedelta(days=7)).strftime("%Y-%m-%d"):
            continue
        try:
            L = 地图(cc)
            if len(L) < 5:
                raise ValueError("只有 %d 家" % len(L))
            out["osm"][cc] = L; out["times"][cc] = now().strftime("%Y-%m-%d"); 好 += 1
        except Exception as e:
            print("戏院", cc, "地图资料没查到，下次再查：", str(e)[:80])
        time.sleep(8)
    try:
        out["my"] = 大马(out["osm"].get("MY", [])); 中文(out["my"]); out["times"]["马来西亚场次"] = now().strftime("%Y-%m-%d %H:%M"); 好 += 1
    except Exception as e:
        print("戏院 马来西亚场次没抓到，用上次的：", str(e)[:120])
    if not 好 and not out["my"]:
        raise RuntimeError("戏院这次都没抓到")
    save("live/cinema.json", out)
    m = out["my"]
    print("戏院：大马", len(m.get("cinemas", [])), "家（位置准的", sum(1 for c in m.get("cinemas", []) if c.get("ok")), "），", len(m.get("films", {})), "部片，快上映", len(m.get("soon", [])), {c: len(v) for c, v in out["osm"].items()})


if __name__ == "__main__":
    run()
