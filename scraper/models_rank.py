"""本地模型榜：Hugging Face 上最近最热的 GGUF 模型，并按文件大小算 16GB 的 Mac 跑不跑得动。"""
import re, time, urllib.parse
from common import *

不要 = re.compile(r"uncensor|abliterat|nsfw|heretic|dflash|dspark|\bdraft|erotic|roleplay|\brp\b|unfilter|jailbreak", re.I)


def 细节(mid):
    """参数量＋Q4 那一档的文件大小（GB）。附带的小文件（识图、加速头）不算；没有 Q4 的拿最接近的压缩档。"""
    q = "?" + "&".join("expand[]=" + k for k in ("gguf", "baseModels", "siblings"))
    d = get_json("https://huggingface.co/api/models/%s%s" % (urllib.parse.quote(mid), q))
    n = (d.get("gguf") or {}).get("total") or 0
    bm = (d.get("baseModels") or {}).get("models") or []
    base = bm[0].get("id", "") if bm else ""
    if not n:
        return 0, None, "", base
    估 = n * 0.6 / 1e9                                   # Q4 大约每个参数 0.6 字节，用来认出哪份是正主
    g = {}
    for f in get_json("https://huggingface.co/api/models/%s/tree/main?recursive=true" % urllib.parse.quote(mid)):
        p = f.get("path", "")
        if p.lower().endswith(".gguf") and not re.search(r"mmproj|dflash|draft|\bmtp[-/]|^mtp", p, re.I):
            g.setdefault(re.sub(r"-\d{5}-of-\d{5}", "", p), []).append(f.get("size", 0) / 1e9)
    c = [(re.search(r"((?:IQ|PQ|PTQ|Q)\d[A-Z0-9_]*)", k.split("/")[-1], re.I), sum(v)) for k, v in g.items()]
    q4 = [(abs(s - 估), s, m.group(1).upper()) for m, s in c if m and re.search(r"Q4", m.group(1), re.I) and s > 估 * 0.5]
    if q4:
        _, s, m = min(q4)
        return n, round(s, 1), m, base
    没写档 = [s for m, s in c if not m and s > 0.1]
    if 没写档 and not any(m for m, _ in c):                # 文件名没写压缩档（loyal-6gb 之类）：就用文件真正的大小
        return n, round(min(没写档), 1), "", base
    有 = [(s, m.group(1).upper()) for m, s in c if m and s > 0.1]
    if 有 and min(有)[0] < 估 * 0.8:                      # 只出超压缩档的（例如 Bonsai 的 2 位、1.58 位）
        s, m = max(x for x in 有 if x[0] < 估 * 0.8)
        return n, round(s, 1), m, base
    return n, round(估, 1), "估算", base


def run():
    r, seen = [], set()
    for m in get_json("https://huggingface.co/api/models?sort=trendingScore&limit=150&filter=gguf"):
        i = m["id"]
        if 不要.search(i) or any(不要.search(t) for t in m.get("tags", [])) or m.get("pipeline_tag") not in ("text-generation", "image-text-to-text", None, ""):
            continue
        try:
            n, gb, q, base = 细节(i)
        except Exception:
            continue
        time.sleep(0.3)
        key = re.sub(r"[-_.]?(gguf|qat|preview|base|it|instruct)\b", "", (base if q else i) or i.split("/")[-1], flags=re.I).lower()
        if not gb or n < 5e8 or key in seen:                          # 同一个模型很多人各传一份，只留最热的
            continue
        seen.add(key)
        lic = next((t[8:] for t in m.get("tags", []) if t.startswith("license:")), "")
        r.append({"n": i, "a": (base or i).split("/")[-1], "b": round(n / 1e9, 1), "gb": gb, "q": q, "like": m.get("likes", 0),
                  "dl": m.get("downloads", 0), "see": 1 if m.get("pipeline_tag") == "image-text-to-text" else 0, "c": m.get("createdAt", "")[:10], "k": lic})
        if len(r) >= 40:
            break
    if len(r) < 10:
        raise RuntimeError("模型太少：%d" % len(r))
    save("models.json", {"updated": now().strftime("%Y-%m-%d %H:%M"), "list": r})
    print("模型：", len(r), "个")


if __name__ == "__main__":
    run()
