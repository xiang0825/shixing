"""把抓来的资料合成网页要用的几份 js。首页只读 data.js（小），别的分区点进去才读自己那份，手机打开快。"""
import re
import build_live
from common import *


def 短名(n):
    """店家的商品名又长又重复：只留第一个型号，去掉配置标签里已经有的字。"""
    n = re.sub(r"[™®]", "", n)
    n = re.sub(r"^IDEALTECH ", "", n)
    n = re.sub(r"\s*/\s*[A-Z0-9][A-Z0-9-]{5,}(?=[\s/]|$)", "", n)                    # A1504V-ABQ268WS / A1504V-ABQ269WS …
    n = re.sub(r"\b(NVIDIA |AMD |GeForce |Radeon )+(?=RTX|RX|GTX)", "", n)
    n = re.sub(r"\s+(Gaming |Productivity |Business )?(Laptop|Notebook)\b(?=\s|$)", "", n)
    n = re.sub(r"''|”", '"', n)
    return re.sub(r"\s+", " ", n).strip(" -/")


def 写(名, 键, 物):
    文 = json.dumps(物, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    p = os.path.join(ROOT, "site", 名)
    with open(p + ".tmp", "w", encoding="utf-8") as f:
        f.write(("window.D=" if 键 is None else "window.D=window.D||{};window.D.%s=" % 键) + 文 + ";\n")
    os.replace(p + ".tmp", p)
    return len(文.encode()) // 1024


def github():
    """回 (小份给首页, 热门和总榜, 分类和语言)。简介很长，分两份，点到才读。"""
    g, zh = load("live/github.json", {}), load("zh.json", {})

    def 份(键们, 多=0):
        库, 榜 = {}, {}
        for k in 键们:
            榜[k], L = [], g["lists"].get(k, [])
            if k in ("daily", "weekly", "monthly"):          # 官方总榜只有十几二十个：把 20 种语言各自的热门合进来，按涨的星排
                合 = {x["n"]: x for q in g["lists"] if q.startswith(k + "_l_") for x in g["lists"][q]}
                合.update({x["n"]: x for x in L})
                L = sorted(合.values(), key=lambda x: -(x.get("u") or 0))
            for x in L[:多 or None]:
                r, z = 库.setdefault(x["n"], {}), zh.get(x["n"])
                r.update({"s": x["s"] or r.get("s", 0), "l": x.get("l") or r.get("l", "")})
                r["d"] = z["z"] if z and z["z"] else x["d"] or r.get("d", "")
                if x.get("c"):
                    r["c"] = x["c"]
                榜[k].append([x["n"], x.get("u") or 0])
        return {"updated": g.get("updated", ""), "repos": 库, "lists": 榜, "cats": g.get("cats", []), "langs": g.get("langs", [])}
    键 = list(g.get("lists", {}))
    主 = [k for k in 键 if not k.startswith(("t_", "l_")) and "_l_" not in k]
    return 份([k for k in ("daily",) if k in 键], 12), 份(主), 份([k for k in 键 if k not in 主])


传开 = re.compile(r"\bviral|\btular\b|goes viral|netizens?\b|\bwarganet\b|\btiktok|瘋傳|疯传|网传|網傳|网民|網民|网友|網友|热议|熱議|話題|バズ|炎上|화제|네티즌|ไวรัล|โซเชียล|gây sốt|dân mạng|cư dân mạng", re.I)


def 媒体们():
    """每个地区一份：[[编号, 名字, 语言, 首页, [[标题, 网址, 时间, 图, 中文], …]], …]；没有内容的那几家只带过去看。"""
    单, 料, 译 = load("papers.json", {}), load("live/papers.json", {}), load("tr/titles.json", {})
    大, 头条 = {}, {}
    for cc, L in 单.items():
        出 = []
        for 号, 名, 语, 家, _, _ in L:
            条 = [[a[0], a[1], a[2], a[3], 译.get(a[0]) or ""] for a in (料.get("by", {}).get(cc) or {}).get(号, [])[:26]]
            for a in 条:
                while a and not a[-1]:
                    a.pop()
            出.append([号, 名, 语, 家, 条])
        if not cc.startswith("STAR"):
            大["d-news-%s.js" % cc] = 写("d-news-%s.js" % cc, "news_" + cc, {"t": 料.get("updated", ""), "p": 出})
        现 = dt.datetime.strptime(料["updated"], "%Y-%m-%d %H:%M").replace(tzinfo=MY).timestamp() if 料.get("updated") else 0
        行 = lambda 名, n, a: [a[0], a[1], a[2] if len(a) > 2 else 0, 名, a[3] if len(a) > 3 else "", a[4] if len(a) > 4 else ""]
        全 = [((a[2] if len(a) > 2 and a[2] else 现 - n * 1500), 行(x[1], n, a)) for x in 出 for n, a in enumerate(x[4])]      # 首页读来的没有时间，照它在首页的先后排
        def 收(L):
            return [b if b[5] else b[:5] if b[4] else b[:4] for _, b in sorted(L, key=lambda q: -q[0])]
        头条[cc] = {"news": 收([q for q in 全 if q[1] in [行(x[1], n, a) for x in 出 for n, a in enumerate(x[4][:3])]])[:60], "vi": 收([q for q in 全 if 传开.search(q[1][0])])[:60], "all": 收(全)[:120]}
    return 大, 头条


def 热榜们():
    """每个地区一份，手机只读自己那一份。标题翻好了就放第六格。"""
    热, 瓜, 译 = load("live/hot.json", {}), load("live/gossip.json", {}), load("tr/titles.json", {})
    职, 旧 = load("live/jobs.json", {"by": {}, "far": []}), load("live/used.json", {"by": {}}).get("by", {})
    社 = load("live/social.json", {})
    报大, 头条 = 媒体们()
    大, 台数 = dict(报大), {}

    def 加译(L, i=0):
        出 = []
        for x in L:
            z = 译.get(x[i]) or ""
            出.append(x[:5] + [""] * (5 - len(x)) + [z] if z else x)
        return 出
    for cc, h in 热.items():
        份 = {k: 加译(v, 3 if k == "g" else 0) if k in ("g", "yt", "mv") else v for k, v in h.items() if k in ("g", "x", "yt", "mv", "sp", "am")}
        份.update({k: 头条.get(cc, {}).get(k, []) for k in ("news", "vi")})
        份["l8"] = {k: 加译(v) for k, v in (社.get("l8", {}).get(cc) or {}).items()}
        份["t"] = h.get("t", {})
        台数[cc] = {k: len(份.get(k) or []) for k in ("x", "yt")}; 台数[cc]["词"] = len(份.get("g") or []) + len(份.get("x") or []); 台数[cc]["l8"] = sum(map(len, 份["l8"].values()))
        份["jb"], 份["us"] = 职["by"].get(cc, [])[:8], 旧.get(cc, [])[:8]
        大["d-hot-%s.js" % cc] = 写("d-hot-%s.js" % cc, "hot_" + cc, 份)
    if 瓜:
        瓜["lists"] = {**load("keep/gossip.json", {}).get("lists", {}), **瓜["lists"]}      # 有的平台这次没读到，就先放备份的
        for k, 源 in (("star_my", "STAR_MY"), ("jp", "STAR_JP")):
            瓜["lists"][k] = 头条.get(源, {}).get("all", [])
        for k in ("my", "lobs", "world"):
            瓜["lists"].pop(k, None)
        瓜 = dict(瓜, lists={k: 加译(v, 3 if k in ("phunt", "hfs") else 0) for k, v in 瓜["lists"].items()})
    大["d-gossip.js"] = 写("d-gossip.js", "gossip", 瓜)
    大["d-xhs.js"] = 写("d-xhs.js", "xhs", {"t": 社.get("xhs_t", ""), "ch": 社.get("xhs", {})})
    台数["全"] = {k: len(v) for k, v in (瓜.get("lists") or {}).items() if k in ("douyin", "weibo", "bili", "zhihu", "tieba", "ptt", "bsky", "masto")}; 台数["全"]["xhs"] = sum(map(len, 社.get("xhs", {}).values()))
    return 大, 台数


def 戏院们():
    c, 译, tv = load("live/cinema.json", {}), load("tr/titles.json", {}), load("media.json", {}).get("items", {})
    if not (c.get("my") or {}).get("days"):                  # 旧格式（不是官网读来的）不用
        c["my"], c.setdefault("times", {})["马来西亚场次"] = (load("keep/cinema.json", {}).get("my") or {}), load("keep/cinema.json", {}).get("times", {}).get("马来西亚场次", "")
    大, my = {}, c.get("my") or {}
    if my:
        名 = {re.sub(r"\W", "", (x.get("o") or x["n"]).lower()): x for k, x in tv.items() if k[0] == "c"}      # GSC 那边查到的中文名和海报，补上
        for f in list(my["films"].values()) + my["soon"]:
            g = 名.get(re.sub(r"\W", "", f["n"].lower()))
            if g and g.get("o") and not f.get("zh"):
                f["zh"] = g["n"]
            if g and g.get("im") and not f.get("im"):
                f["im"] = g["im"]
            f["s"] = 译.get(f.get("s", "")) or f.get("s", "")
        大["d-cine-MY.js"] = 写("d-cine-MY.js", "cine_MY", dict(my, at=c["times"].get("马来西亚场次", "")))
    for cc, L in (c.get("osm") or {}).items():
        if cc != "MY" or not my:                       # 大马的场次没抓到，至少放位置和官网
            大["d-cine-%s.js" % cc] = 写("d-cine-%s.js" % cc, "cine_" + cc, {"cinemas": L})
    return 大


def 职缺():
    j = load("live/jobs.json", {})
    if not j:
        return {}, {}
    大, 数 = {}, {}
    for cc, L in j["by"].items():
        if len(L) >= 3 and re.fullmatch("[A-Z]{2}", cc):
            数[cc] = len(L)
            大["d-job-%s.js" % cc] = 写("d-job-%s.js" % cc, "job_" + cc, L)
    大["d-job-far.js"] = 写("d-job-far.js", "job_far", j["far"])
    return 大, {"n": 数, "far": len(j["far"]), "updated": j["updated"], "times": j["times"]}


def 电脑():
    pc = load("pc.json", {})
    同款, 出 = {}, []
    for x in pc.get("list", []):
        if x["m"]:
            同款.setdefault(x["m"], []).append(x)
    for x in pc.get("list", []):
        y = {k: v for k, v in x.items() if v and k != "m"}
        y["n"] = 短名(x["n"])
        别 = sorted((z["p"], z["s"], z["u"]) for z in 同款.get(x["m"], []) if z["s"] != x["s"] and not z["x"])
        if 别:
            y["alt"] = 别[0]
        出.append(y)
    return {"updated": pc.get("updated", ""), "shops": pc.get("shops", {}), "list": 出, "best": pc.get("best", {})}


def 电玩():
    """电脑游戏分平台、我的世界。简介有中文就用中文。"""
    Z, 店, m = load("zh.json", {}), load("live/pcshop.json", {}), load("live/mc.json", {})
    中 = lambda k: (Z.get(k) or {}).get("z") or ""
    x = 店.get("xbox") or {}
    L = [dict(a, d=中("xb:" + a["i"]) or a.get("d", "")) for a in x.get("list", [])]
    大 = {"d-shop.js": 写("d-shop.js", "shop", {"times": 店.get("times", {}), "deals": 店.get("deals", {})}), "d-xbox.js": 写("d-xbox.js", "xbox", {"times": 店.get("times", {}), "list": L, "new": x.get("new", [])})}
    大["d-mc.js"] = 写("d-mc.js", "mc", {"updated": m.get("updated", ""), "ver": m.get("ver", []), "load": m.get("load", {}), "app": m.get("app", []), "name": m.get("name", {}), "zh": {k: 中("mc:" + k) for k in m.get("desc", {}) if 中("mc:" + k)},
                                         "be": [dict(a, d=中("mc:" + a["r"]) or a["d"]) for a in m.get("be", [])]})
    return 大, {**店.get("times", {}), "我的世界": m.get("updated", "")}


缺写 = "来源没写"


def _修规格(s, 年):
    """来源没填的资料它也画叉。二〇一七年后的车不会没有安全气囊：整组都是叉的，写「来源没写」，不写「没有」。"""
    出, 全空 = [], False
    for 大, 行 in s or []:
        if not 行:                                                     # 并表时别的款式才有的大项，这一款是空的
            continue
        if len(大) > 60 and "over 5 years" in 大:                       # 来源估的五年养车费，标题里混着一大段说明
            共 = re.search(r"RM ([\d,.]+)", 大)
            大, 行 = "Five Years", ([["Five Total", "RM " + 共.group(1).rstrip(".")]] if 共 else []) + [[k, "RM " + v if v[:1].isdigit() else v] for k, v in 行 if v != "0.00" and k not in ("Road Tax", "Insurance")]      # 表里是第一年的，标题里是五年的
        if 年 >= 2017 and 大 == "Safety" and ["Airbags", "没有"] in 行:
            全空 = not any(v == "有" for _, v in 行)
            行 = [[k, 缺写 if v == "没有" and (全空 or k == "Airbags") else v] for k, v in 行]
        elif 年 >= 2017 and 大 == "Convenience" and 全空 and not any(v == "有" for _, v in 行):
            行 = [[k, 缺写 if v == "没有" else v] for k, v in 行]
        行 = [[k, "没有" if v in ("No", "None") else v] for k, v in 行 if not v.startswith("View Full Report")]
        if 行:
            出.append([大, 行])
    return 出


def 车们():
    """新车按牌子分份；历代的款式每一款一份，点到才读；二手车一份；登记和油价一份。"""
    import cars, ucars
    总, 统 = load("cars/index.json", {}), load("car_stat.json", {})
    手, 名册 = load("live/ucars.json", {}), load("car_names.json", {}).get("brands", {})
    售 = {}
    for i, x in enumerate(sorted(统.get("list", []), key=lambda x: -x[5][-1]), 1):
        if x[2] and x[3]:
            前 = 售.get((x[2], x[3]))                              # 同一款有两种写法（Chery Jaecoo J7、Jaecoo J7）就加起来
            月 = [a + b for a, b in zip(前[3], x[5])] if 前 else x[5]
            售[(x[2], x[3])] = [月[-1], sum(月[-12:]), 前[2] if 前 else i, 月, 前[4] if 前 else x[6]]
    二手数 = {}
    for x in 手.get("list", []):
        if x.get("k"):
            二手数[(x["b"], x["k"])] = 二手数.get((x["b"], x["k"]), 0) + 1
    大, 牌们, 款们 = {}, [], []
    文夹 = os.path.join(ROOT, "site", "car")
    os.makedirs(文夹, exist_ok=True)
    去头 = lambda n, *头: re.sub(r"^\W+", "", re.sub(r"^(?:%s)\s+" % "|".join(re.escape(h) for h in 头 if h), "", n, flags=re.I)) or n
    for b in sorted(总.get("brands", {})):
        d = load("cars/%s.json" % b, {})
        if not d.get("models"):
            continue
        名 = (名册.get(b) or {}).get("n") or d["n"]
        份 = {}
        for m, x in d["models"].items():
            式 = [v for v in x.get("v") or [] if v.get("n")]
            for v in 式:
                v["n"] = re.sub(r"\s*\(?20\d\d\)?$", "", v["n"])
                v["y"] = v.get("y") or int((re.findall(r"20\d\d", v["v"]) or [0])[-1])
            款名 = 去头(x["n"], 名, d["n"], b.replace("-", " "))
            k = ucars.基(m)
            销 = 售.get((b, k)) or [0, 0, 0, [], []]
            末 = max([v["y"] for v in 式] or [0])
            卖 = 末 >= now().year - 1 or (末 >= now().year - 4 and 销[0] >= 20)           # 跟 car.js 的 在卖 一样
            晚 = {}
            for v in 式:
                晚[v["n"]] = max(晚.get(v["n"], 0), v["y"])
            for v in 式:
                v["现"] = 1 if 卖 and v["y"] >= 末 - 1 and 晚[v["n"]] == v["y"] else 0
            式.sort(key=lambda v: (-v["现"], 0 if v["现"] else -v["y"], v["p"] or 9e9))
            主 = [v for v in 式 if v["现"]] or [v for v in 式 if v["y"] == 末]
            主号, 现 = {id(v) for v in 主}, [v["p"] for v in 主 if v["p"]] or [x["p"]]
            规 = [_修规格(v.get("s"), v["y"]) for v in 式]
            找 = lambda s, 大, 小: next((v for a, 行 in s for k, v in 行 if a == 大 and k == 小), "")
            能 = ""
            for v, s in zip(式, 规):
                if id(v) in 主号:
                    f = 找(s, "Powertrain", "Fuel").lower() or ("electric" if 找(s, "Powertrain", "Motor Horsepower") else "")
                    c = "插" if "plug" in f else "混" if "hybrid" in f else "柴" if "diesel" in f else "电" if "electric" in f else "油" if f else ""
                    能 += c if c not in 能 else ""
            座 = max([int(a) for v, s in zip(式, 规) if id(v) in 主号 for a in re.findall(r"^\d+", 找(s, "Dimensions", "Seats"))] or [0])
            色 = []
            for v in 式:
                for c in v.get("c") or []:
                    if id(v) in 主号 and c not in 色:
                        色.append(c)
            旧 = load("cars_old/%s/%s.json" % (b, m), {"v": [], "t": []})
            老, 老规 = [], []
            有 = {v["v"] for v in 式}
            for v, r in zip(旧["v"], cars.拆表(旧["t"], len(旧["v"]))):
                if v[1] and v[0] not in 有 and r:
                    年 = int((re.findall(r"(?:19|20)\d\d$", v[0]) or re.findall(r"(?:19|20)\d\d", v[1]) or [0])[-1])
                    老.append([v[0], re.sub(r"\s+\(?20\d\d\)?$", "", 去头(去头(v[1], 名, d["n"], b.replace("-", " ")), 款名)), v[2], 年, v[3]]); 老规.append(_修规格(r, 年))
            if 老:
                f = "car/%s~%s.js" % (b, m)
                大[f] = 写(f, "caro_%s" % re.sub(r"\W", "_", b + "~" + m), {"v": 老, "t": cars.合表(老规)})
            份[m] = {"n": 款名, "im": x.get("im2") or x.get("im") or "", "r": x.get("r") or [], "at": x.get("at", ""), "ty": x.get("t", ""), "k": k, "v": [[v["v"], 去头(去头(v["n"], 名, d["n"], b.replace("-", " ")), 款名), v["p"], v["y"], v["现"]] for v in 式], "t": cars.合表(规), "c": 色[:24], "s": 销, "u": 二手数.get((b, k), 0),
                     "o": sorted({v[3] for v in 老 if v[3]}, reverse=True)}
            款们.append([b, m, 款名, min(现), max(现), x.get("t", ""), 能, x.get("im", ""), 末, len(主), 销[0], 销[1], 二手数.get((b, k), 0), 座])
        大["d-car-%s.js" % b] = 写("d-car-%s.js" % b, "car_" + b.replace("-", "_"), 份)
        牌们.append([b, 名, len(份), sum(r[11] for r in {(q[0], ucars.基(q[1])): q for q in 款们 if q[0] == b}.values())])
    大["d-car.js"] = 写("d-car.js", "car", {"at": 总.get("updated", ""), "b": 牌们, "m": 款们, "mon": 统.get("months", [])})
    # 二手车：一辆一行，牌子车款另外放一张表
    牌号, 款号, 牌表, 款表, 行 = {}, {}, [], [], []
    for x in 手.get("list", []):
        if not x.get("p") and x["s"] != "l":
            continue
        b, k = x["b"], x.get("k", "")
        if b not in 牌号:
            牌号[b] = len(牌表); 牌表.append([b, (名册.get(b) or {}).get("n") or b])
        if (b, k) not in 款号:
            款号[(b, k)] = len(款表); 款表.append([牌号[b], k, x.get("m", "")])
        r = [x["n"], 款号[(b, k)], x.get("y", 0), x.get("km", 0), x.get("p", 0), x.get("l", ""), x["s"], x["u"][1:], x.get("im", "")[1:], x.get("t", 0), x.get("own", 0), x.get("o", 0), x.get("tr", ""), x.get("cc", 0), x.get("f", ""), x.get("co", ""), x.get("r", 0)]
        while r and not r[-1]:
            r.pop()
        行.append(r)
    大["d-ucar.js"] = 写("d-ucar.js", "ucar", {"times": 手.get("times", {}), "b": 牌表, "k": 款表, "L": 行, "kc": (手.get("carro") or {}).get("by", {}), "ka": (手.get("carro") or {}).get("all", 0)})
    油 = load("fuel.json", {})
    大["d-carstat.js"] = 写("d-carstat.js", "carstat", dict(统, oil=油.get("list", [])[:53], oilat=油.get("updated", "")))
    return 大, {"新车": 总.get("updated", ""), **{k + "（二手车）": v for k, v in 手.get("times", {}).items()}, "汽车登记（政府）": (统.get("months") or [""])[-1], "油价": 油.get("updated", "")}


def 看的():
    """漫画小说每天更新的。日文、英文书名有翻好的就附上。"""
    r, 译 = load("live/reads.json", {}), load("tr/titles.json", {})
    加 = lambda L, i: [x + [""] * (i - len(x)) + [译.get(x[0]) or ""] if 译.get(x[0]) else x for x in L]
    return {"d-read.js": 写("d-read.js", "read", {"times": r.get("times", {}), "wt": r.get("wt", {}), "mirror": r.get("mirror", {}), "syo": 加(r.get("syo", []), 5), "se": r.get("se", [])})}, r.get("times", {})


def 降(L, n):
    def 幅(x):
        真 = (x["b"] - x["p"]) / x["b"] if x.get("b", 0) > x["p"] else 0
        标 = (x["o"] - x["p"]) / x["o"] if x.get("o", 0) > x["p"] and not x.get("b", 0) else 0
        return (真 > 0, 真, 标)
    c = [x for x in L if not x.get("x") and not x.get("us") and not x.get("used") and x["p"] >= 200 and 幅(x)[1] + 幅(x)[2] > 0.05]
    return [{k: x[k] for k in ("id", "n", "p", "o", "b", "bd", "im", "u", "s") if x.get(k)} for x in sorted(c, key=幅, reverse=True)[:n]]


def run():
    (小, 主, 分), pc, m = github(), 电脑(), load("models.json", {})
    件, ph, tv, 游, 书, 外 = (load(f, {}) for f in ("parts.json", "phone.json", "media.json", "games.json", "books.json", "gear.json"))
    番号 = load("bangumi.json", {})
    for k, x in tv.get("items", {}).items():         # 番组计划的编号，用来直接开 Kazumi 里的那一部
        if k[0] == "a" and (番号.get(x.get("o") or "") or {}).get("id"):
            x["bg"] = 番号[x["o"]]["id"]
    for x in tv.get("items", {}).values():          # 马来西亚打不开的平台不放
        x["w"] = [a for a in x.get("w", []) if a[0] not in ("Bilibili", "Tubi")]
    手 = [{k: v for k, v in x.items() if v and k != "c"} for x in ph.get("list", [])]
    I, 影 = tv.get("items", {}), tv.get("lists", {})
    取 = lambda ks: {k: I[k] for k in ks if k in I}
    番 = 影.get("anime_week", [])
    A, S = 游.get("apps", {}), 游.get("steam", {})
    首 = {"cinema": 影.get("cinema", [])[:14], "week": 番, "items": 取([a[0] for a in 影.get("cinema", [])[:14]] + [a[0] for a in 番]),
         "nf": [], "steam": S.get("hot", [])[:12], "apps": {str(a): A[str(a)] for a in S.get("hot", [])[:12] if str(a) in A}, "epic": 游.get("epic", []), "drop": 降(pc["list"] + 手, 8)}
    职大, 职况 = 职缺()
    玩大, 玩时 = 电玩()
    读大, 读时 = 看的()
    车大, 车时 = 车们()
    灾大, 灾时 = build_live.天灾们(写)
    首["dz"] = getattr(build_live.天灾们, "急", {})
    动大, 动时 = build_live.运动们(写)
    热大, 台数 = 热榜们()                                    # 每个 App 有几条：没有的就不给点进去看空白页
    二 = load("live/used.json", {"by": {}, "times": {}})
    my, 几 = load("live/cinema.json", {}).get("my") or {}, {}
    if not my.get("days"):
        my = load("keep/cinema.json", {}).get("my") or {}
    for S in ((my.get("show") or {}).get((my.get("days") or [""])[0]) or {}).values():
        for k in S:
            几[k] = 几.get(k, 0) + 1
    首["cine"] = [[k, my["films"][k].get("zh") or my["films"][k]["n"], my["films"][k].get("im", ""), "%d 家戏院在放" % n] for k, n in sorted(几.items(), key=lambda a: -a[1])[:16]]
    游["awards"] = load("game_awards.json", {})
    时 = {"GitHub 榜": 主["updated"], "吃瓜和热榜": load("live/gossip.json", {}).get("updated", ""), "找工作": 职况.get("updated", ""), **{k + "（二手）": v for k, v in 二["times"].items()}, **pc["shops"], **{k + "（配件）": v for k, v in 件.get("shops", {}).items()}, **{k + "（手机）": v for k, v in ph.get("shops", {}).items()}, **{k + "（外设）": v for k, v in 外.get("shops", {}).items()},
         **tv.get("times", {}), **游.get("times", {}), **玩时, **读时, **车时, **灾时, **动时, **书.get("times", {}), "本地模型": m.get("updated", "")}
    大 = {"data.js": 写("data.js", None, {"built": now().strftime("%Y-%m-%d %H:%M"), "gh": 小, "ai": {"updated": m.get("updated", ""), "list": m.get("list", []), "picks": load("model_picks.json", [])}, "home": 首, "appn": 台数, "papern": {cc: sum(1 for x in L if (load("live/papers.json", {}).get("by", {}).get(cc) or {}).get(x[0])) for cc, L in load("papers.json", {}).items() if not cc.startswith("STAR")}, "times": 时, "jobs": 职况, "cinecc": sorted({c for c, L in (load("live/cinema.json", {}).get("osm") or {}).items() if L} | ({"MY"} if load("live/cinema.json", {}).get("my") else set())), "partcc": [c for c, v in load("live/parts_region.json", {}).items() if c != "MY" and len(v["list"]) > 150]}),
         "d-gh.js": 写("d-gh.js", "ghm", 主), "d-ghc.js": 写("d-ghc.js", "ghc", 分), "d-used.js": 写("d-used.js", "used", 二),
         "d-pc.js": 写("d-pc.js", "pc", pc), "d-ph.js": 写("d-ph.js", "ph", {"updated": ph.get("updated", ""), "shops": ph.get("shops", {}), "list": 手, "best": ph.get("best", []), "brands": ph.get("brands", [])}),
         "d-tv.js": 写("d-tv.js", "tv", {k: tv.get(k, {}) for k in ("items", "lists", "times", "nf_week")}), "d-game.js": 写("d-game.js", "game", 游), "d-book.js": 写("d-book.js", "book", 书), "d-gear.js": 写("d-gear.js", "gear", 外)}
    大.update(热大); 大.update(职大); 大.update(玩大); 大.update(读大); 大.update(车大); 大.update(灾大); 大.update(动大)
    台 = {}
    for x in load("live/tvplat.json", {}).get("list", []):
        台.setdefault(x["p"], []).append({k: v for k, v in x.items() if k not in ("p", "w")})
    大["d-tvp.js"] = 写("d-tvp.js", "tvp", dict(sorted(台.items(), key=lambda a: -len(a[1]))))
    蒸 = load("live/steam.json", {})
    蒸单 = [dict({k: v for k, v in x.items() if k not in ("d", "no")}, a=int(a)) for a, x in sorted(蒸.get("list", {}).items(), key=lambda q: q[1]["no"]) if x.get("p")]
    大["d-steam.js"] = 写("d-steam.js", "steam", {"updated": 蒸.get("updated", ""), "list": 蒸单})

    def 小档(名, 物):                                       # 给弹窗和手机通知用的小份：只有编号和价钱
        with open(os.path.join(ROOT, "site", 名), "w", encoding="utf-8") as f:
            json.dump(物, f, ensure_ascii=False, separators=(",", ":"))
    价们 = {x["id"]: x["p"] for x in pc["list"] + 件.get("list", []) + [y for v in load("live/parts_region.json", {}).values() for y in v.get("list", [])] + 手 + 外.get("gear", []) + 外.get("mob", []) if x.get("p") and not x.get("x")}
    价们.update({"s%s" % x["a"]: x["p"] for x in 蒸单})
    小档("prices.json", 价们)
    小档("steam.json", {str(x["a"]): [x["n"], x["p"], x["off"], x.get("low", 0), x["st"], i] for i, x in enumerate(蒸单, 1)})
    热我, 译 = load("live/hot.json", {}).get("MY", {}), load("tr/titles.json", {})      # 手机通知用的几句话
    今 = today()
    新片 = [f.get("zh") or f["n"] for f in (my.get("films") or {}).values() if (f.get("d") or "") > (now() - dt.timedelta(days=7)).strftime("%Y-%m-%d")][:3]
    句 = [x for x in ("热搜：" + "；".join((译.get(x[3]) or x[3] or x[0])[:26] for x in (热我.get("g") or [])[:2]) if 热我.get("g") else "", "新片：" + "、".join(新片) if 新片 else "",
                    "Steam 史低：" + "、".join(x["n"][:16] + " RM%g" % x["p"] for x in [y for y in 蒸单 if y.get("low")][:2]) if any(y.get("low") for y in 蒸单) else "", "降价：" + "、".join("%s RM%g" % (x["n"][:18], x["p"]) for x in 首["drop"][:1]) if 首["drop"] else "") if x]
    小档("brief.json", {"t": ("早安" if now().hour < 12 else "晚上好") + "，%d 月 %d 日的重点" % (now().month, now().day), "l": 句, "d": 今})
    影大 = 戏院们()
    大.update(影大)
    if 件:
        import parts
        区件 = load("live/parts_region.json", {})
        多 = 区件.get("MY", {})                                 # 马来西亚多的那一家，并进同一份
        件 = dict(件, list=件["list"] + 多.get("list", []), shops={**件["shops"], **多.get("shops", {})})
        for cc, v in 区件.items():
            if cc != "MY" and len(v["list"]) > 150:
                大["parts-%s.js" % cc] = 写("parts-%s.js" % cc, "parts_" + cc, v)
        大["parts.js"] = 写("parts.js", "parts", {"updated": 件["updated"], "shops": 件["shops"], "cats": 件["cats"], "list": [{k: v for k, v in x.items() if v} for x in 件["list"]],
                                              "gpu": {k: list(v) for k, v in parts.显卡表.items()}, "cpu": {k: list(v[:2]) for k, v in parts.处理器表.items()}})
    少 = {"data.js": 15, "d-gh.js": 100, "d-gossip.js": 60, "d-news-MY.js": 60, "d-news-WW.js": 40, "d-hot-MY.js": 60, "d-xhs.js": 30, "d-cine-MY.js": 25, "d-tv.js": 60, "d-tvp.js": 80, "d-game.js": 120, "d-steam.js": 40, "d-shop.js": 30, "d-xbox.js": 60, "d-mc.js": 40, "d-read.js": 40, "d-pc.js": 100, "d-ph.js": 40, "d-gear.js": 100, "parts.js": 120, "d-book.js": 80, "d-used.js": 5, "d-job-MY.js": 60, "d-car.js": 12, "d-car-perodua.js": 30, "d-ucar.js": 150, "d-carstat.js": 25, "d-disaster.js": 6, "d-sport.js": 60, "d-race.js": 40, "d-gold.js": 6}
    空 = ["%s 只有 %s KB" % (k, 大.get(k, 0)) for k, n in 少.items() if (大.get(k) or 0) < n]
    if 空:                                          # 点进去会是空白的，宁可不发布，网站停在上一个好的
        raise RuntimeError("资料不齐，这次不发布：" + "；".join(空))
    版 = now().strftime("%m%d%H%M%S")                 # 每次合成换一个版号：手机桌面上的网页一比就知道有没有新的
    p = os.path.join(ROOT, "site", "index.html")
    with open(p, encoding="utf-8") as f:
        t = f.read()
    t = re.sub(r'(src|href)="((?:data|app|style)\.(?:js|css))(?:\?v=\w*)?"', r'\1="\2?v=%s"' % 版, t)
    t = re.sub(r'window\.V="\w*"', 'window.V="%s"' % 版, t)
    with open(p + ".tmp", "w", encoding="utf-8") as f:
        f.write(t)
    os.replace(p + ".tmp", p)
    with open(os.path.join(ROOT, "site", "version.json"), "w", encoding="utf-8") as f:
        json.dump({"v": 版}, f)
    总 = sum(大.values())
    print("网页资料：%d 份，共 %d KB；最大的：" % (len(大), 总), dict(sorted(大.items(), key=lambda a: -a[1])[:14]), "GitHub 项目", len(主["repos"]), "+", len(分["repos"]), "电脑", len(pc["list"]))


if __name__ == "__main__":
    run()
