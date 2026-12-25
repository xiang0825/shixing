# -*- coding: utf-8 -*-
"""天灾、运动、赛车、金价这几份的合成。写档的方法由 build.py 传进来。"""
import re
import newsplace, sports
from common import *


def _像(a, b):
    """两个标题是不是在说同一件事：英文比词，中日韩比相邻两个字。"""
    切 = lambda s: set(re.findall(r"[a-z0-9]{3,}", s.lower())) if len(re.findall(r"[a-z]", s.lower())) > len(s) / 2 else {s[i:i + 2] for i in range(len(s) - 1)}
    x, y = 切(a), 切(b)
    return len(x & y) / max(1, min(len(x), len(y))) > 0.6


def 天灾们(写):
    """灾害照地方放：马来西亚分州，别的分国家。新闻从各家媒体的标题挑。"""
    灾, 译, 报, 单, 三 = load("live/disaster.json", {}), load("tr/titles.json", {}), load("live/papers.json", {}), load("papers.json", {}), load("iso3.json", {})
    名 = {x[0]: x[1] for L in 单.values() for x in L}
    现 = dt.datetime.strptime(报["updated"], "%Y-%m-%d %H:%M").replace(tzinfo=MY).timestamp() if 报.get("updated") else 0
    闻 = {}
    for cc, v in 报.get("by", {}).items():
        if cc.startswith("STAR"):
            continue
        for 号, L in v.items():
            for n, a in enumerate(L):
                刻 = a[2] if len(a) > 2 and a[2] else 现 - n * 1500
                r = newsplace.看(a[0], 译.get(a[0]), cc) if 刻 > 现 - 5 * 86400 else None
                if r and r[1]:
                    闻.setdefault(r[1], []).append([a[0], a[1], int(刻), 名.get(号, 号), r[0], r[2], 译.get(a[0]) or "", a[3] if len(a) > 3 else ""])
    for c, L in 闻.items():
        出 = []
        for a in sorted(L, key=lambda a: -a[2]):
            if not any(a[1] == b[1] or a[4] == b[4] and _像(a[6] or a[0], b[6] or b[0]) for b in 出):
                出.append(a)
        闻[c] = 出[:60 if c == "MY" else 14]
    球 = []
    for x in 灾.get("gdacs") or []:
        数 = re.search(r"([\d.]+) (ha|km/h|km2)", x[4])
        球.append([{"FL": "水灾", "TC": "风暴", "VO": "火山", "WF": "火灾", "DR": "旱灾", "TS": "海啸"}[x[0]], x[1], 三.get(x[10], ""), re.sub(r"-(?:20)?\d\d$", "", x[3]), round(float(数.group(1))) if 数 else 0, x[5], x[6], x[7], x[8], x[9].replace("http://", "https://"), x[2] if x[0] == "DR" else ""])
    火 = sorted([x for x in 球 if x[0] == "火灾"], key=lambda x: (-x[1], -x[4]))[:90]
    老 = (now() - dt.timedelta(hours=10)).strftime("%Y-%m-%d %H:%M")          # 太久没更新的宁可不放，不要把旧的当成现在的
    if (灾.get("water") or {}).get("t", "") < 老:
        灾["water"] = {"t": (灾.get("water") or {}).get("t", "")}
    if 灾.get("pps_t", "") < 老:
        灾["pps"] = []
    份 = {"water": 灾.get("water") or {}, "pps": 灾.get("pps") or [], "pps_t": 灾.get("pps_t", ""), "warn": 灾.get("warn") or [], "warn_t": 灾.get("warn_t", ""),
         "球": [x for x in 球 if x[0] != "火灾"] + 火, "球_t": 灾.get("gdacs_t", ""), "闻": 闻, "闻_t": 报.get("updated", "")}
    急 = {}                                                         # 首页那一条红的：哪几州现在要留意
    for x in 份["water"].get("L", []):
        if x[3] == 3:
            急.setdefault(x[2], [0, 0, "", ""])[0] += 1
    for x in 份["pps"]:
        急.setdefault(x[2], [0, 0, "", ""])[1] += 1
    for w in 份["warn"]:
        if w[0] in ("连续大雨警报", "热带气旋警报", "地震海啸通知"):
            for z in w[3]:
                急.setdefault(z, [0, 0, "", ""])[2:] = [w[0], w[2]]
    天灾们.急 = {"t": 份["water"].get("t", ""), "p": 灾.get("pps_t", ""), "z": 急}
    return {"d-disaster.js": 写("d-disaster.js", "disaster", 份)}, {"天灾": 灾.get("water_t", ""), "撤离中心": 灾.get("pps_t", "")}


词 = {"羽球": r"badminton|羽球|羽毛球|\bbwf\b|李宗伟|李梓嘉|lee zii jia|aaron chia|pearly tan", "乒乓球": r"table tennis|ping pong|乒乓", "足球": r"football|\bsoccer|premier league|la liga|champions league|\bfam\b|\bjdt\b|harimau malaya|liga super|bola sepak|\bfifa\b|足球|英超|西甲|欧冠|世界杯|曼联|利物浦|阿森纳|阿仙奴",
     "篮球": r"basketball|\bnba\b|篮球|籃球|bola keranjang", "网球": r"\btennis\b|wimbledon|roland garros|网球|\bwta\b|\batp\b", "壁球": r"\bsquash\b|壁球|sivasangari|\bskuasy", "曲棍球": r"\bhockey\b|\bhoki\b|曲棍球", "高尔夫": r"\bgolf|高尔夫", "板球": r"\bcricket\b|板球", "排球": r"volleyball|排球|bola tampar", "跳水": r"diver pandelela|跳水|\bterjun\b", "游泳": r"\bswimmer|\bswimming (?:champion|team|gold)|游泳|\brenang\b",
     "田径": r"\bathletics\b|\bmarathon|sprinter|田径|马拉松|olahraga", "自行车": r"\bcyclists?\b|azizulhasni|场地脚车|\bvelodrome", "拳击": r"\bboxing\b(?! day)|\bboxer\b|拳击|拳王", "综合格斗": r"\bufc\b|\bmma\b", "藤球": r"sepak takraw|藤球", "电竞": r"\be-?sports?\b|电竞|mobile legends|valorant|dota", "综合运动会": r"olympic|sea games|asian games|奥运|东运会|亚运会|sukan sea|\bsukma\b|commonwealth games",
     "F1": r"\bf1\b|formula (?:one|1)\b|verstappen|一级方程式", "MotoGP": r"motogp|\bmarquez|márquez|moto ?gp|sepang (?:international )?circuit|雪邦赛车场"}
词 = {k: re.compile(v, re.I) for k, v in 词.items()}
球队 = re.compile(r"\b(?:man(?:chester)? (?:utd|united|city)|liverpool|arsenal|chelsea|spurs|tottenham|newcastle|everton|villa|real madrid|barcelona|bayern|psg|juventus|milan|inter|epl|uefa|goal|striker|coach|la ?liga|serie a|bundesliga|harimau|selangor fc|kedah|terengganu fc)\b", re.I)
车类 = ("F1", "MotoGP", "赛车")


def 运动们(写):
    """运动一份、赛车一份、金价一份。新闻先放 BBC 和 motorsport.com 自己分好类的，再从各家媒体的标题挑本地的。"""
    动, 车, 译, 报, 单 = load("live/sports.json", {}), load("live/races.json", {}), load("tr/titles.json", {}), load("live/papers.json", {}), load("papers.json", {})
    名 = {x[0]: x[1] for L in 单.values() for x in L}
    闻 = {k: [[a[0], a[1], a[2], "Motorsport.com" if k in 车类 else "BBC", 译.get(a[0]) or "", a[3]] for a in L] for k, L in (动.get("news") or {}).items() if k != "本地"}
    本, 见 = {}, set()
    for cc in ("MY", "SG", "WW", "TW", "HK", "ID"):
        for 号, L in (报.get("by", {}).get(cc) or {}).items():
            for a in L:
                if len(a) > 2 and a[2] and a[1] not in 见:
                    k = next((k for k, r in 词.items() if r.search(a[0])), "")
                    if k:
                        见.add(a[1]); 本.setdefault(k, []).append([a[0], a[1], a[2], 名.get(号, 号), 译.get(a[0]) or "", a[3] if len(a) > 3 else "", cc])
    for a in (动.get("news") or {}).get("本地", []):                 # 本地几家的体育版：认得出是哪种运动就放哪种，认不出的放「综合」
        if a[1] not in 见:
            见.add(a[1])
            k = next((k for k, r in 词.items() if r.search(a[0])), "赛车" if "赛车" in a[4] else "足球" if a[4] == "Semuanya Bola" or 球队.search(a[0]) else "综合")
            本.setdefault(k, []).append([a[0], a[1], a[2], a[4], 译.get(a[0]) or "", a[3], "MY" if a[4] not in ("CNA", "海峡时报") else "SG"])
    for k, L in 本.items():
        本[k] = sorted(L, key=lambda a: (a[6] != "MY", -a[2]))[:14]
    日 = [[x[0], x[1], sports.运动名.get(x[2]) or sports.运动名.get(x[2].capitalize()) or ("赛车" if sports.赛车词.search(x[2]) else x[2]), x[3], x[4], x[6], 译.get(x[4]) or ""] for x in 动.get("cal") or []]
    界 = (now() - dt.timedelta(days=75)).strftime("%Y-%m-%d")
    一 = {}
    for x in 日:                                                    # 跨年的比赛两年的页都会写，留有写地点的那一条
        k = (re.sub(r"\W", "", x[4].lower()), x[1])
        if x[1] >= 界 and (k not in 一 or not 一[k][3] and x[3]):
            一[k] = x
    日 = sorted(一.values(), key=lambda x: (x[0], x[1]))
    大 = {"d-sport.js": 写("d-sport.js", "sport", {"times": 动.get("times", {}), "lg": 动.get("lg", {}), "bwf": 动.get("bwf", {}), "msl": 动.get("msl", {}), "cal": [x for x in 日 if x[2] != "赛车"], "news": {k: v for k, v in 闻.items() if k not in 车类}, "loc": {k: v for k, v in 本.items() if k not in 车类}}),
         "d-race.js": 写("d-race.js", "race", {"at": 车.get("updated", ""), "s": 车.get("s", {}), "cal": [x for x in 日 if x[2] == "赛车"], "news": {k: 闻.get(k, []) for k in 车类}, "loc": {k: 本.get(k, []) for k in 车类}})}
    金 = load("live/gold.json", {})
    大["d-gold.js"] = 写("d-gold.js", "gold", 金)
    return 大, {"运动赛程": (动.get("times") or {}).get("赛程比分", ""), "赛车": 车.get("updated", ""), "金价（国家银行）": 金.get("updated", "")}
