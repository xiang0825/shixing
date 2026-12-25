"""Steam 折扣：现在打折的、哪几个是史上最低、几号结束、什么时候开始打的。每小时更新。
价钱是官方的马币价；史上最低比的是 CheapShark 记的历史最低价（美元，各家正版店），再加上这里自己每天记的马币最低价。"""
import time
import games
from common import *

鲨 = "https://www.cheapshark.com/api/1.0/"


def 史低(ids, 旧):
    """{appid: [现在的美元价, 历史最低的美元价, 哪一天]}。同一个价钱问过的不再问。"""
    out, 问 = {}, []
    for a in ids:
        x = 旧.get(str(a))
        if x and x.get("us"):
            out[a] = x["us"]
        else:
            问.append(a)
    for i in range(0, min(len(问), 600), 50):
        组 = 问[i:i + 50]
        try:
            D = get_json(鲨 + "deals?storeID=1&pageSize=60&steamAppID=" + ",".join(map(str, 组)))
            time.sleep(1.6)
            号 = {d["gameID"]: (int(d["steamAppID"]), float(d["salePrice"])) for d in D if d.get("steamAppID")}
            键 = list(号)
            for j in range(0, len(键), 25):
                for g, v in get_json(鲨 + "games?ids=" + ",".join(键[j:j + 25])).items():
                    e = v.get("cheapestPriceEver") or {}
                    if g in 号 and e.get("price"):
                        out[号[g][0]] = [号[g][1], float(e["price"]), dt.datetime.fromtimestamp(int(e.get("date") or 0), MY).strftime("%Y-%m-%d")]
                time.sleep(1.6)
        except Exception as e:
            print("  CheapShark 停下：", str(e)[:80]); break
    return out


def run():
    旧 = load("live/steam.json", {}).get("list", {})
    记 = load("live/steam_low.json", None) or load("steam_low.json", {})                              # 自己记的马币最低价：{appid: [最低价, 哪天]}
    ids = games.搜("filter=topsellers&specials=1&category1=998", 10)
    if len(ids) < 60:
        raise RuntimeError("Steam 折扣只有 %d 个" % len(ids))
    料, 刻 = games.详情(ids), int(time.time())
    打 = [a for a in ids if a in 料 and 料[a].get("off") and 料[a].get("p")]      # 打到免费的归「免费领」
    同价 = {k: v for k, v in 旧.items() if k in {str(a) for a in 打} and v.get("p") == 料[int(k)].get("p")}      # 价钱没变的，历史价不用再问
    低 = 史低(打, 同价)
    L, 没打 = {}, {k for k, v in load("games.json", {}).get("apps", {}).items() if not v.get("off")}
    for 名次, a in enumerate(打):
        x, 前 = dict(料[a]), 旧.get(str(a)) or {}
        x.pop("free", None)
        x["st"] = 前["st"] if 前.get("off") else (刻 if 旧 and (str(a) in 没打 or 名次 < 60) else 刻 - 86400 * 5)      # 什么时候开始打折的；以前没看过的游戏不知道，就当作早就在打
        x["no"] = 名次 + 1
        u, m = 低.get(a), 记.get(str(a))
        if u:
            x["us"] = u
            if u[0] <= u[1] + 0.005:
                x["low"] = 1                                     # 跟历史最低一样或更低
            else:
                x["ld"] = [u[1], u[2]]
        if x.get("p") and (not m or x["p"] < m[0]):
            记[str(a)] = [x["p"], today()]
        L[str(a)] = x
    save("steam_low.json", 记); save("live/steam_low.json", 记)      # 每小时那次不存进仓库，靠 live 那份接着记
    save("live/steam.json", {"updated": now().strftime("%Y-%m-%d %H:%M"), "list": L})
    print("Steam 折扣：", len(L), "个，史上最低", sum(1 for x in L.values() if x.get("low")), "，刚开始", sum(1 for x in L.values() if x["st"] > 刻 - 86400))


if __name__ == "__main__":
    run()
