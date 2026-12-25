"""台湾：原价屋的网上报价单（一页就是全部零件，读取规则允许）。规格直接写在品名里：主板插槽、显卡几公分、机箱放得下多长。"""
import hashlib, html, re
import parts
from media import 简
from common import *

址 = "https://www.coolpc.com.tw/evaluate.php"
牌 = {"華碩": "ASUS", "微星": "MSI", "技嘉": "GIGABYTE", "華擎": "ASRock", "七彩虹": "Colorful", "金士頓": "Kingston", "美光": "Crucial", "三星": "Samsung", "威剛": "ADATA", "芝奇": "G.Skill", "海盜船": "Corsair", "十銓": "Team Group", "創見": "Transcend", "利民": "Thermalright", "九州風神": "DeepCool", "酷碼": "Cooler Master", "聯力": "Lian Li", "曜越": "Thermaltake", "銀欣": "Silverstone", "海韻": "Seasonic", "全漢": "FSP", "振華": "Super Flower", "台達": "Delta", "喬思伯": "Jonsbo", "快睿": "CRYORIG", "君主": "Montech", "美洲獅": "COUGAR", "大飛": "darkFlash", "撼訊": "PowerColor", "藍寶石": "Sapphire", "訊景": "XFX", "映眾": "Inno3D", "同德": "Palit", "麗臺": "Leadtek", "保銳": "ENERMAX", "幾何未來": "Geometric Future", "先馬": "SAMA", "鎌刀": "Scythe", "貓頭鷹": "Noctua", "艾湃": "Apexgaming", "宏碁": "Acer", "佰維": "Biwin", "致態": "ZhiTai", "鈦鉭": "TCOMAS", "飛利浦": "Philips", "映泰": "Biostar", "視博通": "Superchannel", "旋剛": "Sharkoon", "追風者": "Phanteks"}


def 数(r, s, 倍=1):
    m = re.search(r, s)
    return int(round(float(m.group(1)) * 倍)) if m else 0


def 牌子(s):
    return next((b for a, b in 牌.items() if a in s), "") or parts.哪牌(re.sub(r"[｛｝]", " ", s).strip())


def 拆(栏, 组, s):
    """回 (种类, 规格)；不是零件、看不懂的回 None。"""
    T = s.upper()
    if 栏 == "n4":
        插 = "LGA1851" if "1851" in 组 else "LGA1700" if "1700" in 组 else "AM4" if "AM4" in 组 else "AM5" if "AM5" in 组 else ""
        m = re.search(r"｛([^｝]+)｝", s)
        if not 插 or not m:
            return None
        号 = re.findall(r"\b(\d{4,5}(?:X3D2|X3D|XT|X|GT|GE|G|F|KF|KS|K)?|\d{3}(?:KF|K|F)?)\b", m.group(1).upper())
        规 = parts.处理器("%s Processor %s" % (号[-1], 插), "", "") if 号 else None
        if 规:
            规["ig"] = 0 if re.search(r"無內顯", s) else 1
            规["fan"] = 0 if re.search(r"無扇|不含風扇|無風扇", s) else 1 if "含風扇" in s else 规["fan"]
        return ("cpu", 规) if 规 else None
    if 栏 == "n5":
        插 = "LGA1851" if "1851" in 组 else "LGA1700" if "1700" in 组 else "AM5" if "AM5" in 组 else "AM4" if "AM4" in 组 else ""
        c = next((c for L in parts.芯片组.values() for c in L if c in T), "")
        dd = 4 if "DDR4" in 组 else 5 if "DDR5" in 组 else {"AM4": 4, "AM5": 5, "LGA1851": 5}.get(插, 0)
        if not 插 or not c or not dd:
            return None
        ff = "EATX" if re.search(r"E-?ATX", T) else "mATX" if re.search(r"M-?ATX", T) else "ITX" if "ITX" in T else "ATX"
        return "mb", {"sk": 插, "dd": dd, "ff": ff, "wf": 1 if re.search(r"WI-?FI|無線", T) else 0, "ch": c}
    if 栏 == "n6":
        if "桌上型" not in 组 or not re.search("DDR[45]", 组):
            return None
        gb = 数(r"(\d{1,3})\s?GB?(?![-\d])", T)
        kit = 4 if "四通" in s else 2 if "雙通" in s or "雙通道" in 组 else 1
        mhz = 数(r"(?:DDR[45]|D[45])[- ]?(\d{4})", T)
        return ("ram", {"dd": 5 if "DDR5" in 组 else 4, "gb": gb, "kit": kit, "mhz": mhz}) if gb >= 8 else None
    if 栏 in ("n7", "n8"):
        m = re.findall(r"(?<![\d.])(\d+(?:\.\d+)?)\s?(TB|T|GB|G)(?![A-Z0-9])", T)
        gb = next((int(float(a) * (1000 if b[0] == "T" else 1)) for a, b in m if float(a) * (1000 if b[0] == "T" else 1) >= 200), 0)
        if not gb or 栏 == "n8" and re.search("外接|行動|NAS|監控", 组 + s) or "2230" in 组 or "2242" in 组:
            return None
        return "ssd", {"t": "HDD" if 栏 == "n8" else "SATA" if "2.5" in 组 else "NVMe", "gb": gb}
    if 栏 == "n10":
        if "M.2" in 组 or not re.search("導管|塔|下吹", s) or re.search(r"SSD|固態|下吹|LGA1[0-9]{3}", s):
            return None
        高 = 数(r"高[:：]?\s?(\d{1,2}(?:\.\d+)?)", s, 10)
        return "cool", {"t": "风冷", "a": 0 if re.search("INTEL", T) and "AMD" not in T else 1, "i": 0 if re.search("AMD", T) and "INTEL" not in T else 1, "h": 高 if 30 <= 高 <= 180 else 0, "tw": 1 if "雙塔" in s else 0}
    if 栏 == "n11":
        r = 数(r"(?<!\d)(120|240|280|360|420)(?!\d)", s)
        return ("cool", {"t": "水冷", "rad": r, "a": 1, "i": 1}) if r and not re.search("風扇組|水冷液|扣具", s) else None
    if 栏 == "n12":
        m = re.search(r"(RTX|RX|GTX)\s?(\d{3,4})\s?(TI|XT|GRE|SUPER)?", (组 + " " + s).upper()) if not re.search("PRO|周邊|工作站|專業", 组.upper()) else None
        if not m or re.search(r"AI PRO|RTX PRO", T):
            return None
        g = "%s %s%s" % (m.group(1), m.group(2), {"TI": " Ti", "XT": " XT", "GRE": " GRE", "SUPER": " SUPER"}.get(m.group(3) or "", ""))
        vr = 数(r"(\d{1,2})\s?GB", 组.upper()) or 数(r"\b(\d{1,2})\s?GB?\b", T)
        if g in ("RTX 5060 Ti", "RX 9060 XT") and vr >= 16:
            g += " 16GB"
        f = parts.显卡表.get(g)
        if g == "RTX 3060" and vr < 12:
            f = None
        长 = 数(r"(\d{2}(?:\.\d)?)\s?CM", T, 10)
        return "gpu", {"g": g, "vr": vr, "f": list(f[:3]) if f else 0, "w": f[3] if f else 0, "len": 长 if 130 <= 长 <= 420 else 0}
    if 栏 == "n13":
        m = re.match(r"(\d{2})吋\((\d{4})\*(\d{4})\)", 组)
        if not m:
            return None
        w, h = int(m.group(2)), int(m.group(3))
        清 = "带鱼屏 2K" if w / h > 2 else "5K" if w >= 5000 else "4K" if w >= 3800 else "2K" if w >= 2500 else "1080p"
        return "mon", {"in": float(m.group(1)), "res": 清, "hz": 数(r"(\d{2,3})\s?HZ", T) or 60, "pan": "OLED" if "OLED" in T else "IPS" if "IPS" in T else "VA" if re.search(r"\bVA", T) else ""}
    if 栏 == "n14":
        if re.search("工業|NAS|配件", 组):
            return None
        ff = "EATX" if re.search(r"E-?ATX", T) else "mATX" if re.search(r"M-?ATX", T) else "ITX" if "ITX" in T else "ATX" if "ATX" in T else ""
        长, 高 = 数(r"(?:顯卡長?|卡)\s?(\d{2}(?:\.\d+)?)", s, 10), 数(r"(?:CPU高|U高)\s?(\d{1,2}(?:\.\d+)?)", s, 10)
        return ("case", {"ff": ff, "gl": 长 if 150 <= 长 <= 600 else 0, "chh": 高 if 40 <= 高 <= 250 else 0}) if ff and 长 else None
    if 栏 == "n15":
        w = 数(r"(\d{3,4})\s?W", T)
        ef = next((b for a, b in (("鈦金", "Titanium"), ("白金", "Platinum"), ("金牌", "Gold"), ("銀牌", "Silver"), ("銅牌", "Bronze"), ("白牌", "White")) if a in s), "")
        return ("psu", {"w": w, "ef": ef, "sfx": 1 if "SFX" in 组.upper() or "SFX" in T else 0}) if 300 <= w <= 2000 else None
    return None


def 全部():
    b, _ = get(址, raw=True, timeout=60)
    t = b.decode("cp950", "replace")
    out, 见 = [], set()
    for 栏, 段 in re.findall(r"<select[^>]*name=(n\d+)[^>]*>(.*?)</select>", t, re.S | re.I):
        组 = ""
        for g, o in re.findall(r"<optgroup label=['\"]?([^'\">]+)|<option[^>]*>([^<]+)", 段, re.I):
            if g:
                组 = html.unescape(g).strip()
                continue
            s = html.unescape(o).strip()
            价 = [int(x) for x in re.findall(r"\$(\d{2,6})", s.split(",")[-1] if "," in s else s)]
            if not 价 or s.startswith(("❤", "↪", "客訂")) or re.search("周邊|套裝|福利|展示", 组) or re.search("合購|搭購", s):
                continue
            身 = s.rsplit(", $", 1)[0]
            r = 拆(栏, 组, 身)
            if not r:
                continue
            内 = re.search(r"｛([^｝]{4,})｝", 身)
            前 = 身.split("｛")[0].strip()
            名 = (前 + " " + 内.group(1)) if 内 and not re.fullmatch(r"[A-Z0-9/.\-]+", 内.group(1)) else re.split(r"[/｛【]", 身)[0]
            名 = 简(re.sub(r"\s+", " ", re.sub(r"^(限搭機|客訂|任搭價)|【[^】]*】|單條|\(少量到貨\)", " ", 名))).strip(" /")
            if r[0] == "ram" and not re.search(r"\d\s?GB?", 名):
                名 += " %dGB" % r[1]["gb"]
            k = (r[0], 名)
            if 名 in ("",) or k in 见:
                continue
            见.add(k)
            out.append(dict({a: b for a, b in r[1].items() if b and a != "key"}, id="cp" + hashlib.md5((r[0] + 名).encode()).hexdigest()[:10], c=r[0], n=名[:90], p=价[-1], o=价[0] if len(价) > 1 and 价[0] > 价[-1] else 0, s="原价屋", br=牌子(身), u=址, im=""))
    return out


if __name__ == "__main__":
    import collections
    L = 全部(); print(len(L), collections.Counter(x["c"] for x in L))
