"""电脑配件：处理器、主板、内存、显卡、硬盘、电源、机箱、散热、屏幕。
价钱来自 Brightstar 和 NB Plaza；规格从商品名和说明里拆出来，拆不出来的不拿去配机。
处理器成绩：Tom's Hardware CPU hierarchy（2026-11-20）；显卡帧数：GPU hierarchy（2026-11-18）。"""
import re, time
import brightstar as bs
from common import *
from pc_price import 显卡

# 型号: (游戏成绩%, 多核成绩%, 最高耗电W, 1=榜上没有、照相近型号估的)
处理器表 = {
    "9950X3D2": (96, 100, 270, 1), "9950X3D": (95.7, 96.2, 230, 0), "9950X": (76.9, 93, 230, 0), "9900X3D": (86.9, 74.1, 230, 0), "9900X": (73.9, 73.7, 162, 0),
    "9850X3D": (100, 54.8, 162, 0), "9800X3D": (97, 54.7, 162, 0), "9700X": (74, 45.4, 88, 1), "9600X": (72.6, 38.2, 88, 0), "7950X": (71, 84.6, 230, 0), "7900X": (69.2, 60, 230, 0),
    "7800X3D": (85.6, 42.8, 162, 0), "7700X": (70.6, 45, 142, 0), "7600X3D": (80.6, 31.8, 88, 0), "7600X": (67.3, 30.1, 142, 0), "7600": (65, 29, 88, 1), "7500X3D": (78, 30, 88, 1), "7500F": (64, 28, 88, 1),
    "8700F": (55, 40, 88, 1), "8700G": (56, 41, 88, 1), "8600G": (52, 29, 88, 1), "8500G": (46, 24, 88, 1), "5800X3D": (66, 33.3, 142, 1), "5600X3D": (62, 26, 142, 1), "5700X": (52, 29.5, 88, 1),
    "5600": (50, 24, 76, 1), "5600G": (44, 23, 88, 1), "5600GT": (44, 23, 88, 1), "5500": (46, 21.9, 76, 1), "5500GT": (43, 22, 76, 1), "3200G": (22, 9, 65, 1), "3000G": (14, 4, 35, 1),
    "285K": (71.8, 85.3, 250, 0), "270K": (77.5, 91.9, 250, 0), "265K": (70.3, 75.9, 250, 0), "250K": (73.3, 68.2, 159, 0), "245K": (67.1, 53.6, 159, 0), "225": (62.5, 36.7, 121, 0),
    "14900K": (78.2, 80.7, 253, 0), "14700K": (76.4, 72.2, 253, 0), "14600K": (72.8, 51.9, 181, 0), "14400": (58, 31.4, 154, 0), "13400": (57, 32, 148, 1), "12400": (54, 24, 117, 1), "14100": (48, 19.2, 110, 1), "12100": (46, 17, 89, 1)}
# 型号: (1080p 帧, 1440p 帧, 4K 帧, 耗电W)；最高画质、多款大作平均
显卡表 = {
    "RTX 5090": (203.8, 167.3, 110.8, 575), "RTX 5080": (166.9, 128.3, 77.4, 360), "RTX 5070 Ti": (155.4, 116.8, 68.6, 300), "RTX 5070": (132.6, 96.4, 54.3, 220), "RTX 5060 Ti 16GB": (105.2, 73.4, 40.2, 180),
    "RTX 5060 Ti": (100.4, 68.6, 28.1, 180), "RTX 5060": (88.5, 59.8, 21.8, 145), "RTX 5050": (69.3, 45.2, 17.0, 130), "RTX 4060": (71.5, 47.6, 17.4, 115), "RTX 3060": (61.5, 41.9, 22.2, 170),
    "RX 9070 XT": (156.6, 116.5, 65.8, 304), "RX 9070": (140.9, 104.0, 57.7, 220), "RX 9070 GRE": (120.6, 86.6, 46.3, 220), "RX 9060 XT 16GB": (98.3, 67.3, 35.2, 180), "RX 9060 XT": (93.2, 62.5, 29.7, 150)}
芯片组 = {"AM4": ("A320", "A520", "B450", "B550", "X470", "X570"), "AM5": ("A620", "B650", "B840", "B850", "X670", "X870"), "LGA1700": ("H610", "B660", "B760", "H770", "Z690", "Z790"), "LGA1851": ("H810", "B860", "Z890")}


def 数(r, s, d=0):
    m = re.search(r, s, re.I)
    return int(m.group(1)) if m else d


def 容量们(s):
    return [int(a) * (1000 if b.upper() == "TB" else 1) for a, b in re.findall(r"(?<![\dx×])(\d{1,4})\s?(GB|TB)\b", s, re.I)]


def 处理器(t, v, d):
    m = re.search(r"\b(\d{4,5}(?:X3D2|X3D|XT|X|GT|GE|G|F|KF|KS|K)?|\d{3}(?:KF|K|F)?)\b(?=.*Processor)|(\d{4,5}\w{0,4})", t)
    号 = (m.group(1) or m.group(2)).upper() if m else ""
    根 = 号 if 号 in 处理器表 else re.sub(r"(KF|KS|F)$", lambda x: "K" if x.group(1) in ("KF", "KS") else "", 号)
    if 根 not in 处理器表:
        return None
    g, mt, w, e = 处理器表[根]
    插 = "AM5" if "AM5" in t else "AM4" if "AM4" in t else "LGA" + re.search(r"LGA\s?(\d{4})", t).group(1) if re.search(r"LGA\s?\d{4}", t) else ""
    if not 插:
        return None
    无核显 = 号.endswith("F") or (插 == "AM4" and "G" not in 号)
    只有U = bool(re.search(r"\b(cpu only|processor only|tray)\b", t + " " + v, re.I))
    送风扇 = not 只有U and not re.search(r"X3D|X$|K$|KF$|KS$", 号)
    return {"sk": 插, "g": g, "mt": mt, "w": w, "ig": 0 if 无核显 else 1, "fan": 1 if 送风扇 else 0, "est": e, "key": 号 + ("裸" if 只有U else "")}


def 主板(t, v, d):
    T = t.upper()
    组 = next(((s, c) for s, L in 芯片组.items() for c in L if c in T), None)
    if not 组:
        return None
    插, c = 组
    dd = 4 if 插 == "AM4" else 5 if 插 in ("AM5", "LGA1851") else 4 if re.search(r"DDR4|\bD4\b", T) else 5 if re.search(r"DDR5|\bD5\b", T) else 0
    if not dd:                                                      # 1700 两种都有：名字没写就看说明，说明也没写就不配
        a, b = bool(re.search(r"DDR4", d, re.I)), bool(re.search(r"DDR5", d, re.I))
        dd = 4 if a and not b else 5 if b and not a else 0
    if not dd:
        return None
    板 = "ITX" if re.search(r"\bITX\b|MINI-ITX", T) or re.search(c + r"I\b", T) else "mATX" if re.search(r"MICRO-?ATX|M-?ATX\b|MATX", T) or re.search(c + r"[A-Z]?M\b", T) or re.search(r"A620AM", T) else "EATX" if "E-ATX" in T or "EATX" in T else "ATX"
    return {"sk": 插, "dd": dd, "ff": 板, "wf": 1 if re.search(r"WI-?FI", T) else 0, "ch": c, "key": ""}


def 内存(t, v, d):
    s = t + " " + v
    dd = 5 if "DDR5" in s.upper() else 4 if "DDR4" in s.upper() else 0
    条 = re.search(r"(\d)\s?[xX×]\s?(\d{1,3})\s?GB", v) or re.search(r"(\d)\s?[xX×]\s?(\d{1,3})\s?GB", t)
    if 条:
        gb, 几 = int(条.group(1)) * int(条.group(2)), int(条.group(1))
    else:
        c = [x for x in 容量们(v) if x <= 128] or [x for x in 容量们(t) if x <= 128]
        if len(set(c)) != 1:
            c = [x for x in 容量们(d) if x in (8, 16, 32, 48, 64, 96)][:1] if not c else []
        if not c:
            return None
        gb, 几 = c[0], 1
    if not dd or gb < 8:
        return None
    mhz = 数(r"(\d{4})\s?m?hz", s) or 数(r"\b(\d{4})\b", v) or 数(r"(\d{4})\s?m?(?:hz|t/s)", d)
    return {"dd": dd, "gb": gb, "kit": 几, "mhz": mhz, "so": 1 if re.search(r"SO-?DIMM|laptop", s, re.I) else 0, "key": "%d-%d-%d" % (gb, 几, mhz)}


def 显卡们(t, v, d):
    g = 显卡(t)
    vr = 数(r"(\d{1,2})\s?GB?\b(?=.*(?:GDDR|graphic|graphics|card|V\b))", t) or 数(r"\b(\d{1,2})\s?GB\b", t)
    if not g:
        return None
    if g == "RTX 5060 Ti" and vr >= 16: g = "RTX 5060 Ti 16GB"
    if g == "RX 9060 XT" and vr >= 16: g = "RX 9060 XT 16GB"
    f = 显卡表.get(g)
    if (g == "RTX 3060" and vr < 12) or (g == "RTX 3050"):         # 少显存的版本没有实测，不冒充
        f = None
    长 = 数(r"(\d{3})(?:\.\d)?\s?(?:mm)?\s?[x×*]\s?\d{2,3}(?:\.\d+)?\s?(?:mm)?\s?[x×*]", d)
    return {"g": g, "vr": vr, "f": list(f[:3]) if f else 0, "w": f[3] if f else 0, "len": 长 if 150 <= 长 <= 400 else 0, "key": ""}


def 硬盘(t, v, d):
    s = t + " " + v
    if re.search(r"external|portable|enclosure|flash|usb|XS1000|find my|memory card", s, re.I):
        return None
    种 = "HDD" if re.search(r"hard drive|hard disk|HDD", s, re.I) and not re.search(r"SSD|solid state", s, re.I) else "NVMe" if re.search(r"nvme|pcie", s, re.I) or re.search(r"m\.2", s, re.I) and not re.search(r"\bsata", s, re.I) else "SATA"
    c = 容量们(v) or 容量们(t)
    if len(set(c)) != 1 or c[0] < 200:
        return None
    return {"t": 种, "gb": c[0], "key": str(c[0])}


def 电源(t, v, d):
    w = 数(r"\b(\d{3,4})\s?W\b", v) or 数(r"\b(\d{3,4})\s?W\b", t) or 数(r"\b(\d{3,4})\s?W\b", d)
    if not w or w > 1700:                                           # 名字里只有 MWE 650、CL850G 这种的，认里面的数字
        w = next((int(x) for x in re.findall(r"(\d{3,4})", t) if int(x) in (450, 500, 550, 600, 650, 700, 750, 800, 850, 1000, 1050, 1200, 1300, 1600)), 0)
    if not w:
        return None
    e = next((n for n in ("Titanium", "Platinum", "Gold", "Silver", "Bronze", "White") if n.lower() in t.lower()), "")
    return {"w": w, "ef": e, "sfx": 1 if "SFX" in t else 0, "key": str(w)}


def 机箱(t, v, d):
    头, T = re.sub(r"\b(sfx|atx)[- ]*(psu|power( supply)?)\b", " ", t.lower()), (t + " " + d).lower()      # 说的是电源大小，不是机箱
    最 = "EATX" if re.search(r"e-?atx", 头) else "mATX" if re.search(r"micro[- ]?atx|m-?atx", 头) else "ITX" if re.search(r"mini[- ]?itx|\bitx\b", 头) and "atx" not in 头 else "ATX" if re.search(r"\batx\b|mid[- ]?tower|full[- ]?tower", 头) else \
        "ATX" if re.search(r"(?<!micro[- ])(?<!micro)(?<!m-)\batx motherboard|supports? (?:e-atx, )?atx", T) else ""
    if not 最:
        return None
    长 = 数(r"(?:graphics?(?: cards?)?|gpus?|vga)[^.]{0,45}?(\d{3})\s?mm", d); 高 = 数(r"(?:coolers?|heatsink)[^.]{0,30}?(\d{2,3})\s?mm", d)
    排 = max([int(x) for x in re.findall(r"\b(120|140|240|280|360|420)\s?mm[^.]{0,25}radiator|radiators?[^.]{0,30}?\b(120|140|240|280|360|420)\s?mm", d, re.I) for x in x if x] or [0])
    return {"ff": 最, "gl": 长 if 200 <= 长 <= 500 else 0, "chh": 高 if 40 <= 高 <= 220 else 0, "rad": 排, "key": ""}


def 散热(t, v, d):
    if re.search(r"thermal paste|bracket|upgrade kit|fan hub|controller|notepal|notebook|laptop|cooling pad|\bpad\b", t, re.I):
        return None
    水 = bool(re.search(r"liquid|aio|water", t, re.I))
    r = 数(r"\b(120|240|280|360|420)\b", t) if 水 else 0
    if 水 and not r:
        r = 数(r"\b(240|280|360|420)\s?mm", d)
    D = (t + " " + d).upper()
    A, I = bool(re.search(r"AM[45]\b|AMD", D)), bool(re.search(r"LGA|INTEL|1700|1851|115X", D))
    if not A and not I:
        A = I = True
    if re.search(r"- AMD\s*$", t): I = False
    if re.search(r"- INTEL\s*$", t, re.I): A = False
    高 = 0 if 水 else 数(r"(?:height|high|tall)[^.\d]{0,12}(\d{2,3})\s?(?:\.\d)?\s?mm", d) or 数(r"[x×]\s?(\d{3})(?:\.\d)?\s?mm", d)
    return {"t": "水冷" if 水 else "风冷", "rad": r, "a": int(A), "i": int(I), "h": 高 if 40 <= 高 <= 180 else 0, "tw": 1 if re.search(r"dual[- ]tower", t, re.I) else 0, "key": ""}


def 屏幕(t, v, d):
    寸 = re.search(r"(\d{2}(?:\.\d{1,2})?)\s?(?:\"|''|”|inch)", t)
    if not 寸:
        return None
    T = t.upper()
    清 = "4K" if re.search(r"\b4K\b|\bUHD\b", T) and "WUHD" not in T else "带鱼屏 2K" if re.search(r"UWQHD|WQHD.*(34|45)|34\".*QHD|49\"", T) else "2K" if re.search(r"\bW?QHD\b|\b2K\b|1440P", T) else "5K" if "5K" in T else "1080p" if re.search(r"\bW?U?X?FHD\b|1080P|WUXGA|FULL HD", T) else ""
    if not 清:
        return None
    return {"in": float(寸.group(1)), "res": 清, "hz": 数(r"(\d{2,3})\s?Hz", t, 60), "pan": "OLED" if "OLED" in T else "IPS" if "IPS" in T else "VA" if re.search(r"\bVA\b", T) else "", "key": ""}


类 = {"cpu": ("处理器", 处理器, ("Processor",), ()), "mb": ("主板", 主板, ("Motherboard",), ("147-motherboard",)), "ram": ("内存", 内存, ("Memory",), ()), "gpu": ("显卡", 显卡们, ("Graphic Card",), ("148-graphic-card",)),
     "ssd": ("硬盘", 硬盘, ("Solid State Drive", "Hard Disk Drive"), ("150-storage",)), "psu": ("电源", 电源, ("Power Supply",), ("151-power-supply",)), "case": ("机箱", 机箱, ("Desktop Chassis",), ("152-casing",)),
     "cool": ("散热", 散热, ("CPU Cooler",), ("265-liquid-cooling", "271-air-cooler")), "mon": ("屏幕", 屏幕, ("Gaming Monitor", "Productivity Monitor", "Professional Monitor"), ("13-monitor",))}


牌子 = ["ASUS", "MSI", "GIGABYTE", "ASRock", "Colorful", "AMD", "Intel", "Zotac", "Gainward", "Sapphire", "XFX", "PowerColor", "Leadtek", "Palit", "Galax", "Inno3D", "Corsair", "Kingston", "XPG", "ADATA", "G.Skill", "Lexar", "Apacer", "T-Force", "Team", "Crucial", "Patriot", "Samsung", "WD", "Western Digital",
      "Seagate", "Toshiba", "HIKSEMI", "Hikvision", "Addlink", "Acer", "Cooler Master", "DeepCool", "GamerStorm", "Thermalright", "Thermaltake", "NZXT", "Lian Li", "Tecware", "Invasion", "Gamdias", "1st Player", "Acegeek", "FSP", "Seasonic", "Silverstone", "be quiet", "ID-COOLING", "Arctic", "Noctua", "Montech", "HYTE", "Fractal", "Slevcase",
      "TRYX", "Ocypus", "GameMax", "darkFlash", "Aigo", "Jonsbo", "Phanteks", "TCOMAS", "EVGA", "Antec", "InWin", "Valkyrie", "AOC", "BenQ", "Philips", "LG", "Dell", "Alienware", "HP", "Lenovo", "ViewSonic", "Xiaomi", "Titan Army", "KTC", "Redmi", "Huawei", "Prism+", "JOI", "TeamGroup", "ID Cooling", "Biostar", "KIOXIA", "Dahua", "Okinos", "Ant Esports", "DAWG", "Origin Code", "PNY", "PCcooler", "Nvision", "Keytech", "Verbatim"]
_牌 = [(b, re.compile(r"(?<![A-Za-z0-9])" + re.escape(b) + r"(?![A-Za-z0-9])", re.I)) for b in 牌子]
归 = {"TeamGroup": "Team Group", "ID Cooling": "ID-COOLING", "T-Force": "Team Group", "Team": "Team Group", "Western Digital": "WD", "Hikvision": "HIKSEMI", "GamerStorm": "DeepCool", "Aigo": "darkFlash", "Alienware": "Dell", "XPG": "ADATA", "Redmi": "Xiaomi", "AORUS": "GIGABYTE"}


def 哪牌(名, 厂=""):
    """牌子：名字里最早出现的那个；名字里没有就看店家填的厂牌。"""
    for s in (名, 厂):
        c = sorted((m.start(), b) for b, r in _牌 for m in [r.search(s)] if m)
        if c:
            b = c[0][1]
            if b in ("AMD", "Intel") and len(c) > 1 and not re.search(r"Ryzen|Core|Athlon", s):      # 「MSI … AMD」是板厂，不是 AMD
                b = c[1][1]
            return 归.get(b, b)
    return (名.split() or [""])[0][:16]


def 短(n, k):
    n = re.sub(r"[™®]", "", n)
    n = re.sub(r"^\[(?:Flash Sales Only|Clearance|USED)\]\s*", "", n, flags=re.I)
    n = re.sub(r"\s*\[(?:[^\]]*(?:GB|TB)[^\]]*|Black/White|NO/WITH ODD|GV-[^\]]*)\]", "", n)
    去 = {"ram": r"\s+(?:Desktop |Gaming |SODIMM |DIMM )*Memory\b", "cpu": r"\s+(?:AM[45]|LGA\s?\d{4})?\s*Processor", "mb": r"\s+(?:DDR5 M\.2 |DDR4 M\.2 |M\.2 )?Motherboard(?: \((?:AMD|INTEL)\))?", "gpu": r"\s+(?:\d+GB )?(?:GDDR\d\w? )?(?:OC Edition )?Graphics? Cards?|(?:NVIDIA |AMD )?(?:GeForce |Radeon )|\s+GDDR\d\w?", "ssd": r"\s+(?:M\.2 2280 )?(?:NVMe )?(?:PCIe Gen\dx\d )?Solid State Drive",
         "psu": r"\s+Power Supply(?: Unit)?(?: PSU)?", "case": r"\s+(?:PC |Desktop )?(?:Chassis|Chasis|Case)\b", "cool": r"\s+(?:CPU )?(?:Liquid |Air )?(?:CPU )?Cooler\b", "mon": r"\s+(?:Gaming|Productivity|Professional|Business|Portable) Monitor"}.get(k)
    if 去:
        n = re.sub(去, "", n, flags=re.I)
    return re.sub(r"\s+", " ", n).strip(" -|")


def brightstar们():
    out = []
    for p in bs.全部():
        k = next((k for k, x in 类.items() if p["product_type"] in x[2]), None)
        if not k or re.search(r"demo unit|open box|display unit", p["title"], re.I):
            continue
        t, d, 组 = text(p["title"]), bs.说明(p), {}
        for v in p["variants"]:
            名 = "" if v["title"] == "Default Title" else text(v["title"])
            a, o = bs.价(v)
            if a < 15:
                continue
            try:
                规 = 类[k][1](t, 名, d)
            except Exception:
                规 = None
            if not 规:
                continue
            排 = (0 if v["available"] else 1, a)
            if 规["key"] not in 组 or 排 < 组[规["key"]][0]:
                组[规["key"]] = (排, a, o, v, 规, 名)
        for q, (排, a, o, v, 规, 名) in 组.items():
            二手 = bool(re.search(r"\[used\]|refurb", t, re.I))
            规 = {x: y for x, y in 规.items() if y and x != "key"}
            容 = re.search(r"\d+\s?(?:GB|TB)(?:\s?/\s?\d+\s?mhz)?|\d{3,4}W", 名, re.I)
            if k == "ram":
                容 = None
            尾 = " " + 容.group(0) if 容 and 容.group(0).lower() not in t.lower() and len(组) > 1 or (容 and k in ("ssd", "psu")) else ""
            if k == "ram":
                尾 = " " + ("%d×%dGB" % (规["kit"], 规["gb"] // 规["kit"]) if 规["kit"] > 1 else "%dGB" % 规["gb"])
            if k == "ram":
                t2 = re.sub(r"\s*(?:\d\s?[x×]\s?)?\d{1,3}\s?GB\b", "", re.sub(r"\[[^\]]*\]", "", t))
            else:
                t2 = t
            out.append(dict(规, id="bs%d" % v["id"], c=k, n=(短(t2, k) + 尾 + ("（只有处理器）" if "裸" in q else "")).strip(), p=a, o=o, x=排[0], s="Brightstar", u=bs.链(p, v["id"]), im=bs.图(p), br=哪牌(re.sub(r"^\[[^\]]*\]\s*", "", t), p.get("vendor") or ""), **({"us": 1} if 二手 else {})))
    return out


def nbplaza们():
    out, 见 = [], set()
    for k, (_, f, _, 页) in 类.items():
        for slug in 页:
            for n in range(1, 10):
                t = get("https://www.nbplaza.com.my/%s%s" % (slug, "?page=%d" % n if n > 1 else ""))
                time.sleep(1)
                for a in re.findall(r'<article class="[^"]*product-miniature.*?</article>', t, re.S):
                    m = re.search(r'<a href="([^"]+)" class="product_name[^"]*" title="([^"]*)"', a)
                    p, i = re.search(r'class="price[^>]*>\s*RM([\d,.]+)', a), re.search(r'data-id-product="(\d+)"', a)
                    if not m or not p or not i or i.group(1) in 见:
                        continue
                    见.add(i.group(1))
                    nm, 价 = text(m.group(2)), round(float(p.group(1).replace(",", "")))
                    if k in ("ssd",) and re.search(r"\(.*[,/].*TB", nm):       # 「1TB, 2TB, 4TB」写在一起的，不知道标的是哪个价
                        continue
                    规 = f(nm, "", nm)
                    if not 规 or 价 < 15:
                        continue
                    im = re.search(r'data-src\s*=\s*"([^"]+)"', a)
                    out.append(dict({x: y for x, y in 规.items() if y and x != "key"}, id="nbp" + i.group(1), c=k, n=短(re.sub(r"\s*\([^()]*(?:Yr|Yrs|Warranty|HDMI|DP)[^()]*\)?\s*$", "", nm), k), p=价, o=0, x=1 if "out_of_stock" in a else 0, br=哪牌(nm), s="NB Plaza", u=m.group(1), im=im.group(1) if im else ""))
                q = re.search(r"Showing \d+-(\d+) of (\d+)", t)
                if not q or int(q.group(1)) >= int(q.group(2)):
                    break
    return out


def run():
    旧, L, 店, 新 = load("parts.json", {}), [], {}, 0
    店 = 旧.get("shops", {})
    for 名, f, 最少 in (("Brightstar", brightstar们, 200), ("NB Plaza", nbplaza们, 60)):
        try:
            v = f()
            if len(v) < 最少:
                raise ValueError("只有 %d 件，太少" % len(v))
            店[名] = now().strftime("%Y-%m-%d %H:%M"); 新 += 1
        except Exception as e:
            print(名, "配件没抓到，用上次的：", str(e)[:120])
            v = [x for x in 旧.get("list", []) if x["s"] == 名]
        L += v
    if not 新 or len(L) < 200:
        raise RuntimeError("配件这次没抓到")
    记价(L, "parts_history.json")
    save("parts.json", {"updated": now().strftime("%Y-%m-%d %H:%M"), "shops": 店, "list": L, "cats": [[k, x[0]] for k, x in 类.items()]})
    print("配件：", {x[0]: "%d（有货 %d）" % (sum(1 for y in L if y["c"] == k), sum(1 for y in L if y["c"] == k and not y["x"])) for k, x in 类.items()})


if __name__ == "__main__":
    run()
