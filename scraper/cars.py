"""马来西亚的新车：CarBase.my（paultan 旗下，读取规则准读）上全部牌子、还在卖的全部车款和每一款的全部规格。
一星期更新一次：牌子页每次都读；款式页只读新的、价钱变过的、或超过三十天没看的，所以平时很快。
卖得最多：政府公开资料 data.gov.my 每一辆新登记的车（CC BY 4.0），一个月更新一次。油价也是政府公开的，一星期一次。"""
import collections, concurrent.futures as F, csv, difflib, io, json, os, re, sys, time, urllib.parse
from common import *

站 = "https://www.carbase.my/"
路 = os.path.join(DATA, "cars")
代 = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
净 = lambda h: re.sub(r"\s+", " ", text(re.sub(r"<(script|style|svg)\b.*?</\1>|<!--.*?-->", "", h, flags=re.S))).strip()


def 目录():
    """全部牌子 → 车款 → 世代 → [款式-年份]"""
    树 = {}
    for u in re.findall(r"<loc>https://www\.carbase\.my/([^<]+)</loc>", get(站 + "sitemap.xml", timeout=90)):
        p = [x for x in urllib.parse.unquote(u).split("/") if x]
        if not all(re.fullmatch(r"[a-z0-9-]+" if i < 2 else r"[\w.+:,()&'-]+", x) and ".." not in x for i, x in enumerate(p)):      # 要拿来当档名和代号，只收干净的
            continue
        if p and p[0] not in ("compare", "loan-calculator", "news"):
            牌 = 树.setdefault(p[0], {})
            if len(p) > 1:
                款 = 牌.setdefault(p[1], {})
                if len(p) > 2 and p[2] not in ("generations",):
                    代 = 款.setdefault(p[2], [])
                    if len(p) > 3:
                        代.append(p[3])
    return 树


def 数(s):
    m = re.search(r"[\d,]+(?:\.\d+)?", s or "")
    return round(float(m.group(0).replace(",", ""))) if m else 0


def 页资料(t):
    """页里给搜索引擎看的结构化资料。"""
    出 = []
    for x in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', t, re.S):
        try:
            出.append(json.loads(re.sub(r"[\x00-\x1f]+", " ", x)))
        except ValueError:
            pass
    return 出


def 牌页(b):
    """这个牌子现在卖的车款：[{m, n, p, im, t, f}]"""
    t, 出 = get(站 + b, timeout=60), {}
    def 找(o):
        if isinstance(o, dict):
            if o.get("@type") in ("Vehicle", "VehicleModel", "Car") and o.get("url") and isinstance(o.get("offers"), dict) and o["offers"].get("price"):
                u = o["url"].split("carbase.my/")[-1].strip("/").split("/")
                if len(u) == 2 and u[0] == b:
                    出[u[1]] = {"m": u[1], "n": text(o["name"]), "p": round(float(o["offers"]["price"] or 0)), "im": o.get("image") if isinstance(o.get("image"), str) else "", "t": str(o.get("bodyType") or "").split("/")[-1], "f": str(o.get("fuelType") or "")}
            for v in o.values():
                找(v)
        elif isinstance(o, list):
            for v in o:
                找(v)
    for o in 页资料(t):
        找(o)
    m = re.search(r"<h1[^>]*>(.*?)</h1>", t, re.S)
    return re.sub(r"\s+(Cars?|Malaysia).*$", "", text(m.group(1))) if m else b.replace("-", " ").title(), 出


def 款页(b, m):
    """这一款的款式：[{v: 世代/款式-年份, n: 名字, p: 价钱, y: 年份}]，专家和车主的评分，一张大图。"""
    t = get("%s%s/%s" % (站, b, m), timeout=60)
    图, 价 = "", []
    for o in 页资料(t):
        if isinstance(o, dict) and o.get("@type") in ("VehicleModel", "Product", "Car"):
            图 = o.get("image") if isinstance(o.get("image"), str) else 图
            for g in o.get("generations") or []:
                for x in g.get("variants") or []:
                    年 = str(x.get("vehicleModelDate") or "")[:4]
                    价.append([代(text(x.get("name")) + 年), text(x.get("name")), 年, round(float((x.get("offers") or {}).get("price") or 0))])
    址 = []
    for u in re.findall(r'href="(?:https://(?:www\.)?carbase\.my)?/%s/%s/([^"/#?]+/[^"/#?]+)"' % (re.escape(b), re.escape(m)), t):
        u = urllib.parse.unquote(u)
        if u not in 址 and u.split("/")[1] not in ("exterior", "interior", "owner-reviews", "user-review", "news", "videos", "gallery"):
            址.append(u)
    式, 剩 = {}, list(价)
    def 配(法):
        for u in 址:
            中 = [x for x in 剩 if u not in 式 and 法(x, u.split("/")[1])]
            if 中:
                x = min(中, key=lambda x: len(x[0])); 剩.remove(x); 式[u] = {"v": u, "n": x[1], "p": x[3], "y": int(x[2] or 0)}
    配(lambda x, s: x[0].endswith(代(s)))                                              # 网址最后一段就是款式名加年份
    配(lambda x, s: x[2] and x[0][:-4].endswith(代(s)))                                         # 有的网址没写年份
    配(lambda x, s: x[2] and x[0][:-4].endswith(代(re.sub(r"-20\d\d$", "", s))))        # 名字一样，网址写的是另一个年份
    配(lambda x, s: x[2] and s.endswith("-" + x[2]) and sum(y[2] == x[2] for y in 剩) == 1)      # 款式改过名：那一年只剩这一个，就是它
    空 = [u for u in 址 if u not in 式]
    if 剩 and len(空) == len(剩):                                                       # 剩下的刚好一样多：挑最像的配
        for u in 空:
            x = max(剩, key=lambda x: difflib.SequenceMatcher(None, x[0], 代(u.split("/")[1])).ratio()); 剩.remove(x)
            式[u] = {"v": u, "n": x[1], "p": x[3], "y": int(x[2] or 0)}
    分 = dict((b2, float(a)) for a, b2 in re.findall(r"\(\s*([\d.]+)\s*/\s*5\s*\)\s*(expert|owner) rating", 净(t)))
    return {"im": 图, "r": [分.get("expert", 0), 分.get("owner", 0)], "v": list(式.values()), "少": len(价) - len(式)}


热门先 = ("perodua", "proton", "honda", "toyota", "nissan", "mazda", "mitsubishi", "bmw", "mercedes-benz", "volkswagen", "hyundai", "kia", "ford", "peugeot", "isuzu", "suzuki", "volvo", "audi", "lexus", "mini", "subaru", "land-rover", "porsche")
def 款式页(b, m, u):
    """一个款式自己的页：名字、半岛价、图、规格、颜色。"""
    t = get(站 + urllib.parse.quote("%s/%s/%s" % (b, m, u), safe="/:+,()&!'"), timeout=60)
    车 = next((o for o in 页资料(t) if isinstance(o, dict) and o.get("@type") == "Vehicle" and o.get("name")), {})
    s, c = 规格(t)
    return {"n": text(车.get("name")) or u.split("/")[1].replace("-", " "), "p": max([数(v) for a, 行 in s if a == "Price" for k, v in 行 if k == "Peninsular"] or [0]), "im": 车.get("image") if isinstance(车.get("image"), str) else "", "s": s, "c": c}


不要 = {"Notes", "Service Intervals"}


def 规格(t):
    """一款的全部规格：[[大项, [[小项, 内容], …]], …]。照它网页上的表格读，不猜；打勾写「有」，打叉写「没有」。颜色带色码。"""
    出, 色 = [], []
    for 段 in re.findall(r"<table\b[^>]*>(.*?)</table>", t, re.S):
        头 = re.search(r"<thead>(.*?)</thead>", 段, re.S)
        名 = 净(头.group(1)) if 头 else ""
        if "color-title" in 段:
            外 = [[text(n), c] for c, n in re.findall(r'data-color-code="([^"]*)"[^>]*>([^<]+)', 段)]
            if 外 and not 色:
                色 = 外
            continue
        行 = []
        for 题, 值 in re.findall(r'<td class="table-title"[^>]*>(.*?)</td>\s*<td class="table-value[^"]*"[^>]*>(.*?)</td>', 段, re.S):
            题, 文 = 净(题), 净(值)
            if not 文:
                文 = "有" if "fa-check" in 值 else "没有" if "fa-times" in 值 else ""
            if 题 and 文 and 文 not in ("-", "Not Tested"):
                行.append([题[:60], 文[:240]])
        if 行 and 名 and 名 not in 不要:
            出.append([名, 行])
    # 价钱、选配、保险路税那几张表没有同样的写法，用标题找
    for 名, 尾 in (("Price", 1), ("Options", 1), ("Annual Costs", 1), ("Warranty", 1)):
        m = re.search(r">\s*%s\s*</(?:h[2-5]|th|div|strong|b|p)>(.*?)</table>" % re.escape(名), t, re.S)
        行 = []
        for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", m.group(1), re.S) if m else []:
            格 = [净(x) for x in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, re.S)]
            for k in range(0, len(格) - 1, 2):                    # 一行有两组：半岛、浮罗交怡、沙巴……
                if 格[k] and 格[k + 1] not in ("", "-"):
                    行.append([格[k][:80], re.sub(r"\s*\[Renew\]", "", 格[k + 1])[:120]])
        if 行 and 名 not in [a for a, _ in 出]:
            出.insert(0, [名, 行[:40]])
    return 出, 色


def 新车(最多秒=1500, 停=0.9):
    """牌子 → 车款 → 款式 → 规格。每个牌子一个档，读一个存一个，中途停了下次接着来。"""
    起, 树 = time.time(), 目录()
    os.makedirs(路, exist_ok=True)
    总, 牌们 = {}, sorted(树, key=lambda b: (热门先.index(b) if b in 热门先 else 99, b))
    旧总 = load("cars/index.json", {}).get("brands", {})
    for b in 牌们:
        旧 = load("cars/%s.json" % b, {})
        if time.time() - 起 > 最多秒:
            if b in 旧总:
                总[b] = 旧总[b]
            continue
        try:
            名, 车 = 牌页(b); time.sleep(停)
            if not 车 and 旧.get("models"):
                raise ValueError("页面上一款都没有")
        except Exception as e:
            print("  车", b, "没读到：", str(e)[:60])
            if b in 旧总:
                总[b] = 旧总[b]
            continue
        册 = {}
        for m, x in 车.items():
            旧款 = (旧.get("models") or {}).get(m) or {}
            有式 = {v["v"] for v in 旧款.get("v") or [] if v.get("s")}
            另代 = [g + "/" + s for g, L in 树[b].get(m, {}).items() for s in L if s.endswith("-%d" % now().year)]      # 两代同时在卖的，那一页只列新的一代
            新鲜 = 旧款.get("p") == x["p"] and (not 旧款.get("v") or all(u in 有式 or u.split("/")[0] in 旧款.get("g", []) for u in 另代)) and 旧款.get("at", "") > (now() - dt.timedelta(days=30)).strftime("%Y-%m-%d") and 旧款.get("v") and all(v.get("s") for v in 旧款["v"])
            if 新鲜 or time.time() - 起 > 最多秒:
                if 旧款.get("v"):                                  # 时间到了还没读过的，下次再读，不放空壳
                    册[m] = dict(旧款, **x)
                continue
            try:
                页 = 款页(b, m); time.sleep(停)
                if 页["少"] > 0:
                    print("  车", b, m, "有", 页["少"], "个款式对不上网址")
            except Exception as e:
                print("  车", b, m, "没读到：", str(e)[:60])
                if 旧款.get("v"):
                    册[m] = dict(旧款, **x)
                continue
            for v in 页["v"]:
                旧式 = next((o for o in 旧款.get("v") or [] if o["v"] == v["v"] and o.get("s")), None)
                if 旧式:
                    v["s"], v["c"] = 旧式["s"], 旧式.get("c", [])
                if 旧式 and (旧式.get("p") == v["p"] or time.time() - 起 > 最多秒 + 60):
                    continue
                try:
                    v["s"], v["c"] = 规格(get(站 + urllib.parse.quote("%s/%s/%s" % (b, m, v["v"]), safe="/:+,()&!'"), timeout=60)); time.sleep(停)
                except Exception as e:
                    print("  车", b, m, v["v"], "没读到：", str(e)[:60])
            代们 = sorted({v["v"].split("/")[0] for v in 页["v"]})
            for u in 另代:
                if u.split("/")[0] in 代们 or not 页["v"]:
                    continue
                前 = next((o for o in 旧款.get("v") or [] if o["v"] == u and o.get("s")), None)
                try:
                    if not 前:
                        q = 款式页(b, m, u); time.sleep(停)
                        前 = {"v": u, "n": q["n"], "p": q["p"], "y": now().year, "s": q["s"], "c": q["c"]}
                    页["v"].append(前)
                except Exception as e:
                    print("  车", b, m, u, "没读到：", str(e)[:60])
            册[m] = dict(x, g=代们, im2=页["im"], r=页["r"], v=页["v"], at=today() if 页["少"] <= 0 and all(v.get("s") for v in 页["v"]) else "")
        史 = {m: {g: L for g, L in d.items() if L} for m, d in 树[b].items()}
        save("cars/%s.json" % b, {"b": b, "n": 名, "models": 册, "old": 史})
        总[b] = {"n": 名, "m": len(册), "v": sum(len(x.get("v") or []) for x in 册.values()), "old": len(史)}
        save("cars/index.json", {"updated": now().strftime("%Y-%m-%d %H:%M"), "full": load("cars/index.json", {}).get("full", ""), "brands": dict(旧总, **总)})
        print("车", 名, len(册), "款", 总[b]["v"], "个款式", round(time.time() - 起), "秒", flush=True)
    if time.time() - 起 <= 最多秒:                        # 全部牌子都看过一遍才算这星期做完
        save("cars/index.json", dict(load("cars/index.json", {}), full=today()))


def 合表(L):
    """几个款式的规格并成一张表：[[大项, [[小项, 内容 或 [每个款式的内容]], …]], …]。全部一样就只写一次，省很多地方。"""
    序, 表 = [], {}
    for i, s in enumerate(L):
        for 大, 行 in s or []:
            if 大 not in 表:
                表[大] = {}; 序.append(大)
            for 小, 值 in 行:
                表[大].setdefault(小, [""] * len(L))[i] = 值
    return [[大, [[小, v[0] if len(set(v)) == 1 else v] for 小, v in 表[大].items()]] for 大 in 序]


def 拆表(表, n):
    """合表 反过来：回每个款式自己的规格。"""
    return [[[大, [[小, v if isinstance(v, str) else v[i]] for 小, v in 行 if (v if isinstance(v, str) else v[i])]] for 大, 行 in 表] for i in range(n)]




def 旧车(最多秒=600, 停=0.9):
    """历代停产的款式，买二手要看。每一个只读一次，以后不用再读；读到哪里存到哪里。"""
    起, 树, 新读 = time.time(), 目录(), 0
    for b in sorted(树, key=lambda b: (热门先.index(b) if b in 热门先 else 99, b)):
        现 = load("cars/%s.json" % b, {}).get("models", {})
        for m, 代们 in 树[b].items():
            有 = {v["v"] for v in (现.get(m) or {}).get("v") or [] if v.get("s")}
            册 = load("cars_old/%s/%s.json" % (b, m), {"v": [], "t": []})
            有 |= {v[0] for v in 册["v"]}
            缺 = [g + "/" + x for g, L in 代们.items() for x in L if g + "/" + x not in 有]
            if not 缺:
                continue
            款, 表 = 册["v"], 拆表(册["t"], len(册["v"]))
            for u in 缺:
                if time.time() - 起 > 最多秒:
                    break
                try:
                    q = 款式页(b, m, u); time.sleep(停)
                    款.append([u, q["n"], q["p"], q["im"]]); 表.append(q["s"]); 新读 += 1
                except Exception as e:
                    print("  旧车", b, m, u, "没读到：", str(e)[:60])
                    if getattr(e, "code", 0) in (404, 410):              # 目录里有、网页没有的，记下来不再问
                        款.append([u, "", 0, ""]); 表.append([])
            save("cars_old/%s/%s.json" % (b, m), {"v": 款, "t": 合表(表)})
            if time.time() - 起 > 最多秒:
                print("旧车：时间到，这次读了", 新读, flush=True); return
        print("旧车", b, "好了，这次共读", 新读, round(time.time() - 起), "秒", flush=True)


def run():
    """一星期看一次有没有新款、有没有变价；平时每次只花几分钟补还没读过的。"""
    上 = load("cars/index.json", {})
    if 上.get("full", "") > (now() - dt.timedelta(days=6)).strftime("%Y-%m-%d"):
        return 旧车(240)
    新车(1200)


if __name__ == "__main__":
    if sys.argv[1:] == ["试"]:
        s, c = 规格(open("/tmp/ready/车/页_var.html", encoding="utf-8").read())
        for a, b in s:
            print("##", a, len(b), b[:4])
        print(c); x = 款页("perodua", "myvi"); print(x["r"], x["im"], x["v"][:3])
    elif sys.argv[1:2] == ["旧"]:
        起 = time.time(); 新车(int((sys.argv[2:] or ["600"])[0]))      # 先把新车没读齐的补完
        旧车(int((sys.argv[2:] or ["600"])[0]) - int(time.time() - 起))
    else:
        新车(int((sys.argv[1:] or ["1500"])[0]))
