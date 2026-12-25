# 拾星

自动更新的手机网页：<https://xiang0825.github.io/shixing/>

- **热榜**：总结每一区最热的，跟着你的地区换（马来西亚、新加坡、台湾、香港、美国等 14 个地区）
- **吃瓜**：Google 热搜、X、YouTube、TikTok／Facebook／Instagram 的公开贴文、明星、新闻、社会案件、奇闻、国际。中国平台的默认不显示，在「关于」里可以打开
- **GitHub**：今天、本周、本月、总榜、新出的、41 个分类、20 种语言、找项目；往下滑会直接向 GitHub 官方接着读，没有上限
- **看**：戏院（马来西亚全部戏院今天的场次，按你的位置排）、电影、动漫、电视剧、漫画、小说、书、音乐、视频；只放正版平台的链接
- **玩**：电脑和手机游戏榜、免费领、打折、历年得奖
- **买**：电脑、配件、外设、手机、手机配件、二手市场；说需求或预算就帮你配电脑，也能自己组（马来西亚、菲律宾、印度用当地店家的价钱），还能「看成品」：照选好的零件拼一台可以转着看的立体电脑
- **工作**：全世界的职缺，可以只看附近的；不给程序读的求职网站改成带着地区和关键字直接打开

每一区都有「选平台」，分好类，点进去就看那个平台的内容。

## 哪些不抓
Facebook、Instagram、TikTok、LinkedIn、Mudah、Carousell、JobStreet、Indeed、小红书、Kinokuniya 不准或挡掉程序读取，这里不绕过：只放 Google 新闻收录的公开贴文，或者直接带你到他们的搜索页。
抓取一律用自己的名字（shixing/1.0），冒充浏览器反而会被挡。

## 怎么更新
热榜、吃瓜、GitHub 和二手每小时一次，其他每天早上 7:20 和晚上 7:20（马来西亚时间）。也可以在 Actions 页面手动点，填「书」「找工作」这类名字就只抓一样。
变得很快的资料（热榜、GitHub、职缺、二手）放在 `data/live/`，存在 Actions 的缓存里，不进仓库。
抓资料的程序在 `scraper/`，只用 Python 自带的库：`python3 scraper/run_all.py`。哪一家抓不到，就留着上次的资料。
网页在 `site/`。想在电脑上直接看，先跑 `python3 scraper/build.py` 合成资料，再双击 `site/index.html`。样子的规矩在 `DESIGN.md`。

## 翻译和定时
更新跑完会叫 `translate.yml`：四台机器同时用 Hy-MT3 1.8B（Apache 2.0）翻译，翻好再发布一次。
GitHub 自己的定时常常不来，所以每次更新完会叫 `tick.yml` 倒数 55 分钟再来一次（environment「hourly」的等待时间，不占机器）。

## 看成品
源码在 `3d/look.js`，用 esbuild 跟 three.js（MIT）打包成 `site/look.js`：
`esbuild 3d/look.js --bundle --minify --format=esm --target=es2020 --outfile=site/look.js`（`three` 要在 node_modules 里）。

## 资料来源
见网页右上角的「关于」。价钱、分数、帧数只供参考，以各家网站为准。
