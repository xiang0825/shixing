# 拾星

自动更新的手机网页：<https://xiang0825.github.io/shixing/>

- **GitHub**：今天、本周、本月涨星最多，总星榜，今年和本月新出的，各分类
- **电脑、手机**：马来西亚价钱，算出每个用途、每个价位最值的，记着降价；电脑配件、自己组、按预算或需求帮你配
- **影视**：新番几点更新、动漫热门和高分、Netflix 马来西亚前 10、最近更新的剧；只放正版平台的链接
- **模型**：自己的电脑跑得动哪些本地 AI

## 怎么更新
- `.github/workflows/update.yml` 自动更新：GitHub 榜每小时一次，其他每天早上 7:20 和晚上 7:20（马来西亚时间）各一次；也可以在 Actions 页面手动点。
- 抓资料的程序在 `scraper/`，只用 Python 自带的库：`python3 scraper/run_all.py`。哪一家抓不到，就留着上次的资料。
- 网页在 `site/`，双击 `site/index.html` 也能看。样子的规矩在 `DESIGN.md`。

## 资料来源
GitHub、NB Plaza、Ideal Tech、Brightstar、DirectD、Apple、AniList、Bangumi、Netflix Top 10、TVmaze（CC BY-SA）、Wikidata、Hugging Face、Tom's Hardware。
价钱、分数、帧数只供参考，以各家网站为准。
