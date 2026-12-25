"""小红书和 Lemon8 的贴文，每小时一次。只读它们的读取规则（robots.txt）写明可以读的页：
小红书读国际版 rednote.com 的首页和各频道（单篇笔记和搜索不准读，所以只列标题、封面，点了到它那边看）；Lemon8 没有限制，读各地区的分类页。"""
import concurrent.futures as F, json, re, time, urllib.parse
from common import *

频道 = [("", "推荐"), ("homefeed.food_v3", "美食"), ("homefeed.travel_v3", "旅行"), ("homefeed.fashion_v3", "穿搭"), ("homefeed.cosmetics_v3", "彩妆"), ("homefeed.movie_and_tv_v3", "影视"), ("homefeed.kpop_v3", "KPOP"), ("homefeed.love_v3", "情感"), ("homefeed.household_product_v3", "家居"), ("homefeed.gaming_v3", "游戏"), ("homefeed.career_v3", "职场"), ("homefeed.fitness_v3", "健身"), ("homefeed.video_v3", "视频")]
地区 = {"MY": "my", "SG": "sg", "TH": "th", "ID": "id", "VN": "vn", "JP": "jp", "US": "us", "GB": "gb", "AU": "au"}
分类 = [("foryou", "热门"), ("food", "美食"), ("travel", "旅行"), ("fashion", "穿搭"), ("beauty", "美妆"), ("lifestyle", "生活")]
坏字 = re.compile(r"约炮|裸聊|情色|成人视频|nsfw|18\+|onlyfans", re.I)


def 数(s):
    """「1.2万」「3658」「1.5k」→ 整数。"""
    m = re.match(r"\s*([\d.,]+)\s*([万wWkK千]?)", str(s or ""))
    return int(float(m.group(1).replace(",", "")) * {"万": 1e4, "w": 1e4, "k": 1e3, "千": 1e3}.get(m.group(2).lower(), 1)) if m and re.search(r"\d", m.group(1)) else 0


def 小红书():
    出 = {}
    for 号, 名 in 频道:
        try:
            t = get("https://www.rednote.com/zh" + ("?channel_id=" + 号 if 号 else ""), timeout=40)
            i = t.index("__INITIAL_STATE__=") + 18
            s = re.sub(r"new (?:Set|Map)\(\[[^\]]*\]\)|new Date\([^)]*\)", "null", t[i:t.index("</script>", i)].strip().rstrip(";"))
            s = re.sub(r"(?<=[:\[,])undefined(?=[,\]}])", "null", s)
            L = []
            for x in json.loads(s)["feed"]["feeds"]:
                c = x.get("noteCard") or {}
                题, 图 = text(c.get("displayTitle")), (c.get("cover") or {}).get("urlDefault") or ""
                if not 题 or not 图 or 坏字.search(题):
                    continue
                L.append([题[:80], "https://www.rednote.com/explore/%s?xsec_token=%s&xsec_source=pc_feed" % (x["id"], urllib.parse.quote(x.get("xsecToken") or "")), 数((c.get("interactInfo") or {}).get("likedCount")), ((c.get("user") or {}).get("nickname") or "")[:24], 图.replace("http://", "https://"), 1 if c.get("type") == "video" else 0])
            if L:
                出[名] = L
        except Exception as e:
            print("  小红书", 名, "没读到：", str(e)[:80])
        time.sleep(1.5)
    if sum(map(len, 出.values())) < 60:
        raise RuntimeError("小红书只有 %d 篇" % sum(map(len, 出.values())))
    return 出


def lemon8(只要=None):
    出 = {}
    for cc, r in 地区.items():
        if 只要 and cc not in 只要:
            continue
        组, 见 = {}, set()
        for 号, 名 in 分类:
            try:
                t = get("https://www.lemon8-app.com/feed/%s?region=%s" % (号, r), timeout=40)
                d = json.loads(urllib.parse.unquote(re.search(r'data-ttark="__remixContext">([^<]+)<', t).group(1)))["state"]["loaderData"]
                L = []
                for k, v in d["routes/feed.$category_name"].items():
                    for x in (v.get("items") or []) if k.startswith("$FeedData") and isinstance(v, dict) else []:
                        题, 图, 人 = text(x.get("title") or x.get("shortContent") or x.get("content") or ""), next((m["url"] for m in x.get("imageList") or [] if m.get("url")), "") or (x.get("largeImage") or {}).get("url", ""), x.get("author") or {}
                        if not 题 or not 图 or x["groupId"] in 见 or 坏字.search(题):
                            continue
                        见.add(x["groupId"])
                        L.append([题[:110], "https://www.lemon8-app.com/@%s/%s?region=%s" % (人.get("linkName", ""), x["groupId"], r), x.get("articleLikes") or 0, (人.get("nickName") or "")[:24], 图])
                if L:
                    组[名] = L
            except Exception as e:
                print("  Lemon8", cc, 名, "没读到：", str(e)[:80])
            time.sleep(0.7)
        if 组:
            出[cc] = 组
    if "MY" not in 出:
        raise RuntimeError("Lemon8 没读到马来西亚的")
    return 出


def run(全部=True):
    旧, 出, 新 = load("live/social.json", {}), {}, 0
    with F.ThreadPoolExecutor(2) as p:                      # 两家不同的网站，一起读
        活 = [("xhs", p.submit(小红书)), ("l8", p.submit(lemon8, None if 全部 or not 旧.get("l8") else ("MY", "SG")))]
    for 键, f in 活:
        try:
            出[键] = {**(旧.get(键, {}) if 键 == "l8" else {}), **f.result()}; 新 += 1
            出[键 + "_t"] = now().strftime("%Y-%m-%d %H:%M")
        except Exception as e:
            print(键, "没抓到，用上次的：", str(e)[:120]); 出[键], 出[键 + "_t"] = 旧.get(键, {}), 旧.get(键 + "_t", "")
    if not 新:
        raise RuntimeError("小红书和 Lemon8 这次都没抓到")
    save("live/social.json", 出)
    print("小红书", {k: len(v) for k, v in 出["xhs"].items()}, "Lemon8", {k: sum(map(len, v.values())) for k, v in 出["l8"].items()})


if __name__ == "__main__":
    run()
