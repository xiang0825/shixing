"""抓资料、翻译、做网页。哪一样抓不到就留着上次的，别的照常更新。
python3 scraper/run_all.py          全部（每天早晚各一次）
python3 scraper/run_all.py github   只更新 GitHub 榜和吃瓜（每小时一次）"""
import os, sys, traceback
import books, build, games, gear, github_rank, gossip, media, models_rank, parts, pc_price, phone_price, translate

全部 = (("GitHub", github_rank.run), ("吃瓜", gossip.run), ("电脑价格", pc_price.run), ("配件", parts.run), ("手机价格", phone_price.run), ("外设", gear.run), ("影视", media.run), ("游戏", games.run), ("书", books.run), ("本地模型", models_rank.run))


def 主(只抓GitHub=False):
    做的, 坏 = 全部[:2] if 只抓GitHub else 全部, 0
    for 名, 做 in 做的:
        try:
            做()
        except Exception:
            坏 += 1
            print("【%s】这次没更新，网页继续用上次的资料" % 名)
            traceback.print_exc()
    try:
        translate.run()
    except Exception:
        traceback.print_exc()
    build.run()
    return 坏 < len(做的)          # 一样都没抓到＝没有新东西


if __name__ == "__main__":
    有新的 = 主(sys.argv[1:] == ["github"])
    if os.environ.get("GITHUB_OUTPUT"):       # 告诉后面的步骤：没有新东西就不用发布，网页停在上一次好的
        with open(os.environ["GITHUB_OUTPUT"], "a") as f:
            f.write("fresh=%s\n" % ("true" if 有新的 else "false"))
