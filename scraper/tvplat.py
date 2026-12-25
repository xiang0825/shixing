"""各个影视平台上最热的剧：TVmaze（CC BY-SA）最近几年的剧按平台分好，一星期更新一次。中文名查 Wikidata。"""
import re, time
import media
from common import *

平台 = {"Netflix": "Netflix", "Disney+": "Disney+", "Disney+ Hotstar": "Disney+", "JioHotstar": "Disney+", "Prime Video": "Prime Video", "Amazon Freevee": "Prime Video", "Apple TV+": "Apple TV", "Apple TV": "Apple TV", "Max": "HBO Max", "HBO Max": "HBO Max", "HBO": "HBO Max", "Hulu": "Hulu", "Paramount+": "Paramount+", "Peacock": "Peacock", "Viu": "Viu", "iQIYI": "爱奇艺", "iQiyi": "爱奇艺",
      "WeTV": "WeTV", "Tencent QQ": "WeTV", "Youku": "优酷", "Mango TV": "芒果 TV", "TVING": "TVING", "Wavve": "Wavve", "Coupang Play": "Coupang Play", "tvN": "tvN", "jTBC": "JTBC", "JTBC": "JTBC", "SBS": "SBS（韩国）", "MBC": "MBC（韩国）", "KBS2": "KBS", "Crunchyroll": "Crunchyroll", "BBC iPlayer": "BBC", "BBC One": "BBC", "BBC Two": "BBC", "ITV1": "ITV", "ITVX": "ITV", "TVB Jade": "TVB", "myTV SUPER": "TVB", "GagaOOLala": "GagaOOLala", "YouTube": "YouTube",
      "CBS": "CBS", "NBC": "NBC", "ABC": "ABC", "FOX": "FOX", "AMC": "AMC", "AMC+": "AMC", "STARZ": "STARZ", "Showtime": "Paramount+", "FX": "FX", "The CW": "The CW", "Fuji TV": "富士电视台", "TBS": "TBS（日本）", "Nippon TV": "日本电视台", "TV Asahi": "朝日电视台", "TV Tokyo": "东京电视台"}


def 收(s):
    源 = next((c for c in (s.get("webChannel"), s.get("network")) if c and c.get("name") in 平台), None) or {}
    台, 国 = 平台.get(源.get("name", "")), (源.get("country") or {}).get("code", "")
    if 台 == "SBS（韩国）" and 国 != "KR" or 台 == "TBS（日本）" and 国 != "JP" or 台 == "MBC（韩国）" and 国 != "KR":
        return None
    if not 台 or s.get("type") in ("News", "Talk Show", "Sports", "Award Show", "Game Show") or not s.get("image") or "Adult" in (s.get("genres") or []):
        return None
    return {k: v for k, v in {"n": s["name"], "p": 台, "w": s.get("weight") or 0, "s": (s.get("rating") or {}).get("average") or 0, "y": int((s.get("premiered") or "0")[:4]), "g": media.类(s.get("genres")), "im": s["image"].get("medium", ""), "u": s["url"], "on": 1 if s.get("status") == "Running" else 0, "imdb": (s.get("externals") or {}).get("imdb") or ""}.items() if v}


def run():
    旧 = load("live/tvplat.json", {})
    if 旧.get("list") and 旧.get("updated", "") > (now() - dt.timedelta(days=6)).strftime("%Y-%m-%d"):
        print("各平台热门剧：这星期查过了，", len(旧["list"]), "部"); return
    末 = max(int(k) for k in get_json("https://api.tvmaze.com/updates/shows?since=day")) // 250
    全, 空 = [], 0
    for 页 in range(末, max(0, 末 - 120), -1):                 # 编号越大越新；一百二十页大约是最近五年
        try:
            全 += [x for x in map(收, get_json("https://api.tvmaze.com/shows?page=%d" % 页)) if x]
        except Exception as e:
            空 += 1
            if 空 > 8:
                print("TVmaze 停下：", str(e)[:60]); break
        time.sleep(0.55)
    if len(全) < 300:
        raise RuntimeError("各平台的剧只有 %d 部" % len(全))
    分 = {}
    for x in sorted(全, key=lambda x: (-x.get("w", 0), -x.get("s", 0))):
        L = 分.setdefault(x["p"], [])
        if len(L) < 100 and (x.get("w", 0) >= 50 or len(L) < 25):
            L.append(x)
    出 = [x for L in 分.values() if len(L) >= 6 for x in L]
    前 = {id(x) for L in 分.values() for x in L[:35]}              # 中文名只查每个平台前三十几部，全部查要十几分钟
    临 = {"items": {"t%d" % i: {k: x[k] for k in ("n", "imdb") if k in x and (k == "n" or id(x) in 前)} for i, x in enumerate(出)}}
    try:
        media.查中文片名(临)
    except Exception as e:
        print("各平台的剧中文名没查完：", str(e)[:80])
    for i, x in enumerate(出):
        y = 临["items"]["t%d" % i]
        if y.get("o"):
            x["o"], x["n"] = y["o"], y["n"]
        x.pop("imdb", None)
    save("live/tvplat.json", {"updated": today(), "list": 出})
    print("各平台热门剧：", len(出), "部", {k: len(v) for k, v in 分.items() if len(v) >= 6})


if __name__ == "__main__":
    run()
