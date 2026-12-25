"""天灾：马来西亚的河水水位（水利局 publicinfobanjir）、现在开着的撤离中心（福利局 InfoBencana）、气象局警报（data.gov.my），一小时一次；
全世界的水灾、台风、火山、山火（联合国和欧盟的 GDACS）一天一次——它的读取规则写明只在格林威治 4:00～6:45 来，我们照做。
地震和卫星看到的山火由网页直接问美国地质局和 NASA，打开就是最新的。新闻在 build.py 里从各家媒体的标题挑。"""
import re, sys, time
from common import *

水站 = "https://publicinfobanjir.water.gov.my/aras-air/data-paras-air/aras-air-data/?state=%s&district=ALL&station=ALL&lang=en"
州 = {"PLS": "玻璃市", "KDH": "吉打", "PNG": "槟城", "PRK": "霹雳", "SEL": "雪兰莪", "WLH": "吉隆坡", "PTJ": "布城", "NSN": "森美兰", "MLK": "马六甲", "JHR": "柔佛", "PHG": "彭亨", "TRG": "登嘉楼", "KEL": "吉兰丹", "SRK": "砂拉越", "SAB": "沙巴", "WLP": "纳闽"}
灾名 = {"Banjir": "水灾", "Kebakaran": "火灾", "Tanah Runtuh": "山崩", "Ribut": "风暴", "Gempa Bumi": "地震", "Banjir Kilat": "闪电水灾", "Angin Kencang": "强风", "Ombak Besar": "大浪"}
键 = lambda s: re.sub(r"[^a-z0-9]", "", re.sub(r"\([^)]*\)", "", s.lower()))


def 小数(s):
    try:
        return float(re.sub(r"[^\d.\-]", "", s))
    except ValueError:
        return None


def 水位():
    """只留超过警戒线的站，和每一州一共有几站、正常几站。六小时没更新的、数字明显坏掉的不算。"""
    位, 今 = load("water_sta.json", {}), now()
    出, 州况, 最新 = [], {}, ""
    for k, 名 in 州.items():
        try:
            t = get(水站 % k, timeout=40, tries=2)
        except Exception as e:
            print("  水位", 名, "没读到：", str(e)[:50]); 州况[名] = [-1, 0, 0, 0]; continue          # -1＝没读到，网页不会说这一州没事
        数, 警 = 0, [0, 0, 0]
        for r in re.findall(r"<tr.*?</tr>", t, re.S):
            c = [text(x) for x in re.findall(r"<td[^>]*>(.*?)</td>", r, re.S)]
            if len(c) < 12:
                continue
            m = re.match(r"(\d\d)/(\d\d)/(\d{4}) (\d\d):(\d\d)", c[6])
            try:
                刻 = dt.datetime(int(m[3]), int(m[2]), int(m[1]), int(m[4]), int(m[5]), tzinfo=MY) if m else None
            except ValueError:
                刻 = None
            位高, 界 = 小数(c[7]), [小数(x) for x in c[8:12]]
            if not 刻 or not dt.timedelta(hours=-1) < 今 - 刻 < dt.timedelta(hours=6) or 位高 is None or None in 界[1:] or not 界[1] <= 界[2] <= 界[3] or 界[3] <= 0 or 位高 > 界[3] + 12:
                continue
            数 += 1; 最新 = max(最新, 刻.strftime("%Y-%m-%d %H:%M"))
            级 = 3 if 位高 >= 界[3] else 2 if 位高 >= 界[2] else 1 if 位高 >= 界[1] else 0
            if 级 and 界[1] < 界[3]:
                警[级 - 1] += 1
                p = 位.get(键(c[2])) or [0, 0]
                出.append([c[2][:60], c[3], 名, 级, 位高, 界[1], 界[2], 界[3], int(刻.timestamp()), p[0], p[1]])
        州况[名] = [数] + 警
        time.sleep(1)
    共 = sum(max(0, v[0]) for v in 州况.values())
    if 共 < 100:
        raise ValueError("水位只读到 %d 站" % 共)
    return {"t": 最新, "州": 州况, "L": sorted(出, key=lambda x: (-x[3], -(x[4] - x[5])))}


def 撤离():
    L = (get_json("https://infobencanajkmv2.jkm.gov.my/api/pusat-buka.php?a=0&b=0", timeout=20, tries=1) or {}).get("points") or []
    洲 = {"pulau pinang": "槟城", "melaka": "马六甲", "negeri sembilan": "森美兰", "johor": "柔佛", "kedah": "吉打", "kelantan": "吉兰丹", "pahang": "彭亨", "perak": "霹雳", "perlis": "玻璃市", "sabah": "沙巴", "sarawak": "砂拉越", "selangor": "雪兰莪", "terengganu": "登嘉楼"}
    出 = []
    for x in L:
        n = (x.get("negeri") or "").strip()
        出.append([text(x.get("name"))[:80], text(x.get("daerah")), 洲.get(n.lower(), "吉隆坡" if "kuala" in n.lower() else "布城" if "putra" in n.lower() else "纳闽" if "labuan" in n.lower() else n), 灾名.get((x.get("bencana") or "").strip().title(), text(x.get("bencana"))), int(x.get("mangsa") or 0), int(x.get("keluarga") or 0), float(x.get("latti") or 0), float(x.get("longi") or 0)])
    return sorted(出, key=lambda x: -x[4])


警名 = (("tropical cyclone|tropical storm|typhoon", "热带气旋警报"), ("continuous rain|heavy rain", "连续大雨警报"), ("strong wind", "强风大浪警报"), ("thunderstorm", "雷雨警报"), ("earthquake|tsunami", "地震海啸通知"), ("hot weather|heat", "高温警报"), ("haze", "烟霾警报"))
地 = {"PERLIS": "玻璃市", "KEDAH": "吉打", "PULAU PINANG": "槟城", "PENANG": "槟城", "PERAK": "霹雳", "SELANGOR": "雪兰莪", "KUALA LUMPUR": "吉隆坡", "PUTRAJAYA": "布城", "NEGERI SEMBILAN": "森美兰", "MELAKA": "马六甲", "JOHOR": "柔佛", "PAHANG": "彭亨", "TERENGGANU": "登嘉楼", "KELANTAN": "吉兰丹", "SARAWAK": "砂拉越", "SABAH": "沙巴", "LABUAN": "纳闽"}


def 警报():
    出, 今 = [], now().strftime("%Y-%m-%dT%H:%M:%S")
    for x in get_json("https://api.data.gov.my/weather/warning?limit=60", timeout=40):
        w = x.get("warning_issue") or {}
        题, 文 = w.get("title_en") or "", (x.get("heading_en") or "") + " " + (x.get("text_en") or "")
        名 = next((b for a, b in 警名 if re.search(a, 题, re.I)), "")
        if not 名 or not x.get("valid_to") or x["valid_to"] < 今 or (w.get("issued") or "") < (now() - dt.timedelta(days=6)).strftime("%Y-%m-%d"):
            continue
        出.append([名, x.get("valid_from") or "", x["valid_to"], [z for z in dict.fromkeys(地[k] for k in sorted(地, key=lambda k: 文.upper().find(k)) if k in 文.upper())], re.sub(r"\s+", " ", 文).strip()[:900], w.get("issued") or "", text((x.get("heading_en") or ""))[:120]])
    合 = {}
    for x in 出:                                                      # 同一次发的同一种警报分几段时间，并成一条
        y = 合.setdefault((x[0], x[5]), x)
        if y is not x:
            y[1], y[2] = min([a for a in (y[1], x[1]) if a] or [""]), max(y[2], x[2])
            y[3] += [z for z in x[3] if z not in y[3]]
            if x[4] not in y[4]:
                y[4] = (y[4] + "\n" + x[4])[:1800]
    果 = []
    for x in sorted(合.values(), key=lambda x: x[5], reverse=True):       # 后来又发的，要连地方都包得住前一次，才用新的盖掉旧的
        if not any(y[0] == x[0] and y[2][:10] >= x[2][:10] and set(x[3]) <= set(y[3]) for y in 果):
            果.append(x)
    return 果


def 全球(t=None):
    """GDACS：绿＝影响小，橙＝要注意，红＝很严重。"""
    出 = []
    for i in re.findall(r"<item>(.*?)</item>", t or get("https://www.gdacs.org/xml/rss.xml", timeout=60), re.S):
        g = lambda k: text((re.search(r"<%s[^>]*>(.*?)</%s>" % (k, k), i, re.S) or [0, ""])[1])
        种, 级 = g("gdacs:eventtype"), {"Green": 0, "Orange": 1, "Red": 2}.get(g("gdacs:alertlevel"), 0)
        点 = g("georss:point").split() or [g("geo:lat"), g("geo:long")]
        if 种 == "EQ" or 种 not in ("FL", "TC", "VO", "WF", "DR", "TS") or len(点) < 2 or not 点[0]:
            continue
        日 = lambda s: int(email_ts(s))
        止 = 日(g("gdacs:todate"))
        if 止 < time.time() - 6 * 86400:
            continue
        出.append([种, 级, g("gdacs:country")[:90], g("gdacs:eventname") or "", g("gdacs:severity")[:140], 日(g("gdacs:fromdate")), 止, round(float(点[0]), 2), round(float(点[1]), 2), g("link"), g("gdacs:iso3")])
    return sorted(出, key=lambda x: (-x[1], -x[6]))


def email_ts(s):
    import email.utils
    try:
        return email.utils.parsedate_to_datetime(s).timestamp()
    except Exception:
        return 0


def run():
    旧, 好 = load("live/disaster.json", {}), 0
    out = dict(旧)
    if not out.get("gdacs"):                                        # 一天只能读一次，还没轮到就先用仓库里那份（里面有日期，过期的自己会去掉）
        out.update({k: v for k, v in (load("keep/gdacs.json", {}) or {}).items() if k.startswith("gdacs")})
    out["gdacs"] = [x for x in out.get("gdacs") or [] if x[6] > time.time() - 7 * 86400]
    for k, 名, f in (("water", "水位", 水位), ("pps", "撤离中心", 撤离), ("warn", "气象警报", 警报)):
        try:
            out[k] = f(); out[k + "_t"] = now().strftime("%Y-%m-%d %H:%M"); 好 += 1
        except Exception as e:
            print("天灾", 名, "没读到，用上次的：", str(e)[:90])
    格 = dt.datetime.now(dt.timezone.utc)
    if (4, 5) <= (格.hour, 格.minute) <= (6, 40) and out.get("gdacs_d") != 格.strftime("%Y-%m-%d"):
        try:
            L = 全球()
            if L:
                out["gdacs"], out["gdacs_d"], out["gdacs_t"] = L, 格.strftime("%Y-%m-%d"), now().strftime("%Y-%m-%d %H:%M"); 好 += 1
        except Exception as e:
            print("天灾 GDACS 没读到：", str(e)[:90])
    if not 好:
        raise RuntimeError("天灾这次都没读到")
    save("live/disaster.json", out)
    print("天灾：超过警戒", len((out.get("water") or {}).get("L", [])), "站，撤离中心", len(out.get("pps") or []), "个，警报", len(out.get("warn") or []), "，全球", len(out.get("gdacs") or []))


if __name__ == "__main__":
    run()
