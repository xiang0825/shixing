"""抓资料、翻译、做网页。哪一样抓不到就留着上次的，别的照常更新。
python3 scraper/run_all.py          全部（每天早晚各一次）
python3 scraper/run_all.py github   只更新 GitHub 榜、吃瓜、热榜、二手（每小时一次）
python3 scraper/run_all.py 书       只抓一样（名字看下面那张表）"""
import datetime
import concurrent.futures as F, os, shutil, sys, threading, time, traceback
import books, build, cars, cinema, disaster, games, gear, gold, github_rank, gossip, hot, jobs, mc, media, models_rank, papers, parts, parts_region, pc_price, pcshop, phone_price, reads, social, sports, steamsale, tvplat, ucars, used
from common import DATA, load, now, save

补 = {"戏院": "cinema.json", "各平台的剧": "tvplat.json", "地区配件": "parts_region.json", "Steam 折扣": "steam.json", "电脑平台": "pcshop.json", "我的世界": "mc.json", "小红书和 Lemon8": "social.json", "媒体": "papers.json", "漫画小说": "reads.json", "二手车": "ucars.json", "天灾": "disaster.json", "运动": "sports.json", "金价": "gold.json"}

全部 = (("GitHub", github_rank.run), ("吃瓜", gossip.run), ("热榜", hot.run), ("二手", used.run), ("戏院", cinema.run), ("找工作", jobs.run), ("电脑价格", pc_price.run), ("配件", parts.run), ("地区配件", parts_region.run), ("手机价格", phone_price.run), ("外设", gear.run), ("影视", media.run), ("各平台的剧", tvplat.run), ("游戏", games.run), ("Steam 折扣", steamsale.run), ("电脑平台", pcshop.run), ("我的世界", mc.run), ("小红书和 Lemon8", social.run), ("媒体", papers.run), ("漫画小说", reads.run), ("书", books.run), ("本地模型", models_rank.run), ("二手车", ucars.run), ("新车", cars.run), ("天灾", disaster.run), ("运动", sports.run), ("金价", gold.run))


# 同一群里的一个接一个（同一家网站不能同时读），群和群之间一起跑
群 = (("GitHub",), ("吃瓜", "热榜"), ("二手", "找工作"), ("戏院",), ("电脑价格", "配件", "手机价格", "外设", "书"), ("影视", "游戏", "Steam 折扣", "电脑平台", "本地模型"), ("我的世界",), ("小红书和 Lemon8",), ("媒体", "漫画小说"), ("各平台的剧",), ("地区配件",), ("二手车",), ("新车",), ("天灾", "金价"), ("运动",))


最多秒 = int(os.environ.get("GRAB_SECONDS", "1560"))


def 主(只抓=""):
    做的 = (("GitHub", lambda: github_rank.run(False)), 全部[1], ("热榜", lambda: hot.run(False)), 全部[3], ("Steam 折扣", steamsale.run), ("小红书和 Lemon8", lambda: social.run(False)), ("媒体", papers.run), ("天灾", disaster.run), ("运动", lambda: sports.run(False))) if 只抓 == "github" else [a for a in 全部 if a[0] == 只抓] if 只抓 else 全部
    if 只抓 == "github":                      # 每小时那次顺便看：离上次全部抓超过 11 个半小时，就改成全部抓
        t = load("last_full.json", {}).get("t", "") or load("phone.json", {}).get("updated", "")
        if t < (now() - datetime.timedelta(hours=11, minutes=30)).strftime("%Y-%m-%d %H:%M"):
            print("上次全部抓是", t, "，这次改成全部抓"); 做的 = 全部
    if not 做的:
        sys.exit("没有「%s」，可以写：%s" % (只抓, "、".join(a[0] for a in 全部)))
    全抓 = 做的 is 全部
    做的 = tuple(做的) + tuple(a for a in 全部 if a[0] in 补 and a not in 做的 and not os.path.exists(os.path.join(DATA, "live", 补[a[0]])))      # 哪一份还没有过，顺便补上
    表, 坏, 好, 停 = dict(做的), [], [], threading.Event()

    def 一群(名们):
        for 名 in 名们:
            if 名 not in 表:
                continue
            if 停.is_set():
                return
            起 = time.time()
            try:
                表[名](); 好.append(名)
                print("【%s】好了，%d 秒" % (名, time.time() - 起), flush=True)
            except Exception:
                坏.append(名)
                print("【%s】这次没更新，网页继续用上次的资料\n%s" % (名, traceback.format_exc()), flush=True)
    p = F.ThreadPoolExecutor(len(群))
    活 = {p.submit(一群, g): g for g in 群}
    没完 = F.wait(活, timeout=最多秒).not_done                      # 有一样特别慢也不拖住全部：到时间就先发布别的
    p.shutdown(wait=False)
    停.set()
    if 没完:
        F.wait(没完, timeout=8)                                     # 刚好在写档的让它写完
    坏 = [a for a in 表 if a not in list(好)]                           # 失败的和没等完的都算
    if 没完:
        print("到时间了，这几样留着上次的：", "、".join(坏), flush=True)
    if 全抓 and len(坏) < 5:                      # 坏太多多半是网络的问题，不算抓过，下一小时再来
        save("last_full.json", {"t": now().strftime("%Y-%m-%d %H:%M"), "bad": 坏})
    if 全抓:                                       # 仓库里留一份备份，七天换一次（天天换仓库会太大）
        日 = load("keep/when.json", {})
        for f in ("cinema", "mc", "parts_region", "pcshop", "social", "steam", "tvplat", "gossip", "papers", "reads", "ucars", "sports", "races", "gold"):
            新的 = os.path.join(DATA, "live", f + ".json")
            if os.path.exists(新的) and 日.get(f, "") < (now() - datetime.timedelta(days=7)).strftime("%Y-%m-%d"):
                shutil.copy(新的, os.path.join(DATA, "keep", f + ".json")); 日[f] = now().strftime("%Y-%m-%d")
        save("keep/when.json", 日)
    if not os.environ.get("NO_BUILD"):              # 自动流程里先拿最新的翻译，再另外合成
        build.run()
    return len(坏) < len(做的), 全抓          # 一样都没抓到＝没有新东西


if __name__ == "__main__":
    try:
        有新的, 全抓的 = 主((sys.argv[1:] or [""])[0])
        if os.environ.get("GITHUB_OUTPUT"):       # 告诉后面的步骤：没有新东西就不用发布，网页停在上一次好的
            with open(os.environ["GITHUB_OUTPUT"], "a") as f:
                f.write("fresh=%s\nfull=%s\n" % ("true" if 有新的 else "false", "true" if 全抓的 else "false"))
        码 = 0
    except SystemExit as e:
        print(e.code); 码 = 1
    except BaseException:
        traceback.print_exc(); 码 = 1
    sys.stdout.flush(); sys.stderr.flush(); os._exit(码)            # 还没跑完的那几样直接停掉，不等
