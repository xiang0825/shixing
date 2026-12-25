"""抓取程序共用的小工具。只用 Python 自带的库，不用装任何东西。"""
import datetime as dt, gzip, html, json, os, re, threading, time, urllib.request, urllib.error, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
UA = "Mozilla/5.0 (compatible; shixing/1.0; daily price and ranking reader)"
MY = dt.timezone(dt.timedelta(hours=8))          # 马来西亚时间


def now():
    return dt.datetime.now(MY)


def today():
    return now().strftime("%Y-%m-%d")


def get(url, headers=None, tries=3, timeout=30, raw=False, data=None):
    """读一个网址；临时失败等一下再试，被拒绝（403/404）就不硬试。"""
    h = {"User-Agent": UA, "Accept-Language": "en,zh;q=0.8"}
    h.update(headers or {})
    for n in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=h), timeout=timeout) as r:
                b = r.read()
                if b[:2] == b"\x1f\x8b":                  # 有的不管要不要都给压缩过的
                    b = gzip.decompress(b)
                return (b, dict(r.headers)) if raw else b.decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if e.code in (401, 403, 404, 410, 451) or n == tries - 1:
                raise
            if e.code == 429:                      # 对方说太快了：照它说的时间等
                time.sleep(min(90, int(re.sub(r"\D", "", e.headers.get("Retry-After") or "") or 20)))
        except Exception:
            if n == tries - 1:
                raise
        time.sleep(2 * (n + 1))


def get_json(url, headers=None, **k):
    return json.loads(get(url, headers, **k))


def text(s):
    """去掉网页标签、多余空格。"""
    s = html.unescape(html.unescape(re.sub(r"<[^>]+>", " ", s or "")))
    return re.sub(r"\s+", " ", s.replace("\u200b", "")).strip()


def load(name, default):
    p = os.path.join(DATA, name)
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return load("keep/" + name[5:], default) if name.startswith("live/") else default      # 最新的不见了就用仓库里的备份，网页不会变空白


def save(name, obj):
    """先写到旁边再换过去，写到一半断电也不会坏掉旧的。"""
    p = os.path.join(DATA, name)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    临 = "%s.%d.tmp" % (p, threading.get_ident())      # 几样一起抓的时候，各写各的
    with open(临, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"), sort_keys=False)
    os.replace(临, p)


def 记价(L, 文件):
    """价格历史：只在变价时记一笔；两星期内变过价的，写上「上一个价」和哪天变的。"""
    h, d = load(文件, {}), today()
    for x in L:
        r = h.setdefault(x["id"], [])
        if not r or r[-1][1] != x["p"]:
            if len(r) >= 2 and r[-1][0] == d:      # 同一天变两次：以晚的为准；变回原来的就当没变
                r[-1][1] = x["p"]
                if r[-2][1] == x["p"]:
                    r.pop()
            else:
                r.append([d, x["p"]])
        del r[:-40]
        x.pop("b", None); x.pop("bd", None)
        if len(r) > 1 and (now().date() - dt.date.fromisoformat(r[-1][0])).days <= 14:
            x["b"], x["bd"] = r[-2][1], r[-1][0]
    save(文件, h)
