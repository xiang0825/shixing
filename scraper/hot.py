"""每个地区自己的热榜：Google 热搜、X 热门话题、YouTube 热门、热门歌。新闻在 papers.py。
Facebook、IG、TikTok 不准程序读他们的站，Google 新闻也写明不准读，所以都不碰；网页上带着今天的热词过去看。
马来西亚每小时更新；其他地区分三批轮流，每三小时轮到一次；早晚那两次全部更新。"""
import concurrent.futures as F, re, sys, time, urllib.parse
from gossip import 不放
from common import *

Q = urllib.parse.quote
# 代号: 中文名, trends24 的名字, kworb 的代号
地区 = {"MY": ("马来西亚", "malaysia", "my"), "SG": ("新加坡", "singapore", "sg"), "TW": ("台湾", "", "tw"), "HK": ("香港", "", "hk"), "US": ("美国", "united-states", "us"), "GB": ("英国", "united-kingdom", "uk"), "JP": ("日本", "japan", "jp"),
      "KR": ("韩国", "korea", "kr"), "TH": ("泰国", "thailand", "th"), "ID": ("印尼", "indonesia", "id"), "PH": ("菲律宾", "philippines", "ph"), "VN": ("越南", "vietnam", "vn"), "AU": ("澳洲", "australia", "au"), "IN": ("印度", "india", "in")}


def 热搜(cc):
    out = []
    for i in re.findall(r"<item>(.*?)</item>", get("https://trends.google.com/trending/rss?geo=" + cc), re.S):
        g = lambda k: text((re.search(r"<%s>(.*?)</%s>" % (k, k), i, re.S) or [0, ""])[1].replace("<![CDATA[", "").replace("]]>", ""))
        n, u = g("title"), g("ht:news_item_url")
        out.append([n, u if u.startswith("https://") else "https://www.google.com/search?q=" + Q(n), int(re.sub(r"\D", "", g("ht:approx_traffic")) or 0), g("ht:news_item_title")[:110], g("ht:picture") if g("ht:picture").startswith("https://") else ""])
    return out


def X热门(cc):
    t = get("https://trends24.in/%s/" % 地区[cc][1])
    一 = t[t.index("list-container"):]
    一 = 一[:一.index("</ol>")]                                   # 最近一小时那一栏
    return [[text(n), "https://x.com/search?q=" + Q(text(n)), int(c or 0), ""] for n, c in re.findall(r"class=trend-link>(.*?)</a>(?:<span class=tweet-count data-count=(\d*))?", 一, re.S)]


def 视频(cc):
    t = get("https://kworb.net/youtube/trending/%s.html" % 地区[cc][2])
    i, j = t.index('class="overall"'), t.find('class="music"')
    f = lambda s: [[text(n), "https://www.youtube.com/watch?v=" + v, 0, "", "https://i.ytimg.com/vi/%s/mqdefault.jpg" % v] for v, n in re.findall(r'href="https://(?:youtu\.be/|www\.youtube\.com/watch\?v=)([\w-]{11})"[^>]*>(.*?)</a>', s, re.S)]
    return {"yt": f(t[i:j] if j > i else t[i:])[:100], "mv": f(t[j:])[:100] if j > i else []}


def 串流(cc):
    t, out = get("https://kworb.net/spotify/country/%s_daily.html" % cc.lower()), []
    for r in re.findall(r"<tr>(.*?)</tr>", t[t.index("<tbody"):], re.S)[:200]:
        a = re.search(r'/artist/[^>]*>(.*?)</a>', r); b = re.search(r'/track/(\w+)\.html">(.*?)</a>', r); n = re.findall(r"<td>([\d,]+)</td>", r)
        if a and b:                                               # 第一个有逗号的数字是当天听的次数
            out.append([text(b.group(2)), "https://open.spotify.com/track/" + b.group(1), int(next((x for x in n if "," in x), "0").replace(",", "")), text(a.group(1)), ""])
    return out


def 苹果歌(cc):
    r = get_json("https://rss.marketingtools.apple.com/api/v2/%s/music/most-played/100/songs.json" % cc.lower())["feed"]["results"]
    return [[x["name"], x["url"], 0, x["artistName"], x["artworkUrl100"].replace("100x100", "300x300")] for x in r]


def run(全部=True):
    旧, 序 = load("live/hot.json", {}), [c for c in 地区 if c != "MY"]
    做 = list(地区) if 全部 or len(旧) < 5 else ["MY"] + 序[now().hour % 3::3]
    出, 好, 坏 = {c: {k: v for k, v in 旧.get(c, {"t": {}}).items() if k in ("t", "g", "x", "yt", "mv", "sp", "am")} for c in 地区}, 0, []

    def 排队(活, 停):                                            # 同一个网站一个一个来，不同网站一起跑
        结 = []
        for cc, 键, f, 少 in 活:
            try:
                v = f(cc)
                if isinstance(v, dict):
                    结 += [(cc, k, x) for k, x in v.items() if len(x) >= 少]
                elif len(v) >= 少:
                    结.append((cc, 键, v))
                else:
                    坏.append("%s %s 只有 %d 条" % (cc, 键, len(v)))
            except Exception as e:
                坏.append("%s %s %s" % (cc, 键, str(e)[:50]))
            time.sleep(停)
        return 结
    队 = [([(c, "g", 热搜, 3) for c in 做], 0.8), ([(c, "x", X热门, 10) for c in 做 if 地区[c][1]], 1.2), ([(c, "yt", 视频, 5) for c in 做] + [(c, "sp", 串流, 20) for c in 做], 1),
         ([(c, "am", 苹果歌, 10) for c in 做], 0.6)]
    with F.ThreadPoolExecutor(len(队)) as p:
        for 结 in p.map(lambda a: 排队(*a), 队):
            for cc, 键, v in 结:
                出[cc][键] = [x for x in v if x[0] and not 不放.search(x[0] + " " + str(x[3]))]
                出[cc].setdefault("t", {})[键] = now().strftime("%m-%d %H:%M"); 好 += 1
    if 坏:
        print("热榜没抓到的：", "；".join(坏)[:900])
    if not 好:
        raise RuntimeError("热榜这次都没抓到")
    save("live/hot.json", 出)
    print("热榜：", {c: {k: len(v) for k, v in 出[c].items() if k != "t"} for c in 做})


if __name__ == "__main__":
    run(sys.argv[1:] != ["每小时"])
