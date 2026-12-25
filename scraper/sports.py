"""运动和赛车。赛程比分：fixturedownload.com（读取规则准读）；全部运动的大赛日历、羽球世界巡回赛、马来西亚超级联赛、摩托和赛车的赛历积分：维基百科（CC BY-SA 4.0，网页上有写出处）；
F1：Jolpica（接着做 Ergast 的公开接口）；各种运动的新闻：BBC Sport、motorsport.com 自己的订阅源。
比分一小时看一次有比赛的联赛，其他一天一次；维基一页一页慢慢读。"""
import collections, html, re, sys, time, urllib.parse
from papers import 订阅, 准读
from common import *

版 = 2                                                              # 读法改了就加一
季 = lambda 开始月: now().year if now().month >= 开始月 else now().year - 1
# (编号, 运动, 中文名, 网址里的名字, 新季几月开始, 是不是算积分榜)
联赛 = [("epl", "足球", "英超", "epl", 7, 1), ("ucl", "足球", "欧冠", "champions-league", 7, 1), ("laliga", "足球", "西甲", "la-liga", 7, 1), ("seriea", "足球", "意甲", "serie-a", 7, 1), ("bund", "足球", "德甲", "bundesliga", 7, 1), ("ligue1", "足球", "法甲", "ligue-1", 7, 1), ("uel", "足球", "欧联", "europa-league", 7, 1), ("uecl", "足球", "欧协联", "conference-league", 7, 1),
      ("asiancup", "足球", "亚洲杯", "afc-asian-cup", 0, 0), ("nations", "足球", "欧国联", "nations-league", 7, 0), ("champ", "足球", "英冠", "championship", 7, 1), ("eredi", "足球", "荷甲", "eredivisie", 7, 1), ("port", "足球", "葡超", "primeira-liga", 7, 1), ("superlig", "足球", "土超", "super-lig", 7, 1), ("scot", "足球", "苏超", "scottish-premiership", 7, 1), ("aleague", "足球", "澳超", "aleague-men", 9, 1), ("mls", "足球", "美职联", "mls", 2, 0), ("wsl", "足球", "英女超", "wsl", 8, 1),
      ("nba", "篮球", "NBA", "nba", 9, 2), ("wnbl", "篮球", "澳洲女篮", "wnbl", 9, 2), ("nfl", "美式足球", "NFL", "nfl", 8, 2), ("mlb", "棒球", "MLB", "mlb", 2, 2), ("nhl", "冰球", "NHL", "nhl", 9, 2), ("six", "橄榄球", "六国赛", "6-nations", 1, 0), ("prem", "橄榄球", "英格兰橄榄球超级联赛", "premiership-rugby", 8, 0), ("srp", "橄榄球", "超级橄榄球", "super-rugby-pacific", 1, 0), ("rwc", "橄榄球", "橄榄球世界杯", "rugby-world-cup", 0, 0), ("nrl", "橄榄球", "澳洲橄榄球联赛", "nrl", 2, 0), ("afl", "澳式足球", "AFL", "afl", 2, 0), ("ipl", "板球", "IPL", "ipl", 2, 0)]

运动名 = {"Football": "足球", "Association football": "足球", "Soccer": "足球", "Badminton": "羽球", "Basketball": "篮球", "3x3 basketball": "篮球", "Tennis": "网球", "Golf": "高尔夫", "Cricket": "板球", "Rugby union": "橄榄球", "Rugby league": "橄榄球", "Rugby sevens": "橄榄球", "American football": "美式足球", "Canadian football": "美式足球", "Australian rules football": "澳式足球", "Baseball": "棒球", "Softball": "棒球", "Ice hockey": "冰球", "Field hockey": "曲棍球", "Indoor hockey": "曲棍球", "Volleyball": "排球", "Beach volleyball": "排球", "Table tennis": "乒乓球", "Squash": "壁球", "Athletics": "田径", "Cross country running": "田径", "Marathon": "田径", "Swimming": "游泳", "Aquatics": "游泳", "Diving": "跳水", "Water polo": "水球", "Artistic swimming": "游泳",
       "Cycling": "自行车", "Road cycling": "自行车", "Track cycling": "自行车", "Road bicycle racing": "自行车", "Mountain bike racing": "自行车", "Mountain biking": "自行车", "Cyclo-cross": "自行车", "BMX": "自行车", "BMX racing": "自行车", "BMX Racing": "自行车", "Beach handball": "手球", "Beach Handball": "手球", "Bicycle racing": "自行车", "Track bicycle racing": "自行车", "Cycle racing": "自行车", "Sled dog racing": "雪橇犬", "Harness racing": "赛马", "Boxing": "拳击", "Mixed martial arts": "综合格斗", "Judo": "柔道", "Karate": "空手道", "Taekwondo": "跆拳道", "Wrestling": "摔跤", "Fencing": "击剑", "Muay Thai": "泰拳", "Wushu": "武术", "Sumo": "相扑", "Kickboxing": "拳击", "Darts": "飞镖", "Snooker": "桌球", "Cue sports": "桌球", "Pool": "桌球", "Nine-ball": "桌球", "Gymnastics": "体操", "Artistic gymnastics": "体操", "Rhythmic gymnastics": "体操", "Trampoline gymnastics": "体操", "Weightlifting": "举重", "Powerlifting": "举重", "Archery": "射箭", "Shooting": "射击", "Shooting sports": "射击", "Rowing": "赛艇", "Canoeing": "皮划艇", "Canoe sprint": "皮划艇", "Canoe slalom": "皮划艇", "Sailing": "帆船", "Surfing": "冲浪", "Handball": "手球", "Futsal": "五人足球", "Beach soccer": "五人足球", "Netball": "无板篮球", "Sepak takraw": "藤球",
       "Alpine skiing": "滑雪", "Cross-country skiing": "滑雪", "Freestyle skiing": "滑雪", "Ski jumping": "滑雪", "Nordic combined": "滑雪", "Nordic skiing": "滑雪", "Snowboarding": "滑雪", "Biathlon": "滑雪", "Ski mountaineering": "滑雪", "Figure skating": "滑冰", "Speed skating": "滑冰", "Short track speed skating": "滑冰", "Short-track speed skating": "滑冰", "Bobsleigh & Skeleton": "雪车", "Bobsleigh and skeleton": "雪车", "Bobsleigh": "雪车", "Skeleton": "雪车", "Luge": "雪车", "Curling": "冰壶", "Bandy": "冰球", "Chess": "棋", "Esports": "电竞", "ESports": "电竞", "eSports": "电竞", "Horse racing": "赛马", "Equestrian": "马术", "Equestrianism": "马术", "Skateboarding": "滑板", "Sport climbing": "攀岩", "Climbing": "攀岩", "Triathlon": "铁人三项", "Modern pentathlon": "现代五项", "Orienteering": "定向", "Lacrosse": "长曲棍球", "Floorball": "软式曲棍球", "Padel": "板式网球", "Pickleball": "匹克球", "Multi-sport": "综合运动会", "Multi-sports": "综合运动会", "Multi-sport event": "综合运动会", "Bowls": "保龄球", "Bowling": "保龄球", "Ten-pin bowling": "保龄球", "Poker": "牌",
       "Amateur boxing": "拳击", "Baseball5": "棒球", "CP Football": "足球", "Amputee football": "足球", "Football tennis": "足球", "Sport shooting": "射击", "Bobsleigh / Skeleton": "雪车", "Paddlesport": "皮划艇", "Alpine Ski": "滑雪", "Soft tennis": "网球", "Urban Cycling": "自行车", "Para cycling": "自行车", "Trampoline": "体操", "Finswimming": "游泳", "Road running": "田径", "Ultra running": "田径", "Trail running": "田径", "Winter sports": "滑雪", "Telemark skiing": "滑雪", "Freestyle skiing / Snowboarding": "滑雪", "Synchronized skating": "滑冰", "Wakesurfing": "滑水", "Wakeboarding": "滑水", "Water skiing": "滑水", "Racquetball": "壁球", "Indoor rowing": "赛艇", "Competition Ice climbing": "攀岩", "Horse Polo": "马术", "Polo": "马术", "Dodgeball": "躲避球", "Croquet": "槌球", "Arm wrestling": "掰手腕", "Basque pelota": "回力球", "Roller sports": "轮滑", "Roller speed skating": "轮滑", "Inline speed skating": "轮滑", "Dragon boat": "龙舟", "Tug of war": "拔河", "Parachuting": "跳伞", "Teqball": "足球", "Kabaddi": "卡巴迪", "Korfball": "合球", "Dance": "舞蹈", "DanceSport": "舞蹈", "Breaking": "舞蹈", "Sambo": "桑博", "Bodybuilding": "健美"}
赛车词 = re.compile(r"formula|motogp|grand prix motorcycle|motorsport|auto racing|motorcycl|rally|touring car|sports ?car|endurance racing|nascar|indycar|\bkart|speedway|superbike|motocross|supercross|motorcycle trials|(?:motor|drag|stock car|truck|air|powerboat|speedboat|touring car|sports car) racing", re.I)


# ---------- 维基百科：读表格 ----------
def 维(页, 秒=2.2):
    """一页的网页内容；它说太快就等久一点再来一次。"""
    u = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode({"action": "parse", "page": 页, "prop": "text", "format": "json", "formatversion": "2", "redirects": "1", "maxlag": "5"})
    for n in range(4):
        time.sleep(秒)
        try:
            d = get_json(u, {"User-Agent": "shixing/1.0 (sports calendar; reads a few pages a day)"}, timeout=60, tries=1)
            if "error" in d:
                if d["error"].get("code") == "maxlag":
                    time.sleep(8); continue
                return ""
            return d["parse"]["text"]
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
            time.sleep(20 * (n + 1))
    raise RuntimeError("维基太忙")


洗 = lambda h: re.sub(r"\s+([,.;:)])", r"\1", re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<(style|script)\b.*?</\1>|<sup\b.*?</sup>|<span[^>]*display: ?none.*?</span>", "", h, flags=re.S)))).replace("\xa0", " ")).strip()


def 表们(t):
    """每张 wikitable → [[格, 格, …], …]，跨行跨列的格子都补满。"""
    出 = []
    for m in re.finditer(r'<table[^>]*class="[^"]*wikitable[^"]*"', t):
        深, i = 0, m.start()
        for k in re.finditer(r"<table\b|</table>", t[i:]):
            深 += 1 if k.group(0) != "</table>" else -1
            if not 深:
                break
        块, 占, 行们 = t[i:i + k.end()], {}, []
        for r, 行 in enumerate(re.findall(r"<tr\b.*?</tr>", 块, re.S)):
            格, c = [], 0
            for 属, 内 in re.findall(r"<t[hd]\b([^>]*)>(.*?)(?=<t[hd]\b|</tr>)", 行, re.S):
                while (r, c) in 占:
                    格.append(占.pop((r, c))); c += 1
                宽 = int((re.search(r'colspan="?(\d+)', 属) or [0, 1])[1]); 高 = min(60, int((re.search(r'rowspan="?(\d+)', 属) or [0, 1])[1]))
                文 = 洗(内)
                for _ in range(min(宽, 30)):
                    格.append(文)
                    for d in range(1, 高):
                        占[(r + d, c)] = 文
                    c += 1
            while (r, c) in 占:
                格.append(占.pop((r, c))); c += 1
            if 格:
                行们.append(格)
        if 行们:
            出.append(行们)
    return 出


月号 = {m: i for i, m in enumerate("january february march april may june july august september october november december".split(), 1)}
月号.update({m[:3]: i for m, i in list(月号.items())})


def 日期(s, 年, 月=0):
    """「21–31 January」「28 February–2 March」「11 December–3 January 2027」→ (开始, 结束)；看不懂回 None。"""
    s = re.sub(r"\(.*?\)|\[.*?\]", "", s.replace("—", "–").replace("-", "–")).strip().rstrip(".")
    段 = [x.strip() for x in s.split("–")][:2]
    def 解(x):
        d, m, y = re.search(r"(?<!\d)(\d{1,2})(?!\d)", x), re.search(r"[A-Za-z]{3,}", x), re.search(r"(19|20)\d\d", x)
        return int(d.group(1)) if d else 0, 月号.get(m.group(0).lower(), 月号.get(m.group(0)[:3].lower(), 0)) if m else 0, int(y.group(0)) if y else 0
    a = 解(段[0]); b = 解(段[1]) if len(段) > 1 else a
    m2 = b[1] or a[1] or 月
    m1 = a[1] or (月 if 月 and b[1] else m2)                      # 十一月那张表里的「28–6 December」＝十一月二十八到十二月六日
    if b[0] and b[0] < a[0] and m1 == m2 and not b[1]:
        m2 = m1 % 12 + 1
    if b[2] or a[2]:
        y2 = b[2] or a[2] + (m1 > m2); y1 = a[2] or y2 - (m1 > m2)
    else:                                                          # 没写年份又跨年：一月那张表是从去年来的，其他的是到明年
        y1 = 年 - 1 if m1 > m2 and 月 == 1 else 年; y2 = y1 + (m1 > m2)
    try:
        d1, d2 = dt.date(y1, m1, a[0]), dt.date(y2, m2, b[0] or a[0])
        return (d1.isoformat(), max(d1, d2).isoformat())
    except ValueError:
        return None


def 大赛(年):
    """维基「20XX in sports」：全部运动、每个月的大赛。[[开始, 结束, 运动, 地点, 名字, 级别, 冠军], …]"""
    出, 表 = [], 表们(维("%d in sports" % 年))
    月 = 0
    for T in 表:
        头 = [x.lower() for x in T[0]]
        if "date" not in 头 or "sport" not in 头 or not any("event" in x for x in 头):
            continue
        月 += 1
        i = lambda k: next((n for n, x in enumerate(头) if k in x), -1)
        列 = [i("date"), i("sport"), i("venue"), i("event"), i("status"), i("winner")]
        for r in T[1:]:
            g = [r[n] if 0 <= n < len(r) else "" for n in 列]
            d = 日期(g[0], 年, 月)
            if d and g[1] and g[3]:
                出.append([d[0], d[1], g[1][:40], g[2][:70] if g[2] != g[3] else "", re.sub(r"^[\s/]+", "", g[3])[:110], g[4][:20], g[5][:90]])
    if len(出) < 60:
        raise ValueError("%d 年大赛只有 %d 项" % (年, len(出)))
    return 出


def 羽球(年):
    """BWF 世界巡回赛：[[开始, 结束, 名字, 级别, 冠军五项]]。"""
    出, T们 = [], 表们(维("%d BWF World Tour" % 年))
    冠 = {}
    for T in T们:
        头 = [x.lower() for x in T[0]]
        if 头[:1] == ["tour"] and any("men's singles" in x for x in 头):
            级 = ""
            for r in T[1:]:
                if len(set(r)) == 1:
                    级 = re.sub(r"\s*\(\d+\)", "", r[0]); continue
                if len(r) >= 7:
                    冠[re.sub(r"\W", "", r[0].lower())] = [级, r[2:7]]
        if 头[:3] == ["date", "tournament", "champions"]:
            for r in T[1:]:
                d = 日期(r[0], 年)
                if d and not r[1].startswith("Score") and (not 出 or 出[-1][:2] != list(d) or not r[1].startswith(出[-1][2])):
                    名 = re.split(r"\s*\(\s*Draw|\s+Host:", r[1])[0].strip()
                    主 = (re.search(r"Host:\s*([^,]+(?:,\s*[^,]+)?)", r[1]) or [0, ""])[1][:60]
                    if not any(x[0] == d[0] and x[2] == 名 for x in 出):
                        出.append([d[0], d[1], 名, 主])
    果 = []
    for a, b, 名, 主 in 出:
        级, 五 = 冠.get(re.sub(r"\W", "", 名.lower()), ["", []])
        果.append([a, b, 名[:60], 级, [x[:60] for x in 五] if any(五) else [], 主])
    if len(果) < 20:
        raise ValueError("羽球只有 %d 站" % len(果))
    return 果


def 马超():
    y = 季(7)
    for 名 in ("%d–%02d Malaysia Super League" % (y, (y + 1) % 100), "%d Malaysia Super League" % y):
        for T in 表们(维(名)):
            头 = [x.lower() for x in T[0]]
            if 头[:1] == ["pos"] and "pts" in 头 and len(T) > 6:
                i = {k: 头.index(k) for k in ("pld", "w", "d", "l", "gf", "ga", "pts") if k in 头}; 队 = next(n for n, x in enumerate(头) if x.startswith("team"))
                return {"n": 名, "t": [[re.sub(r"\s*\([A-Z, ]+\)$", "", r[队])] + [int(re.sub(r"\D", "", r[i[k]]) or 0) for k in ("pld", "w", "d", "l", "gf", "ga", "pts")] for r in T[1:] if len(r) > max(i.values())]}
    raise ValueError("马超积分榜没找到")


# ---------- 赛程比分 ----------
def 一联(编, 名, 开月, 榜):
    """这一季（和找得到的下一季）。回 {f: 前后的比赛, tb: 积分榜, all: 总场数, y}"""
    年们 = [now().year + 1, now().year, now().year - 1] if 开月 == 0 else [季(开月) + 1, 季(开月)]
    for y in 年们:
        try:
            L = get_json("https://fixturedownload.com/feed/json/%s-%d" % (名, y), timeout=40, tries=2)
        except urllib.error.HTTPError as e:
            if e.code == 404:
                time.sleep(.5); continue
            raise
        场 = []
        for x in L:
            try:
                t = int(dt.datetime.strptime(x["DateUtc"], "%Y-%m-%d %H:%M:%SZ").replace(tzinfo=dt.timezone.utc).timestamp())
            except (ValueError, TypeError, KeyError):
                continue
            场.append([t, x.get("HomeTeam") or "", x.get("AwayTeam") or "", x.get("HomeTeamScore"), x.get("AwayTeamScore"), x.get("Group") or x.get("RoundNumber") or "", x.get("Location") or ""])
        if not 场:
            continue
        if 开月 and y > 季(开月) and min(x[0] for x in 场) > time.time() + 45 * 86400:      # 下一季还早，先看这一季
            time.sleep(.5); continue
        场.sort(key=lambda x: x[0]); 现 = time.time()
        过, 来 = [x for x in 场 if x[3] is not None or x[0] < 现 - 4 * 3600], [x for x in 场 if x[3] is None and x[0] >= 现 - 4 * 3600]
        出 = {"y": y, "all": len(场), "f": 过[-40:] + 来[:60]}
        if 榜:
            分 = {}
            for t, a, b, p, q, g, _ in 场:
                if p is None or q is None or (编 in ("ucl", "uel", "uecl") and not (str(g).isdigit() and int(g) <= (6 if 编 == "uecl" else 8))):      # 只算联赛阶段
                    continue
                for 队, 得, 失 in ((a, p, q), (b, q, p)):
                    r = 分.setdefault(队, [0] * 7); r[0] += 1; r[1 if 得 > 失 else 2 if 得 == 失 else 3] += 1; r[4] += 得; r[5] += 失; r[6] += 3 if 得 > 失 else 1 if 得 == 失 else 0
            排 = (lambda a: (-a[1][6], -(a[1][4] - a[1][5]), -a[1][4])) if 榜 == 1 else (lambda a: (-(a[1][1] + a[1][2] / 2) / max(1, a[1][0]), -a[1][1]))
            出["tb"] = [[k] + v for k, v in sorted(分.items(), key=排)]; 出["k"] = 榜
        return 出
    return None


BBC = {"足球": "football", "羽球": "badminton", "篮球": "basketball", "网球": "tennis", "高尔夫": "golf", "板球": "cricket", "橄榄球": "rugby-union", "美式足球": "american-football", "田径": "athletics", "游泳": "swimming", "自行车": "cycling", "拳击": "boxing", "综合格斗": "mixed-martial-arts", "曲棍球": "hockey", "排球": "volleyball", "乒乓球": "table-tennis", "壁球": "squash", "桌球": "snooker", "飞镖": "darts", "体操": "gymnastics", "滑雪": "winter-sports", "赛马": "horse-racing"}


本地 = (("Malay Mail", "https://www.malaymail.com/feed/rss/sports"), ("FMT", "https://www.freemalaysiatoday.com/category/sports/feed"), ("Borneo Post", "https://www.theborneopost.com/category/sports/feed/"), ("CNA", "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=10296"), ("海峡时报", "https://www.straitstimes.com/news/sport/rss.xml"), ("Semuanya Bola", "https://semuanyabola.com/feed/"), ("paultan 赛车", "https://paultan.org/topics/motorsports/feed/"))


def 新闻():
    出 = {}
    for k, u in [(k, "https://feeds.bbci.co.uk/sport/%s/rss.xml" % v) for k, v in BBC.items()] + [("F1", "https://www.motorsport.com/rss/f1/news/"), ("MotoGP", "https://www.motorsport.com/rss/motogp/news/"), ("赛车", "https://www.motorsport.com/rss/all/news/")]:
        try:
            if not 准读(u):
                continue
            L, 见 = [], set()
            for a in sorted(订阅(get(u, timeout=25, tries=2)), key=lambda a: -a[2]):
                if a[0] and a[1].startswith("https://") and a[1] not in 见 and a[2] > time.time() - 120 * 86400:
                    见.add(a[1]); L.append([a[0][:180], a[1], a[2], a[3]])
            出[k] = L[:30]
        except Exception as e:
            print("  运动新闻", k, "没读到：", str(e)[:50])
        time.sleep(.6)
    出["本地"] = []
    for 名, u in 本地:
        try:
            if 准读(u):
                出["本地"] += [[a[0][:180], a[1], a[2], a[3], 名] for a in 订阅(get(u, timeout=25, tries=2)) if a[0] and a[1].startswith("https://") and a[2] > time.time() - 20 * 86400]
        except Exception as e:
            print("  运动新闻", 名, "没读到：", str(e)[:50])
        time.sleep(.6)
    if len(出) < 8:
        raise ValueError("运动新闻只有 %d 类" % len(出))
    return 出


# ---------- 赛车 ----------
def f1():
    y, J = now().year, "https://api.jolpi.ca/ergast/f1/"
    出 = {}
    def 年历(y):
        R = get_json(J + "%d.json?limit=40" % y, timeout=30)["MRData"]["RaceTable"]["Races"]
        z = lambda s: int(dt.datetime.strptime(s["date"] + "T" + (s.get("time") or "12:00:00Z"), "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=dt.timezone.utc).timestamp())
        节 = (("FirstPractice", "练习 1"), ("SecondPractice", "练习 2"), ("ThirdPractice", "练习 3"), ("SprintQualifying", "冲刺排位"), ("Sprint", "冲刺赛"), ("Qualifying", "排位赛"))
        return [[r["date"], r["date"], r["raceName"], r["Circuit"]["circuitName"] + ", " + r["Circuit"]["Location"]["country"]] if not r.get("time") else [z(r), r["raceName"], r["Circuit"]["circuitName"], r["Circuit"]["Location"]["country"], [[b, z(r[a])] for a, b in 节 if r.get(a)], 1 if r.get("time") else 0] for r in R]
    出["cal"] = 年历(y); time.sleep(.6)
    try:
        出["next"] = 年历(y + 1)
    except Exception:
        出["next"] = []
    time.sleep(.6)
    赢 = {}
    for r in get_json(J + "%d/results/1.json?limit=40" % y, timeout=30)["MRData"]["RaceTable"]["Races"]:
        d = r["Results"][0]; 赢[r["raceName"]] = d["Driver"]["givenName"] + " " + d["Driver"]["familyName"]
    for r in 出["cal"]:
        if not isinstance(r[0], str):
            r.append(赢.get(r[1], ""))
    time.sleep(.6)
    S = get_json(J + "%d/driverstandings.json?limit=40" % y, timeout=30)["MRData"]["StandingsTable"]["StandingsLists"]
    出["drv"] = [[d["Driver"]["givenName"] + " " + d["Driver"]["familyName"], (d.get("Constructors") or [{}])[-1].get("name", ""), float(d["points"]), int(d["wins"])] for d in S[0]["DriverStandings"]] if S else []
    time.sleep(.6)
    S = get_json(J + "%d/constructorstandings.json?limit=20" % y, timeout=30)["MRData"]["StandingsTable"]["StandingsLists"]
    出["team"] = [[d["Constructor"]["name"], "", float(d["points"]), int(d["wins"])] for d in S[0]["ConstructorStandings"]] if S else []
    出["y"] = y
    return 出


# (编号, 中文名, 维基页名, 种类)。{y}＝年份，{s}＝跨年的写法
系列 = [("motogp", "MotoGP", "{y} MotoGP World Championship", "摩托"), ("moto2", "Moto2", "{y} Moto2 World Championship", "摩托"), ("moto3", "Moto3", "{y} Moto3 World Championship", "摩托"), ("wsbk", "世界超级摩托 WSBK", "{y} Superbike World Championship", "摩托"), ("arrc", "亚洲公路摩托 ARRC", "{y} Asia Road Racing Championship", "摩托"), ("mxgp", "越野摩托 MXGP", "{y} FIM Motocross World Championship", "摩托"),
      ("f2", "F2", "{y} Formula 2 Championship", "汽车"), ("f3", "F3", "{y} FIA Formula 3 Championship", "汽车"), ("fe", "电动方程式", "{s} Formula E World Championship", "汽车"), ("wrc", "世界拉力赛 WRC", "{y} World Rally Championship", "汽车"), ("dakar", "达喀尔拉力赛", "{y} Dakar Rally", "汽车"), ("wec", "世界耐力赛 WEC（勒芒）", "{y} FIA World Endurance Championship", "汽车"), ("indy", "IndyCar", "{y} IndyCar Series", "汽车"), ("nascar", "NASCAR", "{y} NASCAR Cup Series", "汽车"), ("sgt", "日本 Super GT", "{y} Super GT Series", "汽车"), ("gtwa", "亚洲 GT", "{y} GT World Challenge Asia", "汽车"), ("dtm", "德国 DTM", "{y} Deutsche Tourenwagen Masters", "汽车"), ("btcc", "英国房车赛", "{y} British Touring Car Championship", "汽车")]


def 赛历(T们, 年, 跨年=False):
    """找赛历那张表：有日期、有比赛名字或赛道，十行上下。跨年的系列年份由表里的月份顺序推。"""
    好 = []
    for T in T们:
        for h in range(min(3, len(T))):
            头 = [x.lower() for x in T[h]]
            日 = next((n for n, x in enumerate(头) if re.fullmatch(r"(race )?dates?|start date|date \(.*", x)), -1)
            名 = next((n for k in ("grand prix", "e-prix", "race", "rally name", "event", "rally", "round name", "circuit", "stage") for n, x in enumerate(头) if x.startswith(k) and n != 日), -1)
            场 = next((n for k in ("circuit", "track", "rally headquarters", "headquarters", "location", "venue", "finish") for n, x in enumerate(头) if x.startswith(k) and n not in (名, 日)), -1)
            if 日 < 0 or 名 < 0:
                continue
            行, 前月, y = [], 0, 年
            for r in T[h + 1:]:
                if len(r) <= max(日, 名) or len(set(r)) == 1:
                    continue
                文 = r[日] if not re.fullmatch(r"(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day", r[日]) or len(r) <= 日 + 1 else r[日 + 1]
                本月 = next((月号[w[:3].lower()] for w in re.findall(r"[A-Za-z]{3,}", 文) if w[:3].lower() in 月号), 0)
                if not re.search(r"20\d\d", 文) and 本月:                # 跨年的系列（电动方程式十二月开赛）：第一站在年底，就从前一年算起，过了年再加一
                    if not 前月 and 本月 >= 9 and 跨年:
                        y = 年 - 1
                    elif 前月 and 本月 < 前月 - 3 and y < 年:
                        y = 年
                    前月 = 本月
                d = 日期(文, y)
                if not d or r[名].lower() in ("", "tba"):
                    continue
                n, v = re.sub(r"^\d{1,2}[AB]?$", lambda m: "第 %s 赛段" % m.group(0), r[名].strip()), re.sub(r"^[OSRL] (?=[A-Z])", "", r[场]) if 0 <= 场 < len(r) else ""
                if len(re.findall(r"[A-Z][a-z]+", v)) > 5 and "," not in v or v == n or n.startswith(v[:20] or "　"):      # 跨行的大杂烩，不要
                    v = ""
                if not any(x[0] == d[0] and x[2] == n[:80] for x in 行):
                    行.append([d[0], d[1], n[:80], v[:80]])
            if len(行) >= 4:
                好.append(行)
            break
    return sorted(max(好, key=len), key=lambda x: x[0]) if 好 else []


def 积分(T们):
    """车手积分榜：头两栏是名次和车手，最后一栏是分数。"""
    for T in T们:
        头 = [x.lower().strip(".") for x in T[0]]
        if len(T) < 8 or not 头 or not 头[0].startswith("pos") or not any(x in ("points", "pts") for x in 头[-3:]) or not re.search("rider|driver|team", " ".join(头[1:3])):
            continue
        分 = next(n for n in range(len(头) - 1, -1, -1) if 头[n] in ("points", "pts")); 人 = next(n for n in (1, 2) if re.search("rider|driver|team", 头[n]))
        出, 见 = [], set()
        for r in T[1:]:
            if len(r) > max(分, 人) and re.fullmatch(r"\d+=?", r[0].strip()) and re.match(r"[\d.]+", r[分]) and r[人] not in 见:
                见.add(r[人]); 出.append([r[人][:50], r[2][:40] if len(r) > 2 and 人 == 1 and re.match(r"[A-Z][A-Za-z]{2}", r[2]) and not re.match(r"Ret|DN|DSQ|NC|WD|EX", r[2]) else "", float(re.match(r"[\d.]+", r[分]).group(0)), 0])
        if len(出) >= 6:
            return 出[:25]
    return []


def 赛车():
    出, 旧 = {}, (load("live/races.json", {}) or {}).get("s", {})
    y = now().year
    try:
        F, 前 = dict(f1(), n="F1", k="汽车"), 旧.get("f1") or {}
        维历 = lambda y: 赛历(表们(维("%d Formula One World Championship" % y)), y)      # 只有日期没有几点的，存日期就好，不假装知道时间
        if not F["cal"]:                                              # 一月到开季前，接口常常还没有今年的赛历：先用维基的
            F["cal"] = 维历(y) or (前.get("next") if 前.get("y") == y - 1 else 前.get("cal")) or []
        if not F["next"] and now().month >= 9:
            F["next"] = 维历(y + 1)
        F["py"] = y
        if not F["drv"]:                                              # 还没开季，积分榜留去年的
            F["drv"], F["team"], F["py"] = 前.get("drv") or [], 前.get("team") or [], 前.get("py") or 前.get("y") or y - 1
        出["f1"] = F
    except Exception as e:
        print("  F1 没读到：", str(e)[:80])
        if 旧.get("f1"):
            出["f1"] = 旧["f1"]
    for 编, 名, 页, 种 in 系列:
        一 = dict(旧.get(编) or {}, n=名, k=种)
        if 一.get("y") and 一["y"] != y:                               # 跨年了：去年的「明年」变成今年
            一["cal"], 一["next"], 一["y"] = 一.get("next") or [], [], y
        for 哪, yy in (("cal", y), ("next", y + 1)):
            if 哪 == "cal" and 一.get("cal") and 一.get("y") == y and now().month in (1, 12) and 一.get("pt"):
                continue                                               # 赛季结束了，不用再读
            页名 = 页.format(y=yy, s="%d–%02d" % (yy - 1, yy % 100))
            try:
                T = 表们(维(页名))
                L = 赛历(T, yy, "{s}" in 页)
                if 哪 == "next":
                    一["next"] = L or 一.get("next", [])
                else:
                    一["cal"], 一["y"] = L or 一.get("cal", []), y
                P = 积分(T)
                if P and (哪 == "cal" or 编 == "fe"):
                    一["pt"], 一["py"] = P, yy
            except Exception as e:
                print("  赛车", 页名, "没读到：", str(e)[:60])
        if 一.get("cal") or 一.get("next"):
            出[编] = 一
    if len(出) < 6:
        raise ValueError("赛车只有 %d 个系列" % len(出))
    save("live/races.json", {"v": 版, "updated": now().strftime("%Y-%m-%d %H:%M"), "s": 出})
    print("赛车：", {v["n"]: [len(v.get("cal") or []), len(v.get("next") or []), len(v.get("pt") or v.get("drv") or [])] for v in 出.values()})


def 两年大赛(旧):
    """今年的一定要有；十一月起顺便看明年，明年的页还没写好也不影响今年。刚过去七十五天的留着，元旦那天才不会忽然全不见。"""
    出 = 大赛(now().year)
    if now().month >= 11:
        try:
            出 += 大赛(now().year + 1)
        except Exception as e:
            print("  明年的大赛还没有：", str(e)[:60]); 出 += [x for x in 旧 if x[0] >= "%d" % (now().year + 1)]
    界, 有 = (now() - dt.timedelta(days=75)).strftime("%Y-%m-%d"), {(x[0], x[4]) for x in 出}
    return [x for x in 旧 if 界 <= x[1] and x[0] < "%d" % now().year and (x[0], x[4]) not in 有] + 出


def 两年羽球(旧):
    出 = {str(now().year): 羽球(now().year)}
    if now().month >= 11:
        try:
            出[str(now().year + 1)] = 羽球(now().year + 1)
        except Exception as e:
            print("  明年的羽球还没有：", str(e)[:60])
            if 旧.get(str(now().year + 1)):
                出[str(now().year + 1)] = 旧[str(now().year + 1)]
    elif now().month <= 2 and 旧.get(str(now().year - 1)):
        出[str(now().year - 1)] = 旧[str(now().year - 1)]
    return 出


def run(全部=True):
    旧 = load("live/sports.json", {}) or {}
    if 旧.get("v") != 版:                                           # 读法改过，旧读法存下来的不要，换成仓库里那份
        旧 = load("keep/sports.json", {}) or {}
    if (load("live/races.json", {}) or {}).get("v") != 版 and (load("keep/races.json", {}) or {}).get("v") == 版:
        save("live/races.json", load("keep/races.json", {}))
    out, 好, 现 = {"v": 版, "lg": dict(旧.get("lg", {})), "times": dict(旧.get("times", {})), **{k: 旧[k] for k in ("cal", "bwf", "msl", "news") if k in 旧}}, 0, time.time()
    # 每小时那次只看：刚打完还没有比分的联赛
    for 编, 动, 名, 址, 开, 榜 in 联赛:
        前 = out["lg"].get(编)
        if not 全部 and 前 and not any(x[3] is None and 现 - 36 * 3600 < x[0] < 现 - 1.5 * 3600 for x in 前["f"]):
            continue
        try:
            d = 一联(编, 址, 开, 榜)
            if d:
                out["lg"][编] = dict(d, n=名, s=动); 好 += 1
        except Exception as e:
            print("  联赛", 名, "没读到：", str(e)[:60])
        time.sleep(.7)
    if 好:
        out["times"]["赛程比分"] = now().strftime("%Y-%m-%d %H:%M")
    if 全部:
        for 键, 名, 做 in (("cal", "大赛日历", lambda: 两年大赛(旧.get("cal") or [])), ("bwf", "羽球巡回赛", lambda: 两年羽球(旧.get("bwf") or {})), ("msl", "马超", 马超), ("news", "运动新闻", 新闻)):
            if 键 in ("cal", "bwf", "msl") and out["times"].get(名, "") > (now() - dt.timedelta(hours=60)).strftime("%Y-%m-%d %H:%M") and out.get(键):
                continue                                               # 维基的三天看一次就够
            try:
                out[键] = 做(); out["times"][名] = now().strftime("%Y-%m-%d %H:%M"); 好 += 1
            except Exception as e:
                print("运动", 名, "没读到，用上次的：", str(e)[:90])
        if (load("live/races.json", {}) or {}).get("updated", "") < (now() - dt.timedelta(hours=60)).strftime("%Y-%m-%d %H:%M"):
            try:
                赛车()
            except Exception as e:
                print("赛车没读到，用上次的：", str(e)[:90])
    if not 好 and 全部:
        raise RuntimeError("运动这次都没读到")
    save("live/sports.json", out)
    print("运动：联赛", len(out["lg"]), "，大赛", len(out.get("cal") or []), "，羽球", {k: len(v) for k, v in (out.get("bwf") or {}).items()}, "，马超", len((out.get("msl") or {}).get("t", [])), "队，新闻", len(out.get("news") or {}), "类")


if __name__ == "__main__":
    {"赛车": 赛车}.get((sys.argv[1:] or [""])[0], run)()
