"""GitHub 榜：今天/本周/本月涨星最多、总星最高、今年和本月新出的、各分类。"""
import os, re, time, urllib.parse
from common import *

分类 = [
    ("ai", "AI 工具", "topic:ai-agents"), ("llm", "本地大模型", "topic:llm"),
    ("game", "游戏开发", "topic:game-development"), ("godot", "Godot", "topic:godot"),
    ("auto", "自动化", "topic:automation"), ("crawl", "爬虫", "topic:web-scraping"),
    ("self", "自己架的软件", "topic:self-hosted"), ("app", "手机 App", "topic:android"),
    ("design", "界面设计", "topic:ui"), ("learn", "学编程", "topic:tutorial"),
]


def 数(s):
    s = re.sub(r"[^\d]", "", s or "")
    return int(s) if s else 0


def 热门(since, zh=False):
    t = get("https://github.com/trending?since=%s%s" % (since, "&spoken_language_code=zh" if zh else ""))
    out = []
    for a in re.findall(r'<article class="Box-row">(.*?)</article>', t, re.S):
        m = re.search(r'<h2.*?href="/([^"/]+/[^"/]+)"', a, re.S)
        if not m:
            continue
        d = re.search(r'<p class="[^"]*col-9[^"]*"[^>]*>(.*?)</p>', a, re.S)
        lang = re.search(r'itemprop="programmingLanguage">(.*?)<', a)
        st = re.search(r'href="/[^"]+/stargazers"[^>]*>(.*?)</a>', a, re.S)
        up = re.search(r'([\d,]+)\s+stars?\s+(?:today|this week|this month)', a)
        out.append({"n": m.group(1), "d": text(d.group(1)) if d else "", "l": text(lang.group(1)) if lang else "",
                    "s": 数(text(st.group(1))) if st else 0, "u": 数(up.group(1)) if up else 0})
    return out


def 搜(q, n=30):
    h = {"Accept": "application/vnd.github+json"}
    tok = os.environ.get("GITHUB_TOKEN")
    if tok:
        h["Authorization"] = "Bearer " + tok
    u = "https://api.github.com/search/repositories?" + urllib.parse.urlencode(
        {"q": q, "sort": "stars", "order": "desc", "per_page": n})
    r = get_json(u, h)
    time.sleep(2.2)                       # 官方限制一分钟 30 次，慢慢来
    return [{"n": x["full_name"], "d": (x["description"] or "")[:260], "l": x["language"] or "",
             "s": x["stargazers_count"], "c": x["created_at"][:10], "p": x["pushed_at"][:10],
             "k": (x.get("license") or {}).get("spdx_id") or ""} for x in r["items"]]


def run():
    old = load("github.json", {})
    out = {"updated": now().strftime("%Y-%m-%d %H:%M"), "lists": {}}
    y, m = today()[:4], today()[:7]
    活 = "pushed:>" + (now() - dt.timedelta(days=90)).strftime("%Y-%m-%d")
    做 = [("daily", lambda: 热门("daily"), 5), ("weekly", lambda: 热门("weekly"), 5), ("monthly", lambda: 热门("monthly"), 5),
          ("daily_zh", lambda: 热门("daily", True), 1), ("weekly_zh", lambda: 热门("weekly", True), 3),
          ("monthly_zh", lambda: 热门("monthly", True), 3),
          ("top", lambda: 搜("stars:>50000", 100), 50),
          ("new_year", lambda: 搜("stars:>1000 created:>=%s-01-01" % y, 50), 10),
          ("new_month", lambda: 搜("stars:>100 created:>=%s-01" % m, 50), 3)]
    做 += [("t_" + k, lambda q=q: 搜("%s stars:>500 %s" % (q, 活), 30), 5) for k, _, q in 分类]
    新 = set()
    for k, f, 最少 in 做:
        try:
            v = f()
            if len(v) < 最少:
                raise ValueError("只有 %d 个，太少" % len(v))
            out["lists"][k] = v
            新.add(k)
        except Exception as e:            # 这一栏抓不到就留昨天的，不让整页空掉
            print("GitHub", k, "没抓到：", str(e)[:120])
            if k in old.get("lists", {}):
                out["lists"][k] = old["lists"][k]
    if len(新) < 5:
        raise RuntimeError("GitHub 这次几乎都没抓到（只有 %d 个榜），网页留着上次的" % len(新))
    # 总星榜记每天的星数，算出「一天涨多少」
    h, d = load("stars.json", {}), today()
    昨 = (now() - dt.timedelta(days=1)).strftime("%Y-%m-%d")
    for x in out["lists"].get("top", []) if "top" in 新 else []:
        r = h.setdefault(x["n"], {})
        if 昨 in r and x["s"] > r[昨]:              # 隔了几天、或者星变少了，都不写「比昨天」
            x["u"] = x["s"] - r[昨]
        r[d] = x["s"]
        for k in sorted(r)[:-30]:
            del r[k]
    save("stars.json", h)
    out["cats"] = [[k, n] for k, n, _ in 分类]
    save("github.json", out)
    print("GitHub：", {k: len(v) for k, v in out["lists"].items()})


if __name__ == "__main__":
    run()
