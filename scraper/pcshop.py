"""电脑游戏分平台：Xbox PC（Game Pass 名单和马币价）、Epic、育碧、几家正版激活码店的折扣。一天两次。
折扣来自 CheapShark（美元，照他们的规定用他们的链接带过去）；中文名、标签和 Steam 马币价来自 Steam。"""
import re, time
import games
from media import 简
from common import *

鲨 = "https://www.cheapshark.com/api/1.0/"
店 = (("epic", "25", "Epic", 3), ("ubi", "13", "育碧", 2), ("fan", "15", "Fanatical", 2), ("gmg", "3", "Green Man Gaming", 2), ("gp", "27", "Gamesplanet", 2))


def xbox(out):
    单 = lambda i: [x["id"] for x in get_json("https://catalog.gamepass.com/sigls/v2?id=%s&language=en-us&market=MY" % i) if x.get("id")]
    全 = 单("fdd9e2a7-0fee-49f6-ad69-4354098401ff")
    if len(全) < 150:
        raise RuntimeError("Game Pass 只有 %d 个" % len(全))
    try:
        刚 = [x for x in 单("163cdff5-442e-4957-97f5-1050a3546511")]
    except Exception as e:
        print("  Game Pass 新加入没抓到", str(e)[:60]); 刚 = []
    L = {}
    for i in range(0, len(全), 20):
        for p in get_json("https://displaycatalog.mp.microsoft.com/v7.0/products?bigIds=%s&market=MY&languages=zh-hans,zh-hant,en-my,en-us&MS-CV=abc.1" % ",".join(全[i:i + 20]), timeout=60).get("Products", []):
            名 = (p.get("LocalizedProperties") or [None])[0]
            if not 名 or not 名.get("ProductTitle"):
                continue
            图 = {}
            for m in 名.get("Images") or []:
                图.setdefault(m["ImagePurpose"], m["Uri"])
            价 = 原 = 0
            for s in p.get("DisplaySkuAvailabilities") or []:
                for a in s.get("Availabilities") or []:
                    q = (a.get("OrderManagementData") or {}).get("Price") or {}
                    if a.get("RemediationRequired") or a.get("Remediations"):      # 要有会员才有的价钱，不算
                        continue
                    if "Purchase" in (a.get("Actions") or []) and q.get("CurrencyCode") == "MYR" and q.get("ListPrice") and (not 价 or q["ListPrice"] < 价):
                        价, 原 = q["ListPrice"], q.get("MSRP") or 0
            评 = next((u for u in (p.get("MarketProperties") or [{}])[0].get("UsageData") or [] if u.get("AggregateTimeSpan") == "AllTime"), {})
            im = next((图[k] for k in ("Poster", "BoxArt", "FeaturePromotionalSquareArt", "Logo") if 图.get(k)), "")
            日 = ((p.get("MarketProperties") or [{}])[0].get("OriginalReleaseDate") or "")[:4]
            L[p["ProductId"]] = {k: v for k, v in {"n": 简(re.sub(r"[™®]", "", 名["ProductTitle"])), "d": 简(text(名.get("ShortDescription") or 名.get("ProductDescription")))[:120], "im": ("https:" + im + "?w=200&h=300&q=80") if im.startswith("//") else "", "p": round(价, 2), "o": round(原, 2) if 原 > 价 else 0,
                                               "g": ((p.get("Properties") or {}).get("Categories") or [(p.get("Properties") or {}).get("Category") or ""])[:2], "r": round((评.get("AverageRating") or 0), 1), "rc": 评.get("RatingCount") or 0, "y": 日 if 日 > "1980" else ""}.items() if v}
        time.sleep(0.6)
    if len(L) < 150:
        raise RuntimeError("Game Pass 资料只有 %d 个" % len(L))
    out["xbox"] = {"list": [dict(L[i], i=i) for i in 全 if i in L], "new": [i for i in 刚 if i in L]}


def 折(out):
    率 = get_json("https://open.er-api.com/v6/latest/USD")["rates"]["MYR"]
    料, 号 = {}, set()
    for 键, 店号, 名, 页 in 店:
        L = []
        for n in range(页):
            D = get_json(鲨 + "deals?storeID=%s&onSale=1&pageSize=60&pageNumber=%d&sortBy=%s" % (店号, n, "DealRating"))
            L += D; time.sleep(1.6)
            if len(D) < 60:
                break
        料[键] = L; 号 |= {int(x["steamAppID"]) for x in L if x.get("steamAppID")}
    S, 出 = games.详情(sorted(号)), {}
    for 键, 店号, 名, 页 in 店:
        见, 出[键] = set(), []
        for x in 料[键]:
            a, 美 = int(x.get("steamAppID") or 0), float(x["salePrice"])
            s = S.get(a) or {}
            if x["title"] in 见 or (a and not s) or not (s or int(x.get("metacriticScore") or 0)):      # Steam 查不到或没人评过的不列（多半是 DLC、下架或成人的）
                continue
            if float(x["normalPrice"]) <= 0 or s.get("rc", 0) < 100 and not int(x.get("metacriticScore") or 0):
                continue
            见.add(x["title"])
            出[键].append({k: v for k, v in {"n": s.get("n") or x["title"], "e": x["title"], "u": x["dealID"], "us": 美, "uo": float(x["normalPrice"]), "off": round(float(x["savings"])), "p": round(美 * 率, 2), "sp": s.get("p", 0), "a": a, "im": s.get("im") or (x.get("thumb") or "").replace("http://", "https://"), "t": s.get("t"), "r": s.get("r"), "rc": s.get("rc")}.items() if v or k in ("us", "uo", "off")})
    if len(出["epic"]) < 20:
        raise RuntimeError("Epic 折扣只有 %d 个" % len(出["epic"]))
    out["deals"], out["rate"] = 出, 率


def run():
    旧, out, 时, 新 = load("live/pcshop.json", {}), {}, dict(load("live/pcshop.json", {}).get("times", {})), 0
    for 名, f, 键们 in (("Xbox PC", xbox, ("xbox",)), ("各店折扣", 折, ("deals", "rate"))):
        try:
            f(out); 时[名] = now().strftime("%Y-%m-%d %H:%M"); 新 += 1
        except Exception as e:
            print(名, "没抓到，用上次的：", str(e)[:140])
            for k in 键们:
                if k in 旧:
                    out[k] = 旧[k]
    if not 新:
        raise RuntimeError("各平台这次都没抓到")
    out["times"] = 时
    save("live/pcshop.json", out)
    print("电脑平台：Xbox", len(out.get("xbox", {}).get("list", [])), "新", len(out.get("xbox", {}).get("new", [])), {k: len(v) for k, v in out.get("deals", {}).items()})


if __name__ == "__main__":
    run()
