"""把抓来的资料合成网页要用的几份 js。首页只读 data.js（小），别的分区点进去才读自己那份，手机打开快。"""
import re
from common import *


def 短名(n):
    """店家的商品名又长又重复：只留第一个型号，去掉配置标签里已经有的字。"""
    n = re.sub(r"[™®]", "", n)
    n = re.sub(r"^IDEALTECH ", "", n)
    n = re.sub(r"\s*/\s*[A-Z0-9][A-Z0-9-]{5,}(?=[\s/]|$)", "", n)                    # A1504V-ABQ268WS / A1504V-ABQ269WS …
    n = re.sub(r"\b(NVIDIA |AMD |GeForce |Radeon )+(?=RTX|RX|GTX)", "", n)
    n = re.sub(r"\s+(Gaming |Productivity |Business )?(Laptop|Notebook)\b(?=\s|$)", "", n)
    n = re.sub(r"''|”", '"', n)
    return re.sub(r"\s+", " ", n).strip(" -/")


def 写(名, 键, 物):
    文 = json.dumps(物, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    p = os.path.join(ROOT, "site", 名)
    with open(p + ".tmp", "w", encoding="utf-8") as f:
        f.write(("window.D=" if 键 is None else "window.D=window.D||{};window.D.%s=" % 键) + 文 + ";\n")
    os.replace(p + ".tmp", p)
    return len(文.encode()) // 1024


def github():
    g, zh, 库, 榜 = load("github.json", {}), load("zh.json", {}), {}, {}
    for k, L in g.get("lists", {}).items():
        榜[k] = []
        for x in L:
            r, z = 库.setdefault(x["n"], {}), zh.get(x["n"])
            r.update({"s": x["s"], "l": x.get("l") or r.get("l", "")})
            r["d"] = z["z"] if z else x["d"]
            for a in ("c", "k"):
                if x.get(a):
                    r[a] = x[a]
            榜[k].append([x["n"], x.get("u") or 0])
    return {"updated": g.get("updated", ""), "repos": 库, "lists": 榜, "cats": g.get("cats", [])}


def 电脑():
    pc = load("pc.json", {})
    同款, 出 = {}, []
    for x in pc.get("list", []):
        if x["m"]:
            同款.setdefault(x["m"], []).append(x)
    for x in pc.get("list", []):
        y = {k: v for k, v in x.items() if v and k != "m"}
        y["n"] = 短名(x["n"])
        别 = sorted((z["p"], z["s"], z["u"]) for z in 同款.get(x["m"], []) if z["s"] != x["s"] and not z["x"])
        if 别:
            y["alt"] = 别[0]
        出.append(y)
    return {"updated": pc.get("updated", ""), "shops": pc.get("shops", {}), "list": 出, "best": pc.get("best", {})}


def 降(L, n):
    def 幅(x):
        真 = (x["b"] - x["p"]) / x["b"] if x.get("b", 0) > x["p"] else 0
        标 = (x["o"] - x["p"]) / x["o"] if x.get("o", 0) > x["p"] and not x.get("b", 0) else 0
        return (真 > 0, 真, 标)
    c = [x for x in L if not x.get("x") and not x.get("us") and not x.get("used") and x["p"] >= 200 and 幅(x)[1] + 幅(x)[2] > 0.05]
    return [{k: x[k] for k in ("id", "n", "p", "o", "b", "bd", "im", "u", "s") if x.get(k)} for x in sorted(c, key=幅, reverse=True)[:n]]


def run():
    gh, pc, m = github(), 电脑(), load("models.json", {})
    件, ph, tv, 游, 书, 外 = (load(f, {}) for f in ("parts.json", "phone.json", "media.json", "games.json", "books.json", "gear.json"))
    for x in tv.get("items", {}).values():          # 马来西亚打不开的平台不放
        x["w"] = [a for a in x.get("w", []) if a[0] not in ("Bilibili", "Tubi")]
    手 = [{k: v for k, v in x.items() if v and k != "c"} for x in ph.get("list", [])]
    I, 影 = tv.get("items", {}), tv.get("lists", {})
    取 = lambda ks: {k: I[k] for k in ks if k in I}
    番 = 影.get("anime_week", [])
    A, S = 游.get("apps", {}), 游.get("steam", {})
    首 = {"cinema": 影.get("cinema", [])[:14], "week": 番, "items": 取([a[0] for a in 影.get("cinema", [])[:14]] + [a[0] for a in 番]),
         "nf": [], "steam": S.get("hot", [])[:12], "apps": {str(a): A[str(a)] for a in S.get("hot", [])[:12] if str(a) in A}, "epic": 游.get("epic", []), "drop": 降(pc["list"] + 手, 8)}
    首["gossip"] = [x[:4] for x in load("gossip.json", {}).get("lists", {}).get("weibo", [])[:6]]
    游["awards"] = load("game_awards.json", {})
    时 = {"GitHub 榜": gh["updated"], "吃瓜": load("gossip.json", {}).get("updated", ""), **pc["shops"], **{k + "（配件）": v for k, v in 件.get("shops", {}).items()}, **{k + "（手机）": v for k, v in ph.get("shops", {}).items()}, **{k + "（外设）": v for k, v in 外.get("shops", {}).items()},
         **tv.get("times", {}), **游.get("times", {}), **书.get("times", {}), "本地模型": m.get("updated", "")}
    大 = {"data.js": 写("data.js", None, {"built": now().strftime("%Y-%m-%d %H:%M"), "gh": gh, "ai": {"updated": m.get("updated", ""), "list": m.get("list", []), "picks": load("model_picks.json", [])}, "home": 首, "times": 时}),
         "d-pc.js": 写("d-pc.js", "pc", pc), "d-ph.js": 写("d-ph.js", "ph", {"updated": ph.get("updated", ""), "shops": ph.get("shops", {}), "list": 手, "best": ph.get("best", []), "brands": ph.get("brands", [])}),
         "d-tv.js": 写("d-tv.js", "tv", {k: tv.get(k, {}) for k in ("items", "lists", "times", "nf_week")}), "d-game.js": 写("d-game.js", "game", 游), "d-book.js": 写("d-book.js", "book", 书), "d-gear.js": 写("d-gear.js", "gear", 外)}
    瓜 = load("gossip.json", {})
    大["d-gossip.js"] = 写("d-gossip.js", "gossip", 瓜)
    if 件:
        import parts
        大["parts.js"] = 写("parts.js", "parts", {"updated": 件["updated"], "shops": 件["shops"], "cats": 件["cats"], "list": [{k: v for k, v in x.items() if v} for x in 件["list"]],
                                              "gpu": {k: list(v) for k, v in parts.显卡表.items()}, "cpu": {k: list(v[:2]) for k, v in parts.处理器表.items()}})
    版 = now().strftime("%m%d%H%M%S")                 # 每次合成换一个版号：手机桌面上的网页一比就知道有没有新的
    p = os.path.join(ROOT, "site", "index.html")
    with open(p, encoding="utf-8") as f:
        t = f.read()
    t = re.sub(r'(src|href)="((?:data|app|style)\.(?:js|css))(?:\?v=\w*)?"', r'\1="\2?v=%s"' % 版, t)
    t = re.sub(r'window\.V="\w*"', 'window.V="%s"' % 版, t)
    with open(p + ".tmp", "w", encoding="utf-8") as f:
        f.write(t)
    os.replace(p + ".tmp", p)
    with open(os.path.join(ROOT, "site", "version.json"), "w", encoding="utf-8") as f:
        json.dump({"v": 版}, f)
    print("网页资料（KB）：", 大, "GitHub 项目", len(gh["repos"]), "电脑", len(pc["list"]))


if __name__ == "__main__":
    run()
