/* 拾星。资料分几份 js，点到哪个分区才读哪一份。所有外来文字都用文字节点放进去，不当网页代码执行。 */
(function () {
  "use strict";
  var D = window.D || {}, $ = function (i) { return document.getElementById(i); }, main = $("main"), bar = $("bar"), tabs = $("tabs"), nav = $("nav");
  var 图标 = {
    home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z", gh: "M5 20v-7M12 20V4M19 20v-11", buy: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2", see: "M4 6h16v12H4zM10 9.5v5l4.5-2.5z", play: "M7 8h10a4 4 0 0 1 4 4v2a3 3 0 0 1-5.4 1.8L15 15H9l-.6.8A3 3 0 0 1 3 14v-2a4 4 0 0 1 4-4zM8 10.5v3M6.5 12h3M16 11v.01M17.5 13v.01",
    gossip: "M3 10h18a9 9 0 0 1-18 0zM8 13v.01M12 14.5v.01M16 13v.01M12 10V7",
    back: "M15 5l-7 7 7 7", me: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8v.01", star: "M12 2.5l2.7 6.3 6.8.6-5.2 4.5 1.6 6.7-5.9-3.6-5.9 3.6 1.6-6.7L2.5 9.4l6.8-.6z",
    again: "M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6",
    pick: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5", diy: "M14 6a4 4 0 0 0 5 5l-8.5 8.5a2.1 2.1 0 0 1-3-3L16 8M14 6l3-3a4 4 0 0 1 4 4l-3 3", lap: "M5 5h14v10H5zM2.5 19h19", pc: "M4 5h16v11H4zM9 20h6M12 16v4", part: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
    gear: "M8 3h8a4 4 0 0 1 4 4v7a7 7 0 0 1-14 0V7a4 4 0 0 1 2-4zM12 3v6", ph: "M7 3h10v18H7zM11 18h2", mob: "M4 13v-1a8 8 0 0 1 16 0v1M4 13h3v6H5a1 1 0 0 1-1-1zM20 13h-3v6h2a1 1 0 0 0 1-1z", drop: "M4 5v7l8 8 7-7-8-8zM8 9v.01"
  };
  var 底 = [["home", "首页"], ["gh", "GitHub"], ["buy", "买"], ["gossip", "吃瓜"], ["see", "看"], ["play", "玩"]];
  var 存 = { get: function (k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };

  /* ---------- 小工具 ---------- */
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
  function 外(u) { return /^https:\/\//.test(u || "") ? u : "#"; }
  function 万(n) { return n >= 1e4 ? (n / 1e4).toFixed(n >= 1e6 ? 0 : 1).replace(/\.0$/, "") + " 万" : (n || 0).toLocaleString("en"); }
  function rm(n) { n = +n || 0; return "RM " + (n % 1 ? n.toFixed(2) : n.toLocaleString("en")); }
  function 量(n) { return n >= 1000 ? (n / 1000).toFixed(n % 1000 ? 1 : 0) + "TB" : n + "GB"; }
  function 几天前(d) { var n = Math.floor((Date.now() - new Date(d + "T00:00:00+08:00")) / 864e5); return n <= 0 ? "今天" : n + " 天前"; }
  function 注(文) { return el("details", { class: "why" }, el("summary", {}, "说明"), el("p", {}, 文)); }
  function 段(项, 现, 选, 说) {      // 一排互斥的选择
    return el("div", { class: "seg", role: "group", "aria-label": 说 || "选择" }, 项.map(function (o) { return el("button", { class: "pill", type: "button", "aria-pressed": o[0] === 现, onclick: function () { 选(o[0]); } }, o[1]); }));
  }
  function 照(源, 类, 备) {
    var 空 = function () { return el("span", { class: 类 + " none" }, 备 ? el("span", {}, 备) : svg(图标.see)); };
    if (!源) return 空();
    var i = el("img", { class: 类, src: 外(源), alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer" });
    i.addEventListener("error", function () { i.replaceWith(空()); }); return i;
  }
  function 列(items, 画, 每次) {
    var ul = el("ol", { class: "list" }), box = el("div"), n = 0, 步 = 每次 || 30;
    if (!items.length) return el("p", { class: "empty" }, "没有符合的，换个条件试试。");
    var b = el("button", { class: "more", type: "button", onclick: 加 });
    function 加() { items.slice(n, n + 步).forEach(function (x, i) { var r = 画(x, n + i); ul.appendChild(r && r.东 ? el("li", { class: "has" }, r, 星(r.东)) : el("li", {}, r)); }); n += 步; b.textContent = "再看 " + Math.max(0, Math.min(步, items.length - n)) + " 个"; b.style.display = n >= items.length ? "none" : ""; }
    加(); box.appendChild(ul); box.appendChild(b); return box;
  }

  /* ---------- 收起来：收藏和想买的，只存在这台手机 ---------- */
  function 盒() { try { return JSON.parse(存.get("box", "[]")) || []; } catch (e) { return []; } }
  function 收着(东) { return 盒().some(function (x) { return x.u === 东.u && x.k === 东.k; }); }
  function 收放(东) {      // 有就拿掉，没有就放进去；回 true＝现在在里面
    var L = 盒(), i = L.findIndex(function (x) { return x.u === 东.u && x.k === 东.k; });
    if (i >= 0) L.splice(i, 1); else L.unshift({ k: 东.k, t: 东.t, n: 东.n, im: 东.im || "", u: 东.u, p: 东.p || 0, id: 东.id || "", at: Date.now() });
    存.set("box", JSON.stringify(L)); 说(i >= 0 ? "拿掉了" : 东.k === "buy" ? "放进想买的清单了" : "收藏好了"); return i < 0;
  }
  function 星(东) {
    var b = el("button", { class: "star", type: "button", "aria-pressed": 收着(东), "aria-label": (东.k === "buy" ? "想买 " : "收藏 ") + 东.n, onclick: function () { b.setAttribute("aria-pressed", 收放(东)); } }, svg(图标.star)); return b;
  }
  function 说(文) { var o = document.querySelector(".toast"); if (o) o.remove(); var t = el("div", { class: "toast", role: "status" }, 文); (窗 && 窗.open ? 窗 : document.body).appendChild(t); setTimeout(function () { t.remove(); }, 1800); }

  /* ---------- 海报：横着滑的一排、整面墙、点开的详情 ---------- */
  function 卡(x, 宽) {      // x: {n, sub, im, 角, 名次, 开}
    return el("button", { class: 宽 ? "card-w" : "card-p", type: "button", onclick: x.开 }, el("span", { class: "pic" }, 照(x.im, "pimg", x.n), x.名次 ? el("span", { class: "no" }, x.名次) : null, x.角 ? el("span", { class: "corner" + (/缺货|已播|快来了/.test(x.角) ? " off" : "") }, x.角) : null),
      el("span", { class: "t" }, x.n), x.sub ? el("span", { class: "s" }, x.sub) : null);
  }
  function 排(标题, 卡们, 去, 宽, 注文) {
    if (!卡们.length) return null;
    return el("section", { class: "shelf" }, el("div", { class: "row-h" }, el("h2", {}, 标题), 去 ? el("a", { href: 去 }, "全部") : null), 注文 ? el("p", { class: "lead" }, 注文) : null, el("div", { class: "strip" }, 卡们.map(function (x) { return 卡(x, 宽); })));
  }
  function 墙(卡们, 宽, 大) {
    if (!卡们.length) return el("p", { class: "empty" }, "这里暂时没有。");
    var g = el("div", { class: "wall" + (宽 ? " w" : "") + (大 ? " two" : "") }), n = 0, b = el("button", { class: "more", type: "button", onclick: 加 });
    function 加() { 卡们.slice(n, n + 24).forEach(function (x) { g.appendChild(卡(x, 宽)); }); n += 24; b.textContent = "再看更多"; b.style.display = n >= 卡们.length ? "none" : ""; }
    加(); return el("div", {}, g, b);
  }
  var 窗 = null;
  function 收钮(东) { var 字 = function (有) { return 有 ? "已经收好，再点拿掉" : 东.k === "buy" ? "放进想买的清单" : "收藏"; }, b = el("button", { class: "btn", type: "button", "aria-pressed": 收着(东), onclick: function () { var 有 = 收放(东); b.setAttribute("aria-pressed", 有); b.lastChild.textContent = 字(有); } }, svg(图标.star), el("span", {}, 字(收着(东)))); return b; }
  function 弹(x) {      // {n, o, im, 横, 行:[], 标:[], d, 钮:[[字, 网址, 免费]]}
    if (窗) 窗.remove();
    var 关 = function () { 窗.close(); };
    窗 = el("dialog", { class: "sheet", "aria-label": x.n }, el("div", { class: "grab" }), el("button", { class: "x", type: "button", "aria-label": "关闭", onclick: 关 }, svg("M6 6l12 12M18 6L6 18")),
      el("div", { class: "top" + (x.横 ? " h" : "") }, 照(x.im, "pbig", x.n), el("div", { class: "info" }, el("h3", {}, x.n), x.o && x.o !== x.n ? el("p", { class: "orig" }, x.o) : null, (x.行 || []).filter(Boolean).map(function (t) { return el("p", { class: "ln" }, t); }))),
      (x.标 || []).filter(Boolean).length ? el("div", { class: "tags" }, x.标.filter(Boolean).map(function (t) { return el("span", { class: "tag" }, t); })) : null, x.d ? el("p", { class: "d" }, x.d) : null,
      el("div", { class: "btns" }, (x.钮 || []).map(function (b, i) { var 类 = "btn" + (i ? "" : " main"); return typeof b[1] === "function" ? el("button", { class: 类, type: "button", onclick: function () { 窗.close(); b[1](); } }, b[0]) : el("a", { class: 类, href: 外(b[1]), target: "_blank", rel: "noopener" }, b[0] + (b[2] ? "（免费）" : "")); }), x.钮 && x.钮[0] ? 收钮({ k: x.买 ? "buy" : "fav", t: x.类 || "", n: x.n, im: x.im, u: x.钮[x.钮.length - 1][1], p: x.买 || 0 }) : null));
    窗.addEventListener("click", function (e) { if (e.target === 窗) 关(); });
    窗.addEventListener("close", function () { document.body.classList.remove("hold"); });
    document.body.appendChild(窗); document.body.classList.add("hold"); 窗.showModal();
  }

  /* ---------- 按需读资料 ---------- */
  var 载着 = {}, 等着 = null;      // 等着＝现在这一页在等哪几份
  function 要(们) {      // 都读好了回 true；没有就去读，读完自动重画
    var 缺 = 们.filter(function (f) { return 载着[f] !== 2; }); if (!缺.length) return true; 等着 = 们;
    缺.forEach(function (f) {
      if (载着[f]) return; 载着[f] = 1; var s = document.createElement("script"); s.src = f + (window.V ? "?v=" + window.V : "");
      s.onload = function () { 载着[f] = 2; if (等着 && 等着.every(function (g) { return 载着[g] === 2; })) { 等着 = null; 画(true); } };
      s.onerror = function () { 载着[f] = 0; s.remove(); if (!等着 || 等着.indexOf(f) < 0) return; 等着 = null; main.textContent = ""; main.appendChild(el("p", { class: "empty" }, "没读到资料，看一下网络，再点一次。")); }; document.head.appendChild(s);
    });
    return false;
  }
  var 等 = function () { return [el("p", { class: "empty" }, "正在读…")]; };

  /* ---------- GitHub ---------- */
  var gh = D.gh || { lists: {}, repos: {}, cats: [] };
  function 项目(x, i, k) {
    var r = gh.repos[x[0]] || {}, s = x[0].split("/"), 期 = { daily: "今天", weekly: "本周", monthly: "本月", top: "比昨天" };
    var 行 = el("a", { class: "row", href: "https://github.com/" + encodeURI(x[0]), target: "_blank", rel: "noopener" }, el("span", { class: "rank" + (i < 3 ? " t" : "") }, i + 1),
      el("span", { class: "mid" }, el("span", { class: "name" }, s[1]), r.d && el("span", { class: "desc" }, r.d), el("span", { class: "meta" }, r.l && el("span", {}, r.l), x[1] > 0 ? el("span", {}, "共 " + 万(r.s) + " 星") : null)),
      el("span", { class: "end" }, x[1] > 0 ? [el("span", { class: "num hot" }, "+" + x[1].toLocaleString("en")), el("span", { class: "sub" }, 期[k] || "新增")] : [el("span", { class: "num" }, 万(r.s || 0)), el("span", { class: "sub" }, "星")]));
    行.东 = { k: "fav", t: "GitHub", n: s[1], u: "https://github.com/" + x[0] }; return 行;
  }
  function 榜(k) { var L = (gh.lists[k] || []).slice(); if (/^(daily|weekly|monthly)/.test(k)) L.sort(function (a, b) { return b[1] - a[1]; }); return 列(L, function (x, i) { return 项目(x, i, k); }, 25); }
  var 新期 = "new_month", 类现 = "ai";
  var GH页 = {
    daily: "今天", weekly: "本周", monthly: "本月", top: "总榜", "new": "新出的", cat: "分类", ai: "本地 AI"
  };
  function 画GH(k) {
    if (k === "ai") return 画模型();
    if (k === "new") return [段([["new_month", "本月新出"], ["new_year", "今年新出"]], 新期, function (v) { 新期 = v; 画(); }), 榜(新期)];
    if (k === "cat") return [段(gh.cats || [], 类现, function (v) { 类现 = v; 画(); }), 榜("t_" + 类现)];
    var 中 = gh.lists[k + "_zh"] && 存.get("zh", "") === "1";
    return [gh.lists[k + "_zh"] ? 段([["", "全部"], ["1", "中文项目"]], 中 ? "1" : "", function (v) { 存.set("zh", v); 画(); }) : null, 榜(k + (中 ? "_zh" : "")), 注("每小时更新，上次 " + gh.updated + "。中文简介是翻译的，以原文为准。星多不代表安全，下载别人的程序之前先看有没有人回报问题。")];
  }

  /* ---------- 本地 AI ---------- */
  var ai = D.ai || { list: [], picks: [] };
  function 判(gb, 存量) { var 可 = 存量 * 0.72; return gb <= 可 * 0.65 ? ["跑得动", "good"] : gb <= 可 ? ["勉强", ""] : ["跑不动", "warn"]; }
  function 画模型() {
    var m = +存.get("mem", "16"), 推 = ai.picks.filter(function (x) { return 判(x.gb, m)[1] !== "warn"; }).sort(function (a, b) { return (b.top && m === 16 ? 1 : 0) - (a.top && m === 16 ? 1 : 0); });
    var L = ai.list.map(function (x) { return [x, 判(x.gb, m)]; }).filter(function (a) { return a[1][1] !== "warn"; });
    return [el("p", { class: "lead" }, "你的电脑内存多大？"), 段([8, 16, 24, 32, 64].map(function (g) { return [g, g + "GB"]; }), m, function (v) { 存.set("mem", v); 画(); }),
      m <= 24 ? el("h2", {}, "推荐") : null, m <= 24 ? 列(推, function (x) { var j = 判(x.gb, m); return el("div", { class: "row" }, el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("span", { class: "desc" }, x.w), el("span", { class: "meta" }, x.top && m === 16 ? el("span", { class: "tag good" }, "首选") : null, el("span", { class: "tag " + j[1] }, j[0]))), el("span", { class: "end" }, el("span", { class: "num" }, x.gb + " GB"), el("span", { class: "sub" }, x.v))); }) : null,
      el("h2", {}, "最近最热、又跑得动的"), 列(L, function (a, i) { var x = a[0], j = a[1]; return el("a", { class: "row", href: "https://huggingface.co/" + encodeURI(x.n), target: "_blank", rel: "noopener" }, el("span", { class: "rank" + (i < 3 ? " t" : "") }, i + 1), el("span", { class: "mid" }, el("span", { class: "name" }, x.a), el("span", { class: "meta" }, el("span", { class: "tag " + j[1] }, j[0]), x.see ? el("span", {}, "看得懂图") : null, el("span", {}, 万(x.dl) + " 次下载"))), el("span", { class: "end" }, el("span", { class: "num" }, x.gb + " GB"), el("span", { class: "sub" }, x.b + "B"))); }, 20),
      注("速度是网上别人在苹果 M1、16GB 上量的，新一点的电脑会快很多。大小是常用的压缩版。模型下载后不用上网、不用付钱。更新：" + ai.updated)];
  }

  /* ---------- 买 ---------- */
  var pc = { list: [], best: {} }, 号 = {}, ph = { list: [], best: [], brands: [] }, 机 = {}, 外设 = { gear: [], mob: [], gcats: [], mcats: [] };
  function 收资料() {
    if (D.pc && pc !== D.pc) { pc = D.pc; 号 = {}; pc.list.forEach(function (x) { 号[x.id] = x; }); }
    if (D.ph && ph !== D.ph) { ph = D.ph; 机 = {}; ph.list.forEach(function (x) { 机[x.id] = x; }); }
    if (D.gear) 外设 = D.gear;
  }
  function 图(x) { return 照(x.im, "thumb"); }
  function 配置(x) { return [x.cpu, x.gpu, x.ram && x.ram + "GB 内存", x.ssd && 量(x.ssd) + (x.br ? " 容量" : " 硬盘")].filter(Boolean).map(function (t) { return el("span", { class: "tag" }, t); }); }
  function 电脑行(x, 牌, 坏) {
    var 省 = x.o ? x.o - x.p : 0, 变 = x.b ? x.p - x.b : 0;
    var 行 = el("a", { class: "row", href: 外(x.u), target: "_blank", rel: "noopener" }, 图(x), el("span", { class: "mid" }, el("span", { class: "name" }, x.n),
      el("span", { class: "buy" }, el("span", { class: "num price" }, rm(x.p)), x["起"] ? el("span", { class: "sub" }, "起") : null, 省 ? el("span", { class: "sub was" }, rm(x.o)) : null, 变 ? el("span", { class: "sub " + (变 < 0 ? "down" : "up") }, (变 < 0 ? "降了 " : "涨了 ") + rm(Math.abs(变)) + " · " + 几天前(x.bd)) : null),
      牌 && el("span", { class: "why-t" }, el("span", { class: "tag " + (坏 ? "warn" : "good") }, 牌)), x.cpu || x.gpu || x.ram || x.ssd ? el("span", { class: "meta" }, 配置(x)) : null,
      el("span", { class: "meta" }, el("span", {}, x.s), x.x ? el("span", { class: "tag warn" }, "缺货") : null, x.pre ? el("span", { class: "tag warn" }, "预购") : null, x.used || x.us ? el("span", { class: "tag warn" }, "二手或样品") : null, x.alt && x.alt[0] < x.p ? el("span", { class: "down" }, x.alt[1] + " 只要 " + rm(x.alt[0])) : null)));
    行.东 = { k: "buy", t: x.s, n: x.n, im: x.im, u: x.u, p: x.p, id: x.id }; return 行;
  }
  function 价头(d) { return 注("马来西亚令吉。价钱来自 " + Object.keys(d.shops || {}).join("、") + "，更新：" + (d.updated || "—") + "。买之前点进去再确认一次。划掉的原价是店家自己写的，可能写高了；「降了」是这里每天自己记录比出来的，最可信。"); }
  function 组(标题, 键, 牌, 坏, 说) {
    var L = (pc.best[键] || []).filter(function (a) { return 号[a[0]]; }); if (!L.length) return null;
    return el("section", {}, el("h2", {}, 标题), 说 ? el("p", { class: "lead" }, 说) : null, 列(L, function (a) { return 电脑行(号[a[0]], 牌 && 牌(a), 坏); }, 5));
  }
  function 选单(态, 键, 说, o, 变) { return el("select", { "aria-label": 说, onchange: function (e) { 态[键] = e.target.value; 变(); } }, o.map(function (x) { var p = el("option", { value: x[0] }, x[1]); p.selected = 态[键] === x[0]; return p; })); }
  function 找页(L, 态, 提示, 价档, 画行, 多选, 单位) {
    if (态.牌 && (!多选 || 多选.indexOf(态.牌) < 0)) 态.牌 = "";
    var 数 = el("p", { class: "lead", role: "status" }), 盒 = el("div");
    function 重画() {
      var q = 态.q.toLowerCase().split(/\s+/).filter(Boolean), 界 = 态.价.split("-");
      var R = L.filter(function (x) { var 字 = [x.n, x.br, x.cpu, x.gpu, x.ram && x.ram + "gb", x.ssd && 量(x.ssd), x.s].join(" ").toLowerCase(); return !x.x && q.every(function (w) { return 字.indexOf(w) >= 0; }) && (!态.价 || (x.p >= +界[0] && x.p < +界[1])) && (!态.牌 || x.br === 态.牌); });
      R.sort(态.排 === "-p" ? function (a, b) { return b.p - a.p; } : function (a, b) { return a.p - b.p; });
      数.textContent = "有货 " + R.length + " " + 单位; 盒.textContent = ""; 盒.appendChild(列(R, function (x) { return 画行(x); }, 20));
    }
    var 框 = el("input", { type: "search", placeholder: 提示, "aria-label": "找" + 单位, oninput: function (e) { 态.q = e.target.value; 重画(); } }); 框.value = 态.q; 重画();
    return [el("div", { class: "tools" }, 框, 多选 && 选单(态, "牌", "牌子", [["", "牌子"]].concat(多选.map(function (b) { return [b, b]; })), 重画), 价档 && 选单(态, "价", "价钱", [["", "价钱"]].concat(价档), 重画), 选单(态, "排", "排序", [["p", "便宜先"], ["-p", "贵的先"]], 重画)), 数, 盒];
  }
  var 态们 = {}, 态 = function (k) { return 态们[k] = 态们[k] || { q: "", 价: "", 排: "p", 牌: "" }; }, 面 = {};
  function 切(页, 项) { var 现 = 面[页] || 项[0][0]; return [现, 段(项, 现, function (v) { 面[页] = v; 画(); })]; }
  var 本价 = [["0-3000", "3,000 以下"], ["3000-5000", "3,000～5,000"], ["5000-8000", "5,000～8,000"], ["8000-999999", "8,000 以上"]];
  function 降价排(L) {
    function 真(x) { return x.b && x.p < x.b ? (x.b - x.p) / x.b : 0; } function 标(x) { return x.o > x.p ? (x.o - x.p) / x.o : 0; }
    return L.filter(function (x) { return !x.x && !x.us && !x.used && !(x.b && x.p > x.b) && (真(x) || 标(x)); }).sort(function (a, b) { return (真(b) > 0) - (真(a) > 0) || 真(b) - 真(a) || 标(b) - 标(a); });
  }
  var 买页 = {
    pick: ["帮我配电脑", "说需求或预算，配给你", "pick"], diy: ["自己组电脑", "一样一样挑，装不上会挡", "diy"], laptop: ["笔记本", "推荐和全部价钱", "lap"], desktop: ["台式整机", "买来就能用", "pc"],
    parts: ["电脑配件", "处理器、显卡、内存…", "part"], gear: ["电脑外设", "鼠标、键盘、耳机…", "gear"], phone: ["手机", "各价位最值的", "ph"], mob: ["手机配件", "耳机、充电宝、手表…", "mob"], drop: ["降价中", "谁真的降了", "drop"]
  };
  function 买首页() { return [el("div", { class: "tiles" }, Object.keys(买页).map(function (k) { var p = 买页[k]; return el("a", { class: "tile" + (k === "pick" ? " hi" : ""), href: "#/buy/" + k }, svg(图标[p[2]]), el("b", {}, p[0]), el("span", {}, p[1])); })), el("p", { class: "foot" }, "全部是马来西亚的价钱")]; }
  function 画买(k, 三) {
    if (!买页[k]) return 买首页();
    if (k === "pick" || k === "diy" || k === "parts") { if (!要(["d-pc.js", "parts.js"]) || !要(["build.js"])) return 等(); 收资料(); return window.拾星组装[k](三); }
    if (k === "laptop" || k === "desktop") {
      if (!要(["d-pc.js"])) return 等(); 收资料(); var 本 = k === "laptop", c = 切(k, 本 ? [["good", "推荐"], ["game", "游戏本"], ["work", "办公本"]] : [["good", "推荐"], ["all", "全部"]]);
      if (c[0] === "good") return [c[1]].concat(本 ? [组("打游戏", "gamelap", function (a) { return a[1] + " 最便宜"; }, false, "每一档显卡里最便宜的一台"), 组("读书办公", "office", null, false, "16GB 内存、512GB 硬盘起，处理器不旧"), 组("便宜，可是别买", "avoid", function () { return "会慢"; }, true, "处理器太旧或内存太小")]
        : [组("打游戏", "gamepc", function (a) { return "约 " + a[2] + " 帧"; }, false, "越前面越划算（同样的钱帧数最多）"), 组("办公", "officepc"), 组("苹果", "mac", null, false, "官网最低配的价钱")], 价头(pc));
      var L = pc.list.filter(function (x) { return 本 ? x.k === "本" && (c[0] === "game") === /RTX|RX/.test(x.gpu || "") : x.k === "机"; });
      return [c[1]].concat(找页(L, 态(k + c[0]), "找：asus、rtx 5060…", 本价, 电脑行, null, "台"), 价头(pc));
    }
    if (k === "phone") {
      if (!要(["d-ph.js"])) return 等(); 收资料(); var p = 切(k, [["good", "推荐"], ["android", "安卓"], ["iphone", "iPhone"]]);
      if (p[0] === "good") return [p[1]].concat(ph.best.map(function (b) { var L = b[2].map(function (i) { return 机[i]; }).filter(Boolean); return L.length ? el("section", {}, el("h2", {}, b[1] > 9e4 ? rm(b[0]) + " 以上" : b[0] ? rm(b[0]) + "～" + b[1].toLocaleString("en") : rm(b[1]) + " 以下"), 列(L, function (x) { return 电脑行(x); }, 6)) : null; }), 注("只看全新、有货、256GB 容量起、内存 8GB 起的（一千以下放宽到 128GB、4GB），从最便宜的排。处理器和拍照好不好这里比不出来，看中了再去查评测。"), 价头(ph));
      return [p[1]].concat(找页(ph.list.filter(function (x) { return (x.br === "iPhone") === (p[0] === "iphone"); }), 态("ph" + p[0]), "找：galaxy s26、512gb…", [["0-800", "800 以下"], ["800-1500", "800～1,500"], ["1500-3000", "1,500～3,000"], ["3000-99999", "3,000 以上"]], 电脑行, p[0] === "iphone" ? null : ph.brands.filter(function (b) { return b !== "iPhone"; }), "台"), 价头(ph));
    }
    if (k === "gear" || k === "mob") {
      if (!要(["d-gear.js"])) return 等(); 收资料(); var 类们 = k === "gear" ? 外设.gcats : 外设.mcats, 全 = k === "gear" ? 外设.gear : 外设.mob, 现 = 面[k] || 类们[0][0], M = 全.filter(function (x) { return x.c === 现 && !x.us; }), 牌 = {};
      M.forEach(function (x) { if (x.br) 牌[x.br] = (牌[x.br] || 0) + 1; });
      return [段(类们, 现, function (v) { 面[k] = v; 画(); })].concat(找页(M, 态(k + 现), "找牌子、型号…", [["0-50", "50 以下"], ["50-150", "50～150"], ["150-400", "150～400"], ["400-99999", "400 以上"]], 电脑行, Object.keys(牌).sort(), "件"), 价头(外设));
    }
    if (!要(["d-pc.js", "d-ph.js", "d-gear.js", "parts.js"])) return 等(); 收资料();
    var d = 切("drop", [["pc", "电脑"], ["ph", "手机"], ["parts", "配件"], ["gear", "外设"], ["mob", "手机配件"]]), 源 = { pc: pc, ph: ph, parts: D.parts, gear: 外设, mob: 外设 }[d[0]];
    return [d[1], 列(降价排(d[0] === "gear" ? 外设.gear : d[0] === "mob" ? 外设.mob : 源.list), function (x) { return 电脑行(x); }, 20), 价头(源)];
  }

  /* ---------- 看：影视和书 ---------- */
  var tv = { items: {}, lists: {} }, bk = { items: {}, lists: {}, shop: {}, world: {}, gut: [] };
  function 时长(m) { return m ? (m >= 60 ? Math.floor(m / 60) + " 小时 " : "") + (m % 60 ? m % 60 + " 分" : "") : ""; }
  function 影卡(id, 多) {
    var x = (tv.items[id] || (D.home && D.home.items[id])); if (!x) return null; 多 = 多 || {};
    var 免 = (x.w || []).some(function (a) { return a[2]; });
    return { n: x.n, im: x.im || x.wide, 名次: 多.名次, 角: 多.角 || (免 ? "免费" : ""), sub: 多.sub || [x.s ? "★ " + x.s.toFixed(1) : "", x.min ? 时长(x.min) : "", x.lang || "", x.y && !x.min ? x.y : "", x.ch || ""].filter(Boolean).slice(0, 2).join(" · "), 开: function () { 影详(id, x, 多); } };
  }
  function 影详(id, x, 多) {
    var 钮 = [];
    if (x.buy) 钮.push(["看场次、买票", x.buy]); if (id.charAt(0) === "c") 钮.push([x.buy ? "电影介绍" : "看介绍", x.u]);
    (x.w || []).forEach(function (a) { 钮.push([(id.charAt(0) === "i" ? (x.rent ? "租 " : "买 ") + (x.pr || "") + "，去 " : "去 ") + a[0], a[1], a[2]]); });
    if (id.charAt(0) === "a" && x.en && !(x.w || []).some(function (a) { return a[0] === "YouTube"; })) 钮.push(["到 Muse 免费频道找", "https://www.youtube.com/@MuseAsia/search?query=" + encodeURIComponent(x.en.replace(/\s*(Season \d+|\d+(st|nd|rd|th) Season|Part \d+).*$/i, ""))]);
    if (id.charAt(0) === "t") 钮.push(["Google 查哪里看", "https://www.google.com/search?q=" + encodeURIComponent((x.o || x.n) + " where to watch Malaysia")]);
    if (/^[at]/.test(id)) 钮.push(["详细资料", x.u]); if (id.charAt(0) === "c") 钮.push(["看预告片", "https://www.youtube.com/results?search_query=" + encodeURIComponent(x.n.replace(/\s*[（(].*$/, "") + " " + (x.o || "") + " official trailer")]);
    弹({ n: x.n, o: x.o, im: x.im || x.wide, 横: !x.im, 行: [多.牌, x.s ? "评分 " + x.s.toFixed(1) + "（满分 10）" : "", x.min ? "片长 " + 时长(x.min) : "", x.lang ? "语言 " + x.lang + (x.zh ? "，有中文" : "") : "", x.age ? "分级 " + (/^\d/.test(x.age) ? x.age + " 岁以上" : x.age) : "", x.ep ? "共 " + x.ep + " 集" : "", x.e ? "更到" + x.e : "", x.ch ? "在 " + x.ch + " 播" : "", x.y && !x.min ? x.y + " 年" : ""], 标: (x.g || []).concat(x.ver || []), 钮: 钮 });
  }
  function 影们(键, f) { return (tv.lists[键] || []).map(function (a, i) { return 影卡(a[0], f ? f(a, i) : {}); }).filter(Boolean); }
  var 周 = function (a, i) { return { 名次: i + 1, 牌: a[1] > 1 ? "上榜 " + a[1] + " 周" : "新上榜", sub: a[1] > 1 ? "上榜 " + a[1] + " 周" : "新上榜" }; }, 名 = function (a, i) { return { 名次: i + 1 }; };
  function 时分(t) { var d = new Date(t * 1000); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
  function 番卡(L, 哪) {
    var 零 = new Date(); 零.setHours(0, 0, 0, 0); 零.setDate(零.getDate() + 哪); var 起 = 零.getTime() / 1000, 现 = Date.now() / 1000;
    return (L || []).filter(function (a) { return a[1] >= 起 && a[1] < 起 + 86400; }).map(function (a) { return 影卡(a[0], { sub: 时分(a[1]) + " 第 " + a[2] + " 集", 牌: 时分(a[1]) + " 更新第 " + a[2] + " 集" + (a[1] < 现 ? "（已播）" : ""), 角: a[1] < 现 ? "已播" : "" }); }).filter(Boolean);
  }
  function 书卡(id, i) {
    var x = bk.items[id]; if (!x) return null; var 免 = (x.w || []).some(function (a) { return a[2]; });
    return { n: x.n, im: x.im, 名次: i === undefined ? 0 : i + 1, 角: 免 ? "免费" : "", sub: [x.s ? "★ " + x.s.toFixed(1) : "", x.end ? "完结" : "连载中"].filter(Boolean).join(" · "), 开: function () { 弹({ n: x.n, o: x.o, im: x.im, 行: [x.s ? "评分 " + x.s.toFixed(1) + "（满分 10）" : "", x.end ? "已完结" + (x.ch ? "，共 " + x.ch + " 话" : "") : "连载中", x.y ? x.y + " 年开始" : ""], 标: x.g, 钮: (x.w || []).map(function (a) { return ["去 " + a[0], a[1], a[2]]; }).concat([["详细资料", x.u]]) }); } };
  }
  function 店卡(x, i) { return { n: x.n, im: x.im, 名次: i + 1, 角: x.x ? "缺货" : "", sub: rm(x.p), 开: function () { 弹({ n: x.n, im: x.im, 买: x.p, 类: x.s, 行: [x.a, rm(x.p) + (x.o ? "（原价 " + rm(x.o) + "）" : ""), x.x ? "现在缺货" : "有货"], 钮: [["去" + x.s + "买", x.u]] }); } }; }
  function 世卡(x, i) { return { n: x.n, im: x.im, 名次: i + 1, 角: x.free ? "免费" : "", sub: x.a, 开: function () { 弹({ n: x.n, im: x.im, 行: [x.a, x.y ? x.y + " 年出版" : ""], 钮: [[x.free ? "免费看全文" : x.borrow ? "免费借来看（要注册）" : "看介绍", x.u, x.free]].concat([["在大众书局找", "https://www.popularonline.com.my/search?q=" + encodeURIComponent(x.n)]]) }); } }; }
  function 古卡(x) { return { n: x.n, im: x.im, 角: "免费", sub: x.a, 开: function () { 弹({ n: x.n, o: x.o, im: x.im, 行: [x.a, "没有版权问题，整本免费"], 钮: [["直接看", x.u, 1]].concat(x.ep ? [["下载电子书（EPUB）", x.ep]] : []) }); } }; }
  function 书们(k) { return (bk.lists[k] || []).map(书卡).filter(Boolean); }
  function 店们(k) { return (bk.shop[k] || []).map(店卡); }
  var 看签 = [["cinema", "戏院"], ["movie", "电影"], ["anime", "动漫"], ["drama", "电视剧"], ["comic", "漫画"], ["novel", "小说"], ["book", "书"]];
  var 世期 = "daily", 剧种 = "", 哪天 = 0;
  // 每个「全部」页：标题、内容、横图与否
  var 全部页 = {
    nfm: ["Netflix 马来西亚前 10", function () { return 影们("nf_my_film", 周); }, 1], nfg: ["Netflix 全球最多人看", function () { return 影们("nf_film", 名); }, 1], apple: ["Apple 最多人租和买", function () { return 影们("film_apple", 名); }], am: ["高分动画电影", function () { return 影们("anime_movie", 名); }],
    hot: ["最近最多人看的动漫", function () { return 影们("anime_hot", 名); }], now: ["本季新番", function () { return 影们("anime_now", 名); }], top: ["评分最高的动漫", function () { return 影们("anime_top", 名); }],
    free: ["免费能看的动漫", function () { var 见 = {}; return ["anime_hot", "anime_now", "anime_top"].reduce(function (o, k) { (tv.lists[k] || []).forEach(function (a) { var x = tv.items[a[0]]; if (x && !见[a[0]] && (x.w || []).some(function (w) { return w[2]; })) { 见[a[0]] = 1; o.push(影卡(a[0])); } }); return o; }, []); }],
    nft: ["Netflix 马来西亚前 10", function () { return 影们("nf_my_tv", 周); }, 1], nftg: ["Netflix 全球最多人看", function () { return 影们("nf_tv", 名); }, 1],
    mh: ["最近最热的漫画", function () { return 书们("manga_hot"); }], mn: ["新开的漫画", function () { return 书们("manga_new"); }], mt: ["评分最高的漫画", function () { return 书们("manga_top"); }], kr: ["韩漫", function () { return 书们("kr"); }], cn: ["国漫", function () { return 书们("cn"); }], mk: ["书店新到的漫画", function () { return 店们("kn_comic"); }],
    nh: ["最近最热的轻小说", function () { return 书们("novel_hot"); }], nt: ["评分最高的轻小说", function () { return 书们("novel_top"); }], gut: ["整本免费的中文名著", function () { return bk.gut.map(古卡); }], nf: ["英文小说畅销", function () { return 店们("kn_fic"); }], nl: ["书店新到的轻小说", function () { return 店们("kn_ln"); }],
    bc: ["中文书畅销", function () { return 店们("kn_cn"); }], be: ["英文书畅销", function () { return 店们("kn_en"); }], bn: ["非小说畅销", function () { return 店们("kn_non"); }], bp: ["大众书局畅销", function () { return 店们("kn_pop"); }]
  };
  function 架(签, k, n) { var p = 全部页[k], L = p[1](); return 排(p[0], L.slice(0, n || 15), L.length > 6 ? "#/see/" + 签 + "/" + k : null, p[2]); }
  function 画看(k, 三) {
    var 书的 = k === "comic" || k === "novel" || k === "book";
    if (!要([书的 ? "d-book.js" : "d-tv.js"])) return 等(); if (D.tv) tv = D.tv; if (D.book) bk = D.book;
    if (三 === "week") {
      var 日 = "日一二三四五六", 天 = [0, 1, 2, 3, 4, 5, 6].map(function (n) { var d = new Date(); d.setDate(d.getDate() + n); return [n, n === 0 ? "今天" : n === 1 ? "明天" : "周" + 日[d.getDay()]]; });
      return [el("div", { class: "days" }, 段(天, 哪天, function (v) { 哪天 = v; 画(); }, "哪一天")), 墙(番卡(tv.lists.anime_week, 哪天)), 注("时间是日本首播换成你手机的时间，各平台上架可能晚一点。")];
    }
    if (三 && 全部页[三]) return [墙(全部页[三][1](), 全部页[三][2])];
    if (k === "cinema") { var c = 切("cinema", [["cinema", "正在上映"], ["cinema_soon", "即将上映"]]); return [c[1], 墙(影们(c[0]), 0, true), 注("资料来自 GSC 官网，别家戏院上的片大致一样。更新：" + ((tv.times || {})["戏院（GSC）"] || "—"))]; }
    if (k === "movie") return [架(k, "nfm"), 架(k, "apple"), 架(k, "am"), 架(k, "nfg"), 注("Netflix 是官方公布的 " + tv.nf_week + " 那一周。只放正版平台的链接。")];
    if (k === "anime") return [排("今天更新", 番卡(tv.lists.anime_week, 0), "#/see/anime/week"), 架(k, "free"), 架(k, "hot"), 架(k, "now"), 架(k, "top"), 注("分数是 AniList 的（满分 10）。写着免费的平台，有些集数还是要会员；每个国家能看的也不一样。")];
    if (k === "drama") { var 种 = ["", "韩剧", "华语", "欧美", "日剧", "其他"]; return [架(k, "nft"), el("h2", {}, "最近在更新的剧"), 段(种.map(function (z) { return [z, z || "全部"]; }), 剧种, function (v) { 剧种 = v; 画(); }), 墙((tv.lists.tv_new || []).filter(function (a) { return !剧种 || (tv.items[a[0]] || {}).la === 剧种; }).map(function (a) { return 影卡(a[0]); }).filter(Boolean)), 架(k, "nftg"), 注("剧的资料来自 TVmaze（CC BY-SA）。")]; }
    if (k === "comic") return [架(k, "mh"), 架(k, "mn"), 架(k, "mt"), 架(k, "kr"), 架(k, "cn"), 架(k, "mk"), 注("热度和评分来自 AniList，点开可以去正版平台看。书店的价钱是 Kinokuniya 马来西亚。")];
    if (k === "novel") return [架(k, "nh"), 架(k, "nt"), 架(k, "gut"), 架(k, "nf"), 架(k, "nl"), 注("名著来自古登堡计划，作者过世很久、没有版权问题，可以整本免费看。")];
    return [架(k, "bc"), 架(k, "be"), 架(k, "bn"), 架(k, "bp"), el("h2", {}, "全世界在看"), 段([["daily", "今天"], ["weekly", "本周"], ["monthly", "本月"], ["yearly", "今年"]], 世期, function (v) { 世期 = v; 画(); }), 墙((bk.world[世期] || []).map(世卡)), 注("书店价钱来自 Kinokuniya 马来西亚和大众书局；「全世界在看」来自 Open Library。")];
  }

  /* ---------- 玩 ---------- */
  var gm = { steam: {}, apps: {}, ios: {}, iapps: {}, epic: [], awards: {} };
  function 游价(x) { return x.free ? el("span", { class: "num price" }, "免费") : x.p ? [el("span", { class: "num price" }, rm(x.p)), x.off ? el("span", { class: "tag good" }, "-" + x.off + "%") : null, x.o > x.p ? el("span", { class: "sub was" }, rm(x.o)) : null] : el("span", { class: "sub" }, "还没定价"); }
  function 游行(a, i) {
    var x = gm.apps[a] || (D.home && D.home.apps[a]); if (!x) return el("div", { class: "row" });
    return el("button", { class: "row g", type: "button", onclick: function () { 游详(a, x); } }, i === undefined ? null : el("span", { class: "rank" + (i < 3 ? " t" : "") }, i + 1), 照(x.im, "gimg"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("span", { class: "buy" }, 游价(x)), x.r ? el("span", { class: "meta" }, el("span", {}, x.r + "% 好评"), el("span", {}, 万(x.rc) + " 人评")) : null));
  }
  function 游详(a, x) { 弹({ n: x.n, im: x.im, 横: 1, 买: x.free ? 0 : x.p, 类: "Steam", 行: [x.free ? "免费" : x.p ? rm(x.p) + (x.off ? "（打 " + (100 - x.off) / 10 + " 折，原价 " + rm(x.o) + "）" : "") : "", x.r ? x.r + "% 好评，" + 万(x.rc) + " 人评过" : "", x.y ? (x.soon ? "预计 " : "") + x.y + " 推出" : ""], 标: x.t, d: x.d, 钮: [["去 Steam", "https://store.steampowered.com/app/" + a]] }); }
  function 机行(i, n) { var x = gm.iapps[i]; if (!x) return el("div", { class: "row" }); return el("a", { class: "row", href: 外(x.u), target: "_blank", rel: "noopener" }, el("span", { class: "rank" + (n < 3 ? " t" : "") }, n + 1), 照(x.im, "aimg"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("span", { class: "meta" }, x.a)), el("span", { class: "end" }, el("span", { class: "num price" }, x.p ? rm(x.p) : "免费"))); }
  var 玩签 = [["pc", "电脑游戏"], ["mobile", "手机游戏"], ["free", "免费领"], ["sale", "打折"], ["award", "得奖"]], 付 = "paid", 期 = "hot", 机付 = "free", 机期 = "";
  function 送卡(x) { var d = function (s) { var t = new Date(s); return (t.getMonth() + 1) + "月" + t.getDate() + "日" + t.getHours() + "点"; }; return { n: x.n, im: x.im, 角: x.now ? "现在免费" : "快来了", sub: x.now ? d(x.to) + "前领" : d(x.from) + "开始", 开: function () { 弹({ n: x.n, im: x.im, 横: 1, 行: [x.now ? "现在到 " + d(x.to) + " 免费领，领了就永远是你的" : d(x.from) + " 开始送"], d: x.d !== x.n ? x.d : "", 钮: [["去 Epic " + (x.now ? "领" : "看"), x.u]] }); } }; }
  function 画玩(k) {
    if (!要(["d-game.js"])) return 等(); gm = D.game; var s = gm.steam || {}, 时 = gm.times || {};
    if (k === "pc") {
      var 键 = 期 === "hot" ? (付 === "paid" ? "hot" : "free") : 期 === "play" || 期 === "soon" ? 期 : 期 + (付 === "paid" ? "" : "_free");
      return [段([["paid", "要付钱的"], ["free", "免费的"]], 付, function (v) { 付 = v; if (期 === "play" || 期 === "soon") 期 = "hot"; 画(); }), 段([["hot", "现在"], ["week", "本周"], ["month", "本月"], ["year", "今年"], ["play", "最多人在玩"], ["soon", "快推出"]], 期, function (v) { 期 = v; 画(); }), 列(s[键] || [], 游行, 25),
        注("Steam 的资料，价钱是马币。周榜是官方每周畅销榜（全球，" + s.week_of + " 那一周），月榜、年榜是把每一周的名次加起来算的。更新：" + (时.Steam || "—"))];
    }
    if (k === "mobile") { var o = gm.ios || {}; return [段([["free", "免费"], ["paid", "付费"], ["gross", "最赚钱"]], 机付, function (v) { 机付 = v; 画(); }), 段([["", "今天"], ["_month", "本月"], ["_year", "今年"]], 机期, function (v) { 机期 = v; 画(); }), 列(o[机付 + 机期] || [], 机行, 25), 注("iPhone 马来西亚的官方榜。苹果只公布当天的，本月和今年是这里从 " + o.since + " 开始每天记、自己加起来的（记了 " + o.days + " 天）。安卓的榜 Google 没有公开资料，两边的热门游戏大致一样。更新：" + (时["iPhone 游戏榜"] || "—"))]; }
    if (k === "free") return [墙((gm.epic || []).map(送卡), 1), el("h2", {}, "本来就免费、最多人玩"), 列(s.free || [], 游行, 15), 注("上面是 Epic 送的，要在期限内领，领了就永远是你的。")];
    if (k === "sale") return [列(s.sale || [], 游行, 25), 注("Steam 正在打折、又最多人买的。更新：" + (时.Steam || "—"))];
    var w = gm.awards || {}; return [el("h2", {}, "历年年度游戏"), 列(w.goty || [], function (g) { return el("a", { class: "row", href: "https://store.steampowered.com/search/?term=" + encodeURIComponent(g[2]), target: "_blank", rel: "noopener" }, el("span", { class: "year" }, g[0]), el("span", { class: "mid" }, el("span", { class: "name" }, g[1]), el("span", { class: "meta" }, g[2]))); }, 15),
      el("h2", {}, w.tga_year + " 年游戏大奖"), 列(w.tga || [], 奖行, 20), el("h2", {}, "手机年度最佳"), 列(w.mobile || [], 奖行), el("details", { class: "why" }, el("summary", {}, "资料来源"), el("p", {}, "年度游戏是 The Game Awards 颁的。"), (w.src || []).map(function (a) { return el("p", {}, 链(a[0], a[1])); }))];
  }
  function 奖行(a) { return el("div", { class: "row" }, el("span", { class: "mid" }, el("span", { class: "meta" }, a[0]), el("span", { class: "name" }, a[1] || a[2]), a[1] ? el("span", { class: "meta" }, a[2]) : null), el("span", { class: "end" }, el("span", { class: "sub" }, a[3]))); }

  /* ---------- 吃瓜 ---------- */
  var 瓜签 = [["hot", "热搜"], ["star", "明星"], ["my", "大马"], ["case", "社会案件"], ["world", "国际"]], 热源 = "weibo", 星源 = "star";
  function 多久前(t) { var m = Math.max(0, Math.round((Date.now() / 1000 - t) / 60)); return !t ? "" : m < 60 ? m + " 分钟前" : m < 1440 ? Math.floor(m / 60) + " 小时前" : Math.floor(m / 1440) + " 天前"; }
  function 热行(x, i) {
    return el("a", { class: "row", href: 外(x[1]), target: "_blank", rel: "noopener" }, el("span", { class: "rank" + (i < 3 ? " t" : "") }, i + 1), x[4] ? 照(x[4], "nimg") : null,
      el("span", { class: "mid" }, el("span", { class: "news" }, x[0]), el("span", { class: "meta" }, /^.{1,2}$/.test(x[3]) ? el("span", { class: "tag hot" }, x[3]) : x[3] ? el("span", {}, x[3]) : null, x[2] ? el("span", {}, 万(x[2]) + (x[4] ? " 次看" : " 热度")) : null)));
  }
  function 闻行(x) { return el("a", { class: "row", href: 外(x[1]), target: "_blank", rel: "noopener" }, el("span", { class: "mid" }, el("span", { class: "news" }, x[0]), el("span", { class: "meta" }, el("span", {}, x[3]), el("span", {}, 多久前(x[2])))), x[4] ? 照(x[4], "nimg") : null); }
  function 画瓜(k) {
    if (!要(["d-gossip.js"])) return 等(); var g = D.gossip || {}, L = g.lists || {}, 尾 = 注("每小时更新，上次 " + (g.updated || "") + "。标题照原来的写，真假以原报道为准。");
    if (k === "hot") {
      var 有 = [["weibo", "微博"], ["douyin", "抖音"], ["bili", "B 站"], ["my_hot", "大马"], ["toutiao", "头条"], ["baidu", "百度"]].filter(function (a) { return (L[a[0]] || []).length; });
      if (有.length && !有.some(function (a) { return a[0] === 热源; })) 热源 = 有[0][0];
      return [段(有, 热源, function (v) { 热源 = v; 画(); }), 列(L[热源] || [], 热行, 30), 尾];
    }
    if (k === "star") return [段([["star", "港台"], ["kpop", "韩星（英文）"]], 星源, function (v) { 星源 = v; 画(); }), 列(L[星源] || [], 闻行, 25), 尾];
    return [列(L[k] || [], 闻行, 30), 尾];
  }

  /* ---------- 首页 ---------- */
  function 首页() {
    var h = D.home || {}; tv = D.tv || tv;
    var 番 = 番卡(h.week, 0), 送 = (h.epic || []).map(送卡);
    return [排("戏院正在上映", (h.cinema || []).map(function (a) { return 影卡(a[0]); }).filter(Boolean), "#/see/cinema"),
      el("section", {}, el("div", { class: "row-h" }, el("h2", {}, "GitHub 今天最热"), el("a", { href: "#/gh/daily" }, "全部")), 列((gh.lists.daily || []).slice().sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5), function (x, i) { return 项目(x, i, "daily"); })),
      (h.gossip || []).length ? el("section", {}, el("div", { class: "row-h" }, el("h2", {}, "大家在吃什么瓜"), el("a", { href: "#/gossip/hot" }, "全部")), 列(h.gossip, 热行)) : null,
      排("今天更新的动漫", 番, "#/see/anime/week"), 排("今天免费领的游戏", 送, "#/play/free", 1),
      (h.steam || []).length ? 排("Steam 热卖", h.steam.map(function (a, i) { var x = h.apps[a]; return x && { n: x.n, im: x.im, 名次: i + 1, 角: x.off ? "-" + x.off + "%" : "", sub: x.p ? rm(x.p) : "免费", 开: function () { 游详(a, x); } }; }).filter(Boolean), "#/play/pc", 1) : null,
      (h.drop || []).length ? el("section", {}, el("div", { class: "row-h" }, el("h2", {}, "降价中"), el("a", { href: "#/buy/drop" }, "全部")), 列(h.drop.slice(0, 5), function (x) { return 电脑行(x); })) : null];
  }

  /* ---------- 星星点 7 下：我的收藏、想买的清单。密码只是挡一下旁边的人，东西都只在这台手机里 ---------- */
  var 点 = [], 开锁 = false, 盒签 = [["buy", "想买的清单"], ["fav", "我的收藏"]];
  function 点星(e) {
    var 现 = Date.now(); 点 = 点.filter(function (t) { return 现 - t < 4000; }); 点.push(现);
    if (点.length >= 7) { e.preventDefault(); 点 = []; 问密码(); }
  }
  function 问密码() {
    if (开锁) { location.hash = "#/box"; return; } if (窗) 窗.remove();
    var 入 = el("input", { type: "password", inputmode: "numeric", autocomplete: "off", "aria-label": "密码", placeholder: "密码" }), 错 = el("p", { class: "ln", role: "status" });
    窗 = el("dialog", { class: "sheet", "aria-label": "输入密码" }, el("div", { class: "grab" }), el("button", { class: "x", type: "button", "aria-label": "关闭", onclick: function () { 窗.close(); } }, svg("M6 6l12 12M18 6L6 18")), el("h3", {}, "输入密码"),
      el("form", { class: "btns", onsubmit: function (e) { e.preventDefault(); if (入.value === "0825") { 开锁 = true; 窗.close(); if (location.hash.indexOf("#/box") === 0) 画(); else location.hash = "#/box"; } else { 错.textContent = "不对，再试一次"; 入.value = ""; 入.focus(); } } }, 入, 错, el("button", { class: "btn main", type: "submit" }, "打开")));
    窗.addEventListener("close", function () { document.body.classList.remove("hold"); }); document.body.appendChild(窗); 窗.showModal(); 入.focus();
  }
  function 现价表() { var m = {}; [pc.list, ph.list, (D.parts || {}).list, 外设.gear, 外设.mob].forEach(function (L) { (L || []).forEach(function (x) { m[x.id] = x; }); }); return m; }
  function 画盒(k, 三) {
    if (!开锁) { setTimeout(问密码, 0); return [el("p", { class: "empty" }, "这里要密码。"), el("div", { class: "btns" }, el("button", { class: "btn main", type: "button", onclick: 问密码 }, "输入密码"))]; }
    if (三 && 三.indexOf("in=") === 0) {      // 从另一台手机搬过来
      try { var 来 = JSON.parse(decodeURIComponent(escape(atob(三.slice(3).replace(/-/g, "+").replace(/_/g, "/"))))), 有 = 盒(), 加 = 来.filter(function (x) { return x && x.u && x.n && !有.some(function (y) { return y.u === x.u && y.k === x.k; }); }); 存.set("box", JSON.stringify(加.concat(有))); 说("搬进来 " + 加.length + " 样"); } catch (e) { 说("这个链接坏了，重新复制一次"); }
      history.replaceState(null, "", "#/box/" + k);
    }
    var 全 = 盒(), L = 全.filter(function (x) { return x.k === k; }), 价 = {}; if (k === "buy") { if (L.some(function (x) { return x.id; }) && !要(["d-pc.js", "d-ph.js", "parts.js", "d-gear.js"])) return 等(); 收资料(); 价 = 现价表(); }
    var 现 = function (x) { var y = 价[x.id]; return y ? y.p : x.p; }, 拿掉 = function (x) { 存.set("box", JSON.stringify(盒().filter(function (y) { return !(y.u === x.u && y.k === x.k); }))); 画(); };
    var 表 = L.length ? el("ol", { class: "list" }, L.map(function (x) {
      var y = 价[x.id], 差 = y && x.p ? y.p - x.p : 0;
      return el("li", { class: "has" }, el(/^https:/.test(x.u) ? "a" : "div", /^https:/.test(x.u) ? { class: "row", href: x.u, target: "_blank", rel: "noopener" } : { class: "row" }, 照(x.im, "thumb"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), 现(x) ? el("span", { class: "buy" }, el("span", { class: "num price" }, rm(现(x))), 差 ? el("span", { class: "sub " + (差 < 0 ? "down" : "up") }, "比放进来时" + (差 < 0 ? "便宜 " : "贵 ") + rm(Math.abs(差))) : null) : null,
        el("span", { class: "meta" }, x.t ? el("span", {}, x.t) : null, y && y.x ? el("span", { class: "tag warn" }, "现在缺货") : null, el("span", {}, new Date(x.at).getMonth() + 1 + "月" + new Date(x.at).getDate() + "日放的")))), el("button", { class: "star", type: "button", "aria-pressed": true, "aria-label": "拿掉 " + x.n, onclick: function () { 拿掉(x); } }, svg(图标.star)));
    })) : el("p", { class: "empty" }, k === "buy" ? "还没有东西。看到想买的，点旁边的星星就会放进来。" : "还没有收藏。点项目旁边的星星，或者海报里的「收藏」。");
    var 出 = [表];
    if (k === "buy") {
      var 名 = el("input", { type: "text", placeholder: "自己加一样，例如 椅子", "aria-label": "名字" }), 钱 = el("input", { type: "number", inputmode: "decimal", placeholder: "价钱", "aria-label": "价钱" });
      if (L.length) 出.push(el("div", { class: "card total" }, el("p", { class: "sum" }, "总共 ", el("span", { class: "num price" }, rm(Math.round(L.reduce(function (s, x) { return s + 现(x); }, 0) * 100) / 100)))));
      出.push(el("form", { class: "tools own", onsubmit: function (e) { e.preventDefault(); if (!名.value.trim()) return; var A = 盒(); A.unshift({ k: "buy", t: "自己加的", n: 名.value.trim().slice(0, 80), im: "", u: "own:" + Date.now(), p: +钱.value || 0, id: "", at: Date.now() }); 存.set("box", JSON.stringify(A)); 画(); } }, 名, 钱, el("button", { class: "pill big", type: "submit" }, "加")));
    }
    if (全.length) {
      var 字 = L.map(function (x, i) { return (i + 1) + ". " + x.n + (现(x) ? "  " + rm(现(x)) : "") + (/^https:/.test(x.u) ? "\n" + x.u : ""); }).join("\n");
      出.push(el("div", { class: "watch" }, L.length ? el("a", { class: "go", href: "https://wa.me/?text=" + encodeURIComponent(字), target: "_blank", rel: "noopener" }, "WhatsApp 发给别人") : null,
        el("button", { class: "go", type: "button", onclick: function () { var 址 = location.origin + location.pathname + "#/box/" + k + "/in=" + btoa(unescape(encodeURIComponent(JSON.stringify(全)))).replace(/\+/g, "-").replace(/\//g, "_"); (navigator.clipboard ? navigator.clipboard.writeText(址) : Promise.reject()).then(function () { 说("复制好了，到另一台手机打开"); }, function () { window.prompt("长按复制", 址); }); } }, "搬到另一台手机")));
    }
    出.push(注("这些只存在这台手机里，不会上传，我也看不到。清掉浏览器资料就会不见。iPhone 上，桌面图标打开的和 Safari 打开的是分开存的，固定用一个就好。")); return 出;
  }

  /* ---------- 关于 ---------- */
  function 链(t, u) { return el("a", { class: "in", href: u, target: "_blank", rel: "noopener" }, t); }
  function 关于() {
    var 时 = D.times || {};
    return [el("div", { class: "card" }, el("p", {}, "GitHub 榜和吃瓜每小时更新，其他每天早上和晚上各更新一次。不用登录，没有广告，不记录你是谁。"), el("p", {}, "放到手机桌面：iPhone 用 Safari 打开，点分享，再点「加到主屏幕」；安卓用 Chrome 打开，点右上三点，再点「加到主屏幕」。")),
      el("h2", {}, "资料更新时间"), el("div", { class: "card times" }, Object.keys(时).filter(function (k) { return 时[k]; }).map(function (k) { return el("p", {}, el("span", {}, k), el("span", {}, 时[k].slice(5))); })),
      el("h2", {}, "资料从哪里来"), el("div", { class: "card" }, el("p", {}, 链("GitHub", "https://github.com/trending"), "、", 链("Hugging Face", "https://huggingface.co/models?sort=trending"), "；模型速度：", 链("LLMCheck", "https://llmcheck.net/blog/best-local-llm-16gb-mac/"), "、", 链("willitrunai", "https://willitrunai.com/best-local-llm-for/m1-16gb")),
        el("p", {}, "价钱：", 链("NB Plaza", "https://www.nbplaza.com.my"), "、", 链("Ideal Tech", "https://idealtech.com.my"), "、", 链("Brightstar", "https://brightstarcomp.com"), "、", 链("DirectD", "https://www.directd.com.my"), "、", 链("苹果", "https://www.apple.com/my"), "。只比价，不卖东西，也不收店家的钱。"),
        el("p", {}, "显卡和处理器成绩：", 链("Tom's Hardware", "https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html"), "（2026 年 11 月）"), el("p", {}, "影视：", 链("GSC", "https://www.gsc.com.my"), "、", 链("Netflix 官方榜", "https://www.netflix.com/tudum/top10/malaysia"), "、", 链("AniList", "https://anilist.co"), "、", 链("Bangumi", "https://bgm.tv"), "、", 链("TVmaze", "https://www.tvmaze.com"), "、Apple、", 链("Wikidata", "https://www.wikidata.org")),
        el("p", {}, "游戏：", 链("Steam", "https://store.steampowered.com"), "、", 链("Epic", "https://store.epicgames.com"), "、App Store"), el("p", {}, "书：", 链("Kinokuniya", "https://www.kinokuniya.com.my"), "、", 链("大众书局", "https://www.popularonline.com.my"), "、", 链("Open Library", "https://openlibrary.org"), "、", 链("古登堡计划", "https://www.gutenberg.org")), el("p", {}, "影视和书只放正版平台的链接，这里不放片子。"))];
  }

  /* ---------- 换页 ---------- */
  var 旧址 = { "pc": "buy", "ph": "buy/phone", "tv": "see", "ai": "gh/ai" };
  function 位置() {
    var h = location.hash.replace(/^#\/?/, "").split("/"); if (旧址[h[0]]) { var 新 = h[0] === "pc" && /^(pick|diy|parts)$/.test(h[1]) ? "buy/" + h.slice(1).join("/") : 旧址[h[0]]; history.replaceState(null, "", "#/" + 新); h = 新.split("/"); }
    if (h[0] !== "me" && h[0] !== "box" && !底.some(function (x) { return x[0] === h[0]; })) h = ["home"];
    return [h[0], h[1] || "", h.slice(2).join("/")];
  }
  var 上次 = null, 径 = [];      // 径＝在这里走过的页；上一页刚好是上一层才真的后退，不会退出网站
  function 画(留) {
    var p = 位置(), 区 = p[0], 签们 = { gh: Object.keys(GH页).map(function (k) { return [k, GH页[k]]; }), see: 看签, play: 玩签, gossip: 瓜签, box: 盒签 }[区] || [], 现 = 签们.some(function (x) { return x[0] === p[1]; }) ? p[1] : 签们.length ? 签们[0][0] : p[1];
    var 挑 = 区 === "buy" && 现 === "diy" && p[2] && p[2].charAt(0) !== "=", 回 = 区 === "buy" ? (挑 ? "buy/diy" : "buy") : 区 === "see" ? "see/" + 现 : "home";
    var 子 = 区 === "me" ? "关于" : 区 === "buy" && 买页[现] ? (挑 ? "选配件" : 买页[现][0]) : 区 === "see" && p[2] ? (p[2] === "week" ? "动漫更新时间" : (全部页[p[2]] || [""])[0]) : "";
    var 址 = p.join("/"), 顶 = 址 !== 上次, 高 = window.scrollY;
    // 顶栏：分区首页放名字，里面一层放返回和标题
    bar.textContent = "";
    if (子) bar.appendChild(el("a", { class: "back", href: "#/" + 回, "aria-label": "返回", onclick: function (e) { if (径.length > 1 && 径[径.length - 2].replace(/\/+$/, "") === 回) { e.preventDefault(); history.back(); } } }, svg(图标.back), el("h1", {}, 子)));
    else { bar.appendChild(el("a", { class: "logo", href: "#/home", onclick: 点星 }, svg(图标.star), el(区 === "home" ? "h1" : "span", {}, "拾星"))); bar.appendChild(el("button", { class: "about", type: "button", "aria-label": "重新读最新的", onclick: function () { 查新(true); } }, svg(图标.again))); bar.appendChild(el("a", { class: "about", href: "#/me", "aria-label": "关于和更新时间" }, svg(图标.me))); }
    tabs.textContent = ""; tabs.hidden = !签们.length || !!子;
    if (!tabs.hidden) 签们.forEach(function (x) { var a = el("a", { href: "#/" + 区 + "/" + x[0], "aria-current": x[0] === 现 ? "page" : null }, x[1]); tabs.appendChild(a); if (x[0] === 现) setTimeout(function () { tabs.scrollLeft = a.offsetLeft - tabs.clientWidth / 2 + a.offsetWidth / 2; }, 0); });
    nav.textContent = ""; 底.forEach(function (x) { nav.appendChild(el("a", { href: "#/" + x[0], "aria-current": x[0] === 区 ? "page" : null }, svg(图标[x[0]]), x[1])); });
    if (窗 && 窗.open && 顶) 窗.close();
    var L = 区 === "home" ? 首页() : 区 === "gh" ? 画GH(现) : 区 === "buy" ? 画买(现, p[2]) : 区 === "see" ? 画看(现, p[2]) : 区 === "play" ? 画玩(现) : 区 === "gossip" ? 画瓜(现) : 区 === "box" ? 画盒(现, p[2]) : 关于();
    main.textContent = ""; L.forEach(function (x) { if (x) main.appendChild(x); }); main.className = "wrap at-" + 区;
    if (顶) window.scrollTo(0, 0); else if (!留) window.scrollTo(0, Math.min(高, document.documentElement.scrollHeight));
    上次 = 位置().join("/"); if (顶) { if (径[径.length - 2] === 上次) 径.pop(); else if (径[径.length - 1] !== 上次) 径.push(上次); }
    document.title = (子 || (签们.filter(function (x) { return x[0] === 现; })[0] || ["", ""])[1] || (区 === "buy" ? "买" : "")) + (区 === "home" ? "拾星" : " · 拾星");
  }
  window.拾星 = { el: el, svg: svg, 图标: 图标, 列: 列, 外: 外, rm: rm, 量: 量, 图: 图, 电脑行: 电脑行, 选单: 选单, 存: 存, 几天前: 几天前, 价头: 价头, 注: 注, 段: 段, 弹: 弹, 说: 说, 画: function () { 画(); }, pc: function () { return pc.list; } };
  if (!window.D) { main.textContent = ""; main.appendChild(el("p", { class: "empty" }, "资料没读到，请重新整理一次页面。")); return; }
  document.querySelector(".skip").addEventListener("click", function (e) { e.preventDefault(); main.focus(); });
  window.addEventListener("hashchange", function () { 画(); }); 画();
  /* 有没有新版：打开时、从后台回来时、开着每五分钟，各比一次版号。有新的就换；正在打字或看详情就先提醒，不打断 */
  function 换新(v) { try { sessionStorage.setItem("换过", v); } catch (e) { } location.replace(location.pathname + "?v=" + v + location.hash); }
  function 查新(手动) {
    if (!window.fetch || location.protocol === "file:") { if (手动) location.reload(); return; }
    fetch("version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      var 换过 = ""; try { 换过 = sessionStorage.getItem("换过") || ""; } catch (e) { }
      if (!j.v || j.v === window.V) { if (手动) 说("已经是最新的，" + (D.built || "").slice(11) + " 更新"); return; }
      var 忙 = (窗 && 窗.open) || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "") || /^#\/(buy\/(pick|diy)|box)/.test(location.hash);
      if (手动 || (!忙 && 换过 !== j.v)) return 换新(j.v);
      if (!document.querySelector(".fresh")) document.body.appendChild(el("button", { class: "fresh", type: "button", onclick: function () { 换新(j.v); } }, "有新的，点一下更新"));
    }).catch(function () { if (手动) 说("没连上网络，等一下再试"); });
  }
  查新();
  document.addEventListener("visibilitychange", function () { if (!document.hidden) 查新(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) 查新(); });
  setInterval(function () { if (!document.hidden) 查新(); }, 3e5);
})();
