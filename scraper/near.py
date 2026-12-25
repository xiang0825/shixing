"""附近吃喝玩乐：OpenStreetMap 的马来西亚、新加坡资料，按 0.5 度一格切成小档，手机只读附近那几格。
由 near.yml 一个月跑一次：python3 scraper/near.py 导出.geojsonseq"""
import math, os, re, shutil, sys
from collections import defaultdict
from common import *

类 = [("餐厅", "amenity", "restaurant"), ("咖啡", "amenity", "cafe"), ("美食中心", "amenity", "food_court"), ("快餐", "amenity", "fast_food"), ("甜品面包", "shop", "bakery|pastry|confectionery|dessert"), ("甜品面包", "amenity", "ice_cream"), ("酒吧", "amenity", "bar|pub"),
     ("景点", "tourism", "attraction|viewpoint"), ("博物馆", "tourism", "museum|gallery"), ("乐园", "tourism", "theme_park|zoo|aquarium"), ("乐园", "leisure", "water_park|amusement_arcade|bowling_alley|escape_game|trampoline_park"), ("海边和大自然", "natural", "beach|peak|cave_entrance"), ("海边和大自然", "waterway", "waterfall"), ("海边和大自然", "leisure", "nature_reserve"), ("公园", "leisure", "park"), ("商场", "shop", "mall|department_store"), ("巴刹夜市", "amenity", "marketplace"),
     ("酒店", "tourism", "hotel|hostel|guest_house|motel|resort|chalet"), ("医院诊所", "amenity", "hospital|clinic|doctors"), ("药房", "amenity", "pharmacy"), ("油站", "amenity", "fuel"), ("健身房", "leisure", "fitness_centre"), ("洗衣", "shop", "laundry")]
菜 = {"chinese": "中餐", "malay": "马来餐", "malaysian": "马来西亚菜", "indian": "印度餐", "mamak": "嘛嘛档", "japanese": "日本菜", "korean": "韩国菜", "western": "西餐", "seafood": "海鲜", "thai": "泰国菜", "burger": "汉堡", "pizza": "披萨", "chicken": "鸡", "noodle": "面", "noodles": "面", "steak_house": "牛排", "vegetarian": "素食", "vegan": "素食", "local": "本地菜", "regional": "本地菜", "asian": "亚洲菜", "italian": "意大利菜", "vietnamese": "越南菜",
     "indonesian": "印尼菜", "arab": "阿拉伯菜", "coffee_shop": "咖啡", "coffee": "咖啡", "bubble_tea": "珍珠奶茶", "tea": "茶", "dim_sum": "点心", "sushi": "寿司", "ramen": "拉面", "hotpot": "火锅", "hot_pot": "火锅", "steamboat": "火锅", "bak_kut_teh": "肉骨茶", "nasi_lemak": "椰浆饭", "chicken_rice": "鸡饭", "peranakan": "娘惹菜", "nyonya": "娘惹菜", "dessert": "甜品", "ice_cream": "冰淇淋", "cake": "蛋糕", "breakfast": "早餐", "bbq": "烧烤", "satay": "沙爹", "fish": "鱼", "taiwanese": "台湾菜", "cantonese": "粤菜", "fried_chicken": "炸鸡", "sandwich": "三明治", "halal": "清真", "middle_eastern": "中东菜", "international": "各国菜", "curry": "咖喱"}


# 柔佛海峡中线（经度、纬度）：线以下是新加坡，免得在新山看到对岸的店
海峡 = [(103.55, 1.20), (103.60, 1.30), (103.62, 1.342), (103.64, 1.362), (103.66, 1.393), (103.69, 1.425), (103.72, 1.447), (103.75, 1.452), (103.79, 1.450), (103.82, 1.468), (103.86, 1.470), (103.89, 1.447), (103.92, 1.430), (103.98, 1.430), (104.03, 1.420), (104.08, 1.37), (104.13, 1.28)]


def 在新加坡(la, lo):
    if not (103.55 <= lo <= 104.13 and 1.15 <= la <= 1.48):
        return False
    for (a, b), (c, d) in zip(海峡, 海峡[1:]):
        if a <= lo <= c:
            return la < b + (d - b) * (lo - a) / (c - a)
    return False


def 中心(g):
    c = g["coordinates"]
    while c and isinstance(c[0], list) and isinstance(c[0][0], list):
        c = c[0]
    if not c:
        return None
    if not isinstance(c[0], list):
        return c[1], c[0]
    x, y = [p[0] for p in c], [p[1] for p in c]
    return (min(y) + max(y)) / 2, (min(x) + max(x)) / 2


def run(档):
    格, 数, 见 = defaultdict(lambda: defaultdict(list)), defaultdict(int), set()
    with open(档, encoding="utf-8") as f:
        for l in f:
            l = l.strip("\x1e\n ")
            if not l:
                continue
            j = json.loads(l)
            t = j["properties"]
            名 = t.get("name") or t.get("name:en")
            k = next((n for n, a, r in 类 if re.fullmatch(r, t.get(a, ""))), None)
            if not 名 or not k or t.get("disused") == "yes" or t.get("abandoned") == "yes" or t.get("access") == "private":
                continue
            p = 中心(j["geometry"])
            if not p:
                continue
            la, lo = p
            m = (k, 名.lower(), round(la, 3), round(lo, 3))
            if m in 见:
                continue
            见.add(m)
            附 = "、".join(dict.fromkeys(菜.get(x.strip(), "") for x in re.split("[;,]", t.get("cuisine", "").lower()) if 菜.get(x.strip()))) if k in ("餐厅", "快餐", "咖啡", "美食中心") else ("★" * int(t["stars"]) if t.get("stars", "").isdigit() and int(t["stars"]) <= 5 else "")
            zh = t.get("name:zh") or t.get("name:zh-Hans") or ""
            w = t.get("website") or t.get("contact:website") or ""
            r = [名[:70], round(la, 4), round(lo, 4), zh[:40] if zh != 名 else "", 附[:30], t.get("opening_hours", "")[:60], w if w.startswith("https://") else ""]
            while r and not r[-1]:
                r.pop()
            格[("sg_" if 在新加坡(la, lo) else "") + "%d_%d" % (math.floor(la * 2), math.floor(lo * 2))][k].append(r); 数[k] += 1
    if sum(数.values()) < 8000:
        raise SystemExit("只有 %d 个地方，太少，不更新" % sum(数.values()))
    夹 = os.path.join(ROOT, "site", "near")
    shutil.rmtree(夹, ignore_errors=True); os.makedirs(夹)
    for q, v in 格.items():
        with open(os.path.join(夹, q + ".json"), "w", encoding="utf-8") as f:
            json.dump(v, f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(夹, "index.json"), "w", encoding="utf-8") as f:
        json.dump({"updated": today(), "tiles": sorted(格)}, f, separators=(",", ":"))
    print("附近：", sum(数.values()), "个地方，", len(格), "格", dict(数))


if __name__ == "__main__":
    run(sys.argv[1])
