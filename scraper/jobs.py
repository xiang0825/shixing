"""找工作：全世界的职缺，按地区分开存。只用公开给大家读的来源：
Hiredly（马来西亚，网站写明可以读）、新加坡政府 MyCareersFuture、瑞典政府 JobTech、Arbeitnow（欧洲）、
大公司自己的招聘页（Greenhouse、Lever、SmartRecruiters 的公开接口）、远程工作（Himalayas、Jobicy、Remotive、RemoteOK、We Work Remotely）。
JobStreet、Indeed、LinkedIn、Glints 不给程序读，网页上改成带着地区和关键字直接打开。"""
import calendar, collections, concurrent.futures as F, email.utils, html, re, time, urllib.parse
from common import *

地 = load("geo.json", {"c": {}, "t": {}})
国名 = {v[0].lower(): k for k, v in 地["c"].items()}
国名.update({"usa": "US", "u.s.": "US", "us": "US", "united states of america": "US", "uk": "GB", "england": "GB", "scotland": "GB", "wales": "GB", "korea": "KR", "south korea": "KR", "uae": "AE", "czech republic": "CZ", "czechia": "CZ", "viet nam": "VN", "hong kong sar": "HK", "taiwan, province of china": "TW", "deutschland": "DE", "turkey": "TR", "türkiye": "TR", "holland": "NL", "netherlands": "NL", "russia": "RU", "ivory coast": "CI", "macau": "MO", "the netherlands": "NL", "kl": "MY"})
美州 = set("AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC".split())
马州 = {"Johor": (1.49, 103.74), "Kedah": (6.12, 100.37), "Kelantan": (6.13, 102.24), "Melaka": (2.2, 102.25), "Malacca": (2.2, 102.25), "Negeri Sembilan": (2.73, 101.94), "Pahang": (3.82, 103.33), "Perak": (4.58, 101.08), "Perlis": (6.44, 100.2), "Penang": (5.41, 100.34), "Pulau Pinang": (5.41, 100.34), "Sarawak": (1.55, 110.33),
      "Selangor": (3.08, 101.52), "Terengganu": (5.33, 103.14), "Kuala Lumpur": (3.14, 101.69), "Labuan": (5.28, 115.24), "Sabah": (5.98, 116.07), "Putrajaya": (2.94, 101.69)}
种 = (("实习", r"intern|trainee|praktik|werkstudent"), ("兼职", r"part[- ]?time|teilzeit|deltid"), ("合约", r"contract|temporary|temp\b|fixed|befrist"), ("自由", r"freelance"), ("全职", r"full[- ]?time|permanent|vollzeit|heltid|regular"))


def 类(*s):
    t = " ".join(str(x) for x in s if x)
    return next((n for n, r in 种 if re.search(r, t, re.I)), "")


def 定位(s, cc=""):
    """「Kuala Lumpur, Malaysia」→ (国, 城市, 纬, 经)。认不出城市也尽量认出国家。"""
    段 = [x.strip() for x in re.split(r"[,;/|()•]|\s[-–]\s", s or "") if x.strip()]
    for x in 段:
        cc = cc or 国名.get(x.lower(), "")
    if not cc and len(段) > 1 and any(x.split()[0] in 美州 for x in 段[1:] if x):
        cc = "US"
    if cc in ("", "MY"):
        for x in 段:
            if x.title() in 马州 and (cc or x.title() in ("Penang", "Selangor", "Johor", "Sabah", "Sarawak", "Melaka", "Pulau Pinang")) and x.lower() not in 地["t"] and not any(y.lower() in 地["t"] for y in 段):
                return ("MY", x.title()) + 马州[x.title()]
    for x in 段:
        k = re.sub(r"^(greater|metro|federal territory of|wilayah persekutuan)\s+|\s+(city|area|metropolitan area|region)$", "", x.lower())
        L = 地["t"].get(k) or 地["t"].get(x.lower())
        if L:
            m = next((a for a in L if a[0] == cc), None) if cc else L[0]
            if m:
                return m[0], m[3], m[1], m[2]
    return cc, "", 0, 0


def 行(t, c, l, la, lo, r, k, p, u, s, d):
    return [text(t)[:110], text(c)[:60], (l or "")[:40], la, lo, 1 if r else 0, k, p, u, s, int(d or 0)]


def 刻(s):
    try:
        return int(dt.datetime.fromisoformat(re.sub(r"\.\d+", "", str(s)).replace("Z", "+00:00")).timestamp())
    except ValueError:
        try:
            return int(email.utils.parsedate_to_datetime(s).timestamp())
        except Exception:
            return 0


def 钱(a, b, 币, 期=""):
    a, b = int(float(a or 0)), int(float(b or 0))
    if not (a or b):
        return ""
    字 = "%s %s" % (币, format(a or b, ",")) + ("～" + format(b, ",") if a and b and a != b else "")
    return 字 + 期


# ---------- 马来西亚：Hiredly ----------
def hiredly():
    """每页 30 个。每次读最新的 25 页，再接着上次读到的地方往后读 45 页；站点地图里没有了的就是下架了，拿掉。"""
    库 = load("live/hiredly.json", {"at": 26, "j": {}})
    在 = set(re.findall(r"<loc>https://my\.hiredly\.com/jobs/([^<]+)</loc>", get("https://my.hiredly.com/sitemap-jobs.xml", timeout=60)))
    if len(在) < 500:
        raise ValueError("站点地图只有 %d 个职缺" % len(在))
    末 = len(在) // 30 + 2
    页 = list(range(1, 26)) + [26 + (库["at"] - 26 + i) % max(1, 末 - 26) for i in range(45)]
    空 = 0
    for n in dict.fromkeys(页):
        try:
            t = get("https://my.hiredly.com/jobs?page=%d" % n)
            L = json.loads(re.search(r'id="__NEXT_DATA__"[^>]*>(.*?)</script>', t, re.S).group(1))["props"]["pageProps"]["jobs"] or []
        except Exception as e:
            print("  Hiredly 第 %d 页：" % n, str(e)[:60]); 空 += 1
            if 空 > 4:
                break
            continue
        for j in L:
            if j.get("expired") or not j.get("slug"):
                continue
            州 = (j.get("stateRegion") or "").strip()
            _, 城, la, lo = 定位(re.sub(r"\b\d{5}\b", ",", j.get("location") or "") + "," + 州, "MY")
            近 = 马州.get(州)                                   # 地址里认到的城市要真的在那个州附近，不然只写州
            if not la or 近 and abs(la - 近[0]) + abs(lo - 近[1]) > (5 if 州 in ("Sabah", "Sarawak", "Pahang") else 1.3):
                城, (la, lo) = "", 近 or (0, 0)
            远 = "remote" in (州 + " " + j["title"]).lower()
            m = re.findall(r"\d+", (j.get("salary") or "").replace(",", ""))
            库["j"][j["slug"]] = 行(j["title"], (j.get("company") or {}).get("name") or "", (城 + ("，" + 州 if 州 and 州 != 城 else "")) if 城 else 州, la, lo, 远, 类(j.get("jobType"), j["title"]), 钱(m[0], m[-1], "RM") if m else "", "h:" + j["slug"], "Hiredly", 刻(j.get("activeAt")))
        time.sleep(1.1)
    库["at"] = 26 + (库["at"] - 26 + 45) % max(1, 末 - 26)
    库["j"] = {k: v for k, v in 库["j"].items() if k in 在}
    save("live/hiredly.json", 库)
    print("  Hiredly 存了", len(库["j"]), "/", len(在))
    return [("MY", v) for v in 库["j"].values()]


# ---------- 新加坡政府 ----------
def 新加坡():
    out = []
    for n in range(12):
        for j in get_json("https://api.mycareersfuture.gov.sg/v2/jobs?limit=100&page=%d" % n)["results"]:
            s, m = j.get("salary") or {}, j.get("metadata") or {}
            期 = ((s.get("type") or {}).get("salaryType") or "")
            out.append(("SG", 行(j["title"], (j.get("postedCompany") or {}).get("name", "").title(), "新加坡", 1.35, 103.82, 0, 类(*[x.get("employmentType") for x in j.get("employmentTypes") or []]),
                                 钱(s.get("minimum"), s.get("maximum"), "S$", {"Monthly": "", "Hourly": "/小时", "Daily": "/天"}.get(期, "")), m.get("jobDetailsUrl") or "https://www.mycareersfuture.gov.sg/job/" + j["uuid"], "新加坡政府", 刻(m.get("newPostingDate") or m.get("createdAt")))))
        time.sleep(0.8)
    return out


def 瑞典():
    out = []
    for n in range(5):
        for j in get_json("https://jobsearch.api.jobtechdev.se/search?limit=100&offset=%d" % (n * 100))["hits"]:
            a = j.get("workplace_address") or {}; c = a.get("coordinates") or [0, 0]
            out.append(("SE", 行(j["headline"], (j.get("employer") or {}).get("name"), a.get("municipality") or "", round(c[1] or 0, 2), round(c[0] or 0, 2), 0, 类((j.get("working_hours_type") or {}).get("label")), "", j["webpage_url"], "瑞典政府", 刻(j.get("publication_date")))))
        time.sleep(1)
    return out


def 欧洲():
    out = []
    for n in range(1, 5):
        for j in get_json("https://www.arbeitnow.com/api/job-board-api?page=%d" % n, timeout=60)["data"]:
            cc, 城, la, lo = 定位(j["location"])
            out.append((cc or "DE", 行(j["title"], j["company_name"].replace("-", " ").title() if re.fullmatch(r"[a-z0-9-]+", j["company_name"]) else j["company_name"], 城 or j["location"], la, lo, j["remote"], 类(*j["job_types"], j["title"]), "", j["url"], "Arbeitnow", j["created_at"])))
        time.sleep(2)
    return out


# ---------- 大公司自己的招聘页 ----------
绿 = "stripe airbnb cloudflare databricks okx roblox riotgames canonical coinbase figma discord gitlab elastic mongodb datadog twilio agoda epicgames wise xendit bybit thetradedesk hellofresh adyen reddit pinterest dropbox asana robinhood instacart lyft duolingo".split()
杆 = "binance ninjavan palantir crypto coingecko spotify".split()
聪 = "BoschGroup AccorHotel WesternDigital Experian Grab NielsenIQ Eurofins SGS Averydennison Continental DeliveryHero Visa ServiceNow Canva".split()
聪国 = "my sg tw hk jp kr th id ph vn au in gb us de fr nl ae".split()


def 绿屋():
    out = []
    for c in 绿:
        try:
            L = get_json("https://boards-api.greenhouse.io/v1/boards/%s/jobs" % c)["jobs"]
        except Exception as e:
            print("  Greenhouse", c, str(e)[:40]); continue
        for j in L:
            for 处 in re.split(r"\s*(?:;|\||\bor\b)\s*", j["location"]["name"])[:4]:
                cc, 城, la, lo = 定位(处)
                if cc:
                    out.append((cc, 行(j["title"], j.get("company_name") or c.title(), 城 or 处, la, lo, "remote" in 处.lower(), 类(j["title"]) or "全职", "", j["absolute_url"], "公司官网 ", 刻(j.get("first_published") or j.get("updated_at")))))
        time.sleep(0.5)
    return out


def 杠杆():
    out = []
    for c in 杆:
        try:
            L = get_json("https://api.lever.co/v0/postings/%s?mode=json" % c)
        except Exception as e:
            print("  Lever", c, str(e)[:40]); continue
        for j in L:
            g = j.get("categories") or {}
            cc, 城, la, lo = 定位(g.get("location") or "", j.get("country") or "")
            if cc:
                out.append((cc, 行(j["text"], {"ninjavan": "Ninja Van", "crypto": "Crypto.com"}.get(c, c.title()), 城 or g.get("location") or "", la, lo, j.get("workplaceType") == "remote", 类(g.get("commitment"), j["text"]) or "全职", "", j["hostedUrl"], "公司官网  ", (j.get("createdAt") or 0) // 1000)))
        time.sleep(0.6)
    return out


def 聪明():
    out = []
    for c in 聪:
        for cc in 聪国:
            try:
                r = get_json("https://api.smartrecruiters.com/v1/companies/%s/postings?country=%s&limit=100" % (c, cc))
            except Exception as e:
                print("  SmartRecruiters", c, cc, str(e)[:40]); break
            for j in r["content"]:
                a = j["location"]
                k, 城, la, lo = 定位((a.get("city") or "") + "," + (a.get("region") or ""), cc.upper())
                out.append((cc.upper(), 行(j["name"], j["company"]["name"], 城 or a.get("city") or "", float(a.get("latitude") or la or 0), float(a.get("longitude") or lo or 0), a.get("remote"), 类((j.get("typeOfEmployment") or {}).get("label"), j["name"]), "", "https://jobs.smartrecruiters.com/%s/%s" % (j["company"]["identifier"], j["id"]), "公司官网", 刻(j.get("releasedDate")))))
            time.sleep(0.3)
    return out


# ---------- 在家做的（不限地点的，每个地区都看得到） ----------
def 远程():
    """回 [(可以做的国家们，空＝全世界, 行)]"""
    out, 到 = [], {}

    def 试(名, f):
        try:
            L = f(); 到[名] = len(L); out.extend(L); print("  远程", 名, len(L))
        except Exception as e:
            print("  远程", 名, "没抓到：", str(e)[:60])
    码 = lambda L: "".join(sorted({国名.get(str(x if isinstance(x, str) else x.get("name", "")).lower(), "") for x in L or []}))

    def him():
        L, 见 = [], set()
        for cc in ("MY", "SG", "US", "GB", "IN", "PH", "ID", "AU", "TW", "JP"):
            for n in range(1, 6 if cc == "MY" else 3):
                for j in get_json("https://himalayas.app/jobs/api/search?country=%s&page=%d&sort=recent" % (cc, n))["jobs"]:
                    if j["guid"] in 见:
                        continue
                    见.add(j["guid"])
                    限 = j.get("locationRestrictions") or []
                    L.append((码(限) or ("?" + str(限[0])[:30] if 限 else ""), 行(j["title"], j["companyName"], "", 0, 0, 1, 类(j.get("employmentType")), 钱(j.get("minSalary"), j.get("maxSalary"), j.get("currency") or "", {"annual": "/年", "monthly": "/月", "hourly": "/小时"}.get(j.get("salaryPeriod"), "")), j["applicationLink"], "Himalayas", j["pubDate"])))
                time.sleep(1)
        return L

    def jobicy():
        L = []
        for j in get_json("https://jobicy.com/api/v2/remote-jobs?count=100")["jobs"]:
            g = j.get("jobGeo") or ""
            L.append(("" if re.search("anywhere|worldwide", g, re.I) else 码(re.split(r",\s*", g)) or "?" + g[:30], 行(html.unescape(j["jobTitle"]), html.unescape(j["companyName"]), "", 0, 0, 1, 类(*(j.get("jobType") or []) if isinstance(j.get("jobType"), list) else [j.get("jobType")]), 钱(j.get("salaryMin") or j.get("annualSalaryMin"), j.get("salaryMax") or j.get("annualSalaryMax"), j.get("salaryCurrency") or "", "/年"), j["url"], "Jobicy", 刻(j["pubDate"]))))
        return L

    def remotive():
        L = []
        for j in get_json("https://remotive.com/api/remote-jobs", timeout=60)["jobs"]:
            g = j.get("candidate_required_location") or ""
            L.append(("" if not g or re.search("worldwide|anywhere", g, re.I) else 码(re.split(r",\s*", g)) or "?" + g[:30], 行(j["title"], j["company_name"], "", 0, 0, 1, 类(j.get("job_type", "").replace("_", " ")), (j.get("salary") or "")[:40], j["url"], "Remotive", 刻(j["publication_date"]))))
        return L

    def remoteok():
        L = []
        for j in get_json("https://remoteok.com/api")[1:]:
            if j.get("position") and j.get("url", "").startswith("https://"):
                g = j.get("location") or ""
                cc = 定位(g)[0] if g and not re.search("worldwide|anywhere|remote", g, re.I) else ""
                L.append((cc, 行(j["position"], j.get("company"), "", 0, 0, 1, 类(j["position"]) or "全职", 钱(j.get("salary_min"), j.get("salary_max"), "US$", "/年"), j["url"], "RemoteOK", j.get("epoch"))))
        return L

    def wwr():
        L = []
        for i in re.findall(r"<item>(.*?)</item>", get("https://weworkremotely.com/remote-jobs.rss"), re.S):
            g = lambda k: text((re.search(r"<%s>(.*?)</%s>" % (k, k), i, re.S) or [0, ""])[1].replace("<![CDATA[", "").replace("]]>", ""))
            公, _, 职 = g("title").partition(": ")
            r = g("region")
            L.append(("" if re.search("anywhere", r, re.I) else 码(re.split(r",\s*", re.sub(r"\s+only$", "", r, flags=re.I))) or "?" + r[:30], 行(职 or 公, 公 if 职 else "", "", 0, 0, 1, 类(g("type")), "", g("link"), "We Work Remotely", 刻(g("pubDate")))))
        return L
    for a in (("Himalayas", him), ("Jobicy", jobicy), ("Remotive", remotive), ("RemoteOK", remoteok), ("We Work Remotely", wwr)):
        试(*a)
    旧 = [tuple(x) for x in load("live/jobs.json", {}).get("far", []) if not 到.get(x[1][9])]      # 哪一家没抓到，就留那一家上次的
    return out + 旧


不要 = re.compile(r"casino|gambling|i-?gaming|sportsbook|betting|escort|adult content|onlyfans|crypto trader needed|earn \$\d+ (a|per) day|kaki judi", re.I)


def run():
    旧, 时 = load("live/jobs.json", {"by": {}, "far": [], "times": {}}), {}
    时, 各, 源 = dict(旧.get("times", {})), {}, (("Hiredly", hiredly, 300), ("新加坡政府", 新加坡, 300), ("瑞典政府", 瑞典, 200), ("Arbeitnow", 欧洲, 200), ("Greenhouse", 绿屋, 500), ("Lever", 杠杆, 100), ("SmartRecruiters", 聪明, 200), ("远程", 远程, 100))
    with F.ThreadPoolExecutor(8) as p:                       # 每个来源各自排队，来源之间一起跑
        活 = {n: p.submit(f) for n, f, _ in 源}
        for n, _, 少 in 源:
            try:
                L = 活[n].result()
                if len(L) < 少:
                    raise ValueError("只有 %d 个" % len(L))
                各[n] = L; 时[n] = now().strftime("%Y-%m-%d %H:%M")
            except Exception as e:
                print("找工作", n, "没抓到，用上次的：", str(e)[:90])
    if not 各:
        raise RuntimeError("找工作这次都没抓到")
    按, 牌 = collections.defaultdict(list), {"Hiredly": {"Hiredly"}, "新加坡政府": {"新加坡政府"}, "瑞典政府": {"瑞典政府"}, "Arbeitnow": {"Arbeitnow"}, "公司": {"公司官网"}}
    for n, L in 各.items():
        if n != "远程":
            for cc, r in L:
                按[cc].append(r)
    缺 = {s for n, s in (("Hiredly", "Hiredly"), ("新加坡政府", "新加坡政府"), ("瑞典政府", "瑞典政府"), ("Arbeitnow", "Arbeitnow")) if n not in 各} | {s for n, s in (("Greenhouse", "公司官网 "), ("Lever", "公司官网  "), ("SmartRecruiters", "公司官网")) if n not in 各}
    for cc, L in 旧.get("by", {}).items():                   # 没抓到的那一家，留上次的
        按[cc] += [r for r in L if r[9] in 缺]
    出 = {}
    for cc, L in 按.items():
        见, M = set(), []
        for r in sorted(L, key=lambda r: -r[10]):
            k = (r[0].lower(), r[1].lower(), r[2])
            if k not in 见 and r[0] and not 不要.search(r[0] + " " + r[1]):
                见.add(k); M.append(r)
        出[cc] = M
    far = 各.get("远程") or [tuple(x) for x in 旧.get("far", [])]
    远 = sorted(({(r[0].lower(), r[1].lower()): [c, r] for c, r in far if not 不要.search(r[0] + " " + r[1])}).values(), key=lambda a: -a[1][10])
    save("live/jobs.json", {"by": 出, "far": 远, "times": 时, "updated": now().strftime("%Y-%m-%d %H:%M")})
    print("找工作：", sum(map(len, 出.values())), "个，", len(出), "个国家", {c: len(出[c]) for c in sorted(出, key=lambda c: -len(出[c]))[:16]}, "远程", len(远))


if __name__ == "__main__":
    run()
