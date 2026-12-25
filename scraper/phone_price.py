"""马来西亚手机价格：DirectD（公开的商品资料）、苹果官网。"""
import re, time
from common import *

牌 = [("iPhone", r"iphone"), ("三星", r"samsung|galaxy"), ("小米", r"xiaomi|redmi|poco|\bmi \d"), ("HONOR", r"honor"), ("OPPO", r"oppo"), ("vivo", r"vivo|iqoo"),
     ("华为", r"huawei"), ("realme", r"realme"), ("OnePlus", r"oneplus"), ("Nothing", r"nothing|\bcmf\b"), ("Infinix", r"infinix"), ("红魔", r"nubia|redmagic"),
     ("ASUS", r"asus|rog"), ("Google", r"pixel"), ("ZTE", r"\bzte\b"), ("TECNO", r"tecno")]
不是手机 = re.compile(r"protection plan|case|cover|charger|cable|watch|buds|tablet|\bpad\b|ipad|film|protector|adapter|powerbank|laptop|sim card|deposit|pre-?order fee|holder|pencil|keyboard|speaker", re.I)


def 容量(s):
    """标题里所有的「几 GB／几 TB」：24 以下的是内存，64 以上和 TB 是容量，先写哪个都行。"""
    数 = [int(a) * (1000 if b.upper() == "TB" else 1) for a, b in re.findall(r"(?<!\d)(\d{1,4})\s?(GB|TB)\b", s, re.I)]
    return next((x for x in 数 if x <= 24), 0), next((x for x in 数 if x in (32, 64, 128, 256, 512, 1000, 2000)), 0)


def directd():
    out, 见 = [], set()
    for c in ("smartphone", "iphone"):
        for n in range(1, 5):
            v = get_json("https://www.directd.com.my/collections/%s/products.json?limit=250&page=%d" % (c, n))["products"]
            time.sleep(4)
            for p in v:
                t = text(p["title"])
                if p["id"] in 见 or 不是手机.search(t) or "hidden" in p["tags"] or re.search(r"pre-?order|booking|deposit|register", t + " ".join(p["tags"]), re.I):
                    continue
                见.add(p["id"])
                名 = next((k for k, r in 牌 if re.search(r, t + " " + p["vendor"], re.I)), "")
                if not 名:
                    continue
                # 同一款不同容量分开列，不同颜色只留最便宜的
                档 = {}
                for x in p["variants"]:
                    价 = round(float(x["price"] or 0))
                    if 价 < 200:
                        continue
                    ram, rom = 容量(x["title"])
                    r0, m0 = 容量(t)
                    if 价 < 500 and (rom or m0) >= 256:          # 256GB 的手机没有这种价：是订金
                        continue
                    k = (ram or r0, rom or m0)
                    原 = round(float(x["compare_at_price"] or 0))
                    y = (0 if x["available"] else 1, 价, 原 if 原 > 价 else 0, x["id"], 1 if re.search(r"pre-?order", x["title"], re.I) else 0)
                    if k not in 档 or y < 档[k]:
                        档[k] = y
                for (ram, rom), (缺, 价, 原, vid, 预) in 档.items():
                    短 = re.sub(r"\s*[\[(][^\])]*(?:GB|TB)[^\])]*[\])]", "", t)
                    im = p["images"][0]["src"] if p["images"] else ""
                    out.append({"id": "dd%d-%d-%d" % (p["id"], ram, rom), "n": re.sub(r"\s+", " ", 短).strip(" -|"), "br": 名, "p": 价, "o": 原, "x": 缺, "s": "DirectD",
                                "u": "https://www.directd.com.my/products/%s?variant=%d" % (p["handle"], vid), "im": im + ("&" if "?" in im else "?") + "width=200" if im else "",
                                "ram": ram, "ssd": rom, "pre": 预, "used": 1 if re.search(r"pre-?owned|refurb|used|second ?hand", t, re.I) else 0, "c": p["published_at"][:10] if p.get("published_at") else ""})
            if len(v) < 250:
                break
    return out


def apple():
    out = []
    t = get("https://www.apple.com/my/shop/buy-iphone")
    链 = sorted(set(re.findall(r"/my/shop/buy-iphone/(iphone-[a-z0-9-]+)", t)))
    for slug in 链[:14]:
        try:
            h = get("https://www.apple.com/my/shop/buy-iphone/" + slug)
        except Exception:
            continue
        time.sleep(1)
        for j in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>', h, re.S):
            try:
                d = json.loads(j)
            except ValueError:
                continue
            if isinstance(d, dict) and d.get("@type") == "Product" and d.get("offers"):
                O = d["offers"] if isinstance(d["offers"], list) else [d["offers"]]
                lo = min((float(o.get("lowPrice") or o.get("price") or 1e9) for o in O), default=1e9)
                lo = 0 if lo >= 1e9 else lo
                if lo:
                    out.append({"id": "ap" + slug, "n": text(d["name"]), "br": "iPhone", "p": round(float(lo)), "o": 0, "x": 0, "s": "苹果官网", "u": d.get("url") or "https://www.apple.com/my/shop/buy-iphone/" + slug,
                                "im": re.sub(r"wid=\d+&hei=\d+", "wid=200&hei=200", d.get("image", "") if isinstance(d.get("image"), str) else ""), "ram": 0, "ssd": 0, "起": 1})
                break
    return out


def run():
    旧 = load("phone.json", {})
    L, 店况, 新 = [], 旧.get("shops", {}), 0
    for 名, f, 最少 in (("DirectD", directd, 60), ("苹果官网", apple, 2)):
        try:
            v = f()
            if len(v) < 最少:
                raise ValueError("只有 %d 台，太少" % len(v))
            店况[名] = now().strftime("%Y-%m-%d %H:%M"); 新 += 1
        except Exception as e:
            print(名, "没抓到，用上次的：", str(e)[:120])
            v = [x for x in 旧.get("list", []) if x["s"] == 名]
        L += v
    if not 新 or len(L) < 40:
        raise RuntimeError("手机价钱这次没抓到")
    记价(L, "phone_history.json")
    # 每个价位里：8GB＋256GB 起（一千以下放宽到 4GB＋128GB），最便宜的先列（规则简单、看得懂）
    好 = []
    for 低, 高 in ((0, 1000), (1000, 1800), (1800, 3000), (3000, 99999)):
        c = sorted((x for x in L if not x["x"] and not x.get("used") and not x.get("pre") and 低 <= x["p"] < 高 and x["ssd"] >= (256 if 低 else 128) and (x["ram"] >= (8 if 低 else 4) or x["br"] == "iPhone")), key=lambda x: (x["p"], -x["ram"]))
        好.append([低, 高, [x["id"] for x in c[:10]]])
    save("phone.json", {"updated": now().strftime("%Y-%m-%d %H:%M"), "shops": 店况, "list": L, "best": 好, "brands": [b for b, _ in 牌 if any(x["br"] == b for x in L)]})
    print("手机：", len(L), "台", [(a, b, len(c)) for a, b, c in 好])


if __name__ == "__main__":
    run()
