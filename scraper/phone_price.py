"""马来西亚手机价格：DirectD（公开的商品资料）、苹果官网。"""
import re, time
from common import *

牌 = [("iPhone", r"iphone"), ("三星", r"samsung|galaxy"), ("小米", r"xiaomi|redmi|poco|\bmi \d"), ("HONOR", r"honor"), ("OPPO", r"oppo"), ("vivo", r"vivo|iqoo"),
     ("华为", r"huawei"), ("realme", r"realme"), ("OnePlus", r"oneplus"), ("Nothing", r"nothing|\bcmf\b"), ("Infinix", r"infinix"), ("红魔", r"nubia|redmagic"),
     ("ASUS", r"asus|rog"), ("Google", r"pixel"), ("ZTE", r"\bzte\b"), ("TECNO", r"tecno")]
不是手机 = re.compile(r"protection plan|case|cover|charger|cable|watch|buds|tablet|\bpad\b|ipad|film|protector|adapter|powerbank|laptop|sim card|deposit|pre-?order fee|holder|pencil|keyboard|speaker|teleconverter|\blens\b|strap|stand\b", re.I)


def 容量(s):
    """标题里所有的「几 GB／几 TB」：24 以下的是内存，64 以上和 TB 是容量，先写哪个都行。"""
    数 = [int(a) * (1000 if b.upper() == "TB" else 1) for a, b in re.findall(r"(?<!\d)(\d{1,4})\s?(GB|TB)\b", s, re.I)]
    return next((x for x in 数 if x <= 24), 0), next((x for x in 数 if x in (32, 64, 128, 256, 512, 1000, 2000)), 0)


def 规格(d):
    """从商品说明里拆出处理器、屏幕、相机、电池、充电、重量、防水。拆不出来的就空着，不猜。"""
    d = re.sub(r"[®™]", "", d)
    出 = {}
    m = re.search(r"(Snapdragon\s+(?:X?\d\w*|\d)(?:\s?s)?\+?(?:\s+(?:Elite|Extreme|Plus|\+|Gen\s?\d+|for Galaxy))*|(?:MediaTek\s+)?Dimensity\s+\d{4}(?:[- ](?:Turbo|Ultra|Ultimate|Max|Energy|Elite|s|e))*\+?|(?:MediaTek\s+)?Helio\s+\w+(?:\s(?:Ultra|Ultimate|Max))?|Exynos\s+\d{4}|Kirin\s+\w+|Tensor\s+G\d|Unisoc\s+\w+|\bA\d{2}(?:\s(?:Pro|Bionic))?(?=\s+chip)|XRING\s+\w+)", d, re.I)
    if m:
        出["chip"] = re.sub(r"\s+", " ", m.group(1)).replace("MediaTek ", "").strip()[:40]
    m = re.search(r"\b([4-8]\.\d{1,2})[- ]?(?:inch|\"|''|”|″)", d, re.I)
    if m:
        后 = d[m.start():m.start() + 170]
        料 = re.search(r"(LTPO\s*)?(AMOLED|OLED|P-?OLED|IPS|LCD|TFT|Super Retina)", 后, re.I)
        出["scr"] = m.group(1) + " 寸" + (" " + re.sub(r"\s+", " ", 料.group(0)).upper().replace("SUPER RETINA", "OLED") if 料 else "")
    m = [int(x) for x in re.findall(r"\b(60|90|120|144|165|185)\s?Hz\b", d, re.I)]
    if m:
        出["hz"] = max(m)
    m = re.search(r"(?<![\d.,])(\d{1,2}[,.]?\d{3})\s?mAh", d, re.I)
    if m:
        出["bat"] = int(re.sub(r"\D", "", m.group(1)))
    m = [int(x) for x in re.findall(r"\b(\d{2,3})\s?W\b(?=[^.]{0,30}(?:charg|flash|super|turbo|wired|adapter))", d, re.I)]
    if m:
        出["chg"] = max(m)
    后 = re.search(r"Rear Camera(?:s| System)?[^:]{0,40}:(.{0,420}?)(?:Front|Selfie|Battery|$)", d, re.I)
    镜 = [int(x) for x in re.findall(r"\b(\d{1,3})\s?MP", 后.group(1), re.I)] if 后 else []
    if not 镜:
        m = re.search(r"(?<!front )(?<!front camera )(?<!front camera: )(?<!selfie )(?<!selfie camera )(?<!\d)((?:\d{2,3}\s?MP(?:(?!front|selfie)[^+.]){0,28}\+\s*){1,3}\d{1,3}\s?MP)", d, re.I)
        镜 = [int(x) for x in re.findall(r"(\d{1,3})\s?MP", m.group(1), re.I)] if m else [int(x) for x in re.findall(r"\b(\d{2,3})\s?MP\b(?:(?!front|selfie)[^.\d]){0,20}(?:main|rear|camera|fusion)", d, re.I)[:1]]
    if 镜 and not (len(镜) > 1 and max(镜) <= 12):               # 只抓到前镜头的不写
        出["cam"] = "＋".join(str(x) for x in 镜[:4]) + " 百万像素"
    m = (re.search(r"(?:Front|Selfie)[^.:\d]{0,30}:\s*(\d{1,3})\s?MP", d, re.I)          # 「Front Camera: 32MP」最准，先看
         or re.search(r"\b(\d{1,3})\s?MP(?:(?!main|rear|wide|macro|tele|fusion)[^.,+\d]){0,20}(?:front|selfie)", d, re.I)
         or re.search(r"(?:Front|Selfie)[^.:\d]{0,30}?\b(\d{1,3})\s?MP", d, re.I))
    if m:
        出["sel"] = int(m.group(1))
    m = re.search(r"\bIP(6[4-9]K?)\b", d, re.I)
    if m:
        出["ip"] = "IP" + max(x.upper() for x in re.findall(r"\bIP(6[4-9]K?)\b", d, re.I))
    m = re.search(r"\b(?!256)(1[4-9]\d|2[0-9]\d)(?:\.\d+)?\s?(?:g|grams)\b", d)
    if m:
        出["wt"] = int(m.group(1))
    return 出


def 收(P, 店, 域, 头):
    """Shopify 的商品 → 手机。同一款不同容量分开列，不同颜色只留最便宜的。"""
    out = []
    for p in P:
        t = text(p["title"])
        标 = p["tags"] if isinstance(p["tags"], list) else [p["tags"]]
        if 不是手机.search(t) or "hidden" in 标 or re.search(r"pre-?order|booking|deposit|register", t + " ".join(标), re.I):
            continue
        名 = next((k for k, r in 牌 if re.search(r, t + " " + p["vendor"], re.I)), "")
        if not 名:
            continue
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
        规 = 规格(text(p.get("body_html") or "")[:9000])
        for (ram, rom), (缺, 价, 原, vid, 预) in 档.items():
            短 = re.sub(r"\s*[\[(][^\])]*(?:GB|TB)[^\])]*[\])]", "", t)
            im = p["images"][0]["src"] if p["images"] else ""
            out.append({"id": "%s%d-%d-%d" % (头, p["id"], ram, rom), "n": re.sub(r"\s+", " ", 短).strip(" -|"), "br": 名, "p": 价, "o": 原, "x": 缺, "s": 店,
                        "u": "https://%s/products/%s?variant=%d" % (域, p["handle"], vid), "im": im + ("&" if "?" in im else "?") + "width=200" if im else "",
                        "ram": ram, "ssd": rom, "pre": 预, "used": 1 if re.search(r"pre-?owned|refurb|used|second ?hand", t, re.I) else 0, "c": p["published_at"][:10] if p.get("published_at") else "", "sp": 规})
    return out


def 翻页(域, 路, 页=5):
    L = {}
    for n in range(1, 页):
        v = get_json("https://%s/%sproducts.json?limit=250&page=%d" % (域, 路, n), timeout=60)["products"]
        time.sleep(4)
        L.update({p["id"]: p for p in v})
        if len(v) < 250:
            break
    return L


def directd():
    P = {}
    for c in ("smartphone", "iphone"):
        P.update(翻页("www.directd.com.my", "collections/%s/" % c))
    return 收(P.values(), "DirectD", "www.directd.com.my", "dd")


def 连锁(域, 店, 头, 种):
    P = [p for p in 翻页(域, "", 12).values() if re.search(种, p.get("product_type") or "", re.I)]
    好 = {}
    for x in 收(P, 店, 域, 头):                              # 有的店每个颜色开一个商品：同款同容量只留最便宜的
        x["n"] = re.split(r"\s+\d+\s?(?:GB|TB)\b", x["n"])[0]
        k = (x["n"].lower(), x["ram"], x["ssd"], x["used"])
        if k not in 好 or (x["x"], x["p"]) < (好[k]["x"], 好[k]["p"]):
            好[k] = x
    return list(好.values())


def urban():
    return 连锁("www.urbanrepublic.com.my", "Urban Republic", "ur", r"^smartphone$|^iphone$|phone handset")


def machines():
    return 连锁("www.machines.com.my", "Machines", "mc", r"^iphone( \w+)?$")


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
    for 名, f, 最少 in (("DirectD", directd, 60), ("Urban Republic", urban, 25), ("Machines", machines, 10), ("苹果官网", apple, 2)):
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
    同 = {}                                                      # 有的店没写规格：同一款借别家写的
    型 = lambda x: re.sub(r"\b(5g|apple|new|galaxy|samsung|xiaomi|vivo|oppo|honor|realme|dual sim|nfc)\b|[^a-z0-9+]", "", re.sub(r"\((?!\d\w?( pro)?\)).*?\)|\d+\s?(gb|tb)", "", x["n"].lower().replace("lte", "4g")))      # 括号里是型号的（3a、4b）要留着，4G 和 5G 是两款
    for x in L:
        if len(x.get("sp") or {}) > len(同.get(型(x), {})):
            同[型(x)] = x["sp"]
    for x in L:
        x["sp"] = dict(同.get(型(x), {}), **(x.get("sp") or {}))
        x["ty"] = 型(x)[:40]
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
