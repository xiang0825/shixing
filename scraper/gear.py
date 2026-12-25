"""电脑外设和手机配件：Brightstar、DirectD（都是公开的商品资料，马币价）。"""
import re, time
import brightstar as bs
from common import *

外设 = [("mouse", "鼠标", ("Gaming Mouse", "Productivity Mouse")), ("kb", "键盘", ("Gaming Keyboard", "Productivity Keyboard")), ("combo", "键鼠套装", ("Peripherals Combo",)), ("head", "头戴耳机", ("Gaming Headset", "Headphones", "Headphone")),
      ("mic", "麦克风", ("Microphone",)), ("pad", "鼠标垫", ("Mouse Pad",)), ("spk", "电脑喇叭", ("Desktop Speaker",)), ("cam", "视讯镜头", ("Web Camera",)), ("ctl", "手柄", ("Game Controller", "Console Controller")),
      ("hub", "扩充坞", ("USB Dock & Hubs",)), ("net", "路由器", ("Wi-Fi Router", "Mesh Wi-Fi Router")), ("disk", "移动硬盘 U 盘", ("Portable Hard Disk", "Flash Drive")), ("prt", "打印机", ("Inkjet Printer", "Laserjet Printer", "Printer")), ("bag", "电脑包", ("Bag & Sleeve",))]
手机件 = [("tws", "无线耳机"), ("pb", "充电宝"), ("chg", "充电头"), ("cable", "充电线"), ("case", "手机壳、保护贴"), ("mount", "支架"), ("watch", "智能手表"), ("tab", "平板"), ("bspk", "蓝牙喇叭"), ("other", "其他")]


def 哪种(t, 型):
    s = t.lower()
    if 型 in ("True Wireless Earbuds", "Earphones"): return "tws"
    if 型 == "Wireless Speaker": return "bspk"
    if 型 == "Wearable": return "watch"
    if 型 in ("Mobile Devices", "Tablet"): return "tab" if re.search(r"tab|ipad|pad", s) else ""
    for r, k in ((r"power ?bank|power pack|\d{4,5}\s?mah|battery pack", "pb"), (r"earbud|earphone|tws|buds|airpods", "tws"), (r"screen protector|tempered|film|privacy|\bcase\b|cover|casing|pouch|sleeve", "case"), (r"stand|holder|mount|tripod|ring|selfie", "mount"),
                 (r"charger|adapter|\bgan\b|wall|charging (?:pad|station|dock)|magsafe|qi2|\d{2,3}w(?!.*cable)", "chg"), (r"cable|lightning|usb-?c to", "cable"), (r"watch|band", "watch"), (r"speaker", "bspk"), (r"\btab\b|tablet|ipad|\bpad\b", "tab")):
        if re.search(r, s):
            return k
    return "other"


def 收(p, k, s, u, im):
    a = sorted((0 if v["available"] else 1, round(float(v["price"] or 0)), round(float(v["compare_at_price"] or 0)), v["id"]) for v in p["variants"] if float(v["price"] or 0) >= 3)
    if not a:
        return None
    缺, 价, 原, vid = a[0]
    t = text(p["title"])
    旧 = 1 if re.search(r"open box|demo unit|display unit|refurb|used|pre-?owned", t, re.I) else 0
    n = re.sub(r"[™®]", "", re.sub(r"\[(?:open box|demo unit|flash sales only|clea?r?e?arance|display unit|used)\]\s*|\s*\[[^\]]*\]", "", t, flags=re.I))
    return {x: y for x, y in {"id": s[:2].lower() + str(p["id"]), "c": k, "n": re.sub(r"\s+", " ", n).strip(" -|"), "p": 价, "o": 原 if 原 > 价 else 0, "x": 缺, "us": 旧, "s": s, "u": u(p, vid), "im": im(p), "br": text(p["vendor"])[:20]}.items() if y or x == "p"}


def brightstar():
    型 = {x: k for k, _, L in 外设 for x in L}
    手 = {"Mobile Accessories", "Powerbank", "True Wireless Earbuds", "Earphones", "Charging & Data Cable", "Wearable", "Mobile Devices", "Tablet", "Wireless Speaker"}
    G, M = [], []
    for p in bs.全部():
        t = p["product_type"]
        if t in 型:
            G.append(收(p, 型[t], "Brightstar", bs.链, bs.图))
        elif t in 手:
            k = 哪种(p["title"], t)
            if k:
                M.append(收(p, k, "Brightstar", bs.链, bs.图))
    return [x for x in G if x], [x for x in M if x]


def directd():
    M, 见 = [], set()
    u = lambda p, v: "https://www.directd.com.my/products/%s?variant=%d" % (p["handle"], v)
    im = lambda p: (lambda s: s + ("&" if "?" in s else "?") + "width=200" if s else "")(p["images"][0]["src"] if p["images"] else "")
    for c, 定 in (("tws-earbuds", "tws"), ("powerbank", "pb"), ("power-adapter", "chg"), ("smartwatch", "watch"), ("tablet", "tab"), ("screen-protectors", "case"), ("accessories", "")):
        for p in get_json("https://www.directd.com.my/collections/%s/products.json?limit=250" % c)["products"]:
            if p["id"] in 见 or re.search(r"protection plan|deposit|gift card", p["title"], re.I) or "hidden" in p["tags"]:
                continue
            见.add(p["id"])
            x = 收(p, 定 or 哪种(p["title"], p["product_type"]), "DirectD", u, im)
            if x:
                M.append(x)
        time.sleep(4)
    return M


def run():
    旧, 店, 新 = load("gear.json", {}), load("gear.json", {}).get("shops", {}), 0
    G, M = [], []
    try:
        G, M = brightstar()
        if len(G) < 150:
            raise ValueError("外设只有 %d 件" % len(G))
        店["Brightstar"] = now().strftime("%Y-%m-%d %H:%M"); 新 += 1
    except Exception as e:
        print("外设没抓到，用上次的：", str(e)[:120]); G, M = 旧.get("gear", []), [x for x in 旧.get("mob", []) if x["s"] == "Brightstar"]
    try:
        D = directd()
        if len(D) < 60:
            raise ValueError("只有 %d 件" % len(D))
        店["DirectD"] = now().strftime("%Y-%m-%d %H:%M"); 新 += 1
    except Exception as e:
        print("DirectD 配件没抓到，用上次的：", str(e)[:120]); D = [x for x in 旧.get("mob", []) if x["s"] == "DirectD"]
    if not 新:
        raise RuntimeError("外设和手机配件这次都没抓到")
    M += D
    记价(G + M, "gear_history.json")
    save("gear.json", {"updated": now().strftime("%Y-%m-%d %H:%M"), "shops": 店, "gear": G, "mob": M, "gcats": [[k, n] for k, n, _ in 外设], "mcats": [[k, n] for k, n in 手机件 if any(x["c"] == k for x in M)]})
    import collections
    print("外设：", dict(collections.Counter(x["c"] for x in G)), "手机配件：", dict(collections.Counter(x["c"] for x in M)))


if __name__ == "__main__":
    run()
