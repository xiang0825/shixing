"""戏院：马来西亚每一家都读它自己的官网——GSC、TGV、FST 和十几个小品牌官方买票页上的场次，不用别的网站代替。
官网读不到场次的（没有公开、或要登录），只带到官网。名单和官网在 data/cinemas_my.json（GSC、TGV 的名单直接从官方拿）。
别的地区只有戏院位置和官网（OpenStreetMap）。"""
import concurrent.futures as F, difflib, json, re, sys, time, urllib.parse
from common import *

几天 = 3
今起 = lambda: [(now() + dt.timedelta(days=i)).strftime("%Y-%m-%d") for i in range(几天)]
晚 = lambda s: (int(s[:2]) + (24 if int(s[:2]) < 6 else 0), s[3:5])          # 凌晨的场算当天最晚


# ---------- 片名：各家写法不同，「AVENGERS : DOOMSDAY (E)」「(IMAX) Avengers: Doomsday」要当成同一部 ----------
语标 = {"HINDI": "印地语", "TAMIL": "淡米尔语", "MANDARIN": "华语", "CANTONESE": "粤语", "JAPANESE": "日语", "ENGLISH": "英语", "MALAY": "马来语", "TELUGU": "泰卢固语", "MALAYALAM": "马拉雅拉姆语", "ENG": "英语", "MAN": "华语", "CANTO": "粤语", "JAP": "日语", "BM": "马来语", "THAI": "泰语", "KOREAN": "韩语", "PUNJABI": "旁遮普语"}
版标 = [("IMAX", "IMAX"), ("4DX", "4DX"), ("SCREENX", "ScreenX"), ("ATMOS", "ATMOS"), ("MX4D", "MX4D"), ("3D", "3D"), ("INFINITY", "Infinity"), ("ONYX", "ONYX"), ("LUXE", "LUXE"), ("DOLBY", "Dolby"), ("D-BOX", "D-BOX"), ("DBOX", "D-BOX"), ("BIG", "BIG"), ("FAN", "粉丝场")]


def 归名(s):
    """→ (核心, 好看的名字, 版本们)"""
    s, 版 = re.sub(r"\s+", " ", text(s)).strip(), []

    def 收(m):
        g = (m.group(1) or m.group(2) or "").strip().upper()
        for a, b in 版标:
            if a in g and b not in 版:
                版.append(b)
        for w in re.findall(r"[A-Z]+", g):
            if w in 语标 and 语标[w] not in 版:
                版.append(语标[w])
        return " "
    名 = re.sub(r"\(([^()]*)\)|\[([^\[\]]*)\]", 收, s)
    m = re.match(r"\s*(2D|3D|IMAX|4DX|ATMOS)\s*[-:]?\s+(?=\S)", 名, re.I)
    if m:
        if m.group(1).upper() != "2D":
            版.append({"ATMOS": "ATMOS"}.get(m.group(1).upper(), m.group(1).upper()))
        名 = 名[m.end():]
    名 = re.sub(r"\s+([:;,])", r"\1", re.sub(r"\s+", " ", 名)).strip(" -:;")
    k = 名.lower().replace("&", " and ")
    for a, b in (("three", "3"), ("two", "2"), ("one", "1"), ("four", "4"), ("iii", "3"), ("ii", "2")):
        k = re.sub(r"\b(part|chapter|vol|volume)\s+%s\b" % a, r"\1 " + b, k)
    k = re.sub(r"[\W_]+", "", re.sub(r"^the\s+", "", k))
    return k, 名, 版


class 片库:
    def __init__(我):
        我.片, 我.别, 我.锁 = {}, {}, threading.Lock()

    def 找(我, 名, 料=None):
        with 我.锁:
            return 我._找(名, 料)

    def _找(我, 名, 料=None):
        """回 (代号, 版本们)。没见过的就加进去；写法差一点点的当成同一部，数字不同的不算。"""
        k, 好, 版 = 归名(名)
        if not k:
            return "", 版
        k = {"deadechoes": "de4dechoes", "hak": "haktuntutatautunduk", "dunemessiah": "dunepart3"}.get(k, k)      # 有的官网把片名写短了
        号 = 我.别.get(k)
        if not 号:
            数 = re.findall(r"\d+", k)
            像 = [x for x in difflib.get_close_matches(k, list(我.别), 3, 0.87) if re.findall(r"\d+", x) == 数]
            长 = [x for x in 我.别 if min(len(x), len(k)) >= 9 and (x.startswith(k) or k.startswith(x)) and re.findall(r"\d+", x) == 数]
            号 = 我.别[(像 or 长)[0]] if 像 or 长 else re.sub(r"[^a-z0-9]+", "-", 好.lower()).strip("-")[:50] or k[:50]
            我.别[k] = 号
        f = 我.片.setdefault(号, {"n": 好.title() if 好.isupper() else 好})
        for a, b in (料 or {}).items():
            if b and not f.get(a):
                f[a] = b
        return 号, 版


def 时(s):
    """「10:20 PTG」「7:05AM」「2026-12-26T10:45:00」「0045」→ 24 小时的 HH:MM"""
    s = s.strip()
    m = re.search(r"T(\d\d):(\d\d)", s)
    if m:
        return m.group(1) + ":" + m.group(2)
    if re.fullmatch(r"\d{4}", s):
        return s[:2] + ":" + s[2:]
    m = re.search(r"(\d{1,2})[:.](\d\d)\s*(AM|PM|PTG|PG|TGH|MLM)?", s, re.I)
    if not m:
        return ""
    h, p = int(m.group(1)), (m.group(3) or "").upper()
    if p in ("PM", "PTG", "TGH", "MLM") and h < 12:
        h += 12
    if p in ("AM", "PG") and h == 12:
        h = 0
    return "%02d:%s" % (h % 24, m.group(2))


def 投(u, 物, json格=False):
    d = json.dumps(物).encode() if json格 else urllib.parse.urlencode(物).encode()
    return get_json(u, {"Content-Type": "application/json" if json格 else "application/x-www-form-urlencoded"}, data=d, timeout=40)


州名 = {"PENANG": "Penang", "KUALA LUMPUR": "Wilayah Persekutuan", "PUTRAJAYA": "Wilayah Persekutuan"}
州们 = ("Johor", "Kedah", "Kelantan", "Melaka", "Malacca", "Negeri Sembilan", "Pahang", "Perak", "Perlis", "Penang", "Pulau Pinang", "Sarawak", "Selangor", "Terengganu", "Sabah", "Kuala Lumpur", "Putrajaya")


def 州(址):
    s = next((x for x in 州们 if re.search(r"\b%s\b" % x, 址, re.I)), "")
    return {"Pulau Pinang": "Penang", "Malacca": "Melaka", "Kuala Lumpur": "Wilayah Persekutuan", "Putrajaya": "Wilayah Persekutuan"}.get(s, s)


# ---------- 各家官网 ----------
def GSC(库, 日们):
    """官方买票页用的公开资料：全部戏院和每一天的场次。"""
    L = get_json("https://epaymentapi.gsc.com.my/gsc/epay/GetEpaymentLocations", {"Accept": "application/json"}, timeout=60)["Response"]["Body"]["Locations"]
    院, 活 = {}, []
    for x in L:
        码, 组 = x["CinemaCode"], x.get("HallGroup") or ""
        号 = "g%s%s" % (码, 组)
        名 = re.sub(r"^GSC\s+", "", x["CinemaName"]).strip()
        址 = "https://epaymentwebapp.gsc.com.my/cinemas/showtime-by-cinemas?location=%s%s" % (码, "&hallGroup=" + 组 if 组 else "")
        院[号] = {"id": 号, "ch": "GSC", "n": 名, "a": (x.get("EpaymentName") or "").split(" - ")[0], "st": 州(x.get("Address") or ""), "la": round(float(x["Latitude"] or 0), 4), "lo": round(float(x["Longitude"] or 0), 4), "ok": 1, "w": 址, "src": 1}
        有 = {d["OperationDate"] for d in x.get("ShowDate") or []}
        活 += [(号, 码, 组, d) for d in 日们 if d in 有]

    def 一(a):
        号, 码, 组, d = a
        time.sleep(0.15)
        t = get("https://epaymentapi.gsc.com.my/showtimews/service.asmx/getShowTimesByLocation_ParentChild_V2?locationid=%s&oprndate=%s&hallGroup=%s" % (码, d, 组), timeout=40)
        return 号, d, re.findall(r"<child ([^>]*)>(.*?)</child>", t, re.S)
    演 = {}
    for 号, d, 片们 in 并(一, 活, 4):
        for 头, 内 in 片们:
            g = lambda k, s=头: html.unescape((re.search(r'\b%s="([^"]*)"' % k, s) or [0, ""])[1])
            k, 版 = 库.找(g("title"), {"min": int(g("duration") or 0), "im": g("thumb_big"), "lang0": g("lang"), "r": g("rating"), "g": [x.strip() for x in g("genre").split("/") if x.strip()][:3], "yt": g("trailer_url")})
            for s in re.findall(r"<show ([^>]*)/>", 内):
                种 = g("type", s)
                标 = list(dict.fromkeys(版 + ([] if 种.upper() in ("2D", "") or any(种.upper() in v.upper() for v in 版) else [种])))
                演.setdefault(d, {}).setdefault(号, {}).setdefault(k, []).append([时(g("time", s)), " ".join(标)])
    return 院, 演


体验 = {"deluxe": "", "deluxe-3d": "3D", "imax": "IMAX", "atmos": "ATMOS", "indulge": "Indulge", "beanie": "Beanie", "junior": "Junior", "onyx": "ONYX", "infinity": "Infinity", "infinity-v": "Infinity", "luxe": "LUXE", "family": "Family"}


def TGV(库, 日们):
    """官方网站用的公开资料：戏院、场次、海报、简介、即将上映。"""
    A = "https://api.tgv.com.my/api/"
    院, 快 = {}, []
    def 片料(m):
        e, i = m.get("extdata") or {}, (m.get("extdata") or {}).get("movieinfo") or {}
        图 = next(((a["extdata"].get("fileinfo") or {}).get("fileurl", "") for k in ("poster", "poster-medium", "banner-mobile") for a in m.get("assets") or [] if a.get("assetkey") == k and (a.get("extdata") or {}).get("fileinfo")), "")
        日 = next((str(i[k])[:10] for k in i if re.search("release|opening", k, re.I) and re.match(r"\d{4}-\d\d-\d\d", str(i[k]))), "")
        return {"min": i.get("runtimemins") or 0, "im": 图, "langs": i.get("lang") or "", "r": str(i.get("rating") or ""), "g": (i.get("genre") or [])[:3], "yt": i.get("movieTrailer") or "", "s": text(i.get("synopsis"))[:220], "d": 日, "tu": "https://www.tgv.com.my/movies/details/" + m["itemkey"]}
    号片 = {}
    for m in get_json(A + "movies/v1/movielist/nowselling", timeout=60)["results"]["movies"]:
        号片[m["recid"]] = 库.找(m["name"], 片料(m))
    for m in get_json(A + "movies/v1/movielist/comingsoon", timeout=60)["results"]["movies"]:
        快.append(dict({k: v for k, v in 片料(m).items() if v}, n=归名(m["name"])[1], id=m["itemkey"][:60]))
    活 = []
    for x in 投(A + "cinemas/v1/getcinemas", {"startrowindex": 0, "maxrows": 100}, True)["results"]["cinemas"]:
        c = (x.get("extdata") or {}).get("cinema") or {}
        if x.get("status") != 1 or not c.get("keyword"):
            continue
        号 = "t" + x["itemkey"]
        名 = " ".join(w if w in ("KLCC", "KL", "AU2", "KSL") else w.capitalize() if w.isalpha() else w for w in re.sub(r"\s*\(NEW\)", "", x["name"]).split())
        院[号] = {"id": 号, "ch": "TGV", "n": 名, "a": c.get("addressLocality") or "", "st": 州((c.get("addressRegion") or "") + " " + (c.get("address") or "")), "la": round(float(c.get("latitude") or 0), 4), "lo": round(float(c.get("longitude") or 0), 4), "ok": 1, "w": "https://www.tgv.com.my/cinemas/%s/%s" % (c.get("location") or "all", c["keyword"]), "src": 1}
        活 += [(号, x["itemkey"], d) for d in 日们]

    def 一(a):
        time.sleep(0.15)
        r = 投(A + "boxoffice/v1/moviesession_get", {"businessdate": a[2], "cinemaid": a[1], "includeseatstatus": False}, True)
        return a[0], a[2], ((((r.get("results") or {}).get("businessday") or {}).get("cinemas") or [{}])[0] or {}).get("movies") or []
    演 = {}
    for 号, d, 片们 in 并(一, 活, 4):
        for m in 片们:
            k, 版 = 号片.get(m["movieid"]) or ("", [])
            if not k:
                continue
            for e in m.get("experiences") or []:
                标 = 体验.get(e["experience"], e["experience"].split("-")[0].capitalize())
                for s in e.get("sessions") or []:
                    演.setdefault(d, {}).setdefault(号, {}).setdefault(k, []).append([时(s["showtimemy"]), " ".join(dict.fromkeys(版 + ([标] if 标 else [])))])
    return 院, 演, 快


def 并(f, 活, 几个):
    """一起读，坏一两个没关系；坏太多就当这家没读到。"""
    出, 坏 = [], 0
    with F.ThreadPoolExecutor(几个) as p:
        for q in [p.submit(f, a) for a in 活]:
            try:
                出.append(q.result())
            except Exception as e:
                坏 += 1
                if 坏 == 1:
                    print("  戏院有一页没读到：", str(e)[:80])
    if 活 and 坏 > len(活) * 0.3:
        raise RuntimeError("%d 页里有 %d 页没读到" % (len(活), 坏))
    return 出


def 熊猫(t, 站, 码, 库, 日们):
    """LBK、AE、10Star、Mega、Womei、Bona、Amerin、Blockbuster 用同一种官网：一天一块，片名后面跟着每一场的选座位链接。"""
    点 = [(m.start(), m.group(1)) for m in re.finditer(r'<(?:div|section)[^>]*(?:id="(?:ns_|p-|tab-)?|data-day=")(20\d{6})"', t)]
    演, 模 = {}, ""
    for i, (a, d) in enumerate(点):
        日 = "%s-%s-%s" % (d[:4], d[4:6], d[6:])
        if 日 not in 日们:
            continue
        片 = ""
        for m in re.finditer(r'<a[^>]+href=["\']/Movies/Details[^"\']*["\'][^>]*>(.*?)</a>|href=["\']/Purchase/Showtime\?cinema=(\d+)\s*(?:&amp;|&)showtime=(\d+)\s*["\'][^>]*>(.*?)</a>', t[a:点[i + 1][0] if i + 1 < len(点) else len(t)], re.S | re.I):
            if m.group(3):
                点时 = 时(text(m.group(4)))
                if 片 and 点时 and (not 码 or m.group(2) == 码):
                    k, 版 = 库.找(片)
                    模 = 站 + "/Purchase/Showtime?cinema=%s&showtime=" % m.group(2)
                    演.setdefault(日, {}).setdefault(k, []).append([点时, " ".join(版), m.group(3)])
            else:
                n = text(m.group(1))
                if n and "synopsis" not in n.lower():
                    片 = n
    return 演, 模


def 维斯(t, 站, 码, 库, 日们):
    """Paragon、Grand Cineplex 的官网：片名、日期、每一场的选座位链接。"""
    演 = {}
    for 块 in t.split('class="film-showtimes"')[1:]:
        n = re.search(r'class="film-title"[^>]*>(.*?)</h3>', 块, re.S)
        if not n:
            continue
        k, 版 = 库.找(text(n.group(1)))
        for 号, 内, 刻 in re.findall(r'txtSessionId=(\d+)[^"]*"[^>]*>(.*?)<time datetime="([^"]+)"', 块, re.S):
            日, 点 = 刻[:10], 时(刻)
            if int(点[:2] or 0) < 6:                                    # 凌晨的场算前一天晚上
                日 = (dt.datetime.strptime(日, "%Y-%m-%d") - dt.timedelta(days=1)).strftime("%Y-%m-%d")
            标 = [x for x in re.findall(r'alt="([^"]+)"', 内) if x.upper() not in ("2D", "")]
            if 日 in 日们 and 点:
                演.setdefault(日, {}).setdefault(k, []).append([点, " ".join(dict.fromkeys(版 + 标[:2])), 号])
    return 演, "%s/Ticketing/visSelectTickets.aspx?cinemacode=%s&visLang=1&txtSessionId=" % (站, 码)


def 麦克斯(t, 站, 码, 库, 日们):
    演 = {}
    for i, 块 in enumerate(re.split(r'<div id="day\d+"', t)[1:几天 + 1]):
        for 段 in 块.split("st_calen_movie_info")[1:]:
            n = re.search(r"<h4>(.*?)</h4>", 段, re.S)
            for 号, 点 in re.findall(r"showtime_id=(\d+)[^>]*>([^<]+)</a>", 段):
                if n and 时(点):
                    k, 版 = 库.找(text(n.group(1)))
                    演.setdefault(日们[i], {}).setdefault(k, []).append([时(点), " ".join(版), 号])
    return 演, "https://maxcinemas.com.my/seat-booking?cinema_id=%s&showtime_id=" % 码


def 沙巴(t, 站, 码, 库, 日们):
    """Eastern（斗湖）、City（亚庇）的官网：一张表，一栏一天。"""
    演, 栏 = {}, []
    for 行 in re.findall(r"<tr\b[^>]*>(.*?)</tr>", t, re.S):
        头 = re.findall(r"<t[hd][^>]*>\s*(\d{1,2} [A-Z][a-z]{2})\s*</t[hd]>", 行)
        if len(头) >= 3:
            栏 = []
            for s in 头:
                d = dt.datetime.strptime(s + " " + str(now().year), "%d %b %Y")
                栏.append((d if d.month >= now().month - 1 else d.replace(year=d.year + 1)).strftime("%Y-%m-%d"))
            continue
        n = re.search(r'class="rates__obj-name"[^>]*>(.*?)</a>', 行, re.S)
        格 = [c for c in re.findall(r"<td[^>]*>(.*?)</td>", 行, re.S)]
        if not n or not 栏 or len(格) < len(栏):
            continue
        k, 版 = 库.找(text(n.group(1)))
        for 日, c in zip(栏, 格[-len(栏):]):
            for 点 in re.findall(r"\d{1,2}:\d\d\s*[AP]M", c):
                if 日 in 日们:
                    演.setdefault(日, {}).setdefault(k, []).append([时(点), " ".join(版)])
    return 演, ""


def FST(库, 日们, 最多秒=240):
    """官网首页「快速订票」用的公开资料：片 → 哪几家 → 几点。它的服务器挡连线太多的，所以只开一条连线慢慢问；先问今天的，时间到就停。"""
    import http.client
    起, 头 = time.time(), {"User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded", "Connection": "keep-alive"}
    c = http.client.HTTPSConnection("www.fst.com.my", timeout=25)

    def 问(路, 物=None):
        nonlocal c
        for n in range(3):
            try:
                c.request("POST" if 物 else "GET", 路, urllib.parse.urlencode(物) if 物 else None, 头)
                r = c.getresponse(); b = r.read().decode("utf-8", "replace")
                if r.status != 200:
                    raise RuntimeError("FST %d" % r.status)
                time.sleep(0.15)
                return b
            except Exception:
                if n == 2:
                    raise
                c.close(); time.sleep(6 * (n + 1)); c = http.client.HTTPSConnection("www.fst.com.my", timeout=25)
    t = 问("/")
    t = t[t.index('id="selectMovie"'):]
    片 = [(a, text(b)) for a, b in re.findall(r'<option[^>]*value="([^"]+)"[^>]*>([^<]+)', t[:t.index("</select>")])]
    if len(片) < 3:
        raise RuntimeError("FST 只有 %d 部片" % len(片))
    家 = [(a, x["Id"], x["DisplayName"]) for a in 片 for x in json.loads(问("/Cinemas/CinemaView", {"id": a[0]}))["Result"]["cinemasByMovie"] or []]
    演, 好日 = {}, []
    for d in 日们:
        这天 = {}
        for a, 院号, 院名 in 家:
            if time.time() - 起 > 最多秒:
                break
            r = json.loads(问("/Movies/GetShowTimesQuikBook", {"movieId": a[0], "cinemaId": 院号, "showDate": "-".join(reversed(d.split("-")))}))
            点们 = [时(s["ShowTime"]) for s in r.get("Result") or [] if s.get("ShowTime")]
            if 点们:
                k, 版 = 库.找(re.sub(r"\s+(?:P?1[368]|U|P12)\s*$", "", a[1]))
                这天.setdefault(re.sub(r"\W", "", 院名.upper().replace("FST", "")), {}).setdefault(k, []).extend([[s, " ".join(版)] for s in 点们])
        else:                                                 # 这一天全部问完了才算，免得少了几家
            for 院名, v in 这天.items():
                演.setdefault(院名, {})[d] = v
            好日.append(d)
            continue
        break
    c.close()
    if not 好日:
        raise RuntimeError("FST 太慢，今天的都没问完")
    return 演


def 大马():
    库, 日们, 院, 演 = 片库(), 今起(), {}, {d: {} for d in 今起()}
    坏 = []

    def 放(号, 日演):
        for d, 片 in 日演.items():
            for k, v in 片.items():
                见, 净 = set(), []
                for x in sorted(v, key=lambda x: 晚(x[0])):
                    if x[0] and (x[0], x[1]) not in 见 or len(x) > 2:
                        见.add((x[0], x[1])); 净.append(x if len(x) > 2 else x[:2] if x[1] else x[:1])
                演.setdefault(d, {}).setdefault(号, {})[k] = 净
    快, 单 = [], load("cinemas_my.json", [])

    def 读(c):
        站 = "%s://%s" % urllib.parse.urlsplit(c["w"])[:2]
        if c["法"] == "panda10":
            return get(站 + "/Movies/GetShowtimes?cinema=" + c["码"], data=b"", timeout=50)
        return get(c["w"], timeout=60)
    读法 = {"panda": 熊猫, "panda10": 熊猫, "vista": 维斯, "max": 麦克斯, "沙巴": 沙巴}
    with F.ThreadPoolExecutor(8) as p:                         # 不同的网站一起读；同一家里面自己慢慢来
        大 = {"TGV": p.submit(TGV, 库, 日们)}
        time.sleep(4)                                         # TGV 先走几秒：它的片名最完整，还有海报和简介
        大["GSC"], 大["FST"] = p.submit(GSC, 库, 日们), p.submit(FST, 库, 日们)
        活 = [(c, p.submit(读, c)) for c in 单 if c["法"] in 读法]
    f演 = {}
    for 家, q in 大.items():
        try:
            r = q.result()
        except Exception as e:
            坏.append(家 + " " + str(e)[:80]); continue
        if 家 == "FST":
            f演 = r; continue
        院.update(r[0]); 快 = r[2] if len(r) > 2 else 快
        for d in r[1]:
            for 号, 片 in r[1][d].items():
                放(号, {d: 片})
    for c in 单:
        x = {k: c[k] for k in ("id", "ch", "n", "a", "st", "la", "lo", "ok", "w") if c.get(k)}
        x["id"] = str(c["id"]); 院[x["id"]] = x
        if c["法"] == "fst":
            k = re.sub(r"\W", "", c["n"].upper())
            if k in f演:
                x["src"] = 1; 放(x["id"], f演[k])
    for c, q in 活:
        号, 站 = str(c["id"]), "%s://%s" % urllib.parse.urlsplit(c["w"])[:2]
        try:
            日演, 模 = 读法[c["法"]](q.result(), 站, c["码"], 库, 日们)
            if not 日演:
                raise ValueError("没有场次")
            院[号]["src"] = 1
            if 模:
                院[号]["p"] = 模
            放(号, 日演)
        except Exception as e:
            坏.append("%s %s %s" % (c["ch"], c["n"], str(e)[:50]))
    if 坏:
        print("  官网场次没读到的：", "；".join(坏))
    有 = {k for d in 演.values() for v in d.values() for k in v}
    片 = {k: v for k, v in 库.片.items() if k in 有}
    if len(片) < 5 or sum(1 for c in 院.values() if c.get("src")) < 80:
        raise ValueError("只有 %d 部片、%d 家有场次" % (len(片), sum(1 for c in 院.values() if c.get("src"))))
    for f in list(片.values()) + 快:
        f["lang"] = f.pop("langs", "") or {"ENG": "English", "BM": "Malay", "MAL": "Malay", "TAM": "Tamil", "HIN": "Hindi", "MAN": "Mandarin", "CAN": "Cantonese", "JAP": "Japanese", "KOR": "Korean", "THA": "Thai"}.get(f.get("lang0", ""), "")
        f.pop("lang0", None)
        if not (f.get("im") or "").startswith("https://"):
            f.pop("im", None)
    现 = {归名(f["n"])[0] for f in 片.values()}
    今 = today()
    快 = sorted((f for f in 快 if 归名(f["n"])[0] not in 现 and (f.get("d") or "9") >= 今), key=lambda f: f.get("d") or "9")
    return {"days": [d for d in sorted(演) if 演[d]], "cinemas": sorted(院.values(), key=lambda c: (c["st"], c["ch"], c["n"])), "films": 片, "show": 演, "soon": 快[:120]}


# ---------- 别的地区：OpenStreetMap 上标着的戏院，一星期查一次 ----------
国们 = "MY SG TW HK PH TH ID VN GB AU KR IN JP US".split()


def 地图(cc):
    q = '[out:json][timeout:90];area["ISO3166-1"="%s"][admin_level=2]->.a;nwr["amenity"="cinema"](area.a);out center tags;' % cc
    E = json.loads(get("https://overpass-api.de/api/interpreter", {"Accept": "application/json"}, tries=1, timeout=100, data=urllib.parse.urlencode({"data": q}).encode()))["elements"]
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
    try:
        out["my"] = 大马(); 中文(out["my"]); out["times"]["马来西亚场次"] = now().strftime("%Y-%m-%d %H:%M"); 好 += 1
    except Exception as e:
        print("戏院 马来西亚场次没抓到，用上次的：", str(e)[:120])
    if 好:
        save("live/cinema.json", out)                        # 场次最要紧，先存；地图慢慢查
    起 = time.time()
    for cc in 国们:
        if time.time() - 起 > 150:                            # 别的国家的地图一星期才要一次，查不完下次再接着查
            break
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
    if not 好 and not out["my"]:
        raise RuntimeError("戏院这次都没抓到")
    save("live/cinema.json", out)
    m = out["my"]
    print("戏院：大马", len(m.get("cinemas", [])), "家（官网场次", sum(1 for c in m.get("cinemas", []) if c.get("src")), "），", len(m.get("films", {})), "部片，快上映", len(m.get("soon", [])), {c: len(v) for c, v in out["osm"].items()})


if __name__ == "__main__":
    run()
