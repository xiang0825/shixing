"""二手车：Carro、Motorist、Caricarz（读取规则都准读）、Lowyat 车区的私人卖家。一天读一次，卖掉的隔天就不见。
只留车的资料（车名、年份、里程、价钱、地点、照片、网址），卖家的名字和电话不收。
最多人买：政府公开资料 data.gov.my 每一辆新登记的车（CC BY 4.0），一个月更新一次；油价也是政府公开的，一星期一次。"""
import collections, csv, datetime, html, io, json, re, sys, time
from common import *

# ---------- 把各处写法不同的车名对到同一款 ----------
牌别 = {"mercedes": "mercedes-benz", "mercedes benz": "mercedes-benz", "merc": "mercedes-benz", "benz": "mercedes-benz", "mercedez": "mercedes-benz", "vw": "volkswagen", "volkswagon": "volkswagen", "landrover": "land-rover", "range rover": "land-rover", "great wall": "great-wall", "gac aion": "aion", "weststar maxus": "maxus", "tq wuling": "wuling",
        "alfa": "alfa-romeo", "chevy": "chevrolet", "citroën": "citroen", "daihatsu": "daihatsu", "hino": "hino", "gwm": "great-wall", "rolls royce": "rolls-royce", "aston martin": "aston-martin", "gac": "gac", "gac motor": "gac"}
尾 = re.compile(r"-(?:sedan|hatchback|hatch|coupe|sportback|gran-coupe|gran-tourer|active-tourer|convertible|cabriolet|touring|tourer|avant|wagon|roadster|5-door|electric|ev|phev|amg|class|e-power|s-hybrid|recharge-pure-electric)$")
代 = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())


def 基(m):
    """3-sedan、3-hatchback → 3；serena-e-power → serena"""
    m = re.sub(r"[\s_.]+", "-", m.lower().replace("e.mas", "emas")).strip("-")
    while 尾.search(m):
        m = 尾.sub("", m)
    return 代(re.sub(r"^amg-(?=[a-z])", "", re.sub(r"-class$", "", m)))


_册 = {}


def 名册():
    """牌子 → [(车款名字的样子, 名字)]，长的先比。CarBase 现有和历代的车款，加 Caricarz 的老车名单。"""
    if _册:
        return _册
    合, 名 = {}, {}
    for b, x in load("car_names.json", {}).get("brands", {}).items():
        名[b] = x["n"]; 合[b] = {}
        for m in x["m"]:
            合[b].setdefault(基(m), m)
    for b, M in 合.items():
        式 = []
        for k, m in M.items():
            if k:
                短 = re.sub(r"[\s_.]+", "-", m.lower().replace("e.mas", "emas")).strip("-")
                while 尾.search(短):
                    短 = 尾.sub("", 短)
                段 = re.findall(r"[a-z]+|\d+", 短)
                式.append((re.compile(r"(?<![a-z0-9])(?<!\d\.)" + r"[\s\-_.:]*".join(map(re.escape, 段)) + (r"(?![a-z])" if len(k) >= 4 and k.isalpha() else r"(?![a-z0-9]|\.\d)"), re.I), k, m))
        式.sort(key=lambda a: -len(a[1]))
        _册[b] = (名[b], 式)
    return _册


母 = {"gac": ("aion",), "chery": ("jaecoo", "omoda", "icaur", "exeed"), "great-wall": ("haval", "wey", "ora", "tank"), "geely": ("proton", "zeekr")}
改 = {("haval", "h6"): ("great-wall", "havalh6"), ("wey", "g9"): ("great-wall", "weyg9"), ("tank", "300"): ("great-wall", "tank300"), ("tank", "500"): ("great-wall", "tank500"), ("byd", "sealion"): ("byd", "sealion7"), ("omoda", "9"): ("jaecoo", "omodac9"), ("omoda", "c9"): ("jaecoo", "omodac9"), ("omoda", "c7"): ("jaecoo", "omodac7"), ("omoda", "7"): ("jaecoo", "omodac7"),
      ("omoda", "5"): ("chery", "omoda5"), ("chery", "omoda9"): ("jaecoo", "omodac9"), ("chery", "omodac9"): ("jaecoo", "omodac9"), ("chery", "omoda7"): ("jaecoo", "omodac7"), ("ora", "goodcat"): ("great-wall", "oragoodcat"), ("ora", "07"): ("great-wall", "ora07"), ("toyota", "86"): ("toyota", "gr86"), ("mg", "mg4"): ("mg", "4"), ("mg", "mg5"): ("mg", "5"), ("aion", "yplusstandard"): ("aion", "yplus"), ("aion", "yplusprem"): ("aion", "yplus")}
错字 = ((r"(?<![a-z])e[\s.]+mas(?![a-z])", "emas"), (r"\bmg\s?([45])\b", r"mg \1"), (r"^\s*omoda c([79])", r" jaecoo omoda c\1"), (r"jaec00", "jaecoo"), (r"jaecoo[\s-]?([5-8])\b", r"jaecoo j\1"), (r"chery (j[5-8])\b", r"jaecoo \1"), (r"omoda[\s-]?9\b", "jaecoo omoda c9"), (r"omoda[\s-]?7\b", "jaecoo omoda c7"), (r"\bmy?v+[i1]\b|\bmyv1", "myvi"), (r"serena(?=\d)", "serena "), (r"tean+a", "teana"), (r"satri\b", "satria"), (r"pesona", "persona"), (r"land rover evoque", "range rover evoque"), (r"(?<!rover )evoque", "range rover evoque"), (r"chery omoda c([79])", r"jaecoo omoda c\1"), (r"grand? livina", "grand livina"),
      (r"volkswagen gti", "volkswagen golf gti"), (r"tesla ([3y])\b", r"tesla model \1"), (r"\bcl[i1][o0]\b", "clio"), (r"previ?el\b", "preve"), (r"mazda ([236])(?=[a-z]{2})", r"mazda \1 "), (r"step ?wagon", "stepwgn"), (r"\$(\d{3})", r"s\1"))
奔 = re.compile(r"(?<![a-z0-9])(?:amg[\s-]?)?(?:(gla|glb|glc|gle|gls|glk|cla|cls|clk|slk|slc|cle|eqa|eqb|eqc|eqe|eqs|ml|gl|sl)(?=[\s-]?(?:class|\d{2,3}(?!\d))|(?![a-z0-9]))|([abcegsvr])(?=[\s-]?(?:class(?![a-z])|\d{2,3}(?!\d))))")
凌 = re.compile(r"(?<![a-z0-9])(ct|es|gs|gx|is|lc|lm|ls|lx|nx|rc|rx|rz|ux)[\s-]?\d{3}|(?<![a-z0-9])(ct|es|gs|gx|lbx|lc|lm|ls|lx|nx|rc|rx|rz|ux)(?![a-z0-9])|^\s*(is)\s*$")
宝 = re.compile(r"(?<![a-z0-9.])([1-8])\d\d\s?(?:i|d|e|li|ld|le|xi|xd|ci|cd|ti|is|a)(?![a-z0-9])|^[\s\-]*(?!20[0-2]\d(?!\d))([1-8])\d\d1?(?![0-9a-z])|(?<![a-z0-9.])([1-8])[\s-]series")


def _牌们(t):
    出 = {}
    for b, (n, _) in 名册().items():
        m = re.search(r"(?<![a-z0-9])%s(?![a-z])" % r"[\s-]?".join(map(re.escape, re.split(r"[\s-]+", n.lower()))), t)
        if m:
            出[b] = m.span()
    for a, b in 牌别.items():
        m = re.search(r"(?<![a-z0-9])%s(?![a-z])" % re.escape(a), t)
        if m and (b not in 出 or m.start() < 出[b][0]):
            出[b] = m.span()
    return 出


def 认(题):
    """从车名里认出 (牌子代号, 车款代号, 车款名字)。认不出回空的，不猜。"""
    t, 册 = " " + 题.lower() + " ", 名册()
    for a, b in 错字:
        t = re.sub(a, b, t)
    有 = _牌们(t)
    if not 有:                                            # 没写牌子，只写 Myvi、Civic 这种：只有一个牌子有这款才算
        几 = {b for b, (_, 式) in 册.items() for r, k, m in 式 if len(k) >= 4 and k.isalpha() and k not in ("tank", "daimler", "move", "maxus", "sport", "dash") and r.search(t)}
        if len(几) != 1:
            return "", "", ""
        有 = {几.pop(): (0, 0)}
    牌 = min(有, key=lambda b: (有[b][0], -有[b][1]))
    牌 = next((c for c in 母.get(牌, ()) if c in 有 and c in 册), 牌)
    后 = " " + t[有[牌][1]:] if 有[牌][1] else t                      # 车款写在牌子后面；没有才看前面
    if 牌 == "land-rover":
        后 = t
    出 = ("", "")
    if 牌 == "bmw" and 宝.search(后):
        m = 宝.search(后); 号 = m.group(1) or m.group(2) or m.group(3); 出 = (号 + "series", 号 + " Series")
        先 = min([(a.start(), -len(k), k, n) for r, k, n in 册[牌][1] for a in [r.search(后)] if a and re.match(r"(x|ix|i|z|m)\d", k)] or [(999,)])
        if 先[0] < m.start():                                    # 「X5 xDrive40i 340hp」先写的是 X5
            出 = 先[2:]
    elif 牌 == "mercedes-benz" and 奔.search(后):
        m = 奔.search(后); 号 = m.group(1) or m.group(2); 出 = (号, 号.upper() + ("" if len(号) > 1 else "-Class"))
    elif 牌 == "lexus" and 凌.search(后):
        号 = next(g for g in 凌.search(后).groups() if g); 出 = (号, 号.upper())
    else:
        for 文 in (后, t):
            中 = [(m.start(), -len(k), k, n) for r, k, n in 册[牌][1] for m in [r.search(文)] if m]
            if 中:
                出 = min(中)[2:]; break
    新 = 改.get((牌, 出[0]))
    if 新:
        名 = next((n for r, k, n in 册.get(新[0], ("", []))[1] if k == 新[1]), 出[1])
        return 新[0], 新[1], 名
    return 牌, 出[0], 出[1]


def 整(x):
    """补上牌子车款，数字不合理的不要。"""
    b, k, m = 认(x["n"])
    if not b:
        return None
    今年 = now().year
    if not (1960 <= x.get("y", 0) <= 今年 + 1):
        y = [int(a) for a in re.findall(r"(?<!\d)(19[7-9]\d|20[0-3]\d)(?!\d)", x["n"]) if int(a) <= 今年 + 1]
        x["y"] = y[0] if y else 0
    if not 1000 <= x.get("p", 0) <= 9000000:
        x["p"] = 0
    if not 0 < x.get("km", 0) <= 900000:
        x["km"] = 0
    地 = re.sub(r"^(retail|w\.?p\.?|wilayah persekutuan)\s+", "", (x.get("l") or "").strip().lower())
    return dict(x, b=b, k=k, m=m, l=州中.get(地) or (x.get("l") or "").replace("Retail ", ""))


州中 = {"kl": "吉隆坡", "kuala lumpur": "吉隆坡", "klang valley": "雪隆", "selangor": "雪兰莪", "johor": "柔佛", "penang": "槟城", "pulau pinang": "槟城", "perak": "霹雳", "kedah": "吉打", "perlis": "玻璃市", "kelantan": "吉兰丹", "terengganu": "登嘉楼", "pahang": "彭亨", "melaka": "马六甲", "malacca": "马六甲", "n. sembilan": "森美兰", "negeri sembilan": "森美兰", "sabah": "沙巴", "sarawak": "砂拉越", "putrajaya": "布城", "labuan": "纳闽", "johor bahru": "新山", "hulu langat": "雪兰莪", "gombak": "雪兰莪", "hulu selangor": "雪兰莪", "petaling": "雪兰莪", "klang": "巴生"}
数 = lambda s: int(re.sub(r"\D", "", s or "") or 0)
州名 = {"kuala lumpur": "KL", "selangor": "Selangor", "johor": "Johor", "penang": "Penang", "pulau pinang": "Penang", "perak": "Perak", "kedah": "Kedah", "perlis": "Perlis", "kelantan": "Kelantan", "terengganu": "Terengganu", "pahang": "Pahang", "melaka": "Melaka", "malacca": "Melaka", "negeri sembilan": "N. Sembilan", "sabah": "Sabah", "sarawak": "Sarawak", "putrajaya": "Putrajaya", "labuan": "Labuan"}


def motorist(最多页=160):
    出, 见, 空页 = [], set(), 0
    for n in range(1, 最多页 + 1):
        try:
            t = get("https://www.motorist.my/used-cars?page=%d" % n, timeout=60)
        except Exception as e:
            if getattr(e, "code", 0) == 404 and n > 1:       # 过了最后一页它回 404
                print("  Motorist 读到第", n - 1, "页：", str(e)[:40]); break
            raise
        新 = 卖 = 0
        for 块 in t.split('<meta itemprop="position"')[1:]:
            g = lambda r: (re.search(r, 块, re.S) or [0, ""])[1]
            u, 名 = g(r'itemprop="url" content="([^"]+)"'), text(g(r'itemprop="name" content="([^"]*)"'))
            号 = (re.search(r"/used-car/(\d+)", u) or [0, ""])[1]
            if not 号 or 号 in 见:
                continue
            见.add(号); 新 += 1
            if ">SOLD<" in 块:                               # 卖掉的它也留着，不要
                continue
            卖 += 1
            日 = re.search(r'class="registration.*?(\d\d)/(\d\d)/(\d{4})', 块, re.S)
            登 = re.search(r"Posted (\d\d? \w{3} \d{4})", 块)
            刻 = int(datetime.datetime.strptime(登.group(1), "%d %b %Y").replace(tzinfo=MY).timestamp()) if 登 else 0
            图 = g(r'src="https://www\.motorist\.my/cdn-cgi/image/[^"]*?https://motorist\.my/photo/sale/(\d+)/thumb')
            出.append({"n": 名[:90], "y": int(日.group(3)) if 日 else 0, "km": 数(g(r'icon-dashboard[^>]*></i>\s*([\d,]+)\s*km')), "own": 数(g(r'icon-user[^>]*></i>\s*(\d+)')), "p": 数(g(r'text-green">\s*RM\s*([\d,]+)')),
                       "l": 州名.get(text(g(r'icon-address[^>]*></i>\s*<span>([^<]*)')).lower(), text(g(r'icon-address[^>]*></i>\s*<span>([^<]*)'))[:24]), "im": "m" + 图 if 图 else "", "u": "m" + u.split("/used-car/")[1], "s": "m", "t": 刻})
        空页 = 0 if 卖 else 空页 + 1
        if not 新 or 空页 >= 4:                               # 后面全是卖掉的，不用再翻
            break
        time.sleep(1.1)
    return 出


class 读字:
    """只认 JavaScript 里写死的文字、数字、清单、物件和代号；别的写法就停，不执行对方的程式。"""
    标 = re.compile(r'\s*(?:("(?:[^"\\]|\\.)*")|(-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)|([A-Za-z_$][\w$]*)|([\[\]{}:,()!]))', re.S)

    def __init__(s, t, i=0, 代号=None):
        s.t, s.i, s.代号 = t, i, 代号 or {}

    def 下(s):
        m = s.标.match(s.t, s.i)
        if not m:
            raise ValueError("看不懂：" + s.t[s.i:s.i + 40])
        s.i = m.end()
        return m

    def 看(s):
        m = s.标.match(s.t, s.i)
        return m.group(4) if m else None

    def 值(s):
        m = s.下()
        if m.group(1) is not None:
            return json.loads(re.sub(r"\\x([0-9a-fA-F]{2})", r"\\u00\1", m.group(1)).replace("\\'", "'"), strict=False)
        if m.group(2) is not None:
            return float(m.group(2))
        if m.group(3) is not None:
            n = m.group(3)
            if n == "void":
                s.值(); return None
            if n == "Array" and s.看() == "(":
                s.下(); n = s.值(); s.下(); return [None] * min(int(n), 5000)
            return {"true": True, "false": False, "null": None, "undefined": None}.get(n, s.代号.get(n))
        c = m.group(4)
        if c == "!":                                            # !0＝是，!1＝不是
            return not s.值()
        if c == "[":
            L = []
            while s.看() != "]":
                L.append(s.值())
                if s.看() == ",":
                    s.下()
            s.下(); return L
        if c == "{":
            o = {}
            while s.看() != "}":
                k = s.下(); k = json.loads(k.group(1)) if k.group(1) else k.group(2) or k.group(3)
                s.下(); o[k] = s.值()
                if s.看() == ",":
                    s.下()
            s.下(); return o
        raise ValueError("看不懂：" + c)


def 解页(t):
    """它把一页的车写成「代号.栏位=内容;」一行行，最后一段是代号对应的值。照着填回来。"""
    i = t.index("window.__NUXT__=(function(") + len("window.__NUXT__=(function(")
    名 = t[i:t.index(")", i)].split(",")
    r, 值们 = 读字(t, t.rindex("}(", i, t.index("</script>", i)) + 2), []
    while r.看() != ")":
        值们.append(r.值())
        if r.看() == ",":
            r.下()
    代号 = dict(zip(名, 值们))
    r = 读字(t, t.index("{", t.index(")", i)) + 1, 代号)
    句, 步 = re.compile(r"\s*([A-Za-z_$][\w$]*)((?:\.[A-Za-z_$][\w$]*|\[\d+\])+)="), re.compile(r"\.([\w$]+)|\[(\d+)\]")
    while True:
        m = 句.match(t, r.i)
        if not m:
            break
        r.i, o, 路 = m.end(), 代号.get(m.group(1)), 步.findall(m.group(2))
        v = r.值()
        for a, b in 路[:-1]:
            o = o.get(a) if a and isinstance(o, dict) else o[int(b)] if b and isinstance(o, list) and int(b) < len(o) else None
        a, b = 路[-1]
        if isinstance(o, dict) and a:
            o[a] = v
        elif isinstance(o, list) and b and int(b) < len(o):
            o[int(b)] = v
        if t[r.i] in ";,":
            r.i += 1
    m, 末 = re.compile(r"ads_listing:(?=\[|\w)").search(t, r.i), re.compile(r"last_page:(\w+)").search(t, r.i)
    出 = 读字(t, m.end(), 代号).值() if m else []
    末 = 末.group(1) if 末 else "1"
    return [x for x in 出 or [] if isinstance(x, dict) and x.get("ads_title")], int(末 if 末.isdigit() else 代号.get(末) or 1)


def caricarz(单双, 最多页=160):
    """两天轮一遍：今天读单数页，明天读双数页，对方轻松，我们也快。"""
    出, 末, n = [], 2, 1
    while n <= min(末, 最多页):
        L, 末 = 解页(get("https://www.caricarz.com/used-cars-for-sale?page=%d" % n, timeout=60))
        for a in L:
            if not a or a.get("ads_type") == "New":
                continue
            里 = re.findall(r"\d+", (a.get("car_mileage_name") or "").replace(",", ""))
            日 = re.match(r"\d{4}-\d\d-\d\d", a.get("ads_date_display") or a.get("updated_date") or "")
            图 = (a.get("ads_image_cover") or "").replace("https://static-content-live.caricarz.com/media_library/car/", "")
            x = {"n": text(a.get("ads_title"))[:90], "y": int(a.get("car_manufacture_year") or 0), "km": int(里[-1]) * (1000 if int(里[-1]) < 1000 else 1) if 里 else 0, "t": int(datetime.datetime.strptime(日.group(0), "%Y-%m-%d").replace(tzinfo=MY).timestamp()) if 日 else 0, "p": round(float(a.get("ads_price") or 0)), "l": 州名.get((a.get("location") or "").lower(), (a.get("location") or "")[:24]), "co": a.get("car_color_name") or "",
                 "cc": int(a.get("car_variant_cc") or 0), "f": a.get("car_fuel_type_name") or "", "tr": (a.get("car_variant_transmission") or "")[:1], "ty": a.get("car_body_type_name") or "", "im": "c" + 图 if 图 and "://" not in 图 else "", "u": "c%d/%s" % (int(a.get("ads_id") or 0), a.get("ads_slug") or ""), "s": "c", "r": 1 if (a.get("ads_type") or "").lower().startswith("recon") else 0}
            if a.get("is_discount") and float(a.get("ads_price_before_discount") or 0) > x["p"]:
                x["o"] = round(float(a["ads_price_before_discount"]))
            出.append(x)
        n += 1 if n == 1 and 单双 else 2
        time.sleep(1.5)
    return 出


def _平(v):
    """Carro 的资料每一格都包成 [0, 内容] 或 [1, [清单]]，拆开来。"""
    if isinstance(v, list) and len(v) == 2 and v[0] == 0:
        return {k: _平(x) for k, x in v[1].items()} if isinstance(v[1], dict) else v[1]
    if isinstance(v, list) and len(v) == 2 and v[0] == 1:
        return [_平(x) for x in v[1]]
    return None if isinstance(v, list) and len(v) == 1 else v


钱 = lambda v: round(float(re.sub(r"[^\d.]", "", str(v or "")).strip(".") or 0))


def carro(最多页=240, 限秒=600):
    """读取规则准读。它公开的网站地图有每一辆车的网址：先数哪几款最多，再一款一页读最新的十八辆和总数。"""
    起, 几 = time.time(), collections.Counter()
    for n in range(1, len(re.findall(r"<loc>", get("https://carro.co/my/sitemaps/listings-index.xml"))) + 1):
        几.update((html.unescape(urllib.parse.unquote(a)).lower(), html.unescape(urllib.parse.unquote(b)).lower()) for a, b in re.findall(r"<loc>https://carro\.co/my/en/buy/([^/<]+)/([^/<]+)/[^<]+", get("https://carro.co/my/sitemaps/listings-%d.xml" % n, timeout=60))); time.sleep(.5)
    出, 见, 总 = [], set(), {}
    for (牌, 款), _ in 几.most_common(最多页):
        if time.time() - 起 > 限秒:
            break
        try:
            t = get("https://carro.co/my/en/buy/%s/%s" % (牌.replace(" ", "-"), 款.replace(" ", "-")), timeout=60)
            d = {k: _平(v) for k, v in json.loads(html.unescape(re.search(r'component-export="BuyCarList"[^>]*?props="([^"]*)"', t).group(1))).items()}
        except Exception as e:
            print("  Carro", 牌, 款, "没读到：", str(e)[:50]); continue
        if (d.get("totalItems") or 0) > sum(几.values()) * .9:         # 这一款它不认得，给的是全部车
            continue
        for x in d.get("carList") or []:
            if not x or not x.get("id") or not x.get("title") or x["id"] in 见 or x.get("type") != "used" or not x.get("listedPrice"):
                continue
            见.add(x["id"])
            刻 = next((datetime.datetime.strptime(a, "%d %b %Y %I:%M %p").replace(tzinfo=MY).timestamp() for a in x.get("searchInfo") or [] if isinstance(a, str) and re.fullmatch(r"\d\d \w{3} \d{4} \d\d:\d\d [AP]M", a)), 0)
            登, 图 = (x.get("original_registration_date") or "")[:4], (x.get("imageUrl") or "").replace("https://s3-ap-southeast-1.amazonaws.com/carro.co/", "")
            出.append({"n": text(x["title"])[:90], "y": 数(str(x.get("manufactureYear") or 登)), "km": 数(x.get("mileage")), "own": 数(x.get("owner_count")), "p": 钱(x["listedPrice"]), "o": 钱(x.get("originalPrice")), "l": {"klang valley": "雪隆"}.get((x.get("location") or "").lower(), 州名.get((x.get("location") or "").lower(), (x.get("location") or "").title()[:24])),
                       "co": x.get("primaryColor") or "", "cc": 数(x.get("engine_capacity")) if 数(x.get("engine_capacity")) < 9000 and x.get("fuel_type") != "electric" else 0, "f": {"petrol": "Petrol", "diesel": "Diesel", "electric": "Electric"}.get(x.get("fuel_type"), "Hybrid" if "hybrid" in (x.get("fuel_type") or "") else ""), "tr": (x.get("transmissionType") or "")[:1].upper(),
                       "im": "k" + 图 if 图 and "://" not in 图 else "", "u": "k" + (x.get("detailUrl") or "").replace("/my/en/buy/", ""), "s": "k", "t": int(刻)})
            if 出[-1]["o"] <= 出[-1]["p"]:
                出[-1]["o"] = 0
        总[(牌 + "/" + 款).replace(" ", "-")] = d.get("totalItems") or 0
        time.sleep(1)
    carro.总 = {"all": sum(几.values()), "by": 总}
    return 出


def lowyat(页=6):
    出, 见 = [], set()
    for n in range(页):
        t = get("https://forum.lowyat.net/CarsForSale" + ("/+%d" % (n * 30) if n else ""))
        for i, 块 in re.findall(r"<!-- Begin Topic Entry (\d+) -->(.*?)<!-- End Topic Entry", t, re.S):
            m = re.search(r'<a href="/topic/%s" title="This topic was started: ([^"]+)">(.*?)</a>' % i, 块, re.S)
            if not m or i in 见:
                continue
            见.add(i)
            类 = re.search(r"topic-prefix label (\w+)", m.group(2))
            名 = text(re.sub(r"<span class='topic-prefix.*?</span>", "", m.group(2), flags=re.S))
            if 类 and 类.group(1) != "WTS" or re.search(r"\b(wtb|sold|closed|want to buy|looking for|wanted|rent|sewa|loan|insurance|price check)\b", 名, re.I):
                continue
            try:
                开 = int(datetime.datetime.strptime(m.group(1), "%b %d %Y, %I:%M %p").replace(tzinfo=MY).timestamp())
            except ValueError:
                continue
            if time.time() - 开 > 300 * 86400:
                continue
            说 = re.search(r'<div class="desc"[^>]*>(.*?)</div>', 块, re.S)
            全 = 名 + " " + text(说.group(1) if 说 else "")
            价, 里 = re.search(r"\bRM\s?(\d+(?:,\d{3})*(?:\.\d+)?)\s?(k(?![a-z]))?", 全, re.I), re.search(r"(\d+(?:,\d{3})*(?:\.\d+)?)\s?(k)?\s?km", 全, re.I)
            小 = lambda m: round(float(m.group(1).replace(",", "")) * (1000 if m.group(2) else 1)) if m else 0
            出.append({"n": 名[:90], "p": 小(价), "km": 小(里), "u": "l" + i, "s": "l", "t": 开, "own": 0})
        time.sleep(2)
    return 出


def 二手车(硬=False):
    旧 = load("live/ucars.json", {})
    out = {"times": 旧.get("times", {}), "list": [], "cz": 旧.get("cz", {})}
    单双, 好 = now().toordinal() % 2, 0
    # 一家网站一条线，几家一起读
    import concurrent.futures as F
    工 = {"m": ("Motorist", motorist, 150), "c": ("Caricarz", lambda: caricarz(单双), 500), "l": ("Lowyat 车区", lowyat, 15), "k": ("Carro", carro, 800)}
    with F.ThreadPoolExecutor(4) as p:
        活 = {k: p.submit(f) for k, (_, f, _) in 工.items() if 硬 or 旧.get("times", {}).get(工[k][0], "") < (now() - dt.timedelta(hours=20)).strftime("%Y-%m-%d %H:%M")}
        for k, (名, _, 少) in 工.items():
            前 = [x for x in 旧.get("list", []) if x["s"] == k]
            if k not in 活:
                out["list"] += 前; continue
            try:
                L = [x for x in map(整, 活[k].result()) if x]
                if len(L) < 少:
                    raise ValueError("只有 %d 辆" % len(L))
                if k == "c":                              # 另一半用昨天读的，两天没再见到就当卖掉了
                    out["cz"] = {str(单双): today(), **{a: b for a, b in out["cz"].items() if a != str(单双)}}
                    有 = {x["u"] for x in L}
                    for x in L:
                        x["h"] = 单双
                    L += [x for x in 前 if x.get("h") != 单双 and x["u"] not in 有 and out["cz"].get(str(x.get("h")), "") > (now() - dt.timedelta(days=4)).strftime("%Y-%m-%d")]
                out["list"] += [{a: b for a, b in x.items() if b or a == "h"} for x in L]; out["times"][名] = now().strftime("%Y-%m-%d %H:%M"); 好 += 1
            except Exception as e:
                print("二手车", 名, "没抓到，用上次的：", str(e)[:120]); out["list"] += 前
    if 活 and not 好:
        raise RuntimeError("二手车这次都没抓到")
    out["carro"] = getattr(carro, "总", None) or 旧.get("carro", {})
    save("live/ucars.json", out)
    print("二手车：", collections.Counter(x["s"] for x in out["list"]), "认不出车款", sum(1 for x in out["list"] if not x.get("k")))


# ---------- 政府公开资料 ----------
颜 = {"white": "白", "black": "黑", "silver": "银", "grey": "灰", "gray": "灰", "red": "红", "blue": "蓝", "brown": "棕", "green": "绿", "orange": "橙", "yellow": "黄", "purple": "紫", "gold": "金", "maroon": "暗红", "beige": "米", "pink": "粉红", "turquoise": "青"}


def 登记(硬=False):
    """每一辆新登记的车：最近十二个月每个月各款几辆、上个月最多人买、各州、燃料、颜色。"""
    旧 = load("car_stat.json", {})
    今 = now()
    if not 硬 and 旧.get("at", "") > (今 - dt.timedelta(days=6)).strftime("%Y-%m-%d"):
        return
    款, 色, 油, 月, 用 = collections.Counter(), {}, {}, collections.Counter(), {}
    for y in (今.year - 1, 今.year):
        try:
            b = get("https://storage.data.gov.my/transportation/cars_%d.csv" % y, timeout=240, raw=True)[0]
        except Exception as e:
            if y < 今.year or 今.month > 2:                         # 去年那份一定要有，不然会少掉几个月
                raise
            print("登记资料", y, "还没有：", str(e)[:50]); continue
        for r in csv.DictReader(io.TextIOWrapper(io.BytesIO(b), encoding="utf-8")):
            m, k = r["date_reg"][:7], r["maker"] + "|" + r["model"]
            月[m] += 1; 款[(m, k)] += 1
            色.setdefault(k, collections.Counter())[r["colour"].lower()] += y == 今.year or 今.month < 3
            油.setdefault(m, collections.Counter())[r["fuel"]] += 1
            用.setdefault(k, collections.Counter())[{"electric": "电", "petrol": "油", "diesel": "柴", "greendiesel": "柴"}.get(r["fuel"], "混" if "hybrid" in r["fuel"] else "油")] += 1
    月们 = sorted(m for m, n in 月.items() if n > 15000)[-13:]              # 还没满一个月的不算
    if len(月们) < 12:
        raise ValueError("只有 %d 个月" % len(月们))
    末 = 月们[-1]
    全 = collections.Counter()
    for (m, k), n in 款.items():
        if m in 月们[-12:]:
            全[k] += n
    出 = []
    for k, n in 全.most_common():
        if n < 12:
            break
        牌, 名 = k.split("|")
        b, c, _ = 认(牌 + " " + {"Sealion": "Sealion 7", "Omoda 9": "Omoda C9"}.get(名, 名.replace("e.MAS", "eMAS")))
        合 = sum(色[k].values()) or 1
        出.append([牌, 名, b, c, n, [款.get((m, k), 0) for m in 月们], [[颜.get(a, a), round(x * 100 / 合)] for a, x in 色[k].most_common(5) if x * 100 / 合 >= 3], "".join(a for a, x in 用[k].most_common(3) if x * 10 >= sum(用[k].values()))])
    save("car_stat.json", {"at": today(), "months": 月们, "total": [月[m] for m in 月们], "list": 出,       # 州属不用：八成多登记在代理公司名下，看不出是哪一州
                           "fuel": {m: dict(油[m].most_common(8)) for m in 月们}})
    print("登记资料到", 末, "共", len(出), "款，上个月", 月[末], "辆")


def 油价():
    L = get_json("https://api.data.gov.my/data-catalogue/?id=fuelprice&limit=60&sort=-date")
    行 = [{k: round(v, 2) if isinstance(v, float) else v for k, v in x.items() if k != "series_type" and v} for x in L if x.get("series_type") == "level"]
    if len(行) < 10:
        raise ValueError("油价只有 %d 笔" % len(行))
    save("fuel.json", {"updated": now().strftime("%Y-%m-%d %H:%M"), "list": 行})
    print("油价", 行[0])


def 车名():
    """Caricarz 的全部牌子车款名单（连停产很久的），认二手车的名字要用。一个月更新一次。"""
    旧 = load("car_names.json", {})
    if 旧.get("at", "") > (now() - dt.timedelta(days=30)).strftime("%Y-%m-%d"):
        return
    import cars
    同 = {"dong-feng": "dongfeng", "gwm": "great-wall"}
    出 = {}
    for x in get_json("https://web-api.caricarz.com/car_brand_with_model")["data"]:
        L = 出.setdefault(同.get(x["car_brand_slug"], x["car_brand_slug"]), {"n": x["car_brand_name"], "m": []})["m"]
        L += [text(m["car_model_name"]) for m in x.get("car_model_list") or [] if text(m["car_model_name"]) not in L]
    for b, M in cars.目录().items():
        L = 出.setdefault(b, {"n": b.replace("-", " ").title() if len(b) > 3 else b.upper(), "m": []})["m"]
        有 = {基(a) for a in L}
        for m in M:
            if 基(m) not in 有:
                有.add(基(m)); L.append(尾.sub("", m).replace("-", " ").title())
    出.get("great-wall", {})["n"] = "Great Wall"
    if len(出) < 40:
        raise ValueError("牌子只有 %d 个" % len(出))
    save("car_names.json", {"at": today(), "brands": 出}); _册.clear()


def run(硬=False):
    末项 = lambda: 二手车(硬)
    for f in (车名, 油价, lambda: 登记(硬), 末项):
        try:
            f()
        except Exception as e:
            print("车", "有一样没更新：", str(e)[:120])
        else:
            continue
        if f is 末项:
            raise RuntimeError("二手车没读到")


if __name__ == "__main__":
    {"二手": lambda: 二手车(True), "登记": lambda: 登记(True), "油价": 油价, "车名": 车名}.get((sys.argv[1:] or [""])[0], run)()
