"""二手：Lowyat 论坛的二手区（马来西亚）、PTT 的二手板（台湾），加上几家店自己的二手和翻新货。
Facebook Marketplace、Mudah、Carousell、小红书不准程序读，网页上改成带着地区和关键字直接打开。"""
import datetime, re, time
from media import 简
from common import *


def lowyat(页=8):
    out, 见 = [], set()
    for n in range(页):
        t = get("https://forum.lowyat.net/GarageSales" + ("/+%d" % (n * 30) if n else ""))
        for i, 块 in re.findall(r"<!-- Begin Topic Entry (\d+) -->(.*?)<!-- End Topic Entry", t, re.S):
            m = re.search(r'<a href="/topic/%s" title="This topic was started: ([^"]+)">(.*?)</a>' % i, 块, re.S)
            if not m or i in 见:
                continue
            见.add(i)
            类 = re.search(r"topic-prefix label (\w+)", m.group(2))
            if 类 and 类.group(1) not in ("WTS", "SOLD", "WTT") or 类 and 类.group(1) == "SOLD":
                continue
            名 = text(re.sub(r"<span class='topic-prefix.*?</span>", "", m.group(2), flags=re.S))
            if re.search(r"^\W*(wtb|sold|closed|want to buy|looking for)\b", 名, re.I):
                continue
            try:
                开 = int(datetime.datetime.strptime(m.group(1), "%b %d %Y, %I:%M %p").replace(tzinfo=MY).timestamp())
            except ValueError:
                开 = 0
            说 = re.search(r'<div class="desc"[^>]*>(.*?)</div>', 块, re.S)
            图 = re.search(r'id="forum_topic_thumb"><img src="(https://[^"]+)"', 块)
            标 = [text(x) for x in re.findall(r'<a class="label[^"]*"[^>]*>(.*?)</a>', 块)]
            刻 = re.search(r'id="forum_topic_lastaction">.*?<br />\s*(.*?)\s*</span>', 块, re.S)
            if 开 and time.time() - 开 > 400 * 86400 or "Vouchers" in 标 or re.search(r"premium|account|subscription|\btoken|netflix|spotify|chatgpt|gemini|claude|canva|licen[cs]e key|office 365|\bvpn\b|apple one|software", 名, re.I):              # 置顶的老帖、卖账号卖序号的不要
                continue
            全 = 名 + " " + text(说.group(1) if 说 else "")
            价 = re.search(r"\bRM\s?(\d[\d,]{1,6})", 全, re.I)
            out.append({"n": 名[:110], "d": text(说.group(1))[:90] if 说 else "", "p": int(价.group(1).replace(",", "")) if 价 else 0, "u": "https://forum.lowyat.net/topic/" + i, "s": "Lowyat", "t": 开, "a": text(刻.group(1)) if 刻 else "",
                        "g": 标[:2], "im": 图.group(1) if 图 and "default-thumbnail" not in 图.group(1) else ""})
        time.sleep(2)
    return out


板 = {"HardwareSale": "电脑零件", "nb-shopping": "笔记本", "mobilesales": "手机", "MacShop": "苹果", "Gamesale": "游戏", "HeadphoneS": "", "BabyProducts": "母婴", "DC_SALE": "相机"}


def ptt():
    out, 旧 = [], load("live/used.json", {}).get("by", {}).get("TW", [])
    for b, 类 in 板.items():
        if not 类:
            continue
        try:
            t = get("https://www.ptt.cc/atom/%s.xml" % b)
        except Exception as e:
            print("  PTT", b, "没抓到，用上次的：", str(e)[:50]); out += [x for x in 旧 if x.get("g") == [类]]; continue
        for e in re.findall(r"<entry>(.*?)</entry>", t, re.S):
            g = lambda k: (re.search(r"<%s[^>]*>(.*?)</%s>" % (k, k), e, re.S) or [0, ""])[1]
            名 = text(g("title"))
            u = re.search(r'<link[^>]*href="(https://[^"]+)"', e)
            if not u or not re.search(r"賣|售", 名[:12]) or re.search(r"徵|收購|已售|售出", 名):
                continue
            地 = re.search(r"\[[^\]/／]*[/／]\s*([^\]/／]+)", 名)
            try:
                刻 = int(datetime.datetime.fromisoformat(g("published").replace("Z", "+00:00")).timestamp())
            except ValueError:
                刻 = 0
            out.append({"n": 简(re.sub(r"^\[[^\]]*\]\s*", "", 名))[:110], "p": 0, "u": u.group(1), "s": "PTT", "t": 刻, "a": 简(地.group(1)) if 地 else "", "g": [类]})
        time.sleep(1.2)
    return sorted(out, key=lambda x: -x["t"])


def run():
    旧, out, 好 = load("live/used.json", {}), {"by": {}, "times": {}}, 0
    out["times"] = 旧.get("times", {})
    for cc, 名, f, 少 in (("MY", "Lowyat", lowyat, 20), ("TW", "PTT", ptt, 15)):
        try:
            L = f()
            if len(L) < 少:
                raise ValueError("只有 %d 条" % len(L))
            out["by"][cc] = [{k: v for k, v in x.items() if v} for x in L]; out["times"][名] = now().strftime("%Y-%m-%d %H:%M"); 好 += 1
        except Exception as e:
            print("二手", 名, "没抓到，用上次的：", str(e)[:90])
            out["by"][cc] = 旧.get("by", {}).get(cc, [])
    if not 好:
        raise RuntimeError("二手这次都没抓到")
    save("live/used.json", out)
    print("二手：", {k: len(v) for k, v in out["by"].items()})


if __name__ == "__main__":
    run()
