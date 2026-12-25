"""马来西亚电脑价格：Ideal Tech、NB Plaza、Brightstar、苹果官网。只读公开的商品资料，每页之间停一下。"""
import re, time
import brightstar as bs
from common import *

# 显卡在 1080p 最高画质下的平均帧数（多款游戏平均）。来源：Tom's Hardware GPU hierarchy，2026-11-18 更新
帧表 = {"RTX 5090": 203.8, "RTX 5080": 166.9, "RTX 5070 Ti": 155.4, "RX 9070 XT": 156.6, "RX 9070": 140.9,
        "RTX 5070": 132.6, "RX 9070 GRE": 120.6, "RTX 5060 Ti 16GB": 105.2, "RTX 5060 Ti": 100.4,
        "RX 9060 XT 16GB": 98.3, "RX 9060 XT": 93.2, "RTX 5060": 88.5, "RTX 4060": 71.5, "RTX 5050": 69.3, "RTX 3050": 44.6}
# 太旧或太弱的处理器：便宜，可是用起来慢
慢 = re.compile(r"^(N\d{2,3}|R[357]-?3\d{3}[UG]|RYZEN[357]3\d{3}[UG]|I[357]-?1[01]\d{2}|CELERON|PENTIUM|ATHLON|I3-1[0-2]\d{2})", re.I)
游戏卡 = re.compile(r"\b(RTX|GTX)\s?-?(\d{4})\s?(TI)?|\b(RX)\s?-?(\d{3,4})\s?(XT|GRE)?", re.I)


def 价(s):
    s = re.sub(r"[^\d.]", "", s or "")
    return round(float(s)) if s else 0


def 显卡(s):
    s = re.sub("[™®]", "", s)
    全 = list(游戏卡.finditer(s))
    if not 全:
        return ""
    m = next((x for x in 全 if re.match(r"\s*\d{1,2}\s?GB", s[x.end():], re.I)), 全[0])     # 写了显存的那个最准
    if m.group(1):
        g = "%s %s%s" % (m.group(1).upper(), m.group(2), " Ti" if m.group(3) else "")
    else:
        g = "RX %s%s" % (m.group(5), " " + m.group(6).upper() if m.group(6) else "")
    v = re.match(r"\s*(\d{1,2})\s?GB", s[m.end():], re.I)
    if v and g in ("RTX 5060 Ti", "RX 9060 XT") and v.group(1) == "16":
        g += " 16GB"
    return g


def 拆(name):
    """从商品名括号里拆出处理器、内存、硬盘、显卡。"""
    k = re.findall(r"\(([^()]*,[^()]*)\)", name)
    p = [x.strip() for x in (k[-1].split(",") if k else [])]
    out = {"cpu": "", "ram": 0, "ssd": 0, "gpu": 显卡(name)}
    if p:
        out["cpu"] = re.sub(r"^CORE\s+", "", p[0], flags=re.I)
    for x in p[1:]:
        m = re.match(r"^(\d+|5XX)\s?(GB|TB)\b", x, re.I)
        if not m or 显卡(x):
            continue
        n = 500 if m.group(1).upper() == "5XX" else int(m.group(1))
        if m.group(2).upper() == "GB" and not out["ram"] and n <= 256 and "SSD" not in x.upper():
            out["ram"] = n
        elif not out["ssd"]:
            out["ssd"] = n * (1000 if m.group(2).upper() == "TB" else 1)
    return out


def 型号(name):
    """找得到就用厂家型号认同一台，两家店才能比价。"""
    name = re.sub(r"\([^()]*,[^()]*\)", " ", name)      # 括号里是配置，DDR5-5600、W11-HSM365 不是型号
    c = [x for x in re.findall(r"\b[A-Z0-9]{2,}[A-Z0-9]*(?:-[A-Z0-9]{2,})+\b|\b\d{2}[A-Z0-9]{8}\b", name.upper())
         if re.search(r"\d", x) and re.search(r"[A-Z]", x) and len(x) >= 8 and not re.match(r"^(I[3579]|R[3579]|CU?[579]|WI-FI|RTX|RX|2-IN|L?P?DDR|W1[01]|CORE|RYZEN|ULTRA|INTEL|AMD|AI-)", x)]
    联想 = next((x for x in c if re.match(r"^\d{2}[A-Z0-9]{8}$", x)), "") or next((x.split("-")[-1] for x in c if re.search(r"-8\d[A-Z0-9]{8}$", x)), "")
    if 联想:
        return 联想
    m = max(c, key=len) if c else ""
    return re.sub(r"(-\d{3,4})MY[A-Z]*$", r"\1", m)          # Brightstar 写 C13WFO-435MYNN，别家写 C13WFO-435


def nbplaza():
    页 = [("21-laptop", "本", 20), ("20-desktop", "机", 10), ("259-diy-pc-packages", "机", 4), ("41-gaming-series", "", 8)]
    out = {}
    for slug, 类, 最多 in 页:
        for n in range(1, 最多 + 1):
            t = get("https://www.nbplaza.com.my/%s%s" % (slug, "?page=%d" % n if n > 1 else ""))
            time.sleep(1)
            有 = 0
            for a in re.findall(r'<article class="[^"]*product-miniature.*?</article>', t, re.S):
                m = re.search(r'<a href="([^"]+)" class="product_name[^"]*" title="([^"]*)"', a)
                p = re.search(r'class="price[^>]*>\s*RM([\d,.]+)', a)
                if not m or not p:
                    continue
                有 += 1
                nm = text(m.group(2))
                r = re.search(r'regular-price[^>]*>\s*RM([\d,.]+)', a)
                i = re.search(r'data-id-product="(\d+)"', a)
                if not i:
                    continue
                i = i.group(1)
                k = 类 or ("本" if re.search(r"laptop|notebook", nm, re.I) else "机" if re.search(r"desktop|\bPC\b", nm, re.I) else "")
                if not k or 价(p.group(1)) < 900 or "nb" + i in out:
                    continue
                im = re.search(r'data-src\s*=\s*"([^"]+)"', a)
                out["nb" + i] = dict(拆(nm), id="nb" + i, n=re.sub(r"\s*\([^()]*,[^()]*\)\s*$", "", nm).strip(), k=k, p=价(p.group(1)),
                                     o=价(r.group(1)) if r else 0, s="NB Plaza", u=m.group(1), im=im.group(1) if im else "",
                                     x=1 if "out_of_stock" in a else 0, m=型号(nm))
            q = re.search(r"Showing \d+-(\d+) of (\d+)", t)
            if not 有 or not q or int(q.group(1)) >= int(q.group(2)):
                break
    return list(out.values())


def idealtech():
    B = "https://idealtech.com.my/wp-json/wc/store/v1/products?per_page=100"
    主 = get_json(B); time.sleep(1); 款 = get_json(B + "&type=variation")
    图 = {html.unescape(p["name"]): (p["images"][0]["thumbnail"] if p["images"] else "", p["permalink"], [html.unescape(c["name"]) for c in p["categories"]]) for p in 主}
    out = []

    def 加(p, nm, k, im, cats, url):
        a, b = int(p["prices"]["price"]) // 100, int(p["prices"]["regular_price"]) // 100
        if a < 900:
            return
        c = " ".join(cats)
        cpu = next((x for x in cats if re.match(r"^(AMD [3579] \d|Intel (Core|Ultra) .*\d)", x)), "")
        ram = re.search(r"DDR\d \((\d+)GB\)", c)
        ssd = re.search(r"\b(256|500)GB\b|\b(1|2)TB\b", c)
        out.append({"id": "it%d" % p["id"], "n": nm, "k": k, "p": a, "o": b if b > a else 0, "s": "Ideal Tech", "u": url, "im": im,
                    "cpu": re.sub(r"\s*\(.*", "", cpu).replace("AMD 5 ", "Ryzen 5 ").replace("Intel Core ", ""), "ram": int(ram.group(1)) if ram else 0,
                    "ssd": (int(ssd.group(1)) if ssd.group(1) else int(ssd.group(2)) * 1000) if ssd else 0,
                    "gpu": 显卡(nm), "x": 0 if p["is_in_stock"] else 1, "m": 型号(nm)})
    for p in 主:
        nm = text(p["name"]).replace("®", "").replace("™", "")
        cats = [html.unescape(c["name"]) for c in p["categories"]]
        if p["type"] == "simple" and nm.startswith("IDEALTECH"):
            加(p, nm, "机", p["images"][0]["thumbnail"] if p["images"] else "", cats, p["permalink"])
    for p in 款:
        im, url, cats = 图.get(html.unescape(p["name"]), ("", p["permalink"], []))
        if "Laptop" not in cats:
            continue
        v = text(p.get("variation", "")).split(":", 1)[-1].strip()
        头 = {"Modern": "MSI ", "Cyborg": "MSI ", "18C": "Microsoft Surface Laptop Ultra ", "20C": "Microsoft Surface Laptop Ultra "}
        v = next((b + v for a, b in 头.items() if v.startswith(a)), v)
        加(p, v, "本", im, [], url)
    return out


def 句子里的配置(d):
    """Brightstar 把配置写在说明里：「Powered by the Intel Core 5 205H… 16GB DDR5… 512GB PCIe 4.0 NVMe SSD」。"""
    d = re.sub("[™®]", "", d)
    cpu, 找 = "", ((r"Core Ultra ([579]) (?:Series \d )?(\w+)", "CU%s-%s"), (r"Core i([3579])[- ]?(\d{4,5}\w*)", "i%s-%s"), (r"Core ([3579]) (?:Series \d )?(\d{3}\w*)", "C%s-%s"),
                  (r"Ryzen AI ([579]) (?:HX )?(\d{3}\w*)", "AI %s-%s"), (r"Ryzen ([3579]) (\w*\d{3,4}\w*)", "R%s-%s"), (r"\b(R[3579])-(\d{4}\w*)", "%s-%s"), (r"(Snapdragon X\w*)()", "%s%s"))
    for r, f in 找:
        m = re.search(r, d)
        if m:
            cpu = f % m.groups(); break
    ram = re.search(r"\b(8|12|16|24|32|48|64|96|128)\s?GB (?:of )?(?:(?:LP)?DDR\d|(?:high.speed |unified |onboard )?(?:memory|RAM))", d, re.I)
    ssd = re.search(r"\b(256GB|500GB|512GB|1TB|2TB|4TB)\b[^;]{0,34}?SSD", d, re.I)
    s = ssd.group(1).upper() if ssd else ""
    return {"cpu": cpu, "ram": int(ram.group(1)) if ram else 0, "ssd": int(s[:-2]) * (1000 if s.endswith("TB") else 1) if s else 0}


def brightstar():
    out = []
    本, 机 = ("Gaming Laptop", "Productivity Laptop", "Business Laptop", "Convertible Laptop", "AI Laptop", "Creator Laptop"), ("Custom PC Set", "Gaming Desktop", "Home & Business Desktop", "All-In-One Desktop", "Mini PC")
    for p in bs.全部():
        if p["product_type"] not in 本 + 机 or re.search(r"\[(?:demo unit|used|open box)|barebone", p["title"], re.I):
            continue
        t, d = text(p["title"]), bs.说明(p)
        a = sorted((0 if v["available"] else 1,) + bs.价(v) + (v["id"],) for v in p["variants"] if float(v["price"] or 0) >= 900)
        if not a:
            continue
        缺, 价钱, 原, vid = a[0]
        k = "本" if p["product_type"] in 本 else "机"
        g = 显卡(t) or (显卡(d) if re.search(r"GeForce|Radeon.{0,4} RX", d) else "")
        c = 句子里的配置(t + " . " + d)
        if p["product_type"] == "Custom PC Set" and not (g and c["cpu"]):      # 套餐没写配置，比不了
            continue
        out.append(dict(c, id="bs%d" % p["id"], n=re.sub(r"\s*\[[^\]]*\]\s*$", "", t) if k == "机" and "PC Package" in t else re.sub(r"[\[\]]", "", t), k=k, p=价钱, o=原, s="Brightstar", u=bs.链(p, vid), im=bs.图(p), gpu=g, x=缺, m=型号(t)))
    return out


def apple():
    out = []
    for slug, 名, k in (("mac-mini", "Mac mini", "机"), ("macbook-air", "MacBook Air", "本"), ("macbook-pro", "MacBook Pro", "本"),
                       ("imac", "iMac", "机"), ("mac-studio", "Mac Studio", "机"), ("macbook-neo", "MacBook Neo", "本")):
        try:
            t = get("https://www.apple.com/my/shop/buy-mac/" + slug)
        except Exception:
            continue
        for j in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>', t, re.S):
            try:
                d = json.loads(j)
            except ValueError:
                continue
            if isinstance(d, dict) and d.get("@type") == "Product" and d.get("offers"):
                o = d["offers"][0] if isinstance(d["offers"], list) else d["offers"]
                lo = o.get("lowPrice") or o.get("price")
                if not lo:
                    continue
                chip = re.search(r"\b(M\d+(?: Pro| Max| Ultra)?|A\d+ Pro)\b", d.get("description", ""))
                out.append({"id": "ap" + slug, "n": 名, "k": k, "p": round(float(lo)), "o": 0, "s": "苹果官网", "u": d["url"],
                            "im": re.sub(r"wid=\d+&hei=\d+", "wid=300&hei=192", d.get("image", "")), "cpu": chip.group(1) if chip else "", "ram": 0, "ssd": 0, "gpu": "", "x": 0, "m": "", "起": 1})
                break
        time.sleep(1)
    return out


def 挑(L):
    """算出每种用途最值的。规则写死、看得懂，不靠感觉。"""
    有 = [x for x in L if not x["x"]]
    r = {}
    # 1. 游戏整机：每 RM1000 买到多少帧
    g = []
    for x in 有:
        f = 帧表.get(x["gpu"])
        if x["k"] == "机" and f and not re.search(r"workstation|agentx", x["n"], re.I):
            g.append((round(f / x["p"] * 1000, 1), f, x))
    g.sort(key=lambda a: (-a[1] / a[2]["p"], a[2]["p"]))
    看, 出 = set(), []
    for v, f, x in g:
        if x["gpu"] not in 看:                      # 每种显卡只留最便宜的一台，不然全是同一款
            看.add(x["gpu"]); 出.append([x["id"], v, round(f)])
    r["gamepc"] = 出[:12]
    # 2. 游戏本：每档显卡最便宜的一台（内存 16GB 起）
    档 = ["RTX 3050", "RTX 4050", "RTX 5050", "RTX 4060", "RTX 5060", "RTX 4070", "RTX 5070", "RTX 5070 Ti", "RTX 5080", "RTX 5090"]
    出 = []
    for d in 档:
        c = sorted((x for x in 有 if x["k"] == "本" and x["gpu"] == d and (x["ram"] >= 16)), key=lambda x: x["p"])
        if c:
            出.append([c[0]["id"], d])
    r["gamelap"] = [a for i, a in enumerate(出) if not any(价表(L, b[0]) <= 价表(L, a[0]) * 1.05 for b in 出[i + 1:])]   # 多花不到 5% 就有更好显卡的，不推这台
    # 3. 读书办公本：16GB＋512GB 起、处理器不旧、没独显
    c = [x for x in 有 if x["k"] == "本" and not x["gpu"] and x["ram"] >= 16 and x["ssd"] >= 500 and x["cpu"] and not 慢.match(x["cpu"].replace(" ", ""))]
    r["office"] = [[x["id"]] for x in 去重(c)[:10]]
    # 4. 便宜可是别买：看着便宜，处理器太旧
    c = [x for x in 有 if x["k"] == "本" and x["cpu"] and (慢.match(x["cpu"].replace(" ", "")) or 0 < x["ram"] < 8)]
    r["avoid"] = [[x["id"]] for x in 去重(c)[:6]]
    # 5. 迷你/办公台式
    c = [x for x in 有 if x["k"] == "机" and not x["gpu"] and x["ram"] >= 16 and x["ssd"] >= 500 and x["cpu"] and not 慢.match(x["cpu"].replace(" ", ""))]
    r["officepc"] = [[x["id"]] for x in 去重(c)[:6]]
    r["mac"] = [[x["id"]] for x in sorted((x for x in 有 if x["s"] == "苹果官网"), key=lambda x: x["p"])]
    return r


def 去重(c):
    """同一款不同颜色、不同尾号只留一台（按型号开头＋配置＋价钱认）。"""
    看, 出 = set(), []
    for x in sorted(c, key=lambda x: x["p"]):
        mk = (x["m"], x["cpu"], x["ram"], x["ssd"])
        if x["m"] and mk in 看:                # 两家店卖同一台、配置也一样，只留便宜的
            continue
        看.add(mk)
        m = re.search(r"\b([A-Z]{1,3}\d{3,4}[A-Z]{0,3}|[A-Z]+\d+[A-Z]*)-", x["n"].upper())
        k = (m.group(1) if m else x["n"], x["cpu"], x["ram"], x["ssd"], x["p"])
        if k not in 看:
            看.add(k); 出.append(x)
    return 出


def 价表(L, i):
    return next(x["p"] for x in L if x["id"] == i)


def run():
    old = {x["id"]: x for x in load("pc.json", {}).get("list", [])}
    L, 店况, 新 = [], load("pc.json", {}).get("shops", {}), 0
    for 名, f, 最少 in (("NB Plaza", nbplaza, 150), ("Ideal Tech", idealtech, 25), ("Brightstar", brightstar, 80), ("苹果官网", apple, 2)):
        try:
            v = f()
            if len(v) < 最少:
                raise ValueError("只有 %d 件，太少" % len(v))
            店况[名] = now().strftime("%Y-%m-%d %H:%M")
            新 += 1
        except Exception as e:
            print(名, "没抓到，用上次的：", str(e)[:120])
            v = [x for x in old.values() if x["s"] == 名]
        L += v
    if not 新 or len(L) < 100:
        raise RuntimeError("这次一家店都没抓到，网页留着上次的")
    # Ideal Tech 的笔记本没写配置，用同型号的 NB Plaza 补上
    配 = {x["m"]: x for x in L if x["m"] and x["ram"]}
    for x in L:
        y = 配.get(x["m"])
        if y and y is not x and not x["ram"]:
            for k in ("cpu", "ram", "ssd", "gpu"):
                x[k] = x[k] or y[k]
    # 价格历史：只在变价时记一笔
    记价(L, "price_history.json")
    save("pc.json", {"updated": now().strftime("%Y-%m-%d %H:%M"), "shops": 店况, "list": L, "best": 挑(L)})
    print("电脑：", {s: sum(1 for x in L if x["s"] == s) for s in {x["s"] for x in L}}, {k: len(v) for k, v in 挑(L).items()})


if __name__ == "__main__":
    run()
