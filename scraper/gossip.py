"""吃瓜：各地明星八卦、大马新闻、社会案件、奇闻、国际大事。每小时更新（各地区的热搜在 hot.py）。
只列标题、热度和出处，点进去看原报道；案件和意外不放照片。"""
import re, time, urllib.parse, email.utils
from media import 简
from common import *

手机 = {"User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"}
不放 = re.compile(r"不雅片|性爱|性愛|裸照|裸聊|色情|AV女优|AV女優|无码|無碼|成人片|私密照|私密片|约炮|約炮|sex tape|\bnudes?\b|onlyfans|\bporn|\bxxx\b|\bnsfw\b|裏垢|エロ|\bbokep\b|หนังโป๊|야동", re.I)
Q = urllib.parse.quote


def 微博():
    r = get_json("https://weibo.com/ajax/side/hotSearch", dict(手机, Referer="https://weibo.com/"))["data"]["realtime"]
    return [[x["note"], "https://s.weibo.com/weibo?q=" + Q("#%s#" % x["word"]), x.get("num") or 0, x.get("label_name") or ""] for x in r if not x.get("is_ad") and x.get("note")]


def 抖音():
    r = get_json("https://www.douyin.com/aweme/v1/web/hot/search/list/?device_platform=webapp&aid=6383", dict(手机, Referer="https://www.douyin.com/"))
    return [[x["word"], "https://www.douyin.com/search/" + Q(x["word"]), x.get("hot_value") or 0, {1: "新", 3: "热", 5: "首发", 8: "独家"}.get(x.get("label"), "")] for x in r.get("data", r)["word_list"]]


def B站():
    r = get_json("https://api.bilibili.com/x/web-interface/popular?ps=50", dict(手机, Referer="https://www.bilibili.com/"))["data"]["list"]
    return [[x["title"], "https://www.bilibili.com/video/" + x["bvid"], x["stat"]["view"], x["owner"]["name"], x["pic"].replace("http://", "https://") + "@320w_200h.jpg"] for x in r]


def rss(u, 出处, 带图=False, n=100):
    t, out, 见 = get(u, 手机), [], set()
    for i in re.findall(r"<(?:item|entry)[ >](.*?)</(?:item|entry)>", t, re.S):
        g = lambda k: (re.search(r"<%s[^>]*>(.*?)</%s>" % (k, k), i, re.S) or [0, ""])[1].replace("<![CDATA[", "").replace("]]>", "")
        标 = re.sub(r"\s*[(（](?:图|有片|影|短片)[)）]\s*$", "", 简(text(g("title"))))
        链 = text(g("link")) or (re.search(r'<link[^>]*href="([^"]+)"', i) or [0, ""])[1]
        if not 标 or not 链.startswith("https://") or 标 in 见:
            continue
        见.add(标)
        try:
            刻 = int(email.utils.parsedate_to_datetime(text(g("pubDate"))).timestamp())
        except Exception:
            try:
                刻 = int(dt.datetime.fromisoformat(text(g("published")).replace("Z", "+00:00")).timestamp())
            except ValueError:
                刻 = 0
        钟 = re.search(r"-(\d{2})(\d{2})\d{5}\.html$", 链) if "news.yahoo.com" in 链 else None
        if 钟 and 刻 and dt.datetime.fromtimestamp(刻, MY).strftime("%H%M") == 钟.group(1) + 钟.group(2):
            刻 += 8 * 3600                          # Yahoo 把世界标准时间写成当地时间，慢了八小时
        图 = re.search(r'<(?:media:content|media:thumbnail|enclosure)[^>]*url="(https://[^"]+)"', i) if 带图 else None
        源 = text(g("source"))
        if 源 and 标.endswith(" - " + 简(源)):            # Google 新闻把出处也写进标题
            标 = 标[:-len(" - " + 简(源))].strip()
        out.append([标, 链, 刻, 源 or 出处] + ([text(图.group(1))] if 图 else []))
    return out[:n]


def 合(们, n=150):
    """几家的新闻按时间排，一样的标题只留一条。"""
    L, 见 = [], set()
    for x in sorted((a for b in 们 for a in b), key=lambda a: -a[2]):
        k = re.sub(r"\W", "", x[0])[:16]
        if k not in 见:
            见.add(k); L.append(x)
    return L[:n]


def 多(*们):
    out = []
    for u, 名, 图 in 们:
        try:
            out.append(rss(u, 名, 图))
        except Exception as e:
            print("  ", 名, "没抓到：", str(e)[:70])
        time.sleep(0.5)
    if not out:
        raise RuntimeError("一家都没抓到")
    return 合(out)


Y = "https://%s.news.yahoo.com/rss/%s"
来源 = {"star": ("港台明星", lambda: 多((Y % ("hk", "entertainment"), "香港", True), (Y % ("tw", "entertainment"), "台湾", True), ("https://news.ltn.com.tw/rss/entertainment.xml", "自由时报", False)), 15),
      "star_my": ("大马明星", lambda: 多(("https://news.google.com/rss/headlines/section/topic/ENTERTAINMENT?hl=en-MY&gl=MY&ceid=MY:en", "大马", False), ("https://news.google.com/rss/headlines/section/topic/ENTERTAINMENT?hl=ms-MY&gl=MY&ceid=MY:ms", "大马", False), ("https://hype.my/feed/", "Hype", True)), 10),
      "kpop": ("韩星", lambda: 多(("https://www.soompi.com/feed", "Soompi", True), ("https://www.koreaboo.com/feed/", "Koreaboo", True)), 8),
      "jp": ("日本明星", lambda: 多(("https://news.google.com/rss/headlines/section/topic/ENTERTAINMENT?hl=ja&gl=JP&ceid=JP:ja", "日本", False),), 10),
      "west": ("欧美明星", lambda: 多(("https://www.tmz.com/rss.xml", "TMZ", True), ("https://www.eonline.com/syndication/feeds/rssfeeds/topstories.xml", "E!", True), ("https://www.dailymail.co.uk/tvshowbiz/index.rss", "Daily Mail", True)), 15),
      "my": ("大马新闻", lambda: 多(("https://www.orientaldaily.com.my/feeds/rss/", "东方日报", False), ("https://www.malaysiakini.com/rss/zh/news.rss", "当今大马", False), ("https://worldofbuzz.com/feed/", "World of Buzz", False), ("https://www.freemalaysiatoday.com/feed/", "FMT", False)), 15),
      "case": ("社会案件", lambda: 多((Y % ("tw", "society"), "台湾", False), (Y % ("hk", "hong-kong"), "香港", False), ("https://news.ltn.com.tw/rss/society.xml", "自由时报", False)), 15),
      "odd": ("奇闻怪事", lambda: 多(("https://feeds.feedburner.com/ettoday/novelty", "ETtoday", False), ("https://boingboing.net/feed", "Boing Boing", False)), 10),
      "world": ("国际", lambda: 多((Y % ("hk", "world"), "国际", False), ("https://feeds.bbci.co.uk/zhongwen/simp/rss.xml", "BBC 中文", False)), 15)}


def 热(s):
    m = re.search(r"\d+(?:\.\d+)?", s)
    return int(float(m.group(0)) * (1e4 if "万" in s else 1e8 if "亿" in s else 1)) if m else 0


def 知乎():
    r = get_json("https://api.zhihu.com/topstory/hot-lists/total?limit=50", 手机)["data"]
    return [[x["target"]["title"], "https://www.zhihu.com/question/%s" % x["target"]["id"], 热(x.get("detail_text") or ""), ""] for x in r]


def 贴吧():
    r = get_json("https://60s.viki.moe/v3/tieba")
    r = r if isinstance(r, list) else r.get("list") or r.get("data") or r.get("items") or []
    return [[x["title"], text(x.get("url") or x.get("link") or ""), 0, (x.get("description") or "")[:140]] for x in r]


def 蓝天():
    r = get_json("https://public.api.bsky.app/xrpc/app.bsky.unspecced.getTrends?limit=25")["trends"]
    return [[x["displayName"], "https://bsky.app" + x["link"], x.get("postCount") or 0, (x.get("description") or "")[:140]] for x in r]


def 长毛象():
    out = []
    for n in (0, 20, 40):
        for x in get_json("https://mastodon.social/api/v1/trends/statuses?limit=20&offset=%d" % n):
            s = text(x["content"])
            if s and not x["sensitive"] and (x.get("url") or "").startswith("https://"):
                out.append([s[:160], x["url"], x["reblogs_count"] + x["favourites_count"], "@" + x["account"]["acct"][:40]])
        time.sleep(0.6)
    return out


def ptt():
    """PTT 最热的几个板，新文章按时间排。"""
    out = []
    for b, 名 in (("Gossiping", "八卦"), ("joke", "笑话"), ("movie", "电影"), ("Lifeismoney", "省钱"), ("KoreaStar", "韩星"), ("Japan_Travel", "日本旅游"), ("BeautySalon", "美妆"), ("StupidClown", "笨板"), ("NBA", "NBA"), ("C_Chat", "动漫")):
        try:
            for x in rss("https://www.ptt.cc/atom/%s.xml" % b, 名, False, 20):
                if not re.match(r"\[?(公告|协寻)", x[0]):
                    out.append(x)
        except Exception as e:
            print("   PTT", b, str(e)[:40])
        time.sleep(0.6)
    return sorted(out, key=lambda x: -x[2])


def 黑客新闻():
    return [[x["title"], x.get("url") if (x.get("url") or "").startswith("https://") else "https://news.ycombinator.com/item?id=" + x["objectID"], x.get("points") or 0, "%d 条讨论" % (x.get("num_comments") or 0)] for x in get_json("https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=60")["hits"] if x.get("title")]


def 新产品():
    out = []
    for e in re.findall(r"<entry>(.*?)</entry>", get("https://www.producthunt.com/feed"), re.S):
        g = lambda k: (re.search(r"<%s[^>]*>(.*?)</%s>" % (k, k), e, re.S) or [0, ""])[1]
        u = re.search(r'<link[^>]*href="(https://www\.producthunt\.com/[^"]+)"', e)
        说 = text(text(g("content")).split("Discussion")[0])
        if u and g("title"):
            out.append([text(g("title")), u.group(1), 0, 说[:140]])
    return out


def 龙虾():
    return [[x["title"], x["url"] if (x.get("url") or "").startswith("https://") else x["short_id_url"], x["score"], "%d 条讨论" % (x.get("comment_count") or 0)] for x in get_json("https://lobste.rs/hottest.json")]


def 开发者():
    return [[x["title"], x["url"], x["positive_reactions_count"], x["user"]["name"][:40]] for x in get_json("https://dev.to/api/articles?top=7&per_page=80")]


def 抱脸空间():
    return [[(x.get("cardData") or {}).get("title") or x["id"].split("/")[-1], "https://huggingface.co/spaces/" + x["id"], x.get("likes") or 0, ((x.get("cardData") or {}).get("short_description") or x["id"])[:120]] for x in get_json("https://huggingface.co/api/spaces?sort=trendingScore&limit=80&full=true") if not x.get("private")]


平台 = {"hn": ("Hacker News", 黑客新闻, 20), "phunt": ("Product Hunt", 新产品, 15), "lobs": ("Lobsters", 龙虾, 15), "devto": ("DEV", 开发者, 15), "hfs": ("Hugging Face", 抱脸空间, 20),
      "douyin": ("抖音", 抖音, 20), "weibo": ("微博", 微博, 20), "bili": ("B 站", B站, 20), "zhihu": ("知乎", 知乎, 10), "tieba": ("贴吧", 贴吧, 8), "bsky": ("Bluesky", 蓝天, 8), "masto": ("Mastodon", 长毛象, 10), "ptt": ("PTT", ptt, 30)}      # 不分地区的平台，在「选 App」那一页


def run():
    旧, out, 新 = load("live/gossip.json", {}), {"lists": {}, "times": {}}, 0
    out["times"] = 旧.get("times", {})
    for k, (名, f, 最少) in {**来源, **平台}.items():
        try:
            L = [x for x in f() if x[0] and not 不放.search(x[0] + " " + str(x[3]))]
            if len(L) < 最少:
                raise ValueError("只有 %d 条" % len(L))
            out["lists"][k] = L[:150]; out["times"][k] = now().strftime("%m-%d %H:%M"); 新 += 1
        except Exception as e:
            print("吃瓜", 名, "没抓到：", str(e)[:90])
            if 旧.get("lists", {}).get(k):
                out["lists"][k] = 旧["lists"][k]
        time.sleep(0.6)
    if not 新:
        raise RuntimeError("吃瓜这次都没抓到")
    out["updated"] = now().strftime("%Y-%m-%d %H:%M")
    save("live/gossip.json", out)
    print("吃瓜：", {k: len(v) for k, v in out["lists"].items()})


if __name__ == "__main__":
    run()
