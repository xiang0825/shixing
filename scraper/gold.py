"""金价：实时价由网页直接问（gold-api.com）；这里存国家银行 Kijang Emas 金币每天的买卖价，画走势、对照用。公开接口，读取规则准读。"""
import time
from common import *

头 = {"Accept": "application/vnd.BNM.API.v1+json"}


def run():
    旧 = load("live/gold.json", {}) or {}
    价 = {x[0]: x for x in 旧.get("k", [])}
    今 = now().date()
    月们 = [((今.year * 12 + 今.month - 1 - n) // 12, (今.year * 12 + 今.month - 1 - n) % 12 + 1) for n in range(25)]
    读了 = 0
    for i, (y, m) in enumerate(月们):
        if i > 1 and any(d.startswith("%d-%02d" % (y, m)) for d in 价):      # 过去的月份读过就不再读
            continue
        try:
            for x in get_json("https://api.bnm.gov.my/public/kijang-emas/year/%d/month/%d" % (y, m), 头, timeout=30).get("data") or []:
                a, b = (x.get("one_oz") or {}).get("buying"), (x.get("one_oz") or {}).get("selling")
                if isinstance(a, (int, float)) and isinstance(b, (int, float)) and a > 0 and b > 0:
                    价[x["effective_date"]] = [x["effective_date"], a, b]; 读了 += 1
        except Exception as e:
            if getattr(e, "code", 0) != 404:
                print("  金价", y, m, "没读到：", str(e)[:60])
        time.sleep(.6)
    try:
        率 = get_json("https://api.bnm.gov.my/public/exchange-rate/USD", 头, timeout=30)["data"]["rate"]
        元 = [率["date"], round((率["buying_rate"] + 率["selling_rate"]) / 2, 4)]
    except Exception as e:
        元 = 旧.get("usd") or []; print("  汇率没读到：", str(e)[:60])
    if not 读了 and not (今.day < 4 and 价):                      # 月初可能连着放假还没有新价
        raise RuntimeError("国家银行金价没读到")
    save("live/gold.json", {"updated": now().strftime("%Y-%m-%d %H:%M"), "usd": 元, "k": [价[d] for d in sorted(价)][-560:]})
    print("金价：", len(价), "天，最新", max(价), 价[max(价)], 元)


if __name__ == "__main__":
    run()
