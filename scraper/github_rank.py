"""GitHub 榜：今天/本周/本月涨星最多、总星最高、今年和本月新出的、各分类。"""
import os, re, time, urllib.parse
from common import *

分类 = [
    ("ai", "AI 工具", "topic:ai-agents"), ("llm", "本地大模型", "topic:llm"), ("rag", "AI 知识库", "topic:rag"), ("mcp", "MCP", "topic:mcp"), ("sd", "AI 画图", "topic:stable-diffusion"), ("cv", "看图识别", "topic:computer-vision"),
    ("game", "游戏开发", "topic:game-development"), ("godot", "Godot", "topic:godot"), ("unity", "Unity", "topic:unity"), ("emu", "模拟器", "topic:emulator"),
    ("auto", "自动化", "topic:automation"), ("crawl", "爬虫", "topic:web-scraping"), ("bot", "机器人", "topic:bot"), ("dl", "下载工具", "topic:downloader"),
    ("self", "自己架的软件", "topic:self-hosted"), ("home", "智能家居", "topic:home-automation"), ("app", "安卓", "topic:android"), ("ios", "iPhone", "topic:ios"), ("mac", "Mac", "topic:macos"), ("win", "Windows", "topic:windows"), ("linux", "Linux", "topic:linux"), ("cli", "命令行工具", "topic:cli"),
    ("media", "影音播放", "topic:media-player"), ("video", "视频处理", "topic:video"), ("music", "音乐", "topic:music"), ("photo", "照片", "topic:photos"), ("ebook", "电子书", "topic:ebook"), ("note", "笔记", "topic:note-taking"), ("prod", "效率", "topic:productivity"),
    ("design", "界面设计", "topic:ui"), ("web", "网页前端", "topic:frontend"), ("api", "后端", "topic:backend"), ("db", "数据库", "topic:database"), ("ops", "运维", "topic:devops"), ("sec", "安全", "topic:security"), ("priv", "隐私", "topic:privacy"), ("money", "理财", "topic:finance"),
    ("learn", "学编程", "topic:tutorial"), ("algo", "算法", "topic:algorithms"), ("list", "精选清单", "topic:awesome-list"), ("data", "公开资料", "topic:dataset"),
]
语言 = ["Python", "TypeScript", "JavaScript", "Rust", "Go", "Java", "C++", "C", "C#", "Kotlin", "Swift", "Dart", "PHP", "Ruby", "Shell", "Lua", "Vue", "HTML", "Jupyter Notebook", "Zig"]
码 = lambda n: n.lower().replace("+", "p").replace("#", "s").replace(" ", "")


def 数(s):
    s = re.sub(r"[^\d]", "", s or "")
    return int(s) if s else 0


def 热门(since, zh=False, 语=""):
    t = get("https://github.com/trending%s?since=%s%s" % ("/" + urllib.parse.quote(语.lower().replace(" ", "-")) if 语 else "", since, "&spoken_language_code=zh" if zh else ""))
    time.sleep(0.8)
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


def 搜(q, 多少=100):
    """官方搜索，一页 100 个、一个条件最多 1000 个。"""
    L = []
    for 页 in range(1, 多少 // 100 + 1):
        v = 搜页(q, 页)
        L += v
        if len(v) < 100:
            break
    return L


def 搜页(q, 页):
    h = {"Accept": "application/vnd.github+json"}
    tok = os.environ.get("GITHUB_TOKEN")
    if tok:
        h["Authorization"] = "Bearer " + tok
    u = "https://api.github.com/search/repositories?" + urllib.parse.urlencode(
        {"q": q, "sort": "stars", "order": "desc", "per_page": 100, "page": 页})
    r = get_json(u, h)
    time.sleep(2.2)                       # 官方限制一分钟 30 次，慢慢来
    return [{"n": x["full_name"], "d": (x["description"] or "")[:200], "l": x["language"] or "",
             "s": x["stargazers_count"], "c": x["created_at"][:10], "p": x["pushed_at"][:10],
             "k": (x.get("license") or {}).get("spdx_id") or ""} for x in r["items"]]


def run(全部=True):
    """每小时那次只更新今天、本周、本月的热门和各语言今天的热门；几十个分类一天两次就够，不浪费 GitHub 的机器。"""
    old = load("live/github.json", {})
    out = {"updated": now().strftime("%Y-%m-%d %H:%M"), "lists": {}}
    y, m = today()[:4], today()[:7]
    活 = "pushed:>" + (now() - dt.timedelta(days=90)).strftime("%Y-%m-%d")
    做 = [("daily", lambda: 热门("daily"), 5), ("weekly", lambda: 热门("weekly"), 5), ("monthly", lambda: 热门("monthly"), 5),
          ("daily_zh", lambda: 热门("daily", True), 1), ("weekly_zh", lambda: 热门("weekly", True), 3),
          ("monthly_zh", lambda: 热门("monthly", True), 3),
          ("top", lambda: 搜("stars:>20000", 1000), 500),
          ("new_year", lambda: 搜("stars:>300 created:>=%s-01-01" % y, 500), 10),
          ("new_month", lambda: 搜("stars:>50 created:>=%s-01" % m, 300), 3)]
    做 += [("t_" + k, lambda q=q: 搜("%s stars:>100 %s" % (q, 活), 100), 5) for k, _, q in 分类]
    做 += [("l_" + 码(n), lambda n=n: 搜('language:"%s" stars:>1000 %s' % (n, 活), 100), 5) for n in 语言]
    做 += [("%s_l_%s" % (s, 码(n)), lambda n=n, s=s: 热门(s, False, n), 1) for n in 语言 for s in ("daily", "weekly", "monthly")]
    if not 全部 and old.get("lists", {}).get("top"):
        out["lists"] = dict(old["lists"])
        做 = [a for a in 做 if a[0].split("_")[0] in ("daily", "weekly", "monthly") and "_l_" not in a[0] or a[0].startswith("daily_l_")]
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
    if len(新) < min(20, len(做) * 0.4):
        raise RuntimeError("GitHub 这次几乎都没抓到（只有 %d 个榜），网页留着上次的" % len(新))
    # 总星榜记每天的星数，算出「一天涨多少」
    h, d = load("stars.json", {}), today()
    昨 = (now() - dt.timedelta(days=1)).strftime("%Y-%m-%d")
    for x in out["lists"].get("top", [])[:300] if "top" in 新 else []:
        r = h.setdefault(x["n"], {})
        if 昨 in r and x["s"] > r[昨]:              # 隔了几天、或者星变少了，都不写「比昨天」
            x["u"] = x["s"] - r[昨]
        r[d] = x["s"]
        for k in sorted(r)[:-30]:
            del r[k]
    save("stars.json", h)
    out["cats"], out["langs"] = [[k, n] for k, n, _ in 分类], [[码(n), n.replace("Jupyter Notebook", "Jupyter")] for n in 语言]
    save("live/github.json", out)
    print("GitHub：", {k: len(v) for k, v in out["lists"].items() if "_l_" not in k}, "各语言热门", sum(len(v) for k, v in out["lists"].items() if "_l_" in k), "不重复", len({x["n"] for v in out["lists"].values() for x in v}))


if __name__ == "__main__":
    run()
