"""游戏榜：Steam（马币价钱）、Epic 免费送、iPhone 马来西亚榜、历年得奖。
周榜用 Steam 官方每周畅销前 100（全球）；月榜、年榜是把每一周的名次加起来算的。
iPhone 只公布当天的榜，月榜年榜从 2026-12-25 开始自己每天记、自己加。"""
import base64, re, time, urllib.parse
from common import *

API = "https://api.steampowered.com/"


def _v(n):
    o = b""
    while True:
        b = n & 127; n >>= 7; o += bytes([b | (128 if n else 0)])
        if not n:
            return o


def 周榜(起=0):
    """起＝那一周星期二零点（UTC）的时间；0＝最新一周。返回 (起, [appid…])。"""
    ctx = b"\x0a" + _v(8) + b"schinese" + b"\x1a" + _v(2) + b"MY"
    m = b"\x12" + _v(len(ctx)) + ctx + (b"\x20" + _v(起) if 起 else b"") + b"\x28\x00\x30" + _v(100)
    r = get_json(API + "IStoreTopSellersService/GetWeeklyTopSellers/v1/?format=json&input_protobuf_encoded=" + urllib.parse.quote(base64.b64encode(m).decode()))["response"]
    return r.get("start_date", 0), [x["appid"] for x in r.get("ranks", []) if x.get("appid")]


def 搜(参, 几页=4):
    L = []
    for n in range(几页):
        h = get_json("https://store.steampowered.com/search/results/?query&start=%d&count=50&cc=my&l=schinese&infinite=1&ndl=1&%s" % (n * 50, 参))["results_html"]
        time.sleep(1.5)
        v = [int(x) for x in re.findall(r'data-ds-appid="(\d+)"', h)]
        L += v
        if len(v) < 40:
            break
    return list(dict.fromkeys(L))


def 详情(ids):
    """一次最多一百个：中文名、马币价钱、折扣、好评率、标签、图。"""
    标 = {t["tagid"]: t["name"] for t in get_json(API + "IStoreService/GetTagList/v1/?language=schinese")["response"]["tags"]}
    out = {}
    ids = list(dict.fromkeys(ids))
    for i in range(0, len(ids), 80):
        q = {"ids": [{"appid": x} for x in ids[i:i + 80]], "context": {"language": "schinese", "country_code": "MY"},
             "data_request": {"include_reviews": True, "include_basic_info": True, "include_assets": True, "include_release": True, "include_tag_count": 6, "include_all_purchase_options": False}}
        for x in get_json(API + "IStoreBrowseService/GetItems/v1/?input_json=" + urllib.parse.quote(json.dumps(q, separators=(",", ":"))), timeout=60)["response"].get("store_items", []):
            if x.get("success") != 1 or not x.get("name") or x.get("type") not in (0, None):      # 0＝游戏；硬件、软件、DLC 不要
                continue
            p, r = x.get("best_purchase_option") or {}, (x.get("reviews") or {}).get("summary_filtered") or {}
            a, d = x.get("assets") or {}, (x.get("release") or {}).get("steam_release_date") or 0
            图 = a.get("asset_url_format", "").replace("${FILENAME}", a.get("header") or a.get("small_capsule") or "") if a.get("asset_url_format") else ""
            成人 = set(x.get("content_descriptorids") or []) & {3, 4}              # 裸露、只限成人的不上榜
            if 成人:
                continue
            out[x["appid"]] = {k: v for k, v in {
                "n": x["name"], "free": 1 if x.get("is_free") else 0, "p": round(int(p.get("final_price_in_cents") or 0) / 100, 2), "o": round(int(p.get("original_price_in_cents") or 0) / 100, 2), "off": p.get("discount_pct") or 0, "end": max([int(q.get("discount_end_date") or 0) for q in p.get("active_discounts") or []] or [0]),
                "r": r.get("percent_positive") or 0, "rc": r.get("review_count") or 0, "y": dt.datetime.fromtimestamp(d, MY).strftime("%Y-%m-%d") if d else "", "soon": 1 if x.get("is_coming_soon") else 0,
                "d": text((x.get("basic_info") or {}).get("short_description") or "")[:110], "t": [标[t["tagid"]] for t in (x.get("tags") or [])[:4] if t["tagid"] in 标], "im": "https://shared.akamai.steamstatic.com/store_item_assets/" + 图 if 图 else ""}.items() if v}
        time.sleep(1)
    return out


def steam(out):
    周 = load("steam_weeks.json", {})
    最新, L = 周榜()
    if len(L) < 50:
        raise RuntimeError("Steam 周榜只有 %d 个" % len(L))
    周[str(最新)] = L
    年头 = int(dt.datetime(now().year, 1, 1, tzinfo=dt.timezone.utc).timestamp())
    t = 最新 - 7 * 86400
    while t >= 年头 - 6 * 86400 or t > 最新 - 28 * 86400:              # 缺的那几周补上；补过的不再问
        if str(t) not in 周:
            try:
                周[str(t)] = 周榜(t)[1]
            except Exception as e:
                print("Steam 那一周没拿到", t, str(e)[:60]); break
            time.sleep(1)
        t -= 7 * 86400
    周 = {k: v for k, v in 周.items() if int(k) > 年头 - 40 * 86400}
    save("steam_weeks.json", 周)

    def 合(几周):
        分 = {}
        for w in 几周:
            for i, a in enumerate(周.get(str(w), [])):
                分[a] = 分.get(a, 0) + 101 - (i + 1)
        return sorted(分, key=lambda a: -分[a])
    全周 = sorted((int(k) for k in 周), reverse=True)
    榜 = {"hot": 搜("filter=topsellers&category1=998"), "free": 搜("filter=topsellers&maxprice=free&category1=998"), "week": 周[str(最新)], "month": 合(全周[:4]), "year": 合([w for w in 全周 if w >= 年头 - 6 * 86400]),
         "sale": 搜("filter=topsellers&specials=1&category1=998"), "soon": 搜("filter=popularcomingsoon&category1=998"),
         "play": [x["appid"] for x in get_json(API + "ISteamChartsService/GetMostPlayedGames/v1/")["response"]["ranks"]]}
    料 = 详情([a for L in 榜.values() for a in L])
    免 = lambda a: 料[a].get("free")
    收 = {k: [a for a in L if a in 料] for k, L in 榜.items()}
    out["steam"] = {"week_of": dt.datetime.fromtimestamp(最新, MY).strftime("%Y-%m-%d"), "weeks": len(全周),
                    "hot": [a for a in 收["hot"] if not 免(a)][:200], "free": [a for a in 收["free"] if 免(a)][:200], "play": 收["play"][:100], "sale": [a for a in 收["sale"] if 料[a].get("off")][:200], "soon": [a for a in 收["soon"] if 料[a].get("soon")][:200]}
    for k in ("week", "month", "year"):
        out["steam"][k] = [a for a in 收[k] if not 免(a)][:100]
        out["steam"][k + "_free"] = [a for a in 收[k] if 免(a)][:100]
    用 = {a for v in out["steam"].values() if isinstance(v, list) for a in v}
    out["apps"] = {str(a): 料[a] for a in 用}


def epic(out):
    L = []
    for x in get_json("https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=zh-CN&country=MY&allowCountries=MY")["data"]["Catalog"]["searchStore"]["elements"]:
        p = x.get("promotions") or {}
        for 键, 现 in (("promotionalOffers", 1), ("upcomingPromotionalOffers", 0)):
            for g in p.get(键) or []:
                for o in g["promotionalOffers"]:
                    if (o.get("discountSetting") or {}).get("discountPercentage") == 0:
                        slug = next((m["pageSlug"] for m in ((x.get("catalogNs") or {}).get("mappings") or []) + (x.get("offerMappings") or [])), "") or (x.get("productSlug") or "").replace("/home", "")
                        slug = slug if re.match(r"^[a-z0-9][a-z0-9-]*$", slug) else ""
                        im = next((i["url"] for k in ("OfferImageWide", "DieselStoreFrontWide", "Thumbnail") for i in x.get("keyImages", []) if i["type"] == k), "")
                        L.append({"n": x["title"], "d": text(x.get("description"))[:110], "from": o["startDate"], "to": o["endDate"], "now": 现, "im": im + ("&" if "?" in im else "?") + "w=300&resize=1" if im else "", "u": "https://store.epicgames.com/zh-CN/" + ("p/" + slug if slug else "free-games")})
    out["epic"] = L


def ios(out):
    日, 料, d = load("ios_days.json", {}), load("ios_apps.json", {}), today()
    今 = {}
    for k, 名 in (("free", "topfreeapplications"), ("paid", "toppaidapplications"), ("gross", "topgrossingapplications")):
        今[k] = []
        for e in get_json("https://itunes.apple.com/my/rss/%s/limit=100/genre=6014/json" % 名)["feed"]["entry"]:
            i = e["id"]["attributes"]["im:id"]
            价 = e["im:price"]["attributes"]["amount"]
            链 = e["link"][0] if isinstance(e["link"], list) else e["link"]
            料[i] = {"n": e["im:name"]["label"].replace("\xa0", " "), "a": e["im:artist"]["label"][:40], "p": round(float(价), 2), "im": e["im:image"][-1]["label"], "u": 链["attributes"]["href"].split("?")[0], "d": text(e.get("summary", {}).get("label", ""))[:90]}
            今[k].append(i)
        time.sleep(1)
        if len(今[k]) < 20:
            raise RuntimeError("iPhone 榜只有 %d 个" % len(今[k]))
    日[d] = {k: v[:100] for k, v in 今.items()}
    日 = {k: 日[k] for k in sorted(日)[-370:]}

    def 合(天们, k):
        分 = {}
        for t in 天们:
            for i, a in enumerate(日[t].get(k, [])):
                分[a] = 分.get(a, 0) + 101 - (i + 1)
        return sorted(分, key=lambda a: -分[a])[:100]
    月 = [t for t in 日 if t > (now() - dt.timedelta(days=30)).strftime("%Y-%m-%d")]
    年 = [t for t in 日 if t[:4] == d[:4]]
    out["ios"] = {"since": min(日), "days": len(日), **今, **{k + "_month": 合(月, k) for k in 今}, **{k + "_year": 合(年, k) for k in 今}}
    用 = {a for v in out["ios"].values() if isinstance(v, list) for a in v}
    料 = {k: v for k, v in 料.items() if k in 用 or any(k in L for t in 日.values() for L in t.values())}
    save("ios_days.json", 日); save("ios_apps.json", 料)
    out["iapps"] = {k: 料[k] for k in 用 if k in 料}


def gog(out):
    L = []
    for 页 in (1, 2, 3):
        for p in get_json("https://catalog.gog.com/v1/catalog?limit=48&order=desc:trending&productType=in:game&countryCode=MY&currencyCode=USD&locale=en-US&page=%d" % 页)["products"]:
            价 = p.get("price") or {}
            L.append({k: v for k, v in {"n": p["title"], "p": 价.get("final", ""), "o": 价.get("base", "") if 价.get("base") != 价.get("final") else "", "off": (价.get("discount") or "").strip("-"), "s": round((p.get("reviewsRating") or 0) / 10, 1), "y": (p.get("releaseDate") or "")[:4], "im": (p.get("coverHorizontal") or "").replace("http://", "https://"), "u": p["storeLink"], "g": [g["name"] for g in (p.get("genres") or [])[:3]]}.items() if v})
        time.sleep(1.2)
    if len(L) < 40:
        raise RuntimeError("GOG 只有 %d 个" % len(L))
    out["gog"] = L


def itch(out):
    L = []
    for 榜, u in (("卖得最好", "top-sellers"), ("评分最高", "top-rated"), ("新的好游戏", "new-and-popular")):
        for i in re.findall(r"<item>(.*?)</item>", get("https://itch.io/games/%s.xml" % u), re.S):
            g = lambda k: text((re.search(r"<%s>(.*?)</%s>" % (k, k), i, re.S) or [0, ""])[1])
            名, 标 = g("title"), re.findall(r"\[([^\]]+)\]", g("title"))
            if re.search(r"nsfw|adult|18\+|hentai|erotic|lewd|porn", 名 + g("description"), re.I) or not g("link").startswith("https://"):
                continue
            图 = re.search(r"https://img\.itch\.zone/[^\s\"<>&]+", i)
            价 = next((x for x in 标 if re.search(r"^[$€£¥]\s?\d|\d\s?[$€£¥]$", x)), "")
            if any(y["u"] == g("link") for y in L):
                continue
            L.append({k: v for k, v in {"n": re.sub(r"(?:\s*\[[^\]]*\])+\s*$", "", 名).strip() or 名, "p": 价 or "免费", "b": 榜, "im": g("imageurl") or (图.group(0) if 图 else ""), "u": g("link"), "g": [x for x in 标 if x != 价 and not re.search(r"% Off|Windows|macOS|Linux|Android|Free", x)][:2]}.items() if v})
        time.sleep(1.5)
    if len(L) < 20:
        raise RuntimeError("itch.io 只有 %d 个" % len(L))
    out["itch"] = L


def run():
    旧, out, 新, 时 = load("games.json", {}), {}, 0, load("games.json", {}).get("times", {})
    for 名, f, 键 in (("Steam", steam, ("steam", "apps")), ("Epic", epic, ("epic",)), ("iPhone 游戏榜", ios, ("ios", "iapps")), ("GOG", gog, ("gog",)), ("itch.io", itch, ("itch",))):
        try:
            f(out); 时[名] = now().strftime("%Y-%m-%d %H:%M"); 新 += 1
        except Exception as e:
            print(名, "没抓到，用上次的：", str(e)[:140])
            for k in 键:
                out[k] = 旧.get(k, {} if k not in ("epic", "gog", "itch") else [])
    if not 新:
        raise RuntimeError("游戏榜这次都没抓到")
    out["awards"], out["times"], out["updated"] = load("game_awards.json", {}), 时, now().strftime("%Y-%m-%d %H:%M")
    save("games.json", out)
    print("游戏：", {k: len(v) for k, v in out.get("steam", {}).items() if isinstance(v, list)}, "Epic", len(out.get("epic", [])), {k: len(v) for k, v in out.get("ios", {}).items() if isinstance(v, list)})


if __name__ == "__main__":
    run()
