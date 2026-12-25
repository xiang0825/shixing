"""一次抓完全部；哪一样抓不到就留着上次的，别的照常更新。"""
import sys, traceback
import build, github_rank, media, models_rank, pc_price, phone_price, translate

坏 = 0
for 名, 做 in (("GitHub", github_rank.run), ("电脑价格", pc_price.run), ("手机价格", phone_price.run), ("影视", media.run), ("本地模型", models_rank.run)):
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
sys.exit(1 if 坏 == 5 else 0)
