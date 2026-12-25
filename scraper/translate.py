"""把英文、马来文、日文、韩文、泰文、越南文的标题和 GitHub 简介翻成中文。
用专门翻译的小模型 Hy-MT3 1.8B（Apache 2.0），在 GitHub 的机器上跑，不接任何要付钱的接口。
python3 scraper/translate.py 数               还有几条要翻
python3 scraper/translate.py 分 0 4 出.json   分成 4 份，翻第 0 份（四台机器同时跑）
python3 scraper/translate.py 合 文件夹        把各台翻好的并进来
翻过的记下来不重复翻：简介在 data/zh.json，标题在 data/tr/titles.json。"""
import concurrent.futures as F, glob, json, os, re, sys, time, urllib.request
from common import load, save

网址 = os.environ.get("LLAMA_URL", "http://127.0.0.1:8080")
最多秒 = int(os.environ.get("TRANSLATE_SECONDS", "600"))
# 大马新闻常见、模型容易翻错的词；句子里出现了才附上去
词表 = [(r"\bperdana menteri\b", "Perdana Menteri", "首相"), (r"\bPMX\b", "PMX", "首相安华"), (r"\bPM\b", "PM", "首相"), (r"\bPrime Minister\b", "Prime Minister", "首相"), (r"\bparl[ie]a?men\b", "Parlimen", "国会"), (r"\bparliament\b", "Parliament", "国会"), (r"\btular\b", "tular", "在网上疯传"),
      (r"\bpolis\b", "polis", "警方"), (r"\bbot\b", "bot", "船"), (r"\blemas\b", "lemas", "溺毙"), (r"\bterbaek\b", "terbaek", "最棒"), (r"\bJB\b", "JB", "新山"), (r"\bKL\b", "KL", "吉隆坡"), (r"\bringgit\b", "ringgit", "令吉"), (r"\bMP\b", "MP", "国会议员"), (r"\bUMNO\b", "UMNO", "巫统"),
      (r"\bTPM\b", "TPM", "副首相"), (r"\bJohor Bahru\b", "Johor Bahru", "新山"), (r"\bPenang\b|\bPulau Pinang\b", "Penang", "槟城"), (r"\bPutrajaya\b", "Putrajaya", "布城"), (r"\bcuti\b", "cuti", "放假"), (r"\bmaut\b", "maut", "死亡"), (r"\bkemalangan\b", "kemalangan", "车祸"), (r"\bnetizens?\b", "netizen", "网友")]


def 净(s):
    """标签、网址、表情拿掉，太长的在空格处截断。"""
    s = re.sub(r"https?://\S+", "", s)
    s = re.sub(r"(?:\s*[#@][^\s#@]+)+\s*$", "", s)
    s = re.sub(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200d]+", " ", s)
    s = re.sub(r"(?:\s*\.){2,}", " ", re.sub(r"\s+", " ", s)).strip()
    return s if len(s) <= 170 else s[:170].rsplit(" ", 1)[0]


def 问(种, 文, 马=False):
    文 = 净(文)
    if len(文) < 4:
        return ""
    参 = ["%s 翻译成 %s" % (a, b) for r, a, b in 词表 if re.search(r, 文, 0 if a.isupper() else re.I)][:6] if 马 else []
    题 = ("参考下面的翻译：\n" + "\n".join(参) + "\n\n" if 参 else "") + "将以下文本翻译为简体中文，注意只需要输出翻译后的结果，不要额外解释：\n\n" + 文
    体 = {"messages": [{"role": "user", "content": 题}], "temperature": 0, "max_tokens": 150}
    q = urllib.request.Request(网址 + "/v1/chat/completions", json.dumps(体).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(q, timeout=120) as r:
        t = json.load(r)["choices"][0]["message"].get("content") or ""
    t = re.sub(r"<think>.*?</think>", "", t, flags=re.S)
    t = re.sub(r"\s+", " ", t).strip().strip("「」\"'")
    中 = len(re.findall(r"[\u4e00-\u9fff]", t))
    return t if 中 >= 2 and len(t) <= 190 and 中 / len(t) > 0.2 and not re.match(r"(好的|翻译|参考)[：:，]", t) else ""      # 空的、太长、大半没翻的都不要


def 要翻吗(s):
    """中文够多就不用翻；日文有假名、韩文有谚文的要翻。"""
    s = s or ""
    if re.search(r"[\u3040-\u30ff\uac00-\ud7af]", s):
        return True
    字 = re.sub(r"[\W\d_]", "", s)
    return len(字) >= 6 and len(re.findall(r"[\u4e00-\u9fff]", 字)) / len(字) < 0.25


def 游戏简介():
    """我的世界和 Xbox 的英文简介：{mc:编号 或 xb:编号: 原文}，热门的在前面，各种轮流排。"""
    m, 出 = load("live/mc.json", {}), {}
    排 = [[("mc:" + k, d) for k, d in (m.get("desc") or {}).items()], [("mc:" + x["r"], x["d"]) for x in m.get("be") or []], [("xb:" + x["i"], x.get("d", "")) for x in (load("live/pcshop.json", {}).get("xbox") or {}).get("list", [])]]
    for i in range(max(map(len, 排), default=0)):
        for L in 排:
            if i < len(L):
                出[L[i][0]] = L[i][1]
    return 出


def 排队():
    """要翻的全部，急的在前面。回 [(种类, 记在哪个名下, 原文, 是不是大马的)]。"""
    热, 瓜, 榜 = load("live/hot.json", {}), load("live/gossip.json", {}).get("lists", {}), load("live/github.json", {}).get("lists", {})
    影 = load("live/cinema.json", {}).get("my", {})
    柠 = load("live/social.json", {}).get("l8", {})
    游 = 游戏简介()
    报 = load("live/papers.json", {}).get("by", {})
    Z, T = load("zh.json", {}), load("tr/titles.json", {})
    出, 见 = [], set()

    def 标(L, 马=False, n=None, i=0):
        for x in (L or [])[:n]:
            s = x[i] if len(x) > i else ""
            if s and s not in 见 and s not in T and 要翻吗(s):
                见.add(s); 出.append(("标题", s, s, 马))

    def 项(键们):
        for k in 键们:
            for x in 榜.get(k, []):
                d = x["d"].strip()
                if x["n"] in 见 or x["n"] in Z or not d or len(re.findall(r"[\u4e00-\u9fff]", d)) >= 4:
                    continue
                见.add(x["n"]); 出.append(("项目", x["n"], d, False))

    def 游项(从, 到):
        for k, d in list(游.items())[从:到]:
            if k not in Z and k not in 见 and len(d) >= 6 and 要翻吗(d):
                见.add(k); 出.append(("项目", k, d, False))
    我 = 热.get("MY", {})
    标(我.get("g"), True, 20, 3)
    import datetime as dt, newsplace
    from common import now                                 # 天灾的先翻，大马和附近的在前面
    for cc in ["MY", "SG", "WW"] + [c for c in 报 if c not in ("MY", "SG", "WW") and not c.startswith("STAR")]:
        标([a for L in 报.get(cc, {}).values() for a in L if newsplace.看(a[0], "", cc)], cc == "MY", 40)
    动 = load("live/sports.json", {}) or {}
    for k in ["本地", "F1", "MotoGP", "羽球", "足球"] + [k for k in 动.get("news") or {} if k not in ("本地", "F1", "MotoGP", "羽球", "足球")]:
        标((动.get("news") or {}).get(k), False, 40 if k == "本地" else 8)
    今, 后 = now().strftime("%Y-%m-%d"), (now() + dt.timedelta(days=100)).strftime("%Y-%m-%d")
    标([[x[4]] for x in 动.get("cal") or [] if 今 <= x[1] and x[0] <= 后])
    for n in (25, None):                                   # 先每排前 25 条，再剩下的
        几 = 8 if n else None                                # 每家先翻最新的八条
        for cc in ("MY", "WW", "STAR_MY", "STAR_JP"):
            for L in 报.get(cc, {}).values():
                标(L, cc in ("MY", "STAR_MY"), 几)
        for k in ("west", "kpop", "odd", "case"):
            标(瓜.get(k), False, n)
        标(瓜.get("bsky"), False, n); 标(瓜.get("bsky"), False, n, 3)
        if n:
            标([[f.get("s", "")] for f in list(影.get("films", {}).values()) + 影.get("soon", [])[:40]])
            for k, i in (("hn", 0), ("phunt", 3), ("hfs", 3), ("devto", 0)):
                标(瓜.get(k), False, None, i)
            项(["daily", "weekly", "monthly", "new_month"]); 游项(0, 900)
    标(我.get("yt"), True)
    for cc in ["MY", "SG"] + [c for c in 柠 if c not in ("MY", "SG")]:
        for L in (柠.get(cc) or {}).values():
            标(L, cc == "MY")
    for n in (12, None):
        for cc in 热:
            if cc != "MY":
                标(热[cc].get("g"), False, n, 3)
                for L in 报.get(cc, {}).values():
                    标(L, False, 5 if n else None)
        if n:
            项(["new_year", "top"]); 标(瓜.get("masto"))
            标(load("live/reads.json", {}).get("syo")); 项([k for k in 榜 if k.startswith(("daily_l", "weekly_l", "monthly_l"))])
    游项(900, None); 项(list(榜))
    return 出


def 分(i, n, 文件):
    活, 出, 起, 错 = 排队()[i::n], {"标题": {}, "项目": {}}, time.time(), 0
    with F.ThreadPoolExecutor(4) as p:
        for k in range(0, len(活), 4):
            if time.time() - 起 > 最多秒 or 错 >= 8:
                break
            for a, f in [(a, p.submit(问, a[0], a[2], a[3])) for a in 活[k:k + 4]]:
                try:
                    z = f.result()
                except Exception as e:
                    错 += 1; print("翻译出错：", str(e)[:80]); continue
                出[a[0]][a[1]] = z                        # 翻不好的也记一笔空的，下一轮不再浪费时间
    with open(文件, "w", encoding="utf-8") as f:
        json.dump(出, f, ensure_ascii=False)
    if 活 and 错 and not 出["标题"] and not 出["项目"]:
        sys.exit("一条都没翻到")
    print("第 %d 台：排到 %d 条，翻了标题 %d、项目 %d，用了 %d 秒" % (i, len(活), len(出["标题"]), len(出["项目"]), time.time() - 起))


def 合(夹):
    Z, T, 数 = load("zh.json", {}), load("tr/titles.json", {}), 0
    原 = {x["n"]: x["d"] for L in load("live/github.json", {}).get("lists", {}).values() for x in L}
    原.update(游戏简介())
    for p in sorted(glob.glob(os.path.join(夹, "**", "*.json"), recursive=True)):
        with open(p, encoding="utf-8") as f:
            r = json.load(f)
        for k, z in r["标题"].items():
            T[k] = str(z)[:200]; 数 += bool(z)
        for k, z in r["项目"].items():
            Z[k] = {"d": 原.get(k, ""), "z": str(z)[:200]}; 数 += bool(z)      # 空的也记，不再重翻
    if len(T) > 34000:
        T = dict(list(T.items())[-26000:])
    类 = lambda k: k[:3] if k[:3] in ("mc:", "xb:") else "gh"
    够 = {t for t, 少 in (("gh", 3000), ("mc:", 1500), ("xb:", 200)) if sum(类(k) == t for k in 原) >= 少}      # 那一类的资料真的有读到，才清那一类
    if len(Z) > 20000:                                     # 很久没上榜的清掉，免得越积越大
        Z = {k: v for k, v in Z.items() if k in 原 or 类(k) not in 够}
    save("zh.json", Z); save("tr/titles.json", T)
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a") as f:
            f.write("added=%d\n" % 数)
    print("并进来", 数, "条；一共有标题", len(T), "项目", len(Z), "；还剩", len(排队()), "条")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["数"]:
        print(len(排队()))
    elif a[:1] == ["分"]:
        分(int(a[1]), int(a[2]), a[3])
    elif a[:1] == ["合"]:
        合(a[1])
