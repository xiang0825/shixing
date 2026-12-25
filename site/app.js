/* 拾星：资料在 data.js（window.D），这里只负责画出来。所有外来文字都用 textContent 放进去，不当网页代码执行。 */
(function () {
  "use strict";
  var D = window.D || {}, main = document.getElementById("main"), pills = document.getElementById("pills"), nav = document.getElementById("nav");
  var 图标 = {
    gh: "M5 20v-7M12 20V4M19 20v-11", pc: "M4 5h16v11H4zM9 20h6M12 16v4",
    ph: "M7 3h10v18H7zM11 18h2", tv: "M4 6h16v12H4zM10 9.5v5l4.5-2.5z",
    ai: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4", me: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8v.01"
  };
  var 区 = [["gh", "GitHub"], ["pc", "电脑"], ["ph", "手机"], ["tv", "影视"], ["ai", "模型"]];
  var 存 = { get: function (k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };

  function el(t, a) {
    var e = document.createElement(t), i, k;
    for (k in a || {}) {
      if (k === "class") e.className = a[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), a[k]);
      else if (a[k] !== null && a[k] !== undefined && (a[k] !== false || k.slice(0, 5) === "aria-")) e.setAttribute(k, a[k]);
    }
    for (i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false || c === "") continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x) e.appendChild(typeof x === "string" ? document.createTextNode(x) : x); });
      else e.appendChild(typeof c === "object" ? c : document.createTextNode(String(c)));
    }
    return e;
  }
  function svg(d) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.appendChild(p); return s;
  }
  function 外(u) { return /^https:\/\//.test(u || "") ? u : "#"; }               // 只放 https 的外链
  function 万(n) { return n >= 1e4 ? (n / 1e4).toFixed(n >= 1e6 ? 0 : 1).replace(/\.0$/, "") + " 万" : n.toLocaleString("en") + " "; }
  function rm(n) { return "RM " + n.toLocaleString("en"); }
  function 量(n) { return n >= 1000 ? (n / 1000).toFixed(n % 1000 ? 1 : 0) + "TB" : n + "GB"; }
  function 几天前(d) { var n = Math.floor((Date.now() - new Date(d + "T00:00:00+08:00")) / 864e5); return n <= 0 ? "今天" : n + " 天前"; }

  /* ---------- 一次先画 30 条，多的点「再看」 ---------- */
  function 列(items, 画, 每次) {
    var ul = el("ol", { class: "list" }), box = el("div"), n = 0, 步 = 每次 || 30;
    if (!items.length) return el("p", { class: "empty" }, "没有符合的，换个条件试试。");
    var b = el("button", { class: "more", type: "button", onclick: 加 });
    function 加() {
      items.slice(n, n + 步).forEach(function (x, i) { ul.appendChild(el("li", {}, 画(x, n + i))); });
      n += 步; b.textContent = "再看 " + Math.min(步, items.length - n) + " 个（还有 " + (items.length - n) + "）"; b.hidden = n >= items.length;
      b.style.display = b.hidden ? "none" : "";
    }
    加(); box.appendChild(ul); box.appendChild(b); return box;
  }

  /* ---------- GitHub ---------- */
  var gh = D.gh || { lists: {}, repos: {}, cats: [] };
  var 榜名 = [["daily", "今天", "今天涨星最多的项目"], ["weekly", "本周", "这个星期涨星最多的项目"], ["monthly", "本月", "这个月涨星最多的项目"],
    ["top", "总星榜", "所有项目里星最多的 100 个"], ["new_year", "今年新出", "今年才建、现在星最多的"], ["new_month", "本月新出", "这个月才建、现在星最多的"]]
    .concat((gh.cats || []).map(function (c) { return ["t_" + c[0], c[1], c[1] + "：最近三个月还在更新、星最多的"]; }));
  var 期 = { daily: "今天", weekly: "本周", monthly: "本月", top: "比昨天" };

  function 项目(k) {
    return function (x, i) {
      var r = gh.repos[x[0]] || {}, s = x[0].split("/");
      return el("a", { class: "row", href: "https://github.com/" + encodeURI(x[0]), target: "_blank", rel: "noopener" },
        el("span", { class: "rank" + (i < 3 ? " t" : "") }, i + 1),
        el("span", { class: "mid" },
          el("span", { class: "name" }, s[1], " ", el("small", {}, s[0])),
          r.d && el("p", { class: "desc" }, r.d),
          el("span", { class: "meta" }, r.l && el("span", {}, r.l), x[1] ? el("span", {}, "总共 " + 万(r.s) + "星") : null, r.k && r.k !== "NOASSERTION" ? el("span", {}, r.k) : null, /^new/.test(k) && r.c ? el("span", {}, r.c.slice(5).replace("-", "月") + "日建") : null)),
        el("span", { class: "end" }, x[1] > 0 ? [el("span", { class: "num hot" }, "+" + x[1].toLocaleString("en")), el("br"), el("span", { class: "sub" }, 期[k] || "新增")]
          : [el("span", { class: "num" }, 万(r.s || 0).trim()), el("br"), el("span", { class: "sub" }, "星")]));
    };
  }
  function 画GitHub(sub) {
    var b = 榜名.filter(function (x) { return x[0] === sub; })[0] || 榜名[0], k = b[0], 有中文 = gh.lists[k + "_zh"], out = [el("h1", {}, b[2])];
    var 中 = 有中文 && 存.get("zh", "") === "1", L = (中 ? 有中文 : gh.lists[k]) || [];
    out.push(el("p", { class: "lead" }, "点一下打开项目。每小时更新，上次：" + (gh.updated || "—") + "（马来西亚时间）"));
    if (有中文) out.push(el("div", { class: "seg" }, [["", "全部语言"], ["1", "中文项目"]].map(function (o) {
      return el("button", { class: "pill", type: "button", "aria-pressed": (中 ? "1" : "") === o[0], onclick: function () { 存.set("zh", o[0]); 画(); } }, o[1]);
    })));
    if (/^(daily|weekly|monthly)$/.test(k)) L = L.slice().sort(function (a, b) { return b[1] - a[1]; });
    out.push(列(L, 项目(k), 30));
    return out;
  }

  /* ---------- 电脑 ---------- */
  var pc = D.pc || { list: [], best: {} }, 号 = {};
  (pc.list || []).forEach(function (x) { 号[x.id] = x; });
  var 电脑分 = [["best", "最值得买"], ["pick", "帮我配"], ["diy", "自己组"], ["parts", "配件"], ["drop", "降价"], ["game", "游戏本"], ["lap", "办公本"], ["desk", "台式机"], ["all", "全部"]];
  function 图(x) {
    var 空 = function () { return el("span", { class: "thumb none" }, svg(图标.pc)); };
    if (!x.im) return 空();
    var i = el("img", { class: "thumb", src: 外(x.im), alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer", width: 64, height: 52 });
    i.addEventListener("error", function () { i.replaceWith(空()); }); return i;
  }
  function 配置(x) {
    return [x.cpu, x.gpu, x.ram && x.ram + "GB 内存", x.ssd && 量(x.ssd) + (x.br ? " 容量" : " 硬盘")].filter(Boolean).map(function (t) { return el("span", { class: "tag" }, t); });
  }
  function 电脑行(x, 牌, 坏) {
    var 省 = x.o ? x.o - x.p : 0, 变 = x.b ? x.p - x.b : 0;
    return el("a", { class: "row", href: 外(x.u), target: "_blank", rel: "noopener" }, 图(x),
      el("span", { class: "mid" }, el("span", { class: "name" }, x.n),
        el("span", { class: "buy" }, el("span", { class: "num price" }, rm(x.p)), x["起"] ? el("span", { class: "sub" }, "起") : null,
          省 ? el("span", { class: "sub was" }, rm(x.o)) : null, 省 ? el("span", { class: "sub" }, "标价省 " + rm(省)) : null),
        牌 && el("span", { class: "why" }, el("span", { class: "tag " + (坏 ? "warn" : "good") }, 牌)),
        el("span", { class: "meta" }, 配置(x)),
        el("span", { class: "meta" }, el("span", {}, x.s), x.x ? el("span", { class: "tag warn" }, "缺货") : null, x.pre ? el("span", { class: "tag warn" }, "预购，要等") : null, x.used ? el("span", { class: "tag" }, "二手") : null,
          变 ? el("span", { class: 变 < 0 ? "down" : "up" }, (变 < 0 ? "降了 " : "涨了 ") + rm(Math.abs(变)) + " · " + 几天前(x.bd)) : null,
          x.alt && x.alt[0] < x.p ? el("span", { class: "down" }, x.alt[1] + " 更便宜：" + rm(x.alt[0])) : null)));
  }
  function 组(标题, 说明, 键, 牌, 坏) {
    var L = (pc.best[键] || []).filter(function (a) { return 号[a[0]]; });
    if (!L.length) return null;
    return el("section", {}, el("h2", {}, 标题), el("p", { class: "lead" }, 说明), 列(L, function (a) { return 电脑行(号[a[0]], 牌 && 牌(a), 坏); }, 6));
  }
  function 选单(态, 键, 说, o, 变) {
    return el("select", { "aria-label": 说, onchange: function (e) { 态[键] = e.target.value; 变(); } }, o.map(function (x) { var p = el("option", { value: x[0] }, x[1]); p.selected = 态[键] === x[0]; return p; }));
  }
  /* 找＋价钱＋排序，电脑和手机共用 */
  function 找页(L, 态, 提示, 价档, 画行, 多选, 单位) {
    if (态.牌 && (!多选 || 多选.indexOf(态.牌) < 0)) 态.牌 = "";        // 换到没有这个牌子的分榜，别留着看不见的条件
    var 数 = el("p", { class: "lead", role: "status" }), 盒 = el("div");
    function 重画() {
      var q = 态.q.toLowerCase().split(/\s+/).filter(Boolean), 段 = 态.价.split("-");
      var R = L.filter(function (x) {
        var 字 = [x.n, x.br, x.cpu, x.gpu, x.ram && x.ram + "gb", x.ssd && 量(x.ssd), x.s].join(" ").toLowerCase();
        return q.every(function (w) { return 字.indexOf(w) >= 0; }) && (!态.价 || (x.p >= +段[0] && x.p < +段[1])) && (!态.牌 || x.br === 态.牌);
      });
      R.sort(态.排 === "-p" ? function (a, b) { return b.p - a.p; } : function (a, b) { return a.p - b.p; });
      数.textContent = "找到 " + R.length + " " + 单位; 盒.textContent = ""; 盒.appendChild(列(R, function (x) { return 画行(x); }));
    }
    var 框 = el("input", { type: "search", placeholder: 提示, "aria-label": "找" + 单位, oninput: function (e) { 态.q = e.target.value; 重画(); } }); 框.value = 态.q;
    重画();
    return [el("div", { class: "tools" }, 框, 多选 && 选单(态, "牌", "牌子", [["", "所有牌子"]].concat(多选.map(function (b) { return [b, b]; })), 重画),
      选单(态, "价", "价钱", [["", "所有价钱"]].concat(价档), 重画), 选单(态, "排", "排序", [["p", "便宜先"], ["-p", "贵的先"]], 重画)), 数, 盒];
  }
  function 降价排(L) {
    function 真(x) { return x.b && x.p < x.b ? (x.b - x.p) / x.b : 0; }
    function 标(x) { return x.o > x.p ? (x.o - x.p) / x.o : 0; }
    return L.filter(function (x) { return !x.x && !(x.b && x.p > x.b) && (真(x) || 标(x)); }).sort(function (a, b) { return (真(b) > 0) - (真(a) > 0) || 真(b) - 真(a) || 标(b) - 标(a); });
  }
  function 降价说明() { return el("p", { class: "card note" }, "「降了」是这个网站自己每天记录比出来的，最可信。「标价省」是店家自己写的原价，可能写高了，参考就好。"); }
  function 价头(d) { return el("p", { class: "lead" }, "马来西亚令吉。价钱来自 " + Object.keys(d.shops || {}).join("、") + "，更新：" + (d.updated || "—") + "。买之前点进去再确认一次。"); }

  var 找电脑 = { q: "", 价: "", 排: "p" };
  /* 配件和组装：资料和程序另外一份，打开这几页才下载，不拖慢别的页 */
  var 载过 = 0;
  function 载(完) {
    if (window.PARTS && window.拾星组装) return true;
    if (!载过) {
      载过 = 1; var 剩 = 2, 坏 = false;
      ["parts.js", "build.js"].forEach(function (f) {
        var s = document.createElement("script"); s.src = f;
        s.onload = function () { if (!--剩 && !坏) 完(); };
        s.onerror = function () { 坏 = true; 载过 = 0; main.textContent = ""; main.appendChild(el("p", { class: "empty" }, "配件资料没读到，检查一下网络，再点一次。")); };
        document.head.appendChild(s);
      });
    }
    return false;
  }
  window.拾星 = { el: el, svg: svg, 图标: 图标, 列: 列, 外: 外, rm: rm, 量: 量, 图: 图, 电脑行: 电脑行, 选单: 选单, 存: 存, 几天前: 几天前, 价头: 价头, 画: function () { 画(); }, pc: function () { return pc.list; } };
  function 画电脑(k, 三) {
    if (k === "pick" || k === "diy" || k === "parts") return 载(function () { if (/^#\/pc\/(pick|diy|parts)/.test(location.hash)) 画(); }) ? window.拾星组装[k](三) : [el("p", { class: "empty" }, "正在读配件资料…")];
    var 头 = 价头(pc);
    if (k === "best") return [el("h1", {}, "现在买什么电脑最值"), 头,
      组("打游戏的台式机", "按「每 RM1,000 买到多少帧」排，越前面越划算；每种显卡只留最便宜的一台。帧数是 1080p 最高画质、多款游戏的平均。", "gamepc", function (a) { return "约 " + a[2] + " 帧 · 每千元 " + a[1] + " 帧"; }),
      组("游戏笔记本", "每一档显卡里最便宜、内存 16GB 起的一台。多花不到 5% 就能上一档的，直接推上一档。", "gamelap", function (a) { return a[1] + " 里最便宜"; }),
      组("读书办公的笔记本", "16GB 内存、512GB 硬盘起，处理器不旧，从最便宜的排起。", "office"),
      组("办公台式机", "同样 16GB＋512GB 起，接屏幕就能用（写着 All-in-One 的自带屏幕）。", "officepc"),
      组("苹果电脑", "官网最低配的价钱。", "mac"),
      组("便宜，可是别买", "价钱低，处理器太旧或内存太小，开几个网页就慢。多加几百块差很多。", "avoid", function () { return "会慢"; }, true)];
    var L = pc.list, 名 = 电脑分.filter(function (x) { return x[0] === k; })[0][1];
    if (k === "drop") return [el("h1", {}, "降价的电脑"), 头, 降价说明(), 列(降价排(L), function (x) { return 电脑行(x); })];
    if (k === "game") L = L.filter(function (x) { return x.k === "本" && /RTX|RX/.test(x.gpu || ""); });
    if (k === "lap") L = L.filter(function (x) { return x.k === "本" && !/RTX|RX/.test(x.gpu || ""); });
    if (k === "desk") L = L.filter(function (x) { return x.k === "机"; });
    return [el("h1", {}, 名 === "全部" ? "全部电脑" : 名), 头].concat(找页(L, 找电脑, "找：asus、rtx 5060、16gb…",
      [["0-3000", "RM 3,000 以下"], ["3000-5000", "3,000～5,000"], ["5000-8000", "5,000～8,000"], ["8000-999999", "8,000 以上"]], 电脑行, null, "台"));
  }

  /* ---------- 手机 ---------- */
  var ph = D.ph || { list: [], best: [], brands: [] }, 机 = {};
  (ph.list || []).forEach(function (x) { 机[x.id] = x; });
  var 手机分 = [["best", "各价位最值"], ["drop", "降价"], ["iphone", "iPhone"], ["android", "安卓"], ["all", "全部"]], 找手机 = { q: "", 价: "", 排: "p", 牌: "" };
  function 画手机(k) {
    var 头 = 价头(ph), 档 = [["0-800", "RM 800 以下"], ["800-1500", "800～1,500"], ["1500-3000", "1,500～3,000"], ["3000-99999", "3,000 以上"]];
    if (k === "best") return [el("h1", {}, "各个价位买哪台手机"), 头, el("p", { class: "lead" }, "只看全新、有货、256GB 容量起、内存 8GB 起的（一千以下放宽到 128GB、4GB），从最便宜的排。处理器和拍照好不好这里比不出来，看中了再去查评测。")].concat(ph.best.map(function (b) {
      var L = b[2].map(function (i) { return 机[i]; }).filter(Boolean);
      return L.length ? el("section", {}, el("h2", {}, b[1] > 9e4 ? "RM " + b[0].toLocaleString("en") + " 以上" : b[0] ? "RM " + b[0].toLocaleString("en") + "～" + b[1].toLocaleString("en") : "RM " + b[1].toLocaleString("en") + " 以下"), 列(L, function (x) { return 电脑行(x); }, 6)) : null;
    }));
    if (k === "drop") return [el("h1", {}, "降价的手机"), 头, 降价说明(), 列(降价排(ph.list), function (x) { return 电脑行(x); })];
    var L = ph.list.filter(function (x) { return k === "all" || (x.br === "iPhone") === (k === "iphone"); });
    return [el("h1", {}, k === "all" ? "全部手机" : k === "iphone" ? "iPhone" : "安卓手机"), 头].concat(找页(L, 找手机, "找：galaxy s26、512gb…", 档, 电脑行, k === "iphone" ? null : ph.brands.filter(function (b) { return k === "all" || b !== "iPhone"; }), "台"));
  }

  /* ---------- 影视 ---------- */
  var tv = D.tv || { items: {}, lists: {}, times: {} };
  var 影分 = [["week", "新番表"], ["anime_hot", "动漫热门"], ["anime_now", "本季新番"], ["anime_top", "动漫高分"], ["anime_movie", "动画电影"], ["film", "电影"], ["drama", "电视剧"]];
  function 影行(id, 多) {
    var x = tv.items[id]; if (!x) return el("div", { class: "row" }, "资料缺了");
    多 = 多 || {};
    var 图 = x.im ? el("img", { class: "poster", src: 外(x.im), alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer", width: 56, height: 80 }) : null;
    if (图) 图.addEventListener("error", function () { 图.replaceWith(el("span", { class: "poster none" }, svg(图标.tv))); });
    var 台 = (x.w || []).slice();
    // Muse Asia 是官方授权给东南亚的免费 YouTube 频道；没有现成免费来源的，给一个去频道里找的按钮
    if (id.charAt(0) === "a" && x.en && !台.some(function (a) { return a[0] === "YouTube"; })) 台.push(["Muse 频道找", "https://www.youtube.com/@MuseAsia/search?query=" + encodeURIComponent(x.en.replace(/\s*(Season \d+|\d+(st|nd|rd|th) Season|Part \d+).*$/i, "")), 0]);
    var 整 = !台.length, 去 = { href: 外(x.u), target: "_blank", rel: "noopener" };      // 没有平台按钮的，整行都点得到
    return el(整 ? "a" : "div", 整 ? { class: "row", href: 去.href, target: 去.target, rel: 去.rel } : { class: "row" }, 多.名次 ? el("span", { class: "rank" + (多.名次 < 4 ? " t" : "") }, 多.名次) : null, 图,
      el("div", { class: "mid" }, 整 ? el("span", { class: "name" }, x.n) : el("a", { class: "name", href: 去.href, target: 去.target, rel: 去.rel }, x.n), x.o ? el("div", { class: "orig" }, x.o) : null,
        el("div", { class: "meta" }, 多.牌 ? el("span", { class: "tag good" }, 多.牌) : null, x.s ? el("span", { class: "score" }, x.s.toFixed(1) + " 分") : null, x.y ? el("span", {}, x.y) : null, x.season > 1 ? el("span", {}, "第 " + x.season + " 季") : null,
          x.ep ? el("span", {}, "共 " + x.ep + " 集") : null, x.ch ? el("span", {}, x.ch) : null, x.e ? el("span", {}, "更到" + x.e) : null, x.pr ? el("span", {}, (x.rent ? "租 " : "买 ") + x.pr) : null, (x.g || []).length ? el("span", {}, x.g.join(" · ")) : null),
        台.length ? el("div", { class: "watch" }, 台.map(function (a) { return el("a", { class: "go" + (a[2] ? " free" : ""), href: 外(a[1]), target: "_blank", rel: "noopener", "aria-label": x.n + "，去 " + a[0] + " 看" }, a[0] + (a[2] ? " 免费" : "")); })) : null));
  }
  function 免费键() {
    var 开 = 存.get("free", "") === "1";
    return [开, el("div", { class: "seg" }, [["", "全部"], ["1", "免费能看的"]].map(function (o) {
      return el("button", { class: "pill", type: "button", "aria-pressed": (开 ? "1" : "") === o[0], onclick: function () { 存.set("free", o[0]); 画(); } }, o[1]);
    }))];
  }
  function 有免费(id) { var x = tv.items[id]; return x && (x.w || []).some(function (a) { return a[2]; }); }
  function 榜块(标题, 说明, 键, 牌, 每) {
    var L = tv.lists[键] || []; if (!L.length) return null;
    return el("section", {}, el("h2", {}, 标题), el("p", { class: "lead" }, 说明), 列(L, function (a, i) { return 影行(a[0], { 名次: i + 1, 牌: 牌 && 牌(a) }); }, 每 || 10));
  }
  function 哪里看() {      // 想看的片不在榜上：用 Google 查，它会列出当地哪些正版平台有（JustWatch 在马来西亚打不开）
    var 框 = el("input", { type: "search", placeholder: "想看哪部？查哪个平台有", "aria-label": "片名" });
    return el("form", { class: "tools", onsubmit: function (e) {
      e.preventDefault(); var q = 框.value.trim(); if (q) window.open("https://www.google.com/search?q=" + encodeURIComponent(q + " where to watch Malaysia"), "_blank", "noopener");
    } }, 框, el("button", { class: "pill big", type: "submit" }, "去查"));
  }
  var 哪天 = 0, 剧种 = "";
  function 画影视(k) {
    var 免 = 免费键(), 时 = tv.times || {}, 周日 = "日一二三四五六";
    if (k === "week") {
      var 零 = new Date(); 零.setHours(0, 0, 0, 0);
      var 天 = [0, 1, 2, 3, 4, 5, 6].map(function (n) { var d = new Date(零); d.setDate(d.getDate() + n); return d; });
      var 选 = el("div", { class: "seg days", role: "group", "aria-label": "哪一天" }, 天.map(function (d, n) {
        return el("button", { class: "pill", type: "button", "aria-pressed": n === 哪天, onclick: function () { 哪天 = n; 画(); } }, n === 0 ? "今天" : n === 1 ? "明天" : "周" + 周日[d.getDay()]);
      }));
      var 起 = 天[哪天].getTime() / 1000, 现 = Date.now() / 1000;
      var L = (tv.lists.anime_week || []).filter(function (a) { return a[1] >= 起 && a[1] < 起 + 86400 && (!免[0] || 有免费(a[0])); });
      return [el("h1", {}, "新番什么时候更新"), el("p", { class: "lead" }, "时间是日本首播换成你手机的时间，各平台上架可能晚一点。写着免费的平台，有些集数还是要会员。「Muse 频道找」是官方免费的 YouTube 频道，不一定每部都有。"), 选, 免[1],
        L.length ? 列(L, function (a) { var d = new Date(a[1] * 1000); return 影行(a[0], { 牌: ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) + " 第 " + a[2] + " 集" + (a[1] < 现 ? " 已播" : "") }); }, 40) : el("p", { class: "empty" }, "这一天没有，换一天看看。")];
    }
    if (k.slice(0, 5) === "anime") {
      var 说 = { anime_hot: ["最近最多人看的动漫", "按这几天的热度排。"], anime_now: ["本季新番", "这一季开播的，按追的人数排。"], anime_top: ["评分最高的动漫", "只算很多人看过的，适合补番。"], anime_movie: ["评分最高的动画电影", "一部看完，不用追。"] }[k];
      var M = (tv.lists[k] || []).filter(function (a) { return !免[0] || 有免费(a[0]); });
      return [el("h1", {}, 说[0]), el("p", { class: "lead" }, 说[1] + "分数是 AniList 的（满分 10）。写着免费的平台，有些集数还是要会员；每个国家能看的也不一样。「Muse 频道找」是官方免费的 YouTube 频道，不一定每部都有。更新：" + (时["动漫"] || "—")), 免[1], 列(M, function (a, i) { return 影行(a[0], { 名次: i + 1 }); }, 30)];
    }
    if (k === "film") return [el("h1", {}, "现在大家在看什么电影"), el("p", { class: "lead" }, "点片名或按钮，去正版平台看。"), 哪里看(),
      榜块("Netflix 马来西亚前 10", "Netflix 官方公布，" + tv.nf_week + " 那一周。", "nf_my_film", function (a) { return a[1] > 1 ? "上榜 " + a[1] + " 周" : "新上榜"; }),
      榜块("Apple 马来西亚最多人买和租", "Apple TV 的电影店，不用月费，一部一部付。", "film_apple", null, 10),
      榜块("Netflix 全球最多人看", "同一周，全世界加起来。", "nf_film", function (a) { return "看了 " + 万(a[2]) + "次"; })];
    var 种 = ["", "韩剧", "华语", "欧美", "日剧", "其他"], N = (tv.lists.tv_new || []).filter(function (a) { return !剧种 || tv.items[a[0]].la === 剧种; });
    return [el("h1", {}, "现在大家在追什么剧"), el("p", { class: "lead" }, "点剧名或按钮，去正版平台看。"), 哪里看(),
      榜块("Netflix 马来西亚前 10", "Netflix 官方公布，" + tv.nf_week + " 那一周。", "nf_my_tv", function (a) { return a[1] > 1 ? "上榜 " + a[1] + " 周" : "新上榜"; }),
      el("section", {}, el("h2", {}, "最近七天有更新的剧"), el("p", { class: "lead" }, "按关注的人数排。灰字写着在哪个台或平台播。更新：" + (时["电视剧"] || "—")),
        el("div", { class: "seg" }, 种.map(function (z) { return el("button", { class: "pill", type: "button", "aria-pressed": z === 剧种, onclick: function () { 剧种 = z; 画(); } }, z || "全部"); })),
        列(N, function (a, i) { return 影行(a[0], { 名次: i + 1 }); }, 15)),
      榜块("Netflix 全球最多人看", "同一周，全世界加起来。", "nf_tv", function (a) { return "看了 " + 万(a[2]) + "次"; })];
  }

  /* ---------- 本地模型 ---------- */
  var ai = D.ai || { list: [], picks: [] }, 内存档 = [8, 16, 24, 32, 64];
  function 判(gb, 存量) {
    var 可 = 存量 * 0.72;                                                     // 系统自己要留一些
    return gb <= 可 * 0.65 ? ["跑得动", "good"] : gb <= 可 ? ["勉强，要关别的程序", ""] : ["跑不动", "warn"];
  }
  function 画模型() {
    var m = +存.get("mem", "16");
    var 选 = el("div", { class: "seg", role: "group", "aria-label": "你的电脑内存" }, 内存档.map(function (g) {
      return el("button", { class: "pill", type: "button", "aria-pressed": g === m, onclick: function () { 存.set("mem", g); 画(); } }, g + "GB");
    }));
    var 推 = ai.picks.filter(function (x) { return 判(x.gb, m)[1] !== "warn"; });
    var 全 = 存.get("all", "") === "1", L = ai.list.map(function (x) { return [x, 判(x.gb, m)]; }).filter(function (a) { return 全 || a[1][1] !== "warn"; });
    推.sort(function (a, b) { return (b.top && m === 16 ? 1 : 0) - (a.top && m === 16 ? 1 : 0); });
    return [el("h1", {}, "你的电脑跑得动哪些 AI"), el("p", { class: "lead" }, "先选电脑的内存大小。模型下载后不用上网、不用付钱。"), 选,
      m <= 24 ? el("section", {}, el("h2", {}, "好用的"), el("p", { class: "lead" }, "速度是网上别人在苹果 M1、16GB 上量的，新一点的电脑会快很多。"),
        列(推, function (x) {
          var j = 判(x.gb, m);
          return el("div", { class: "row" }, el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("p", { class: "desc" }, x.w),
            el("span", { class: "meta" }, x.top && m === 16 ? el("span", { class: "tag good" }, "16GB 首选") : null, el("span", { class: "tag " + j[1] }, j[0]))),
            el("span", { class: "end" }, el("span", { class: "num" }, x.gb + " GB"), el("br"), el("span", { class: "sub" }, x.v)));
        })) : null,
      el("section", {}, el("h2", {}, "最近最热的模型"), el("p", { class: "lead" }, "Hugging Face 上这几天最多人下载和点赞的，按热度排。大小是常用的压缩版。更新：" + (ai.updated || "—")),
        el("div", { class: "seg" }, [["", "只看跑得动的"], ["1", "全部"]].map(function (o) {
          return el("button", { class: "pill", type: "button", "aria-pressed": (全 ? "1" : "") === o[0], onclick: function () { 存.set("all", o[0]); 画(); } }, o[1]);
        })),
        列(L, function (a, i) {
          var x = a[0], j = a[1];
          return el("a", { class: "row", href: "https://huggingface.co/" + encodeURI(x.n), target: "_blank", rel: "noopener" }, el("span", { class: "rank" + (i < 3 ? " t" : "") }, i + 1),
            el("span", { class: "mid" }, el("span", { class: "name" }, x.a), el("span", { class: "meta" }, el("span", { class: "tag " + j[1] }, j[0]), x.see ? el("span", {}, "看得懂图片") : null, el("span", {}, 万(x.dl) + "次下载"))),
            el("span", { class: "end" }, el("span", { class: "num" }, x.gb + " GB"), el("br"), el("span", { class: "sub" }, x.b + "B 参数")));
        }, 20))];
  }

  /* ---------- 关于 ---------- */
  function 链(t, u) { return el("a", { class: "in", href: u, target: "_blank", rel: "noopener" }, t); }
  function 画关于() {
    var 店 = pc.shops || {};
    return [el("h1", {}, "关于这个网站"),
      el("div", { class: "card" }, el("p", {}, "GitHub 榜每小时更新，其他每天早上和晚上各更新一次。不用登录，没有广告，不记录你是谁。"), el("p", {}, "放到手机桌面：iPhone 用 Safari 打开，点分享 → 加到主屏幕；安卓用 Chrome 打开，点右上三点 → 加到主屏幕。")),
      el("h2", {}, "资料更新时间"),
      el("div", { class: "card" }, el("p", {}, "GitHub 榜：" + (gh.updated || "—")), Object.keys(店).map(function (k) { return el("p", {}, k + "：" + 店[k]); }), Object.keys(ph.shops || {}).map(function (k) { return 店[k] ? null : el("p", {}, k + "（手机）：" + ph.shops[k]); }), Object.keys(tv.times || {}).map(function (k) { return el("p", {}, k + "：" + tv.times[k]); }), el("p", {}, "本地模型：" + (ai.updated || "—"))),
      el("h2", {}, "资料从哪里来"),
      el("div", { class: "card" }, el("p", {}, 链("GitHub Trending", "https://github.com/trending"), " 和 GitHub 官方搜索。中文简介是翻译的，以原文为准。"),
        el("p", {}, "电脑价钱：", 链("NB Plaza", "https://www.nbplaza.com.my"), "、", 链("Ideal Tech", "https://idealtech.com.my"), "、", 链("Brightstar", "https://brightstarcomp.com"), "、", 链("苹果马来西亚", "https://www.apple.com/my/shop/buy-mac"), "。手机：", 链("DirectD", "https://www.directd.com.my"), "。这里只比价，不卖东西，也不收店家的钱。"),
        el("p", {}, "动漫：", 链("AniList", "https://anilist.co"), "、", 链("Bangumi", "https://bgm.tv"), "；电影电视剧：", 链("Netflix 官方榜", "https://www.netflix.com/tudum/top10/malaysia"), "、", 链("TVmaze", "https://www.tvmaze.com"), "（CC BY-SA）、Apple；中文片名：", 链("Wikidata", "https://www.wikidata.org"), "。只放正版平台的链接，这里不放片子。"),
        el("p", {}, "显卡帧数：", 链("Tom's Hardware 显卡排行", "https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html"), "；处理器成绩：", 链("Tom's Hardware 处理器排行", "https://www.tomshardware.com/reviews/cpu-hierarchy,4312.html"), "（都是 2026 年 11 月）。"),
        el("p", {}, "模型热度和大小：", 链("Hugging Face", "https://huggingface.co/models?sort=trending"), "；M1 速度：", 链("LLMCheck", "https://llmcheck.net/blog/best-local-llm-16gb-mac/"), "、", 链("willitrunai", "https://willitrunai.com/best-local-llm-for/m1-16gb"), "、", 链("llamaperf", "https://llamaperf.com/gpu/m1-16gb"), "。")),
      el("div", { class: "card note" }, "星数多不代表安全。下载别人的程序之前，先看有没有人回报问题。")];
  }

  /* ---------- 换页 ---------- */
  function 位置() { var h = location.hash.replace(/^#\/?/, "").split("/"); return [h[0] === "me" || 区.some(function (x) { return x[0] === h[0]; }) ? h[0] : "gh", h[1] || "", h.slice(2).join("/")]; }
  var 上次 = "";
  function 画() {
    var p = 位置(), 分 = { gh: 榜名, pc: 电脑分, ph: 手机分, tv: 影分 }[p[0]] || [], 现 = 分.some(function (x) { return x[0] === p[1]; }) ? p[1] : 分.length ? 分[0][0] : "";
    nav.textContent = "";
    区.forEach(function (x) { nav.appendChild(el("a", { href: "#/" + x[0], "aria-current": x[0] === p[0] ? "page" : null }, svg(图标[x[0]]), x[1])); });
    var 换区 = 上次.split("/")[0] !== p[0];
    if (换区 || !pills.children.length) {
      pills.textContent = ""; pills.style.display = 分.length ? "" : "none"; pills.scrollLeft = 0;
      分.forEach(function (x) { pills.appendChild(el("a", { class: "pill", href: "#/" + p[0] + "/" + x[0], "data-k": x[0] }, x[1])); });
    }
    [].forEach.call(pills.children, function (a) {
      var 是 = a.getAttribute("data-k") === 现; if (是) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      if (是) pills.scrollTo({ left: a.offsetLeft - pills.clientWidth / 2 + a.offsetWidth / 2 });
    });
    main.textContent = "";
    var L = p[0] === "gh" ? 画GitHub(现) : p[0] === "pc" ? 画电脑(现, p[2]) : p[0] === "ph" ? 画手机(现) : p[0] === "tv" ? 画影视(现) : p[0] === "ai" ? 画模型() : 画关于();
    L.forEach(function (x) { if (x) main.appendChild(x); });
    var 新 = p[0] + "/" + 现 + "/" + p[2]; if (新 !== 上次) window.scrollTo(0, 0); 上次 = 新;
    var h = main.querySelector("h1"); document.title = (h ? h.textContent + " · " : "") + "拾星";
  }
  var t = (D.built || "").split(" "); document.getElementById("when").textContent = t[0] ? t[0].slice(5).replace("-", "月") + "日 " + t[1] + " 更新" : "";
  if (!window.D) { main.textContent = ""; main.appendChild(el("p", { class: "empty" }, "资料没读到，请重新整理一次页面。")); return; }
  document.querySelector(".skip").addEventListener("click", function (e) { e.preventDefault(); main.focus(); });
  window.addEventListener("hashchange", 画); 画();
  // 放在手机桌面的网页会一直留在后台：隔了半小时以上再打开，就重新读一次最新的
  var 开的 = Date.now();
  document.addEventListener("visibilitychange", function () { if (!document.hidden && Date.now() - 开的 > 18e5) location.reload(); });
})();
