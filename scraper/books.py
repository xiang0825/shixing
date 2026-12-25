"""漫画、小说、书。
漫画和轻小说：AniList（热度、评分、在哪看正版）＋ Bangumi（中文名）；书：大众书局的榜（马币价；Kinokuniya 不给程序读，不用）、
Open Library（全世界今天、本周、本月、今年最多人看）、古登堡计划（没有版权问题、整本免费的中文书）。"""
import json, re, time, urllib.parse
import media
from common import *

漫片段 = """id title{romaji english native} averageScore popularity chapters volumes status format startDate{year} genres countryOfOrigin externalLinks{site url type language} coverImage{large} siteUrl"""
正版 = {"Manga Plus": ("MANGA Plus", 1), "K MANGA": ("K MANGA", 0), "MangaUp!": ("MANGA UP!", 0), "WEBTOON": ("WEBTOON", 1), "Webtoon": ("WEBTOON", 1), "Tapas": ("Tapas", 1), "Tappytoon": ("Tappytoon", 0), "Lezhin": ("", 0), "Viz": ("VIZ", 0), "BookWalker": ("BookWalker", 0),
      "Bilibili Comics": ("", 0), "Kakao Page": ("Kakao（韩文）", 0), "KakaoPage": ("Kakao（韩文）", 0), "Naver Series": ("Naver（韩文）", 0), "Naver": ("Naver（韩文）", 0), "Shonen Jump Plus": ("少年 Jump+（日文）", 1), "Shounen Jump Plus": ("少年 Jump+（日文）", 1), "INKR": ("INKR", 0), "Pocket Comics": ("Pocket Comics", 0), "Comikey": ("Comikey", 1), "Azuki": ("Azuki", 0), "J-Novel Club": ("J-Novel Club", 0), "Yen Press": ("Yen Press", 0), "Amazon": ("", 0)}


def anilist(参, n=150):
    """一页最多 50 部，要更多就往下翻。"""
    L = []
    for 页 in range(1, (n + 49) // 50 + 1):
        q = "{Page(page:%d,perPage:50){media(type:MANGA,isAdult:false,%s){%s}}}" % (页, 参, 漫片段)
        try:
            v = json.loads(get("https://graphql.anilist.co", media.JSONH, data=json.dumps({"query": q}).encode()))["data"]["Page"]["media"]
        except Exception:
            if not L:
                raise
            break                                    # 后面几页没读到，有前面的就用前面的
        time.sleep(1.6)
        L += v
        if len(v) < 50:
            break
    return L[:n]


def 中文书名(要):
    记, 新 = load("bangumi_book.json", {}), 0
    if now().day == 1:
        记 = {k: v for k, v in 记.items() if v.get("cn")}
    净 = lambda s: re.sub(r"[\W_]", "", s or "").lower()
    for 名, 年 in 要:
        if not 名 or 名 in 记 or 新 >= int(os.environ.get("BGM_MAX", "120")):
            continue
        try:
            r = json.loads(get("https://api.bgm.tv/v0/search/subjects?limit=6", media.JSONH, data=json.dumps({"keyword": 名, "sort": "match", "filter": {"type": [1]}}).encode())).get("data") or []
        except Exception as e:
            print("Bangumi 停下：", str(e)[:80]); break
        新 += 1; time.sleep(0.6)
        中 = next((x for x in r if 净(x["name"]) == 净(名) and x.get("name_cn")), None) or next((x for x in r if 净(re.sub(r"\s*[(（]\d+[)）]\s*$", "", x["name"])) == 净(名) and x.get("name_cn")), None)
        记[名] = {"cn": media.简(re.sub(r"\s*[(（]\d+[)）]\s*$", "", text(中["name_cn"]))), "s": (中.get("rating") or {}).get("score") or 0} if 中 else {}
    save("bangumi_book.json", 记)
    return 记


def 漫画(out):
    榜 = {"manga_hot": anilist('format:MANGA,countryOfOrigin:"JP",sort:TRENDING_DESC'), "manga_top": anilist('format:MANGA,countryOfOrigin:"JP",sort:SCORE_DESC,popularity_greater:40000'),
         "manga_new": anilist('format:MANGA,countryOfOrigin:"JP",startDate_greater:%d0000,sort:POPULARITY_DESC' % (now().year - 1)),
         "kr": anilist('countryOfOrigin:"KR",format_not:NOVEL,sort:TRENDING_DESC'), "cn": anilist('countryOfOrigin:"CN",format_not:NOVEL,sort:TRENDING_DESC', 50),
         "novel_hot": anilist("format:NOVEL,sort:TRENDING_DESC"), "novel_top": anilist("format:NOVEL,sort:SCORE_DESC,popularity_greater:8000")}
    全 = {m["id"]: m for L in 榜.values() for m in L}
    记 = 中文书名([(m["title"]["native"], (m["startDate"] or {}).get("year")) for m in 全.values()])
    for m in 全.values():
        b, 看 = 记.get(m["title"]["native"]) or {}, {}
        for e in m["externalLinks"] or []:
            k = 正版.get(e["site"])
            if k and k[0] and e["url"].startswith("https://") and k[0] not in 看:
                看[k[0]] = [k[0], e["url"], k[1]]
        原 = m["title"]["native"] or ""
        名 = b.get("cn") or (media.简(原) if m["countryOfOrigin"] == "CN" and re.search(r"[\u4e00-\u9fff]", 原) else "") or m["title"]["english"] or m["title"]["romaji"]
        out["items"]["m%d" % m["id"]] = {k: v for k, v in {"n": 名, "o": 原 if 原 != 名 else (m["title"]["english"] or ""), "s": round((m["averageScore"] or 0) / 10, 1), "y": (m["startDate"] or {}).get("year") or 0, "g": media.类(m["genres"]), "ch": m["chapters"] or 0,
            "end": 1 if m["status"] == "FINISHED" else 0, "im": m["coverImage"]["large"], "u": m["siteUrl"], "w": sorted(看.values(), key=lambda a: -a[2])[:4]}.items() if v}
    for k, L in 榜.items():
        out["lists"][k] = ["m%d" % m["id"] for m in L]


书榜 = {"cn": "best-sellers-chinese", "lit": "chin-每周畅销榜-文学", "non": "chin-每周畅销榜-非文学", "en": "best-sellers-english", "my": "best-sellers-malay",
      "fic": "english-department-fiction-hot-picks", "nonf": "english-department-non-fiction-new-arrivals", "manga": "101003-manga"}      # 大众书局的榜


def 店(类, n=100):
    out = []
    for p in get_json("https://www.popularonline.com.my/collections/%s/products.json?limit=%d" % (urllib.parse.quote(类), n), tries=1)["products"]:
        if not p["variants"]:
            continue
        v = min(p["variants"], key=lambda v: (not v["available"], float(v["price"] or 0)))
        a, o = round(float(v["price"] or 0), 2), round(float(v["compare_at_price"] or 0), 2)
        if a <= 0:                                   # 没定价的不放
            continue
        im = p["images"][0]["src"] if p["images"] else ""
        out.append({k: v2 for k, v2 in {"n": text(p["title"])[:110], "a": text(p["vendor"])[:40], "p": a, "o": o if o > a else 0, "x": 0 if v["available"] else 1, "s": "大众书局",
                                        "im": im + ("&" if "?" in im else "?") + "width=160" if im else "", "u": "https://www.popularonline.com.my/products/" + urllib.parse.quote(p["handle"], safe="%")}.items() if v2})
    return out


def 书店(out):
    """一排抓不到只留那一排上次的；全部都抓到才算更新过，网页上的时间才会往前"""
    旧, 坏 = load("books.json", {}).get("shop", {}), 0
    for 键, 类 in 书榜.items():
        try:
            if 坏 >= 2:
                raise RuntimeError("它说太快了，下次再读")
            out["shop"][键] = 店(类)
        except Exception as e:
            坏 += 1
            print("大众书局", 类, "没抓到，用上次的：", str(e)[:80])
            out["shop"][键] = 旧.get(键, [])
        time.sleep(6 if 坏 < 2 else 0)               # 读太快会被挡（429）
    if 坏 == len(书榜):
        raise RuntimeError("大众书局读不到")
    return not 坏


def 世界(out):
    for k in ("daily", "weekly", "monthly", "yearly"):
        L = []
        for w in get_json("https://openlibrary.org/trending/%s.json?limit=100" % k, timeout=60)["works"]:
            if not w.get("title") or not w.get("author_name") or re.search(r"erotic|sex\b|porn|kama ?sutra", w["title"], re.I):
                continue
            L.append({x: y for x, y in {"n": w["title"][:110], "a": ", ".join(w["author_name"][:2])[:60], "y": w.get("first_publish_year") or 0, "im": "https://covers.openlibrary.org/b/id/%d-M.jpg" % w["cover_i"] if w.get("cover_i") else "",
                                       "u": "https://openlibrary.org" + w["key"], "free": 1 if w.get("ebook_access") == "public" else 0, "borrow": 1 if w.get("ebook_access") == "borrowable" else 0}.items() if y})
        out["world"][k] = L[:100]
        time.sleep(1.5)


def 免费(out):
    L = []
    for n in range(1, 7):
        for b in get_json("https://gutendex.com/books/?languages=zh&sort=popular&page=%d" % n, timeout=60)["results"]:
            f = b["formats"]
            网 = next((f[k] for k in f if k.startswith("text/html")), "https://www.gutenberg.org/ebooks/%d" % b["id"])
            L.append({"n": media.简(b["title"].split(";")[0].split(":")[0])[:60], "o": b["title"][:80], "a": ", ".join(x["name"] for x in b["authors"][:2])[:50], "u": 网, "ep": f.get("application/epub+zip", ""), "im": f.get("image/jpeg", "")})
        time.sleep(1.5)
    out["gut"] = L


def run():
    旧, out, 新 = load("books.json", {}), {"items": {}, "lists": {}, "shop": {}, "world": {}, "gut": []}, 0
    时 = {k: v for k, v in 旧.get("times", {}).items() if k != "书店畅销榜"}
    for 名, f, 键 in (("漫画和轻小说", 漫画, ("items", "lists")), ("大众书局的书榜", 书店, ("shop",)), ("Open Library", 世界, ("world",)), ("免费中文书", 免费, ("gut",))):
        try:
            if f(out) is not False:
                时[名] = now().strftime("%Y-%m-%d %H:%M")
            新 += 1
        except Exception as e:
            print(名, "没抓到，用上次的：", str(e)[:140])
            for k in 键:
                out[k] = 旧.get(k, out[k])
    if not 新:
        raise RuntimeError("书这次都没抓到")
    out["times"], out["updated"] = 时, now().strftime("%Y-%m-%d %H:%M")
    save("books.json", out)
    print("书：", {k: len(v) for k, v in out["lists"].items()}, {k: len(v) for k, v in out["shop"].items()}, {k: len(v) for k, v in out["world"].items()}, len(out["gut"]), "有中文名", sum(1 for x in out["items"].values() if re.search(r"[\u4e00-\u9fff]", x["n"])), "/", len(out["items"]))


if __name__ == "__main__":
    run()
