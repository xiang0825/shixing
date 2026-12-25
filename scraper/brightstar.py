"""Brightstar 的公开商品清单：一次读完，电脑价格和配件两边共用。每页之间停 3 秒。"""
import functools, json, re, time
from common import get_json, text

B = "https://brightstarcomp.com"


@functools.lru_cache(maxsize=1)
def 全部():
    out = {}
    for n in range(1, 21):
        v = get_json(B + "/products.json?limit=250&page=%d" % n, timeout=60)["products"]
        for p in v:
            out[p["id"]] = p
        if len(v) < 250:
            break
        time.sleep(3)
    return list(out.values())


def 坏的(p):
    """样品、二手、清仓不拿来推荐。"""
    return bool(re.search(r"\[?(demo unit|used|clearance|refurb|open box|display unit)", p["title"], re.I))


def 说明(p):
    return text(p.get("body_html") or "")


def 图(p):
    s = p["images"][0]["src"] if p.get("images") else ""
    return s + ("&" if "?" in s else "?") + "width=200" if s else ""


def 链(p, v=None):
    return "%s/products/%s%s" % (B, p["handle"], "?variant=%d" % v if v else "")


def 价(v):
    a, b = round(float(v["price"] or 0)), round(float(v["compare_at_price"] or 0))
    return a, b if b > a else 0


if __name__ == "__main__":
    L = 全部()
    print(len(L))
