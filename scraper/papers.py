"""各地的新闻媒体：每一家自己的订阅源、公开的新闻目录（news sitemap）或首页上的标题，每小时一次。
名单在 data/papers.json：{地区: [[编号, 名字, 语言, 首页, 方式, 网址], …]}，方式＝rss／map／home，空的＝它不准程序读，网页上只带过去看。
每次都先看它的 robots.txt，写明不准的就不读。只列标题和图，点了到它那边看全文。"""
import concurrent.futures as F, email.utils, html, re, time, urllib.parse, urllib.robotparser
from gossip import 不放
from media import 简
from common import *

时差 = {"MY": 8, "SG": 8, "TW": 8, "HK": 8, "PH": 8, "JP": 9, "KR": 9, "TH": 7, "ID": 7, "VN": 7, "AU": 11, "IN": 5.5, "STAR_MY": 8, "STAR_JP": 9}
规 = {}


def 准读(u):
    h = "%s://%s" % urllib.parse.urlsplit(u)[:2]
    if h not in 规:
        r = urllib.robotparser.RobotFileParser()
        try:
            r.parse(get(h + "/robots.txt", timeout=15, tries=2).splitlines())
        except urllib.error.HTTPError as e:
            r.parse([] if e.code in (404, 410) else ["User-agent: *", "Disallow: /"])
        规[h] = r
    return 规[h].can_fetch("shixing", u)


def 刻(s):
    s = re.sub(r"<!\[CDATA\[|\]\]>", "", s or "").strip()
    for f in (lambda: email.utils.parsedate_to_datetime(s), lambda: dt.datetime.fromisoformat(s.replace("Z", "+00:00"))):
        try:
            d = f()
            return int((d if d.tzinfo else d.replace(tzinfo=dt.timezone.utc)).timestamp())
        except Exception:
            pass
    return 0


def 订阅(t):
    out = []
    for i in re.findall(r"<(?:item|entry)[ >](.*?)</(?:item|entry)>", t, re.S)[:120]:
        g = lambda k: (re.search(r"<%s(?:\s[^>]*)?>(.*?)</%s>" % (k, k), i, re.S) or [0, ""])[1].replace("<![CDATA[", "").replace("]]>", "")
        链 = text(g("link")) or text((re.search(r'<link[^>]*href="([^"]+)"', i) or [0, ""])[1]) or text(g("guid"))
        图 = re.search(r'<(?:media:content|media:thumbnail|enclosure)[^>]*url="(https://[^"]+)"', i) or re.search(r'(?:<|&lt;)img[^>]+src=(?:"|&quot;|\')(https://[^"\'&\s]+)', i)
        out.append([text(g("title")), 链, next((x for x in map(刻, (g("pubDate"), g("published"), g("dc:date"), g("updated"))) if x), 0), html.unescape(图.group(1)) if 图 else ""])
    return out


def 目录(t):
    out = []
    for i in re.findall(r"<url>(.*?)</url>", t, re.S):
        g = lambda k: (re.search(r"<%s>(.*?)</%s>" % (k, k), i, re.S) or [0, ""])[1].replace("<![CDATA[", "").replace("]]>", "")
        out.append([text(g("news:title")), text(g("loc")), 刻(g("news:publication_date")), text(g("image:loc"))])
    return sorted(out, key=lambda x: -x[2])[:120]


def 首页(t, 根):
    """没有订阅源的：读首页上文章链接的标题。同一篇有好几个链接时，优先用标题标签里的，再来是最长的。"""
    料, 序 = {}, []
    家 = urllib.parse.urlsplit(根).netloc.replace("www.", "")
    for m in re.finditer(r"<a\b([^>]*)>(.*?)</a>", t, re.S):
        h = re.search(r'href=["\']([^"\'#]+)', m.group(1))
        if not h:
            continue
        u = urllib.parse.urljoin(根, html.unescape(h.group(1)))
        p = urllib.parse.urlsplit(u)
        if p.netloc.replace("www.", "") != 家 or not (re.search(r"\d{4,}|/20\d\d/", p.path) or p.path.count("-") >= 4):
            continue
        s = re.sub(r"\s*\|\s*$", "", text(re.sub(r"<(script|style|svg|figcaption).*?</\1>", "", m.group(2), flags=re.S)))
        中 = len(re.findall(r"[\u3040-\u9fff\uac00-\ud7af]", s))
        if not (中 >= 8 or len(s) >= 26) or len(s) > 180:
            continue
        标 = bool(re.search(r"<h[1-5]", m.group(2)) or re.search(r"<h[1-5][^>]*>\s*(?:<\w+[^>]*>\s*)*$", t[max(0, m.start() - 160):m.start()]))
        if u not in 料:
            序.append(u)
        if u not in 料 or (标, len(s)) > 料[u][0]:
            料[u] = ((标, len(s)), s)
    有标 = [u for u in 序 if 料[u][0][0]]
    return [[料[u][1], u, 0, ""] for u in (有标 if len(有标) >= 10 else 序)][:60]


def 一家(cc, x):
    号, 名, 语, 家, 式, 址 = x
    if not 准读(址):
        raise PermissionError("它不准程序读")
    p = urllib.parse.urlsplit(址)
    t = get(urllib.parse.urlunsplit((p.scheme, p.netloc, urllib.parse.quote(p.path, safe="/%"), p.query, "")), timeout=30, tries=2)
    L = 订阅(t) if 式 == "rss" else 目录(t) if 式 == "map" else 首页(t, 家)
    现, 出, 见 = int(time.time()), [], set()
    差 = max((a[2] for a in L), default=0) - 现
    for 标, 链, 时, 图 in L:
        标 = 简(re.sub(r"\s+[-|–]\s+%s\s*$" % re.escape(名.split(" ")[0]), "", 标))
        k = re.sub(r"\W", "", 标)[:30]
        if len(k) < 5 or k in 见 or not 链.startswith("http") or 不放.search(标) or re.search(r"\(gambar|^(tangkap layar|gambar|foto)\b", 标, re.I):
            continue
        if 时 and 差 > 600:                                     # 有的把当地时间写成世界标准时间，会变成「未来」
            时 -= int(时差.get(cc, 0) * 3600)
        if 时 and 时 < 现 - 5 * 86400 and len(出) >= 5:
            continue
        见.add(k)
        出.append([标[:150], 链.replace("http://", "https://"), min(时, 现), 图 if 图.startswith("https://") else ""])
    if len(出) < 3:
        raise ValueError("只有 %d 条" % len(出))
    if any(a[2] for a in 出):
        出.sort(key=lambda a: -a[2])
    return 出[:30]


def run():
    单, 旧 = load("papers.json", {}), load("live/papers.json", {})
    活 = [(cc, x) for cc, L in 单.items() for x in L if x[4]]
    出, 坏, 新, 刻们 = {cc: {} for cc in 单}, [], 0, {}
    现, 旧刻 = now().strftime("%Y-%m-%d %H:%M"), 旧.get("at", {})
    限 = (now() - dt.timedelta(hours=36)).strftime("%Y-%m-%d %H:%M")

    def 做(a):
        try:
            return 一家(*a)
        except Exception as e:
            return "%s %s %s" % (a[0], a[1][1], str(e)[:40])
    with F.ThreadPoolExecutor(12) as p:
        for (cc, x), r in zip(活, p.map(做, 活)):
            if isinstance(r, list):
                出[cc][x[0]] = r; 新 += 1; 刻们[cc + "/" + x[0]] = 现
            else:
                坏.append(r)
                号, 前 = cc + "/" + x[0], 旧刻.get(cc + "/" + x[0]) or 旧.get("updated", "")
                if (旧.get("by", {}).get(cc) or {}).get(x[0]) and 前 > 限:      # 一天半都读不到的就不放旧闻了，改成带过去看
                    出[cc][x[0]], 刻们[号] = 旧["by"][cc][x[0]], 前
    if 坏:
        print("媒体没读到的：", "；".join(坏)[:1500])
    if 新 < len(活) * 0.4:
        raise RuntimeError("媒体只读到 %d 家" % 新)
    save("live/papers.json", {"updated": now().strftime("%Y-%m-%d %H:%M"), "at": 刻们, "by": 出})
    print("媒体：", {cc: "%d 家 %d 条" % (len(v), sum(map(len, v.values()))) for cc, v in 出.items()})


if __name__ == "__main__":
    run()
