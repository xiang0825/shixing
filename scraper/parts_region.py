"""其他地区的电脑配件：菲律宾（DynaQuest、PCX、EasyPC）、印度（EliteHubs），还有马来西亚多一家 All IT。
都是店家公开的商品清单，规格用 parts.py 同一套规则拆；拆不出来的不放。每个地区只放那边店家真的在卖的。"""
import re, time
import parts
from common import *

店们 = {"PH": (("DynaQuest", "dynaquestpc.com", 16), ("PCX", "pcx.com.ph", 13), ("EasyPC", "easypc.com.ph", 31)), "IN": (("EliteHubs", "elitehubs.com", 45),), "MY": (("All IT", "www.allithypermarket.com.my", 8),)}
钱名 = {"TW": "新台币", "PH": "菲律宾比索", "IN": "印度卢比", "MY": "马来西亚令吉"}
倍 = {"PH": 14, "IN": 21, "MY": 1}
种 = (("cpu", r"^processor|^proce$"), ("mb", r"^motherboards?$|^mothe$"), ("ram", r"^ram$|^memory$|^udimm$"), ("gpu", r"^graphics? cards?$|^vga$"), ("ssd", r"^ssd|^hdd ssd$|solid state|^hard disk$|^hdd internal$|^hddint3|^hdd$"),
      ("psu", r"^psu$|power suppl"), ("case", r"^chassis$|^pc ca(?:se|binet)$"), ("cool", r"cpu cooling|liquid cooler|air cooler|pc cooler|cooling solutions|cooling parts|^coole$"), ("mon", r"^display$|monitor|^lcd$"))
不是 = {"cpu": r"cooler only|bundle|\+ .*motherboard", "mb": r"bundle|combo|raspberry", "gpu": r"bracket|holder|riser|bundle|enclosure|quadro|workstation|\bT\d00\b|RTX PRO|\bA\d000\b|R9700", "ssd": r"enclosure|dock|caddy|external|portable|adapter|\bNAS\b|surveillance|skyhawk|purple|heatsink",
       "psu": r"cable|tester|adapter|\bUPS\b|flex|server", "case": r"\bfan\b(?!s?\s*(?:included|pre))|bracket|stand|cable|panel only|with (?:meta |\w+ )?\w* ?(?:psu|power supply)|\bw/ ?psu|\d{3}w\b", "cool": r"paste|grease|pad\b|\bfans?\s*$|case fan|fan (?:case|kit|hub)|chassis fan|laptop|bracket|reverse|controller|thermal solution|\b(?:12|14)0 ?mm (?:pwm |argb |rgb |transparent )*fan|infinity|\bTL-|P12|F12|ram cool|m\.2|ssd",
       "mon": r"mount|\barm\b|stand|cable|cleaner|light ?bar|portable|\bTV\b|projector|vision|kiosk", "ram": r"so-?dimm|laptop|notebook|heatsink|dummy|server|ecc"}
代 = ((r"^(9\d{3}|8\d{3}|7\d{3})", "AM5"), (r"^(5\d{3}|4\d{3}|3\d{3})", "AM4"))


def 补(k, t):
    """各家写法不同，先补成 parts.py 认得的样子。"""
    t = re.sub(r"[™®©]", "", t)
    if k == "cpu":
        t = re.sub(r"\bi([3579])\s+(\d{4,5})", r"i\1-\2", t)
        if not re.search(r"AM[45]|LGA\s?\d{4}", t):
            m = re.search(r"Ryzen\s+\d\s+(?:PRO\s+)?(\d{4})|Core\s+i\d-?(1[234]\d{3})|Core\s+Ultra\s+\d\s+(\d{3})", t, re.I)
            插 = "" if not m else "LGA1700" if m.group(2) else "LGA1851" if m.group(3) else next((s for r, s in 代 if re.match(r, m.group(1))), "")
            t += " " + 插
        t = re.sub(r"\bam([45])\b", r"AM\1", t, flags=re.I)
        if "processor" not in t.lower():
            t += " Processor"
        t = re.sub(r"\bprocessor\b", "Processor", t, flags=re.I)
        if re.search(r"\bMPK\b", t):                       # 散装但附风扇
            t = re.sub(r"\btray\b", "", t, flags=re.I)
        号 = re.search(r"(\d{4,5}(?:X3D2|X3D|XT|X|GT|GE|G|F|KF|KS|K)?|\b\d{3}(?:KF|K|F)?)\b(?=.*Processor)", re.sub(r"\d+(?:\.\d+)?\s?(?:GHz|MB|M\b|\+)", " ", t))
        if 号:
            t = "%s Processor %s" % (号.group(1), t)
    if k == "mb":
        t = re.sub(r"\bam([45])\b", r"AM\1", t, flags=re.I); t = re.sub(r"\bD([45])\b|\*d([45])\b", lambda m: " DDR" + (m.group(1) or m.group(2)), t)
        if re.search(r"\b(?:H|B|Z)(?:610|660|760|690|790)", t) and not re.search(r"DDR[45]", t, re.I):
            return ""                                       # 两种内存都有的板子没写清楚就不放
    if k == "ram":
        t = re.sub(r"(\d+)\s?GB?\s?[xX×]\s?(\d)\b", r"\2x\1GB", t); t = re.sub(r"(\d)[xX×](\d+)\s?GB?\b", r"\1x\2GB", t); t = re.sub(r"MT/?s", "MHz", t, flags=re.I)
    if k == "mon":
        t = re.sub(r"(\d{2}(?:\.\d{1,2})?)\s?Inch", r'\1"', t, flags=re.I); t = re.sub(r"1920\s?x\s?1080", "FHD", t); t = re.sub(r"2560\s?x\s?1440", "QHD", t)
    if k == "gpu":
        t = re.sub(r"\b(\d{1,2})G\b(?!bps)", r"\1GB", t)
    return t


def 名(t, k):
    t = re.split(r"\s+\|\s+|\s+[({]\s", re.sub(r"[™®]", "", t))[0]
    t = re.sub(r"\s+\((?:[A-Z0-9][A-Z0-9/-]{6,})\)?$|\s+[A-Z0-9]+(?:-[A-Z0-9]+){2,}\S*$", "", t)
    return parts.短(t, k)[:90].strip(" (-")


def 读(域, 页):
    L = {}
    for n in range(1, 页 + 1):
        v = get_json("https://%s/products.json?limit=250&page=%d" % (域, n), timeout=60)["products"]
        L.update({p["id"]: p for p in v})
        if len(v) < 250:
            break
        time.sleep(3)
    return list(L.values())


def 收(cc, 店, 域, P):
    out, 码 = [], re.sub(r"\W", "", 店).lower()[:4]
    for p in P:
        k = next((k for k, r in 种 if re.search(r, p.get("product_type") or "", re.I)), "")
        t = text(p["title"])
        if not k or re.search(不是[k], t, re.I) or re.search(r"\b(?:[45]090|4080|5080)\s?D\b", t):      # 5090 D 这种是中国特供，别的地方没有
            continue
        if k == "cool" and not re.search(r"cooler|liquid|aio|tower|heatsink|hyper|frozn|peerless|assassin", t, re.I):      # 单卖的风扇
            continue
        d, 组, 多 = text(p.get("body_html") or "")[:3000], {}, len(p["variants"]) > 1
        if cc == "MY" and re.search(r"\w\s?/\s?\w", t.split("|")[0]) and not (多 and k in ("ram", "ssd")):      # 一个标题写好几款的，不知道是哪个价
            continue
        for v in p["variants"]:
            if not v.get("available"):
                continue
            a, o = round(float(v["price"] or 0)), round(float(v.get("compare_at_price") or 0))
            if a < 15 * 倍[cc]:
                continue
            选 = "" if v["title"] == "Default Title" else text(v["title"])
            头 = 补(k, t)
            try:
                规 = parts.类[k][1](头, 选, d) if 头 else None
            except Exception:
                规 = None
            if not 规 or k == "ram" and 规.get("so"):
                continue
            if 规["key"] not in 组 or a < 组[规["key"]][0]:
                组[规["key"]] = (a, o, v, 规, 选)
        for q, (a, o, v, 规, 选) in 组.items():
            n = 名(t, k)
            if k == "ram":
                n = re.sub(r"\s*\b\d+\s?(?:x|X|×)\s?\d*\s?GB?\b|\s*\(?\b\d+\s?GB?\s?[xX×]\s?\d\)?|\s*\b\d{1,3}\s?GB\b", "", n) + (" %d×%dGB" % (规["kit"], 规["gb"] // 规["kit"]) if 规["kit"] > 1 else " %dGB" % 规["gb"])
            im = p["images"][0]["src"] if p.get("images") else ""
            out.append(dict({x: y for x, y in 规.items() if y and x != "key"}, id="%s%d" % (码, v["id"]), c=k, n=re.sub(r"\s+", " ", re.sub(r"\(\s*/?\s*\)", "", n)).strip() + (" " + 选 if 多 and k == "ssd" and 选.lower() not in n.lower() else ""), p=a, o=o if o > a else 0, s=店, br=parts.哪牌(t, p.get("vendor") or ""),
                            u="https://%s/products/%s?variant=%d" % (域, p["handle"], v["id"]), im=im + ("&" if "?" in im else "?") + "width=200" if im else ""))
    return out


def run():
    旧, 出, 好 = load("live/parts_region.json", {}), {}, 0
    for cc, L in 店们.items():
        一, 店况 = [], dict(旧.get(cc, {}).get("shops", {}))
        for 店, 域, 页 in L:
            try:
                v = 收(cc, 店, 域, 读(域, 页))
                if len(v) < 30:
                    raise ValueError("只认出 %d 件" % len(v))
                店况[店] = now().strftime("%Y-%m-%d %H:%M"); 好 += 1
            except Exception as e:
                print("地区配件", 店, "没抓到，用上次的：", str(e)[:100])
                v = [x for x in 旧.get(cc, {}).get("list", []) if x["s"] == 店]
            一 += v
            time.sleep(3)
        出[cc] = {"updated": now().strftime("%Y-%m-%d %H:%M"), "cur": 钱名[cc], "shops": 店况, "list": 一}
    try:
        import coolpc
        v = coolpc.全部()
        if len(v) < 800:
            raise ValueError("只认出 %d 件" % len(v))
        出["TW"] = {"updated": now().strftime("%Y-%m-%d %H:%M"), "cur": 钱名["TW"], "shops": {"原价屋": now().strftime("%Y-%m-%d %H:%M")}, "list": v}; 好 += 1
    except Exception as e:
        print("地区配件 原价屋没抓到，用上次的：", str(e)[:100])
        if 旧.get("TW"):
            出["TW"] = 旧["TW"]
    if not 好:
        raise RuntimeError("其他地区的配件这次都没抓到")
    save("live/parts_region.json", 出)
    print("地区配件：", {c: {k: sum(1 for x in v["list"] if x["c"] == k) for k in parts.类} for c, v in 出.items()})


if __name__ == "__main__":
    run()
