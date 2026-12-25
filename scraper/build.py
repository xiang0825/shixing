"""把抓来的资料合成网页要用的 site/data.js。没有翻译的简介就先显示英文。"""
import re
from common import *


def 精选():
    """16GB 的苹果 M1 上真的好用的（2026-12-25 查的资料，见「关于」页的来源）。"""
    return load("model_picks.json", [])


def 短名(n):
    """店家的商品名又长又重复：只留第一个型号，去掉配置标签里已经有的字。"""
    n = re.sub(r"[™®]", "", n)
    n = re.sub(r"^IDEALTECH ", "", n)
    n = re.sub(r"\s*/\s*[A-Z0-9][A-Z0-9-]{5,}(?=[\s/]|$)", "", n)                    # A1504V-ABQ268WS / A1504V-ABQ269WS …
    n = re.sub(r"\b(NVIDIA |AMD |GeForce |Radeon )+(?=RTX|RX|GTX)", "", n)
    n = re.sub(r"\s+(Gaming )?(Laptop|Notebook)\b(?=\s|$)", "", n)
    n = re.sub(r"''|”", '"', n)
    return re.sub(r"\s+", " ", n).strip(" -/")


def 写(名, 文):
    p = os.path.join(ROOT, "site", 名)
    with open(p + ".tmp", "w", encoding="utf-8") as f:
        f.write(文)
    os.replace(p + ".tmp", p)


def run():
    g, pc, m, zh = load("github.json", {}), load("pc.json", {}), load("models.json", {}), load("zh.json", {})
    库, 榜 = {}, {}
    for k, L in g.get("lists", {}).items():
        榜[k] = []
        for x in L:
            r = 库.setdefault(x["n"], {})
            z = zh.get(x["n"])
            r.update({"s": x["s"], "l": x.get("l") or r.get("l", "")})
            r["d"] = z["z"] if z and z.get("d") == x["d"] else (x["d"] if not z else z["z"])
            for a in ("c", "k"):
                if x.get(a):
                    r[a] = x[a]
            榜[k].append([x["n"], x.get("u") or 0])
    L, 同款 = pc.get("list", []), {}
    for x in L:
        if x["m"]:
            同款.setdefault(x["m"], []).append(x)
    出 = []
    for x in L:
        y = {k: v for k, v in x.items() if v and k not in ("m",)}
        y["n"] = 短名(x["n"])
        别 = sorted((z["p"], z["s"], z["u"]) for z in 同款.get(x["m"], []) if z["s"] != x["s"] and not z["x"])
        if 别:
            y["alt"] = 别[0]
        出.append(y)
    ph, tv = load("phone.json", {}), load("media.json", {})
    手 = [{k: v for k, v in x.items() if v and k != "c"} for x in ph.get("list", [])]
    for x in tv.get("items", {}).values():          # 马来西亚打不开的平台不放
        x["w"] = [a for a in x.get("w", []) if a[0] not in ("Bilibili", "Tubi")]
    d = {"ph": {"updated": ph.get("updated", ""), "shops": ph.get("shops", {}), "list": 手, "best": ph.get("best", []), "brands": ph.get("brands", [])},
         "tv": {k: tv.get(k, {}) for k in ("items", "lists", "times", "nf_week")},
         "built": now().strftime("%Y-%m-%d %H:%M"),
         "gh": {"updated": g.get("updated", ""), "repos": 库, "lists": 榜, "cats": g.get("cats", [])},
         "pc": {"updated": pc.get("updated", ""), "shops": pc.get("shops", {}), "list": 出, "best": pc.get("best", {})},
         "ai": {"updated": m.get("updated", ""), "list": m.get("list", []), "picks": 精选()}}
    件 = load("parts.json", {})
    if 件:
        import parts
        合 = {"updated": 件["updated"], "shops": 件["shops"], "cats": 件["cats"], "list": [{k: v for k, v in x.items() if v} for x in 件["list"]],
             "gpu": {k: list(v) for k, v in parts.显卡表.items()}, "cpu": {k: list(v[:2]) for k, v in parts.处理器表.items()}}
        写("parts.js", "window.PARTS=" + json.dumps(合, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";\n")
    s = json.dumps(d, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    写("data.js", "window.D=" + s + ";\n")
    print("网页资料：%d KB，GitHub 项目 %d 个（有中文 %d），电脑 %d 台" % (len(s.encode()) // 1024, len(库), sum(1 for r in 库 if r in zh), len(出)))


if __name__ == "__main__":
    run()
