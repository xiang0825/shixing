"""漫画和小说每天更新的：LINE WEBTOON 中文（按星期几）、镜文学、日本的小説家になろう和カクヨム、Standard Ebooks。一天两次。
只读准读的页，只列书名，点了到它那边看；写明十八岁以上的不列。"""
import concurrent.futures as F, re, time, urllib.parse
from gossip import 不放
from media import 简
from common import *

站 = "https://www.webtoons.com/zh-hant/"
星期 = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")


def 条漫(t):
    out = []
    for u, 内 in re.findall(r'<li>\s*<a href="(https://www\.webtoons\.com/zh-hant/[^"]+title_no=\d+)"[^>]*>(.*?)</a>\s*</li>', t, re.S):
        g = lambda c: text((re.search(r'class="%s[^"]*"[^>]*>(.*?)</' % c, 内, re.S) or [0, ""])[1])
        名 = g("title")
        if 名 and 'unsuitable-for-children="true"' not in 内 and g("genre") != "大人系" and "-m/" not in u:
            out.append([简(名)[:50], u[len(站):], 简(g("genre")), g("view_count")])
    return out


def 漫(出):
    日 = {}
    for i, d in enumerate(星期):
        日[str((i + 1) % 7)] = 条漫(get(站 + "originals/" + d))          # 键＝星期几，跟网页的 getDay 一样，0 是星期日
        time.sleep(1.2)
    if sum(map(len, 日.values())) < 150:
        raise RuntimeError("WEBTOON 只有 %d 部" % sum(map(len, 日.values())))
    出["wt"] = {"day": 日, "top": 条漫(get(站 + "ranking"))[:60]}


def 镜(出):
    r = {}
    for 键 in ("updated-books", "new-books"):
        L = get_json("https://www.mirrorfiction.com/api/collect/" + 键)
        if isinstance(L, dict):                                # 有时一页一页给，有时直接给
            L = L.get("data") or list(L.values())
        L = [x for x in L if isinstance(x, dict) and x.get("name")]
        r[键.split("-")[0]] = [[简(x["name"])[:50], "https://www.mirrorfiction.com/book/%d" % x["id"], 简(text(x.get("slogan") or x.get("intro")))[:80], 简((x.get("user") or {}).get("nickname") or "")[:20], x.get("cover") or "", x.get("chapters_total") or 0]
                             for x in L if (x.get("restricted_age") or 0) < 18 and x.get("status") == "on" and not 不放.search(x["name"] + text(x.get("intro"))[:200])]
        time.sleep(1)
    if len(r["updated"]) < 4:
        raise RuntimeError("镜文学只有 %d 本" % len(r["updated"]))
    出["mirror"] = r


def 成为(出):
    """小説家になろう：官方公开的接口。"""
    类 = {101: "异世界恋爱", 102: "现实恋爱", 201: "高奇幻", 202: "低奇幻", 301: "文艺", 302: "剧情", 303: "历史", 304: "推理", 305: "恐怖", 306: "动作", 307: "喜剧", 401: "VR 游戏", 402: "太空", 403: "科幻", 404: "惊悚"}
    L = [x for x in get_json("https://api.syosetu.com/novelapi/api/?out=json&lim=60&order=weekly&of=t-n-w-s-g-ga-nt-gl-gp")[1:] if x.get("title")]
    出["syo"] = [[x["title"][:90], "https://ncode.syosetu.com/%s/" % x["ncode"].lower(), 类.get(x.get("genre"), ""), x["writer"][:24], x.get("general_all_no") or 0] for x in L if not 不放.search(x["title"])]
    if len(出["syo"]) < 20:
        raise RuntimeError("小説家になろう只有 %d 本" % len(出["syo"]))


def 标准(出):
    out = []
    for e in re.findall(r"<entry.*?</entry>", get("https://standardebooks.org/feeds/rss/new-releases"), re.S) or re.findall(r"<item.*?</item>", get("https://standardebooks.org/feeds/rss/new-releases"), re.S):
        g = lambda k: text((re.search(r"<%s[^>]*>(.*?)</%s>" % (k, k), e, re.S) or [0, ""])[1])
        u = re.search(r'https://standardebooks\.org/ebooks/[^"<\s]+', e)
        图 = re.search(r'https://standardebooks\.org/[^"<\s]+cover[^"<\s]*\.jpg', e)
        if u and g("title"):
            out.append([g("title")[:90], u.group(0), text(g("summary") or g("description"))[:120], text((re.search(r"<name>(.*?)</name>", e) or [0, ""])[1])[:40], 图.group(0) if 图 else ""])
    if len(out) < 5:
        raise RuntimeError("Standard Ebooks 只有 %d 本" % len(out))
    出["se"] = out[:40]


def run():
    旧, 出, 新, 时 = load("live/reads.json", {}), {}, 0, dict(load("live/reads.json", {}).get("times", {}))
    for 名, f, 键 in (("LINE WEBTOON", 漫, "wt"), ("镜文学", 镜, "mirror"), ("小説家になろう", 成为, "syo"), ("Standard Ebooks", 标准, "se")):
        try:
            f(出); 新 += 1; 时[名] = now().strftime("%Y-%m-%d %H:%M")
        except Exception as e:
            print(名, "没抓到，用上次的：", str(e)[:120])
            if 键 in 旧:
                出[键] = 旧[键]
    if not 新:
        raise RuntimeError("漫画小说这次都没抓到")
    出["times"] = 时
    save("live/reads.json", 出)
    print("漫画小说：WEBTOON", {k: len(v) for k, v in 出.get("wt", {}).get("day", {}).items()}, len(出.get("wt", {}).get("top", [])), "镜文学", {k: len(v) for k, v in 出.get("mirror", {}).items()}, "なろう", len(出.get("syo", [])), "SE", len(出.get("se", [])))


if __name__ == "__main__":
    run()
