"""我的世界：Modrinth 的整合包、模组、光影、材质包（接口开放，手机可以直接问、直接下载），这里只先抓热门的简介去翻译。
手机版（基岩版）的附加包来自 GitHub 上作者自己发布的 .mcaddon / .mcpack。一天两次。"""
import os, re, time, urllib.parse, urllib.request
from common import *

服 = "https://api.modrinth.com/v2/"
抓几个 = {"modpack": 600, "mod": 1200, "shader": 200, "resourcepack": 400, "datapack": 200}
坏字 = re.compile(r"\b(cheats?|hack(?:ed|s|ing)?|x-?ray|crasher|exploit|dupe|nsfw|porn|hentai|18\+)\b", re.I)


def 热门():
    """{编号: 英文简介}，只为了翻译。"""
    出 = {}
    for 种, 多少 in 抓几个.items():
        for 起 in range(0, 多少, 100):
            q = urllib.parse.urlencode({"limit": 100, "offset": 起, "index": "downloads", "facets": json.dumps([["project_type:" + 种]])})
            for x in get_json(服 + "search?" + q)["hits"]:
                出[x["project_id"]] = text(x["description"])[:200]
            time.sleep(0.4)
    if len(出) < 1000:
        raise RuntimeError("Modrinth 只有 %d 个" % len(出))
    return 出


def 中文名():
    """有名的模组大家叫惯的中文名（data/mc_names.json，自己整理的）→ {编号: 中文名}，搜中文才找得到。"""
    名, 出 = load("mc_names.json", {}), {}
    for i in range(0, len(名), 60):
        for x in get_json(服 + "projects?ids=" + urllib.parse.quote(json.dumps(list(名)[i:i + 60]))):
            if x["slug"] in 名:
                出[x["id"]] = 名[x["slug"]]
    if len(出) < len(名) * 0.8:
        raise RuntimeError("中文名只对上 %d 个" % len(出))
    return 出


def 版本们():
    L = [x["version"] for x in get_json(服 + "tag/game_version") if x["version_type"] == "release"]
    if len(L) < 40:
        raise RuntimeError("游戏版本只有 %d 个" % len(L))
    return L


def 加载器():
    """自己组整合包时要写明加载器的版本。{fabric: 版本, quilt: 版本, neoforge: {游戏版本: 版本}, forge: {游戏版本: 版本}}"""
    出 = {"fabric": next(x["version"] for x in get_json("https://meta.fabricmc.net/v2/versions/loader") if x.get("stable"))}
    出["quilt"] = next(x["version"] for x in get_json("https://meta.quiltmc.org/v3/versions/loader") if "beta" not in x["version"])
    新 = {}
    for v in get_json("https://maven.neoforged.net/api/maven/versions/releases/net/neoforged/neoforge")["versions"]:      # 旧的排前面
        m = re.match(r"(\d+)\.(\d+)\.(\d+)(?:\.\d+)?(-beta)?$", v)
        if not m:
            continue
        a, b, c = m.group(1), m.group(2), m.group(3)
        游 = "%s.%s%s" % (a, b, "" if c == "0" else "." + c) if int(a) >= 26 else "1.%s%s" % (a, "" if b == "0" else "." + b)
        if not m.group(4) or 新.get(游, "-beta").endswith("-beta"):              # 有正式版就不用测试版
            新[游] = v
    出["neoforge"] = 新
    旧 = {}
    for k, v in get_json("https://files.minecraftforge.net/net/minecraftforge/forge/promotions_slim.json")["promos"].items():
        游, 种 = k.rsplit("-", 1)
        if 种 == "recommended" or 游 not in 旧:
            旧[游] = v
    出["forge"] = 旧
    return 出


def 启动器():
    """启动器的安装档，直接下载。[名字, 说明, {win, mac}]"""
    u = get_json("https://launcher-files.modrinth.com/updates.json")
    P = lambda k, 尾: next((x for x in (u["platforms"].get(k) or {}).get("install_urls", []) if x.endswith(尾)), "")
    L = [["Modrinth App", "官方的，最简单，网页上按一下就自动装", {"win": P("windows-x86_64", ".exe"), "mac": P("darwin-aarch64", ".dmg")}, u.get("version", "")]]
    r = get_json("https://api.github.com/repos/PrismLauncher/PrismLauncher/releases/latest", 钥())
    找 = lambda 式: next((a["browser_download_url"] for a in r["assets"] if re.search(式, a["name"])), "")
    L.append(["Prism Launcher", "开源，有中文，可以同时装很多个整合包", {"win": 找(r"Windows-MSVC-Setup-[\d.]+\.exe$"), "mac": 找(r"macOS-[\d.]+\.dmg$")}, r["tag_name"]])
    return [x for x in L if x[2]["win"] and x[2]["mac"]]


def 钥():
    t = os.environ.get("GITHUB_TOKEN")
    return {"Authorization": "Bearer " + t} if t else {}


def 基岩():
    """GitHub 上作者自己发布的手机版附加包。"""
    问 = """query($q:String!,$a:String){search(query:$q,type:REPOSITORY,first:50,after:$a){pageInfo{hasNextPage endCursor} nodes{... on Repository{nameWithOwner name description stargazerCount isArchived licenseInfo{spdxId} owner{avatarUrl(size:96)}
      latestRelease{publishedAt tagName releaseAssets(first:12){nodes{name downloadUrl size downloadCount}}}}}}}"""
    if not 钥():
        raise RuntimeError("没有 GITHUB_TOKEN，手机版附加包用上次的")
    出 = {}
    for 词 in ("topic:minecraft-bedrock-addon", "topic:bedrock-addon", "topic:mcpe-addon", "topic:minecraft-bedrock", "topic:minecraft-addon", "topic:bedrock-edition", "topic:mcpe", "topic:bedrock-resource-pack", "mcaddon in:name,description,readme stars:>3", "minecraft bedrock addon in:name,description stars:>2", "minecraft bedrock texture pack in:name,description stars:>2"):
        后 = None
        for _ in range(3):
            q = urllib.request.Request("https://api.github.com/graphql", json.dumps({"query": 问, "variables": {"q": 词 + " sort:stars", "a": 后}}).encode(), {"User-Agent": UA, "Content-Type": "application/json", **钥()})
            with urllib.request.urlopen(q, timeout=60) as r:
                d = json.load(r)
            if not (d.get("data") or {}).get("search"):
                print("  GitHub：", str(d.get("errors"))[:120]); break
            for x in d["data"]["search"]["nodes"]:
                版 = (x or {}).get("latestRelease") or {}
                档 = [a for a in (版.get("releaseAssets") or {}).get("nodes", []) if re.search(r"\.(mcaddon|mcpack|mcworld|mctemplate)$", a["name"], re.I)]
                if not 档 or 坏字.search(x["name"] + " " + (x["description"] or "")):
                    continue
                档.sort(key=lambda a: (not a["name"].lower().endswith(".mcaddon"), -a["downloadCount"]))
                出[x["nameWithOwner"]] = {"n": re.sub(r"[-_]+", " ", x["name"]).strip(), "r": x["nameWithOwner"], "d": text(x["description"])[:200], "s": x["stargazerCount"], "im": x["owner"]["avatarUrl"], "t": 版["publishedAt"][:10], "v": 版["tagName"][:24],
                                          "dl": sum(a["downloadCount"] for a in 档), "f": [[a["name"], a["downloadUrl"], a["size"]] for a in 档[:6]]}
            页 = d["data"]["search"]["pageInfo"]
            if not 页["hasNextPage"]:
                break
            后 = 页["endCursor"]; time.sleep(0.5)
    if len(出) < 30:
        raise RuntimeError("手机版附加包只有 %d 个" % len(出))
    return sorted(出.values(), key=lambda x: -(x["dl"] + x["s"] * 50))


def run():
    旧, 出, 新 = load("live/mc.json", {}), {}, 0
    for 键, f in (("desc", 热门), ("name", 中文名), ("ver", 版本们), ("load", 加载器), ("app", 启动器), ("be", 基岩)):
        try:
            出[键] = f(); 新 += 1
        except Exception as e:
            print("我的世界", 键, "没抓到，用上次的：", str(e)[:140]); 出[键] = 旧.get(键) or ({} if 键 in ("desc", "load", "name") else [])
    if not 出["ver"]:
        raise RuntimeError("我的世界这次没抓到")
    出["updated"] = now().strftime("%Y-%m-%d %H:%M") if 新 >= 3 else 旧.get("updated", "")
    save("live/mc.json", 出)
    print("我的世界：简介", len(出["desc"]), "，版本", len(出["ver"]), "，手机版附加包", len(出["be"]), "，启动器", [x[0] for x in 出["app"]])


if __name__ == "__main__":
    run()
