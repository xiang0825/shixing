/* 拾星。资料分几份 js，点到哪个分区才读哪一份。所有外来文字都用文字节点放进去，不当网页代码执行。 */
(function () {
  "use strict";
  var D = window.D || {}, $ = function (i) { return document.getElementById(i); }, main = $("main"), bar = $("bar"), tabs = $("tabs"), nav = $("nav");
  var 图标 = {
    home: "M12 2.5l2.7 6.3 6.8.6-5.2 4.5 1.6 6.7-5.9-3.6-5.9 3.6 1.6-6.7L2.5 9.4l6.8-.6z", gh: "M5 20v-7M12 20V4M19 20v-11", buy: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2", see: "M4 6h16v12H4zM10 9.5v5l4.5-2.5z", play: "M7 8h10a4 4 0 0 1 4 4v2a3 3 0 0 1-5.4 1.8L15 15H9l-.6.8A3 3 0 0 1 3 14v-2a4 4 0 0 1 4-4zM8 10.5v3M6.5 12h3M16 11v.01M17.5 13v.01",
    explore: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM16.24 7.76l-1.8 5.41-5.41 1.8 1.8-5.41z", chev: "M9 6l6 6-6 6",
    alert: "M12 4l9 16H3zM12 10v4.5M12 17.2v.01", ball: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8l3.8 2.8-1.5 4.4H9.7l-1.5-4.4zM12 3v5M3.6 9.2l4.6 1.6M5.8 18.6l3.9-3.4M18.2 18.6l-3.9-3.4M20.4 9.2l-4.6 1.6", flag: "M5 21V4h14l-2.5 4.5L19 13H5M9.5 4v9M14 4v9M5 8.5h12", gold: "M7 9h10l3 9H4zM9 5h6l1.2 4H7.8z",
    car: "M3 16v-3.5l2-1 2-4.5h9l3 4.5 2 1V16h-2.2M8.8 16h6.4M5 11.5h14M7 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
    gossip: "M3 10h18a9 9 0 0 1-18 0zM8 13v.01M12 14.5v.01M16 13v.01M12 10V7",
    back: "M15 5l-7 7 7 7", me: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8v.01", star: "M12 2.5l2.7 6.3 6.8.6-5.2 4.5 1.6 6.7-5.9-3.6-5.9 3.6 1.6-6.7L2.5 9.4l6.8-.6z",
    near: "M4 20h16M6 20V9l6-5 6 5v11M10 20v-5h4v5M10 11h.01M14 11h.01", eat: "M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 12.5V21M17 3c-2 1.5-2.5 4-2.5 7H17zM17 10v11", trip: "M3 13l18-8-6 16-3.5-6.5z",
    find: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20.5 20.5", sun: "M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.8 1.8M17.2 17.2L19 19M19 5l-1.8 1.8M6.8 17.2L5 19",
    again: "M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6",
    job: "M4 8h16v11H4zM9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 13h16M12 12v2", pin: "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 7.2a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z", used: "M7 7h11l-3-3M17 17H6l3 3M18 7v4M6 17v-4", out: "M9 5h10v10M19 5L6 18",
    pick: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5", diy: "M14 6a4 4 0 0 0 5 5l-8.5 8.5a2.1 2.1 0 0 1-3-3L16 8M14 6l3-3a4 4 0 0 1 4 4l-3 3", lap: "M5 5h14v10H5zM2.5 19h19", pc: "M4 5h16v11H4zM9 20h6M12 16v4", part: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
    gear: "M8 3h8a4 4 0 0 1 4 4v7a7 7 0 0 1-14 0V7a4 4 0 0 1 2-4zM12 3v6", ph: "M7 3h10v18H7zM11 18h2", mob: "M4 13v-1a8 8 0 0 1 16 0v1M4 13h3v6H5a1 1 0 0 1-1-1zM20 13h-3v6h2a1 1 0 0 0 1-1z", drop: "M4 5v7l8 8 7-7-8-8zM8 9v.01"
  };
  var 底 = [["home", "发现"], ["see", "看"], ["play", "玩"], ["buy", "买"], ["explore", "探索"]];
  var 副区 = { gossip: "吃瓜", gh: "GitHub", car: "车", job: "工作" };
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
  function 照(源, 类, 备, 标) {
    var 空 = function () { return el("span", { class: 类 + " none" }, 备 ? el("span", {}, 备) : svg(标 || 图标.star)); };
    if (!源) return 空();
    var i = el("img", { class: 类, src: 外(源), alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer" });
    i.addEventListener("error", function () { i.replaceWith(空()); }); return i;
  }
  /* 滑到快到底就自动接着出。续＝手上的用完了，再去哪里读（回 Promise，读到空的就是真的没了） */
var 看着 = [];
  function 到底(钮) {
    if (!window.IntersectionObserver) return;
    看着 = 看着.filter(function (a) { var 在 = document.contains(a[0]) || Date.now() - a[2] < 3000; if (!在) a[1].disconnect(); return 在; });      // 已经不在页面上的就不再看着
    var o = new IntersectionObserver(function (e) { if (document.contains(钮) && e[e.length - 1].isIntersecting && 钮.style.display !== "none" && !钮.disabled && !钮.停) 钮.click(); }, { rootMargin: "900px 0px" }); o.observe(钮); 看着.push([钮, o, Date.now()]);
  }
  function 列(items, 画, 每次, 续) {
    var ul = el("ol", { class: "list" }), box = el("div"), n = 0, 步 = 每次 || 30;
    if (!items.length && !续) return el("p", { class: "empty" }, "没有符合的，换个条件试试。");
    var b = el("button", { class: "more", type: "button", onclick: 加 });
    function 钮字() { var 剩 = items.length - n; b.textContent = 剩 > 0 ? "再看 " + Math.min(步, 剩) + " 个" : "再往下看"; b.style.display = 剩 > 0 || 续 ? "" : "none"; }
    function 加() {
      b.停 = false; if (n >= items.length && 续) {
        b.disabled = true; b.textContent = "正在读…";
        续(items).then(function (L) { b.disabled = false; if (!L.length) 续 = null; else { items = items.concat(L); 加(); } 钮字(); if (!items.length) box.replaceChildren(el("p", { class: "empty" }, "没有符合的，换个条件试试。")); }, function (e) { b.disabled = false; b.textContent = e && e.message || "没读到，点一下再试"; b.停 = true; }); return;
      }
      items.slice(n, n + 步).forEach(function (x, i) { var r = 画(x, n + i); ul.appendChild(r && r.东 ? el("li", { class: "has" }, r, 星(r.东)) : el("li", {}, r)); }); n = Math.min(n + 步, items.length); 钮字();
    }
    加(); box.appendChild(ul); box.appendChild(b); if (步 >= 20 || 续) 到底(b); return box;
  }

  /* ---------- 收起来：收藏和想买的，只存在这台手机 ---------- */
  function 盒() { try { return JSON.parse(存.get("box", "[]")) || []; } catch (e) { return []; } }
  function 收着(东) { return 盒().some(function (x) { return x.u === 东.u && x.k === 东.k; }); }
  function 收放(东) {      // 有就拿掉，没有就放进去；回 true＝现在在里面
    var L = 盒(), i = L.findIndex(function (x) { return x.u === 东.u && x.k === 东.k; });
    if (i >= 0) L.splice(i, 1); else L.unshift({ k: 东.k, t: 东.t, n: 东.n, im: 东.im || "", u: 东.u, p: 东.p || 0, id: 东.id || "", c: 东.币 || "", at: Date.now() });
    存.set("box", JSON.stringify(L)); 镜(); 说(i >= 0 ? "拿掉了" : 东.k === "buy" ? "放进想买的清单了" : "收藏好了"); return i < 0;
  }
  function 星(东) {
    var b = el("button", { class: "star", type: "button", "aria-pressed": 收着(东), "aria-label": (东.k === "buy" ? "想买 " : "收藏 ") + 东.n, onclick: function () { b.setAttribute("aria-pressed", 收放(东)); } }, svg(图标.star)); return b;
  }
  function 说(文) { var o = document.querySelector(".toast"); if (o) o.remove(); var t = el("div", { class: "toast", role: "status" }, 文); (窗 && 窗.open ? 窗 : document.body).appendChild(t); setTimeout(function () { t.remove(); }, 1800); }

  /* ---------- 海报：横着滑的一排、整面墙、点开的详情 ---------- */
  function 卡(x, 宽) {      // x: {n, sub, im, 角, 名次, 开}
    return el("button", { class: 宽 === 2 ? "card-p card-q" : 宽 ? "card-w" : "card-p", type: "button", onclick: x.开 }, el("span", { class: "pic" }, 照(x.im, "pimg", x.n), x.名次 ? el("span", { class: "no" }, x.名次) : null, x.角 ? el("span", { class: "corner" + (/缺货|已播|快来了/.test(x.角) ? " off" : "") }, x.角) : null),
      el("span", { class: "t" }, x.n), x.sub ? el("span", { class: "s" }, x.sub) : null);
  }
  function 排(标题, 卡们, 去, 宽, 注文) {
    if (!卡们.length) return null;
    return el("section", { class: "shelf" }, el("div", { class: "row-h" }, el("h2", {}, 标题), 去 ? el("a", { href: 去 }, "全部") : null), 注文 ? el("p", { class: "lead" }, 注文) : null, el("div", { class: "strip" }, 卡们.map(function (x) { return 卡(x, 宽); })));
  }
  function 墙(卡们, 宽, 大) {
    if (!卡们.length) return el("p", { class: "empty" }, "这里暂时没有。");
    var g = el("div", { class: "wall" + (宽 === 1 ? " w" : "") + (大 ? " two" : "") }), n = 0, b = el("button", { class: "more", type: "button", onclick: 加 });
    function 加() { 卡们.slice(n, n + 24).forEach(function (x) { g.appendChild(卡(x, 宽)); }); n += 24; b.textContent = "再看更多"; b.style.display = n >= 卡们.length ? "none" : ""; }
    加(); 到底(b); return el("div", {}, g, b);
  }
  var 窗 = null;
  function 收钮(东) { var 字 = function (有) { return 有 ? "已经收好，再点拿掉" : 东.k === "buy" ? "放进想买的清单" : "收藏"; }, b = el("button", { class: "btn", type: "button", "aria-pressed": 收着(东), onclick: function () { var 有 = 收放(东); b.setAttribute("aria-pressed", 有); b.lastChild.textContent = 字(有); } }, svg(图标.star), el("span", {}, 字(收着(东)))); return b; }
  function 弹(x) {      // {n, o, im, 横, 行:[], 标:[], d, 钮:[[字, 网址, 免费]], u: 收藏要记哪个网址（没写就用最后一个按钮）, id: 比价用的编号, 副: 主要的按钮在 体 里}
    if (窗) 窗.remove();
    var 关 = function () { 窗.close(); };
    窗 = el("dialog", { class: "sheet", "aria-label": x.n }, el("div", { class: "grab" }), el("button", { class: "x", type: "button", "aria-label": "关闭", onclick: 关 }, svg("M6 6l12 12M18 6L6 18")),
      el("div", { class: "top" + (x.横 ? " h" : "") }, x.无图 ? null : 照(x.im, "pbig", x.n), el("div", { class: "info" }, el("h3", {}, x.n), x.o && x.o !== x.n ? el("p", { class: "orig" }, x.o) : null, (x.行 || []).filter(Boolean).map(function (t) { return el("p", { class: "ln" }, t); }))),
      (x.标 || []).filter(Boolean).length ? el("div", { class: "tags" }, x.标.filter(Boolean).map(function (t) { return el("span", { class: "tag" }, t); })) : null, x.d ? el("p", { class: "d" }, x.d) : null, x.体 || null,
      el("div", { class: "btns" }, (x.钮 || []).map(function (b, i) { var 类 = "btn" + (i || x.副 ? "" : " main"); return typeof b[1] === "function" ? el("button", { class: 类, type: "button", onclick: function () { 窗.close(); b[1](); } }, b[0]) : /^kazumi:\/\/(bangumi\/\d+$|search\?query=)/.test(b[1]) ? el("a", { class: 类, href: b[1], onclick: function () { setTimeout(function () { if (!document.hidden) 说("没有打开的话，Kazumi 要更新到 2.4.0 以上"); }, 2500); } }, b[0]) : el("a", { class: 类, href: 外(b[1]), target: "_blank", rel: "noopener" }, b[0] + (b[2] ? "（免费）" : "")); }), x.钮 && x.钮[0] ? 收钮({ k: x.买 ? "buy" : "fav", t: x.类 || "", n: x.n, im: x.im, u: x.u || x.钮[x.钮.length - 1][1], p: x.买 || 0, 币: x.币, id: x.id }) : null));
    窗.addEventListener("click", function (e) { if (e.target === 窗) 关(); });
    窗.addEventListener("close", function () { document.body.classList.remove("hold"); });
    document.body.appendChild(窗); document.body.classList.add("hold"); 窗.showModal();
  }

  /* ---------- 按需读资料 ---------- */
  var 载着 = {}, 载约 = {}, 坏着 = {}, 等着 = null, 等可 = false;      // 载着[f]＝2 读好了；等着＝现在这一页在等哪几份
  function 载(f) {      // 同一份同一时间只读一次
    return 载约[f] || (载约[f] = new Promise(function (好, 坏) {
      载着[f] = 1; 坏着[f] = 0; var s = document.createElement("script"); s.src = f + (window.V ? "?v=" + window.V : "");
      s.onload = function () { 载着[f] = 2; 好(); }; s.onerror = function () { 载着[f] = 0; 坏着[f] = Date.now(); delete 载约[f]; s.remove(); 坏(); }; document.head.appendChild(s);
    }));
  }
  function 齐了() { if (等着 && 等着.every(function (g) { return 载着[g] === 2 || (等可 && 坏着[g]); })) { 等着 = null; 画(true); } }
  function 要(们, 可无) {      // 都读好了回 true；没有就去读，读完自动重画。可无＝这份读不到也没关系，别的照样显示
    var 缺 = 们.filter(function (f) { return 载着[f] !== 2 && !(可无 && 坏着[f] && Date.now() - 坏着[f] < 6e4); }); if (!缺.length) return true;
    等着 = (可无 && 等着 || []).concat(们); 等可 = !!可无;
    缺.forEach(function (f) {
      载(f).then(齐了, function () { if (!等着 || 等着.indexOf(f) < 0) return; if (等可) return 齐了(); 等着 = null; main.textContent = ""; main.appendChild(el("p", { class: "empty" }, "没读到资料，看一下网络，再点一次。")); });
    });
    return false;
  }
  var 读着 = false;
  function 读(们, 做) {      // 读好这几份就做一件事（不重画整页）
    var 差 = 们.filter(function (f) { return 载着[f] !== 2; }); if (!差.length) return 做();
    if (读着) return; 读着 = true; var 在 = location.hash; 说("正在读…");
    Promise.all(差.map(载)).then(function () { 读着 = false; if (location.hash === 在) 做(); }, function () { 读着 = false; 说("没读到，再点一次"); });
  }
  var 等 = function () { return [el("p", { class: "empty" }, "正在读…")]; };

  /* ---------- 位置：只存在这台手机，城市在手机里比对 ---------- */
  var 有热 = { MY: "马来西亚", SG: "新加坡", TW: "台湾", HK: "香港", US: "美国", GB: "英国", JP: "日本", KR: "韩国", TH: "泰国", ID: "印尼", PH: "菲律宾", VN: "越南", AU: "澳洲", IN: "印度" };
  var 区字 = null; try { 区字 = new Intl.DisplayNames(["zh-Hans"], { type: "region" }); } catch (e) { }
  function 国字(c) { try { return 有热[c] || (区字 && 区字.of(c).replace(/^中国(香港|澳门).*$/, "$1")) || c; } catch (e) { return c; } }
  function 英国名(c) { try { return new Intl.DisplayNames(["en"], { type: "region" }).of(c); } catch (e) { return c; } }
  function 猜国() {
    var z = ""; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { }
    var m = { "Asia/Kuala_Lumpur": "MY", "Asia/Kuching": "MY", "Asia/Singapore": "SG", "Asia/Taipei": "TW", "Asia/Hong_Kong": "HK", "Asia/Tokyo": "JP", "Asia/Seoul": "KR", "Asia/Bangkok": "TH", "Asia/Jakarta": "ID", "Asia/Makassar": "ID", "Asia/Manila": "PH", "Asia/Ho_Chi_Minh": "VN", "Asia/Saigon": "VN", "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Europe/London": "GB", "Europe/Berlin": "DE", "Europe/Paris": "FR", "Europe/Amsterdam": "NL", "Europe/Madrid": "ES", "Europe/Stockholm": "SE", "America/Toronto": "CA", "America/Vancouver": "CA", "Pacific/Auckland": "NZ", "Asia/Dubai": "AE" };
    return m[z] || (/^Australia\//.test(z) ? "AU" : /^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Anchorage|Boise)$/.test(z) ? "US" : "MY");
  }
  var 位 = null; try { 位 = JSON.parse(存.get("loc", "null")); } catch (e) { } if (!位 || !/^[A-Z]{2}$/.test(位.c || "")) 位 = { c: 猜国(), n: "", z: "", s: "", la: 0, lo: 0 };
  function 位字() { return (位.n ? (位.z || 位.n) + "，" : "") + 国字(位.c); }
  function 定(c, 城) { 位 = { c: c, n: 城 ? 城[0] : "", la: 城 ? 城[1] : 0, lo: 城 ? 城[2] : 0, s: 城 && 城[3] || "", z: 城 && 城[4] || "" }; 存.set("loc", JSON.stringify(位)); }
  function 远近(a, b, c, d) { var r = Math.PI / 180, x = ((d - b + 540) % 360 - 180) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; }
  function 位条(说) { return el("button", { class: "where", type: "button", onclick: 选位 }, svg(图标.pin), el("b", {}, 位字()), el("span", {}, 说 || "换地区")); }
  var 读地 = false;
  function 选位() {
    var 开 = function () {
      if (窗) 窗.remove(); var G = window.GEO.c, 况 = el("p", { class: "ln", role: "status" }), 关 = function () { 窗.close(); };
      var 国 = el("select", { "aria-label": "国家", onchange: function () { 填(); } }), 城 = el("select", { "aria-label": "城市" });
      var 码 = Object.keys(G).filter(function (c) { return !有热[c]; }).sort(function (a, b) { return 国字(a).localeCompare(国字(b), "zh"); });
      Object.keys(有热).concat(码).forEach(function (c) { var o = el("option", { value: c }, 国字(c)); o.selected = c === 位.c; 国.appendChild(o); });
      function 填() { 城.textContent = ""; 城.appendChild(el("option", { value: "" }, "整个国家")); (G[国.value] || []).slice().sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (x) { var o = el("option", { value: (G[国.value] || []).indexOf(x) }, x[4] ? x[4] + " " + x[0] : x[0]); o.selected = 国.value === 位.c && x[0] === 位.n && x[1] === 位.la; 城.appendChild(o); }); }
      填();
      function 找我() {
        if (!navigator.geolocation) { 况.textContent = "这个浏览器不给位置，自己选也可以"; return; } 况.textContent = "正在找…";
        var 本 = 窗; navigator.geolocation.getCurrentPosition(function (p) {
          if (!本.open) return;
          var a = p.coords.latitude, b = p.coords.longitude, 好 = null, 近 = 1e9, 国好 = "";
          Object.keys(G).forEach(function (c) { G[c].forEach(function (x) { var d = 远近(a, b, x[1], x[2]); if (d < 近) { 近 = d; 好 = x; 国好 = c; } }); });
          定(国好, 好); 关(); 画(); 说("你在 " + 位字() + " 附近");
        }, function () { 况.textContent = "没有拿到位置。到手机设置里让浏览器用位置，或者下面自己选"; }, { timeout: 12000, maximumAge: 6e5 });
      }
      窗 = el("dialog", { class: "sheet", "aria-label": "选地区" }, el("div", { class: "grab" }), el("button", { class: "x", type: "button", "aria-label": "关闭", onclick: 关 }, svg("M6 6l12 12M18 6L6 18")), el("h3", {}, "你在哪里？"), el("p", { class: "ln" }, "热搜、工作、二手、配电脑都会跟着换。位置只留在这台手机，不会传出去。"),
        el("div", { class: "btns" }, el("button", { class: "btn main", type: "button", onclick: 找我 }, "用我现在的位置"), 况, 国, 城, el("button", { class: "btn", type: "button", onclick: function () { 定(国.value, 城.value === "" ? null : G[国.value][+城.value]); 关(); 画(); } }, "就选这里")));
      窗.addEventListener("click", function (e) { if (e.target === 窗) 关(); }); 窗.addEventListener("close", function () { document.body.classList.remove("hold"); });
      document.body.appendChild(窗); document.body.classList.add("hold"); 窗.showModal();
    };
    if (window.GEO) return 开(); if (读地) return; 读地 = true; var s = document.createElement("script"); s.src = "geo.js" + (window.V ? "?v=" + window.V : ""); s.onload = 开; s.onerror = function () { 读地 = false; s.remove(); 说("没读到城市资料，看一下网络"); }; document.head.appendChild(s);
  }
  function 热国() { return 有热[位.c] ? 位.c : "US"; }
  function 热料(可无) { return 要(["d-hot-" + 热国() + ".js"], 可无) ? D["hot_" + 热国()] || {} : null; }

  /* ---------- GitHub ---------- */
  var gh = D.gh || { lists: {}, repos: {}, cats: [], langs: [] }, 库 = gh.repos;
  function 收G() { [D.ghm, D.ghc].forEach(function (g) { if (g && !g.收) { g.收 = 1; Object.keys(g.repos).forEach(function (k) { 库[k] = g.repos[k]; }); Object.keys(g.lists).forEach(function (k) { gh.lists[k] = g.lists[k]; }); gh.cats = g.cats; gh.langs = g.langs || []; gh.updated = g.updated; } }); }
  function 项目(x, i, k) {
    var r = 库[x[0]] || {}, s = x[0].split("/"), 期 = { daily: "今天", weekly: "本周", monthly: "本月", top: "比昨天" }[(k || "").split("_")[0]];
    var 行 = el("a", { class: "row", href: "https://github.com/" + encodeURI(x[0]), target: "_blank", rel: "noopener" }, el("span", { class: "rank" + (i < 3 ? " t" : "") + (i > 998 ? " s" : "") }, i + 1),
      el("span", { class: "mid" }, el("span", { class: "name" }, s[1]), r.d && el("span", { class: "desc" }, r.d), el("span", { class: "meta" }, r.l && el("span", {}, r.l), x[1] > 0 ? el("span", {}, "共 " + 万(r.s) + " 星") : null, r.c ? el("span", {}, r.c.slice(0, 7) + " 出的") : null)),
      el("span", { class: "end" }, x[1] > 0 ? [el("span", { class: "num hot" }, "+" + x[1].toLocaleString("en")), el("span", { class: "sub" }, 期 || "新增")] : [el("span", { class: "num" }, 万(r.s || 0)), el("span", { class: "sub" }, "星")]));
    行.东 = { k: "fav", t: "GitHub", n: s[1], u: "https://github.com/" + x[0] }; return 行;
  }
  /* 手上的看完了，直接在你手机上问 GitHub 官方接着读。一次问太大的范围官方会漏算，所以照星数一段一段往下问（上～下），没有底 */
  function 接(条件, 排) {
    var 见 = {}, 页 = 0, 上 = null, 下 = 0, 头 = true;
    function 段落(顶) { 上 = 顶; 下 = Math.max(1, Math.floor(顶 * 0.6)); 页 = 0; }
    function 收(x) {
      见[x.full_name] = 1; if (!(库[x.full_name] && /[\u4e00-\u9fff]/.test(库[x.full_name].d || ""))) 库[x.full_name] = { s: x.stargazers_count, l: x.language || "", d: (x.description || "").slice(0, 200), c: x.created_at };
      return [x.full_name, 0];
    }
    function 问(次) {
      if (页 >= 10 && 上 === null) return Promise.resolve([]);
      var q = (条件 + (上 !== null ? " stars:" + 下 + ".." + 上 : /stars:/.test(条件) ? "" : " stars:>1")).trim();
      return fetch("https://api.github.com/search/repositories?per_page=100&order=desc&sort=" + (排 || "stars") + "&page=" + (页 + 1) + "&q=" + encodeURIComponent(q)).then(function (r) {
        if (r.status === 403 || r.status === 429) throw new Error("GitHub 说看太快了，等一分钟再点这里"); if (!r.ok) throw new Error("没读到，点一下再试"); return r.json();
      }).then(function (j) {
        var M = j.items || [], L = M.filter(function (x) { return !见[x.full_name]; }).map(收); 页++;
        if (上 !== null) {      // 这一段看完了，换更低的一段
          if (页 >= 10 && M.length) 段落(M[M.length - 1].stargazers_count); else if (M.length < 100) { if (下 <= 1) { 页 = 10; 上 = null; } else 段落(下 - 1); }
        } else if (M.length < 100) 页 = 10;
        return L.length || 次 > 5 || (页 >= 10 && 上 === null) ? L : 问(次 + 1);
      });
    }
    return function (有) {
      if (头) { 头 = false; 有.forEach(function (x) { 见[x[0]] = 1; }); var 末 = 有[有.length - 1], 星 = 末 && (库[末[0]] || {}).s; if (星 > 1 && 排 !== "updated") 段落(星); }
      return 问(0);
    };
  }
  function 榜(k, 条件) { var L = (gh.lists[k] || []).slice(); if (/^(daily|weekly|monthly)/.test(k)) L.sort(function (a, b) { return b[1] - a[1]; }); return 列(L, function (x, i) { return 项目(x, i, k); }, 30, 条件 ? 接(条件) : null); }
  var 新期 = "new_month", 类现 = "ai", 语现 = "", 语榜 = "python", 找G = { q: "", 排: "stars", 语: "" };
  var GH页 = {
    daily: "今天", weekly: "本周", monthly: "本月", top: "总榜", "new": "新出的", cat: "分类", lang: "语言", find: "找项目", ai: "本地 AI", more: "别的平台"
  };
  var 分题 = { ai: "ai-agents", llm: "llm", rag: "rag", mcp: "mcp", sd: "stable-diffusion", cv: "computer-vision", game: "game-development", godot: "godot", unity: "unity", emu: "emulator", auto: "automation", crawl: "web-scraping", bot: "bot", dl: "downloader", self: "self-hosted", home: "home-automation", app: "android", ios: "ios", mac: "macos", win: "windows", linux: "linux", cli: "cli", media: "media-player", video: "video", music: "music", photo: "photos", ebook: "ebook", note: "note-taking", prod: "productivity", design: "ui", web: "frontend", api: "backend", db: "database", ops: "devops", sec: "security", priv: "privacy", money: "finance", learn: "tutorial", algo: "algorithms", list: "awesome-list", data: "dataset" };
  function 语名(k) { return ((gh.langs || []).filter(function (a) { return a[0] === k; })[0] || ["", k])[1].replace("Jupyter", "Jupyter Notebook"); }
  function 画GH(k) {
    if (k === "ai") return 画模型(); if (k === "more") return 画技术();
    if (k === "find") {
      var 盒 = el("div"), 找 = function () { var q = (找G.q + (找G.语 ? ' language:"' + 找G.语 + '"' : "")).trim(); 盒.textContent = ""; if (!找G.q.trim()) { 盒.appendChild(el("p", { class: "empty" }, "打几个字，例如 pdf、下载影片、remove background。英文会找到最多。")); return; } 盒.appendChild(列([], function (x, i) { return 项目(x, i, ""); }, 30, 接(q, 找G.排))); };
      var 框 = el("input", { type: "search", placeholder: "在整个 GitHub 里找", "aria-label": "找项目", enterkeyhint: "search" }); 框.value = 找G.q;
      if (!要(["d-ghc.js"])) return 等(); 收G(); 找();
      return [el("form", { class: "tools", onsubmit: function (e) { e.preventDefault(); 找G.q = 框.value; 框.blur(); 找(); } }, 框, 选单(找G, "语", "语言", [["", "所有语言"]].concat(gh.langs.map(function (a) { return [a[1].replace("Jupyter", "Jupyter Notebook"), a[1]]; })), 找), 选单(找G, "排", "排序", [["stars", "星多先"], ["updated", "最近更新先"]], 找), el("button", { class: "pill big", type: "submit" }, "找")), 盒];
    }
    if (k === "cat" || k === "lang") {
      if (!要(["d-ghc.js"])) return 等(); 收G();
      return k === "cat" ? [段(gh.cats || [], 类现, function (v) { 类现 = v; 画(); }), 榜("t_" + 类现, "topic:" + 分题[类现])] : [段(gh.langs, 语榜, function (v) { 语榜 = v; 画(); }), 榜("l_" + 语榜, 'language:"' + 语名(语榜) + '"')];
    }
    if (!要(["d-gh.js"])) return k === "daily" ? [榜(k)] : 等(); 收G();
    if (k === "new") { var 日 = new Date(), 自 = 日.getFullYear() + "-" + (新期 === "new_year" ? "01" : ("0" + (日.getMonth() + 1)).slice(-2)) + "-01"; return [段([["new_month", "本月新出"], ["new_year", "今年新出"]], 新期, function (v) { 新期 = v; 画(); }), 榜(新期, "created:>=" + 自)]; }
    if (k === "top") return [榜("top", " "), 注("先放总星数最高的一千个，再往下滑会直接向 GitHub 官方接着读，没有尽头。星多不代表安全，下载别人的程序之前先看有没有人回报问题。")];
    var 选 = 段([["", "全部"], ["zh", "中文项目"]].concat(gh.langs), 语现, function (v) { 语现 = v; 画(); }, "语言"), 键 = k + (语现 === "zh" ? "_zh" : 语现 ? "_l_" + 语现 : "");
    if (语现 && 语现 !== "zh" && !要(["d-ghc.js"])) return [选].concat(等()); 收G();
    return [选, 榜(键), el("p", { class: "lead" }, "看完了。还想看：换一种语言，或者看", el("a", { class: "in", href: "#/gh/top" }, "总榜"), "、", el("a", { class: "in", href: "#/gh/new" }, "新出的"), "、", el("a", { class: "in", href: "#/gh/find" }, "找项目"), "，那几个没有上限。"), 注("每小时更新，上次 " + gh.updated + "。中文简介是翻译的，以原文为准。星多不代表安全，下载别人的程序之前先看有没有人回报问题。")];
  }

  var 技台 = { hn: ["Hacker News", " 分", "全世界工程师每天在看的热门话题"], phunt: ["Product Hunt", "", "今天刚推出的新产品"], hfs: ["Hugging Face", " 个赞", "最热、打开网页就能玩的 AI"], devto: ["DEV", " 个赞", "这星期最多人喜欢的教学和分享"] };
  function 画技术() {
    var 现 = 记台("tech", "hn"); if (!技台[现]) 现 = "hn"; if (!要(["d-gossip.js"])) return 等(); var g = D.gossip || {}, L = (g.lists || {})[现] || [];
    return [台格([["这里就能看", Object.keys(技台).map(function (k) { return [k, 技台[k][0]]; })], ["带你过去看", 站组([["GitHub", "https://github.com/trending"], ["GitLab", "https://gitlab.com/explore/projects/trending"], ["Reddit", "https://www.reddit.com/r/programming/"], ["Stack Overflow", "https://stackoverflow.com/questions?tab=Trending"], ["npm", "https://www.npmjs.com/"], ["PyPI", "https://pypi.org/"]])]], 现, 换台("tech")),
      台身([el("h2", {}, 技台[现][0]), el("p", { class: "lead" }, 技台[现][2]), 列(L, function (x, i) { x.类 = "tech" + 技台[现][1]; return 热行(x, i); }, 30), 注("每小时更新，上次 " + ((g.times || {})[现] || g.updated || "—") + "。中文是翻译的。")])];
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
  /* ---------- 手机：点开看规格、别家价钱，放进来比 ---------- */
  function 比们() { try { return (JSON.parse(存.get("cmp", "[]")) || []).filter(function (i) { return 机[i]; }); } catch (e) { return []; } }
  function 比入(x) { var L = 比们(), i = L.indexOf(x.id); if (i >= 0) L.splice(i, 1); else { if (L.length >= 4) { 说("最多比四台，先拿掉一台"); return; } L.push(x.id); } 存.set("cmp", JSON.stringify(L)); 说(i >= 0 ? "拿掉了" : L.length < 2 ? "放进来了，再选一台就能比" : "放进来了，可以比了"); 画(true); }
  function 机名(x) { return x.n + (x.ram ? " " + x.ram + "GB" : "") + (x.ssd ? "＋" + 量(x.ssd) : ""); }
  function 规字(x) { var s = x.sp || {}; return [s.chip, s.scr && s.scr + (s.hz ? " " + s.hz + "Hz" : ""), s.cam && "相机 " + s.cam, s.bat && "电池 " + s.bat.toLocaleString("en") + "mAh", s.chg && s.chg + "W 快充", s.ip && s.ip + " 防水", s.wt && s.wt + " 克"].filter(Boolean); }
  function 开机(x) {
    var 别 = ph.list.filter(function (y) { return y.id !== x.id && y.ty && y.ty === x.ty && y.ssd === x.ssd && (!x.ram || !y.ram || y.ram === x.ram) && !y.x && !y.used; }).sort(function (a, b) { return a.p - b.p; }), 在 = 比们().indexOf(x.id) >= 0, 搜 = encodeURIComponent(x.n + " review");
    弹({ n: 机名(x), im: x.im, 买: x.p, 类: x.s, u: x.u, id: x.id, 行: [rm(x.p) + (x.o ? "（原价 " + rm(x.o) + "）" : ""), x.s + (x.x ? "，缺货" : ""), x.used ? "二手或样品" : ""], 标: 规字(x), 体: 别.length ? el("div", { class: "where-list" }, el("h4", {}, "别家的价钱"), el("ol", { class: "list" }, 别.slice(0, 6).map(function (y) { return el("li", {}, el("a", { class: "row", href: 外(y.u), target: "_blank", rel: "noopener" }, el("span", { class: "mid" }, el("span", { class: "name" }, y.s + (y.pre ? "（预购）" : "")), y.n !== x.n ? el("span", { class: "sub" }, y.n) : null), el("span", { class: "end" }, el("span", { class: "num price" }, rm(y.p))))); }))) : null,
      钮: [["去 " + x.s + " 买", x.u], [在 ? "从比较里拿掉" : "放进来比较", function () { 比入(x); }], ["看评测影片", "https://www.youtube.com/results?search_query=" + 搜], ["GSMArena 查评分", "https://www.gsmarena.com/res.php3?sSearch=" + encodeURIComponent(x.n)]] });
  }
  function 手机行(x, 牌) {
    var 行 = 电脑行(x, 牌), 新 = el("button", { class: "row", type: "button", onclick: function () { 开机(x); } }); while (行.firstChild) 新.appendChild(行.firstChild); 新.东 = 行.东;
    var s = x.sp || {}, 短 = [s.chip, s.bat && s.bat.toLocaleString("en") + "mAh", s.cam && s.cam.split("＋")[0].replace(/ .*/, "") + "MP"].filter(Boolean); if (短.length) 新.querySelector(".mid").appendChild(el("span", { class: "meta" }, 短.map(function (a) { return el("span", {}, a); }))); return 新;
  }
  function 比条() { var L = 比们(); return L.length ? el("div", { class: "cmpbar" }, el("span", {}, "已选 " + L.length + " 台"), L.length > 1 ? el("a", { class: "pill big", href: "#/buy/phone/cmp" }, "比一比") : el("span", { class: "sub" }, "再选一台"), el("button", { class: "go", type: "button", onclick: function () { 存.set("cmp", "[]"); 画(true); } }, "清掉")) : null; }
  function 画比较() {
    var L = 比们().map(function (i) { return 机[i]; }); if (L.length < 2) return [el("p", { class: "empty" }, "先选两台以上：点开一台手机，按「放进来比较」。"), el("a", { class: "btn main", href: "#/buy/phone" }, "去选手机")];
    var 数 = function (f, 小) { var v = L.map(f), 有 = v.filter(function (n) { return n > 0; }); if (有.length < 2) return function () { return false; }; var 好 = 小 ? Math.min.apply(null, 有) : Math.max.apply(null, 有), 坏 = 小 ? Math.max.apply(null, 有) : Math.min.apply(null, 有); return function (x) { return 好 !== 坏 && f(x) === 好; }; };
    var S = function (k) { return function (x) { return (x.sp || {})[k]; }; }, 行 = [["价钱", function (x) { return rm(x.p); }, 数(function (x) { return x.p; }, 1)], ["内存", function (x) { return x.ram ? x.ram + "GB" : ""; }, 数(function (x) { return x.ram; })], ["容量", function (x) { return x.ssd ? 量(x.ssd) : ""; }, 数(function (x) { return x.ssd; })], ["处理器", S("chip")], ["屏幕", S("scr")], ["刷新率", function (x) { var h = S("hz")(x); return h ? h + "Hz" : ""; }, 数(S("hz"))], ["后相机", S("cam")], ["自拍", function (x) { var h = S("sel")(x); return h ? h + " 百万像素" : ""; }, 数(S("sel"))],
      ["电池", function (x) { var h = S("bat")(x); return h ? h.toLocaleString("en") + "mAh" : ""; }, 数(S("bat"))], ["充电", function (x) { var h = S("chg")(x); return h ? h + "W" : ""; }, 数(S("chg"))], ["防水", S("ip")], ["重量", function (x) { var h = S("wt")(x); return h ? h + " 克" : ""; }, 数(S("wt"), 1)]];
    var 表 = el("table", { class: "cmp" }, el("thead", {}, el("tr", {}, el("th", {}, ""), L.map(function (x) { return el("th", { scope: "col" }, 照(x.im, "cmpimg"), el("span", {}, x.n), el("button", { class: "go", type: "button", onclick: function () { 比入(x); } }, "拿掉")); }))), el("tbody", {}, 行.map(function (r) { var v = L.map(r[1]); if (!v.some(Boolean)) return null; return el("tr", {}, el("th", { scope: "row" }, r[0]), L.map(function (x, i) { return el("td", { class: r[2] && r[2](x) ? "win" : null }, v[i] || "没写"); })); }),
      el("tr", {}, el("th", { scope: "row" }, "评测"), L.map(function (x) { return el("td", {}, el("a", { class: "in", href: "https://www.youtube.com/results?search_query=" + encodeURIComponent(x.n + " review"), target: "_blank", rel: "noopener" }, "看影片")); })), el("tr", {}, el("th", { scope: "row" }, "哪里买"), L.map(function (x) { return el("td", {}, el("a", { class: "in", href: 外(x.u), target: "_blank", rel: "noopener" }, x.s)); }))));
    return [el("div", { class: "cmpwrap" }, 表), el("p", { class: "lead" }, "绿色是那一项比较好的。处理器和拍照好不好，数字看不出来，看一下评测影片最准。"), L.length < 4 ? el("a", { class: "btn", href: "#/buy/phone" }, "再加一台") : null, 注("规格是从店家的商品说明里读出来的，没写的就写「没写」。买之前再跟店家确认。")];
  }
  function 价头(d) { return 注((d.cur || "马来西亚令吉") + "。价钱来自 " + Object.keys(d.shops || {}).join("、") + "，更新：" + (d.updated || "—") + "。买之前点进去再确认一次。划掉的原价是店家自己写的，可能写高了；「降了」是这里每天自己记录比出来的，最可信。"); }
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
    pick: ["帮我配电脑", "说需求或预算，配给你", "pick"], diy: ["自己组电脑", "3D 看成品 · 装不上会挡", "diy"], laptop: ["笔记本", "推荐与全网实价", "lap"], desktop: ["台式整机", "附游戏帧数估算", "pc"],
    parts: ["电脑配件", "五区当地行情价", "part"], gear: ["电脑外设", "鼠标、键盘、耳机", "gear"], phone: ["手机横评", "最多比 4 台参数", "ph"], mob: ["手机配件", "充电宝、耳机、手表", "mob"], drop: ["降价中", "每日实测真降价", "drop"], used: ["二手捡漏", "Lowyat · 官翻", "used"], shop: ["选店家", "一家一家比价", "buy"]
  };
  function 机箱图() {
    var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 64 64"); s.setAttribute("aria-hidden", "true");
    [["rect", { x: 14, y: 6, width: 36, height: 52, rx: 6, fill: "#0d1613", stroke: "#f5c451", "stroke-width": 1.6 }],
     ["rect", { x: 19, y: 11, width: 26, height: 30, rx: 3, fill: "#15241e", stroke: "rgba(245,196,81,.42)", "stroke-width": 1.1 }],
     ["circle", { cx: 32, cy: 21, r: 6.5, stroke: "#1ed760", "stroke-width": 1.6 }],
     ["circle", { cx: 32, cy: 21, r: 2.2, fill: "#f5c451", stroke: "none" }],
     ["rect", { x: 22, y: 31, width: 20, height: 5.5, rx: 2, fill: "#1ed760", stroke: "none" }],
     ["rect", { x: 19, y: 45, width: 26, height: 8, rx: 2.5, fill: "#1a2430", stroke: "none" }],
     ["path", { d: "M23 49h10", stroke: "#f5c451", "stroke-width": 1.8 }],
     ["circle", { cx: 41, cy: 49, r: 1.6, fill: "#1ed760", stroke: "none" }]].forEach(function (a) {
      var n = document.createElementNS(ns, a[0]); Object.keys(a[1]).forEach(function (k) { n.setAttribute(k, a[1][k]); }); s.appendChild(n);
    });
    return s;
  }
  function 折线() {
    var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path"), c = document.createElementNS(ns, "circle");
    s.setAttribute("viewBox", "0 0 56 20"); s.setAttribute("class", "spark"); s.setAttribute("aria-hidden", "true");
    p.setAttribute("d", "M2 4 L18 5 L34 10 L54 16"); p.setAttribute("stroke-width", "2.2");
    c.setAttribute("cx", "54"); c.setAttribute("cy", "16"); c.setAttribute("r", "2.4"); c.setAttribute("fill", "currentColor");
    s.appendChild(p); s.appendChild(c); return s;
  }
  function 降卡(x) {
    var 省 = x.b && x.b > x.p ? x.b - x.p : (x.o > x.p ? x.o - x.p : 0), 原 = x.b && x.b > x.p ? x.b : (x.o > x.p ? x.o : 0);
    return el("a", { class: "dcard", href: 外(x.u), target: "_blank", rel: "noopener" },
      el("div", { class: "dcard-top" }, 照(x.im, "dcard-img"),
        el("div", { class: "dcard-info" }, 省 ? el("span", { class: "save-pill" }, "直降 " + rm(Math.round(省))) : null, el("div", { class: "dcard-name" }, x.n), el("div", { class: "dcard-spec" }, [x.gpu || x.cpu, x.s].filter(Boolean).join(" · ")))),
      el("div", { class: "dcard-bot" }, el("div", {}, el("span", { class: "dcard-now" }, rm(x.p)), 原 ? el("span", { class: "dcard-was" }, rm(原)) : null), 折线()));
  }
  function 买首页() {
    var 降 = (D.home && D.home.drop || []).slice(0, 8), 格们 = Object.keys(买页).filter(function (k) { return k !== "pick"; });
    var 主卡 = el("div", { class: "pc-hero" },
      el("div", { class: "pc-top" },
        el("div", { class: "pc-copy" }, el("span", { class: "pc-k" }, "✦ 3D 实时装机预览"), el("h2", {}, "帮我配一台电脑"), el("p", {}, "报预算或常玩游戏，3 秒出单估帧数")),
        el("div", { class: "pc-rig" }, 机箱图())),
      el("div", { class: "pc-chips" }, el("a", { class: "pc-chip go", href: "#/buy/pick" }, "立即配电脑 →"), el("a", { class: "pc-chip", href: "#/buy/diy" }, "自己组 · 3D 预览"), el("a", { class: "pc-chip", href: "#/buy/shop" }, "选店家")));
    return [主卡,
      降.length ? el("section", {}, 段头("今日真跳水 · 省最多", "#/buy/drop"), el("div", { class: "strip" }, 降.map(降卡))) : null,
      el("section", {}, 段头("按类比价 · 零水分", "#/buy/shop"), el("div", { class: "tiles" }, 格们.map(function (k) { var p = 买页[k]; return el("a", { class: "tile", href: "#/buy/" + k }, el("span", { class: "tile-ic" }, svg(图标[p[2]])), el("div", { class: "tile-txt" }, el("b", {}, p[0]), el("span", {}, p[1]))); }).concat([el("a", { class: "tile", href: "#/car" }, el("span", { class: "tile-ic" }, svg(图标.car)), el("div", { class: "tile-txt" }, el("b", {}, "选车对比"), el("span", {}, "新车价与养车费")))]))),
      el("p", { class: "foot" }, "配电脑、配件、二手会跟着你的地区换，其他新货是马来西亚的价钱")];
  }
  function 画买(k, 三) {
    if (!买页[k]) return 买首页(); if (k === "used") return 画二手(); if (k === "shop") return 画店();
    if (位.c !== "MY" && !/^(pick|diy|parts)$/.test(k)) return [位条(), el("p", { class: "card note" }, "这一页目前只有马来西亚店家的价钱。" + ((D.partcc || []).indexOf(位.c) >= 0 ? "配电脑和电脑配件已经换成" + 国字(位.c) + "的。" : ""))].concat(画货(k, 三)); return 画货(k, 三);
  }
  function 画货(k, 三) {
    if (k === "pick" || k === "diy" || k === "parts") { if (!要(["d-pc.js", "parts.js"].concat((D.partcc || []).indexOf(位.c) >= 0 ? ["parts-" + 位.c + ".js"] : [])) || !要(["build.js"])) return 等(); 收资料(); return window.拾星组装[k](三); }
    if (k === "laptop" || k === "desktop") {
      if (!要(["d-pc.js"])) return 等(); 收资料(); var 本 = k === "laptop", c = 切(k, 本 ? [["good", "推荐"], ["game", "游戏本"], ["work", "办公本"]] : [["good", "推荐"], ["all", "全部"]]);
      if (c[0] === "good") return [c[1]].concat(本 ? [组("打游戏", "gamelap", function (a) { return a[1] + " 最便宜"; }, false, "每一档显卡里最便宜的一台"), 组("读书办公", "office", null, false, "16GB 内存、512GB 硬盘起，处理器不旧"), 组("便宜，可是别买", "avoid", function () { return "会慢"; }, true, "处理器太旧或内存太小")]
        : [组("打游戏", "gamepc", function (a) { return "约 " + a[2] + " 帧"; }, false, "越前面越划算（同样的钱帧数最多）"), 组("办公", "officepc"), 组("苹果", "mac", null, false, "官网最低配的价钱")], 价头(pc));
      var L = pc.list.filter(function (x) { return 本 ? x.k === "本" && (c[0] === "game") === /RTX|RX/.test(x.gpu || "") : x.k === "机"; });
      return [c[1]].concat(找页(L, 态(k + c[0]), "找：asus、rtx 5060…", 本价, 电脑行, null, "台"), 价头(pc));
    }
    if (k === "phone") {
      if (!要(["d-ph.js"])) return 等(); 收资料(); if (三 === "cmp") return 画比较(); var p = 切(k, [["good", "推荐"], ["android", "安卓"], ["iphone", "iPhone"]]);
      if (p[0] === "good") return [p[1], 比条()].concat(ph.best.map(function (b) { var L = b[2].map(function (i) { return 机[i]; }).filter(Boolean); return L.length ? el("section", {}, el("h2", {}, b[1] > 9e4 ? rm(b[0]) + " 以上" : b[0] ? rm(b[0]) + "～" + b[1].toLocaleString("en") : rm(b[1]) + " 以下"), 列(L, function (x) { return 手机行(x); }, 6)) : null; }), 注("只看全新、有货、256GB 容量起、内存 8GB 起的（一千以下放宽到 128GB、4GB），从最便宜的排。处理器和拍照好不好这里比不出来，看中了再去查评测。"), 价头(ph));
      return [p[1], 比条()].concat(找页(ph.list.filter(function (x) { return (x.br === "iPhone") === (p[0] === "iphone"); }), 态("ph" + p[0]), "找：galaxy s26、512gb…", [["0-800", "800 以下"], ["800-1500", "800～1,500"], ["1500-3000", "1,500～3,000"], ["3000-99999", "3,000 以上"]], 手机行, p[0] === "iphone" ? null : ph.brands.filter(function (b) { return b !== "iPhone"; }), "台"), 价头(ph));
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
  /* 有装 Kazumi 的人才显示：直接开 App 里那一部的主页（它自己开放的链接，2.4.0 起）。没有编号的就在 App 里搜名字 */
  function 有K() { return 存.get("kazumi", "") === "1"; }
  function K开关() { var b = el("button", { class: "ksw", type: "button", role: "switch", "aria-checked": 有K() ? "true" : "false", onclick: function () { var 开 = !有K(); 存.set("kazumi", 开 ? "1" : ""); b.setAttribute("aria-checked", 开 ? "true" : "false"); 说(开 ? "好了，点开动漫就有「去 Kazumi 看」" : "关掉了"); } }, el("span", {}, "我有装 Kazumi，点开可以直接去看"), el("i", { "aria-hidden": "true" })); return b; }
  function 影详(id, x, 多) {
    var 钮 = [];
    if (id.charAt(0) === "a" && 有K()) 钮.push(["去 Kazumi 看", x.bg ? "kazumi://bangumi/" + x.bg : "kazumi://search?query=" + encodeURIComponent(x.o || x.n)]);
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
  /* 戏院：马来西亚有全部场次；别的地区有位置和官网 */
  var 院签 = [["now", "正在上映"], ["near", "附近戏院"], ["soon", "即将上映"]], 院页 = "now", 院牌 = "";
  var 院日 = "";      // 看哪一天的场次
  function 今日() { var n = new Date(Date.now() - 4 * 36e5); return n.getFullYear() + "-" + ("0" + (n.getMonth() + 1)).slice(-2) + "-" + ("0" + n.getDate()).slice(-2); }      // 凌晨四点前还算前一天，戏院的深夜场是这样算的
  function 院备(C) {      // 场次按天放；换成现在选的那一天
    if (!C || !C.days) return C || {}; C.天们 = C.天们 || C.show; var 今 = 今日(), 有 = C.days.filter(function (d) { return d >= 今; }); if (!有.length) 有 = C.days.slice(-1);
    C.可选 = 有; C.day = 有.indexOf(院日) >= 0 ? 院日 : 有[0]; C.show = C.天们[C.day] || {}; return C;
  }
  function 日字(d) { var 今 = 今日(), n = Math.round((new Date(d + "T00:00:00") - new Date(今 + "T00:00:00")) / 864e5); return n === 0 ? "今天" : n === 1 ? "明天" : n === 2 ? "后天" : +d.slice(5, 7) + " 月 " + +d.slice(8) + " 日"; }
  function 院料() { var C = D["cine_" + 位.c]; return C ? 院备(C) : null; }
  function 距离(c) { return 位.la ? 远近(位.la, 位.lo, c.la, c.lo) : 0; }
  function 准(c) { return !c.id || c.ok; }      // 有些戏院只知道在哪个城市，不知道准确位置：太近的就不写几公里
  function 公里(c) { var d = 距离(c); return !准(c) && d < 12 ? "就在" + (位.z || 位.n || "这一带") : d < 1 ? "1 公里内" : "约 " + Math.round(d) + " 公里"; }
  function 院名(c) { return (c.ch && c.n.toLowerCase().indexOf(c.ch.toLowerCase()) < 0 ? c.ch + " " : "") + c.n; }
  function 图址(c) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(院名(c) + (c.a ? " " + c.a : "") + " cinema"); }
  function 还有(C, 场) {      // 今天的场次里还没开场的；资料是昨天的就全部放
    if (C.day !== 今日()) return 场; var n = new Date();
    var 钟 = n.getHours() * 60 + n.getMinutes(); return 场.filter(function (x) { var h = +x[0].slice(0, 2); return (h < 6 ? h + 24 : h) * 60 + +x[0].slice(3) >= 钟; });
  }
  function 场钮(c, 场) {      // 每一个时间都能点：官网有选座位链接的直接去选，没有的去那一家的官网
    return el("span", { class: "times2" }, 场.map(function (x) { var u = x[2] && c.p ? c.p + x[2] : c.w; return el(u ? "a" : "span", u ? { class: "tag", href: 外(u), target: "_blank", rel: "noopener" } : { class: "tag" }, x[0], x[1] ? el("small", {}, " " + x[1]) : null); }));
  }
  function 日排(C, 换后) { return (C.可选 || []).length > 1 ? 段(C.可选.map(function (d) { return [d, 日字(d)]; }), C.day, function (d) { 院日 = d; 换后(); }, "哪一天") : null; }
  function 哪里放(C, k, 牌) {      // 这部片在哪几家放，近的在前面
    return C.cinemas.filter(function (c) { return (C.show[c.id] || {})[k] && (!牌 || c.ch === 牌); }).map(function (c) { return [c, 距离(c), 还有(C, C.show[c.id][k])]; }).sort(function (a, b) { return a[1] - b[1] || (a[0].st < b[0].st ? -1 : 1); });
  }
  function 开片(C, k, 牌) {
    var f = C.films[k], L = 哪里放(C, k, 牌), 近 = 位.la ? L.filter(function (a) { return a[1] <= 60; }) : L, 有近 = 位.la && 近.length; if (!近.length) 近 = L;
    var 旁 = (位.la ? C.cinemas.filter(function (c) { return !c.src && c.w && 距离(c) <= 60 && (!牌 || c.ch === 牌); }) : []);
    var 体 = el("div", { class: "where-list" }, 日排(C, function () { 院备(C); 窗.close(); 开片(C, k, 牌); }), el("h4", {}, L.length ? (有近 ? "附近 " + 近.length + " 家" : (位.la ? "60 公里内没有，" : "") + "全国 " + L.length + " 家") + (牌 ? " " + 牌 : "") + " 在放，点时间去官网买票" : 日字(C.day) + "没有戏院放这部"), 位.la ? null : el("button", { class: "go", type: "button", onclick: function () { 窗.close(); 选位(); } }, "选你的城市，近的排前面"),
      el("ol", { class: "list" }, 近.slice(0, 40).map(function (a) { return el("li", {}, el("div", { class: "row" }, el("span", { class: "mid" }, el("a", { class: "name", href: 外(a[0].w), target: "_blank", rel: "noopener" }, 院名(a[0])), el("span", { class: "meta" }, a[0].a ? el("span", {}, a[0].a) : null, 位.la ? el("span", {}, 公里(a[0])) : el("span", {}, a[0].st)), a[2].length ? 场钮(a[0], a[2]) : el("span", { class: "meta" }, "今天的都开场了")))); })),
      旁.length ? el("div", {}, el("h4", {}, "这几家的场次要到官网看"), el("div", { class: "watch" }, 旁.map(function (c) { return el("a", { class: "go", href: 外(c.w), target: "_blank", rel: "noopener" }, 院名(c)); }))) : null);
    弹({ n: f.zh || f.n, o: f.n, im: f.im, 类: "电影", u: f.tu || "", 行: [f.min ? "片长 " + 时长(f.min) : "", f.lang ? "语言 " + f.lang : "", f.r ? "分级 " + (/^\d/.test(f.r) ? f.r + " 岁以上" : f.r) : "", f.d ? f.d + " 上映" : ""], 标: f.g, d: f.s, 体: 体, 钮: [["看预告片", /^https:/.test(f.yt || "") ? f.yt : "https://www.youtube.com/results?search_query=" + encodeURIComponent(f.n + " official trailer")], f.tu ? ["影片介绍", f.tu] : null].filter(Boolean) });
  }
  function 开院(C, c) {
    var S = C.show && C.show[c.id] || {}, 片 = Object.keys(S).map(function (k) { return [k, 还有(C, S[k])]; }).sort(function (a, b) { return b[1].length - a[1].length; });
    var 体 = c.src ? el("div", { class: "where-list" }, 日排(C, function () { 院备(C); 窗.close(); 开院(C, c); }), el("h4", {}, 片.length ? 日字(C.day) + "放 " + 片.length + " 部，点时间去官网买票" : 日字(C.day) + "官网没有放场次"), el("ol", { class: "list" }, 片.map(function (a) { var f = C.films[a[0]] || { n: a[0] }; return el("li", {}, el("div", { class: "row" }, 照(f.im, "pmini", f.n), el("span", { class: "mid" }, el("button", { class: "name inb", type: "button", onclick: function () { 开片(C, a[0]); } }, f.zh || f.n), f.zh ? el("span", { class: "orig2" }, f.n) : null, a[1].length ? 场钮(c, a[1]) : el("span", { class: "meta" }, "今天的都开场了")))); })))
      : C.days ? el("p", { class: "lead" }, c.w ? "这一家的官网没有公开场次给别人读，按下面的按钮到它官网看。" : "没有找到这一家的官网，可以用 Google 地图看电话。") : null;
    弹({ n: 院名(c), 无图: 1, u: c.w || "", 行: [[c.a, c.st].filter(Boolean).join("，"), 位.la ? (准(c) || 距离(c) >= 12 ? "离你" : "") + 公里(c) : ""], 体: 体, 钮: [c.w ? [/instagram|facebook/.test(c.w) ? "去它的官方页面" : "去官网" + (C.days ? "买票" : ""), c.w] : null, C.days ? null : ["Google 查场次", "https://www.google.com/search?q=" + encodeURIComponent(院名(c) + " " + (c.a || 国字(位.c)) + " showtimes")], ["Google 地图怎么去", 图址(c)]].filter(Boolean) });
  }
  function 牌子排(L) {
    var m = {}; L.forEach(function (c) { if (c.ch) m[c.ch] = (m[c.ch] || 0) + 1; }); var K = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).slice(0, 30); if (院牌 && (K.length < 2 || K.indexOf(院牌) < 0)) 院牌 = ""; return K.length > 1 ? 段([["", "全部戏院"]].concat(K.map(function (k) { return [k, k + " " + m[k]]; })), 院牌, function (v) { 院牌 = v; 画(); }, "哪一家戏院") : null;
  }
  function 片卡(C, k, 数) { var f = C.films[k]; return { n: f.zh || f.n, im: f.im, sub: (位.la ? "附近 " : "") + 数 + " 家" + (f.lang ? " · " + f.lang : ""), 角: f.d && (Date.now() - new Date(f.d)) < 6048e5 ? "新片" : "", 开: function () { 开片(C, k, 院牌); } }; }
  function 影小卡(x) { return { n: x[1], im: x[2], sub: x[3], 开: function () { 读(["d-cine-MY.js"], function () { var C = 院备(D.cine_MY); if (C.films && C.films[x[0]]) 开片(C, x[0]); else location.hash = "#/see/cinema"; }); } }; }
  function 画戏院() {
    if ((D.cinecc || []).indexOf(位.c) < 0) return [位条(), el("p", { class: "card note" }, "这个地区的戏院还没有收进来，可以直接用 Google 找。"), 站排([["Google 地图找戏院", "https://www.google.com/maps/search/" + encodeURIComponent("cinema near " + (位.n || 英国名(位.c)))], ["Google 查场次", "https://www.google.com/search?q=" + encodeURIComponent("movies near " + (位.n || 英国名(位.c)))]], "带着你的地区直接找")];
    if (!要(["d-cine-" + 位.c + ".js"])) return [位条()].concat(等()); var C = 院料(), 有场 = !!C.show, 页 = 有场 ? 院页 : "near";
    var 圈 = C.cinemas.map(function (c) { return [c, 距离(c)]; }).sort(function (a, b) { return a[1] - b[1] || (院名(a[0]) < 院名(b[0]) ? -1 : 1); }), 近 = 位.la ? 圈.filter(function (a) { return a[1] <= 60; }) : 圈;
    var 头 = [位条("换城市"), 有场 ? 段(院签, 页, function (v) { 院页 = v; 画(); }) : null, 有场 && 页 !== "soon" ? 日排(C, function () { 画(true); }) : null];
    if (页 === "soon") return 头.concat([墙(C.soon.map(function (f) { return { n: f.zh || f.n, im: f.im, sub: f.d ? f.d.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$2月$3日") + (f.d.slice(0, 4) !== String(new Date().getFullYear()) ? "（" + f.d.slice(0, 4) + "）" : "") : "", 开: function () { 弹({ n: f.zh || f.n, o: f.n, im: f.im, 类: "电影", 行: [f.d ? f.d + " 上映" : "", f.lang ? "语言 " + f.lang : "", f.min ? "片长 " + 时长(f.min) : ""], 标: f.g, d: f.s, 钮: [["看预告片", /^https:/.test(f.yt || "") ? f.yt : "https://www.youtube.com/results?search_query=" + encodeURIComponent(f.n + " official trailer")], f.tu ? ["影片介绍", f.tu] : null].filter(Boolean) }); } }; }), 0)]);
    var 用 = 近.length ? 近 : 圈, 排 = 牌子排(用.map(function (a) { return a[0]; })), M = 用.filter(function (a) { return !院牌 || a[0].ch === 院牌; });
    if (页 === "near") return 头.concat([位.la ? null : el("p", { class: "card note" }, "选一个城市，近的就会排在最前面。"), 排, el("p", { class: "lead", role: "status" }, 位.la ? (近.length ? "60 公里内有 " + M.length + " 家" : "60 公里内没有，先放最近的") : "一共 " + M.length + " 家"), 列(M, function (a) { var c = a[0], n = Object.keys(C.show && C.show[c.id] || {}).length; return el("button", { class: "row", type: "button", onclick: function () { 开院(C, c); } }, el("span", { class: "mid" }, el("span", { class: "name" }, 院名(c)), el("span", { class: "meta" }, c.a ? el("span", {}, c.a) : null, C.days ? el("span", {}, n ? 日字(C.day) + " " + n + " 部片" : c.src ? 日字(C.day) + "没有场次" : c.w ? "场次看官网" : "") : null)), 位.la && (准(c) || a[1] >= 12) ? el("span", { class: "end" }, el("span", { class: "num" }, a[1] < 1 ? "<1" : Math.round(a[1])), el("span", { class: "sub" }, "公里")) : null); }, 30),
      注(有场 ? "场次全部来自每一家戏院自己的官网，点时间就到官网买票。每天早晚更新，上次 " + (C.at || "—") + "。写「场次看官网」的，是那一家没有公开场次。" : "戏院位置和官网来自 OpenStreetMap，可能有关门了还没删的。这个地区还没有场次资料。")]);
    var 数 = {}; M.forEach(function (a) { Object.keys(C.show[a[0].id] || {}).forEach(function (k) { 数[k] = (数[k] || 0) + 1; }); });
    return 头.concat([排, 墙(Object.keys(数).sort(function (a, b) { return 数[b] - 数[a]; }).map(function (k) { return 片卡(C, k, 数[k]); }), 0, true), 注("越多戏院在放的排越前面。点海报看哪一家几点放、去哪里买票。场次来自每一家戏院自己的官网，每天早晚更新，上次 " + (C.at || "—") + "。")]);
  }

  var 看签 = [["hot", "热榜"], ["cinema", "戏院"], ["movie", "电影"], ["anime", "动漫"], ["drama", "电视剧"], ["comic", "漫画"], ["novel", "小说"], ["book", "书"], ["music", "音乐"], ["video", "视频"], ["plat", "选平台"]], 歌源 = "am";
  var 世期 = "daily", 剧种 = "", 哪天 = 0;
  // 每个「全部」页：标题、内容、横图与否
  var 全部页 = {
    ci: ["戏院正在上映", function () { return 影们("cinema"); }],
    nfm: ["Netflix 马来西亚电影前 10", function () { return 影们("nf_my_film", 周); }, 1], nfg: ["Netflix 全球电影榜", function () { return 影们("nf_film", 名); }, 1], apple: ["Apple 最多人租和买", function () { return 影们("film_apple", 名); }], am: ["高分动画电影", function () { return 影们("anime_movie", 名); }],
    hot: ["最近最多人看的动漫", function () { return 影们("anime_hot", 名); }], now: ["本季新番", function () { return 影们("anime_now", 名); }], top: ["评分最高的动漫", function () { return 影们("anime_top", 名); }],
    free: ["免费能看的动漫", function () { var 见 = {}; return ["anime_hot", "anime_now", "anime_top"].reduce(function (o, k) { (tv.lists[k] || []).forEach(function (a) { var x = tv.items[a[0]]; if (x && !见[a[0]] && (x.w || []).some(function (w) { return w[2]; })) { 见[a[0]] = 1; o.push(影卡(a[0])); } }); return o; }, []); }],
    nft: ["Netflix 马来西亚剧集前 10", function () { return 影们("nf_my_tv", 周); }, 1], nftg: ["Netflix 全球剧集榜", function () { return 影们("nf_tv", 名); }, 1],
    mh: ["最近最热的漫画", function () { return 书们("manga_hot"); }], mn: ["新开的漫画", function () { return 书们("manga_new"); }], mt: ["评分最高的漫画", function () { return 书们("manga_top"); }], kr: ["韩漫", function () { return 书们("kr"); }], cn: ["国漫", function () { return 书们("cn"); }], mk: ["书店里的日漫（英文版）", function () { return 店们("manga"); }],
    nh: ["最近最热的轻小说", function () { return 书们("novel_hot"); }], nt: ["评分最高的轻小说", function () { return 书们("novel_top"); }], gut: ["整本免费的中文名著", function () { return bk.gut.map(古卡); }], nl: ["中文文学，每周畅销", function () { return 店们("lit"); }], nf: ["英文小说，书店热门", function () { return 店们("fic"); }],
    bc: ["中文书畅销", function () { return 店们("cn"); }], bl: ["中文非文学，每周畅销", function () { return 店们("non"); }], be: ["英文书畅销", function () { return 店们("en"); }], bn: ["英文非小说，新到的", function () { return 店们("nonf"); }], bp: ["马来文书畅销", function () { return 店们("my"); }]
  };
  function 架(签, k, n) { var p = 全部页[k], L = p[1](); return 排(p[0], L.slice(0, n || 20), L.length > 6 ? (k === "ci" ? "#/see/cinema" : "#/see/" + 签 + "/" + k) : null, p[2]); }
  var 影台址 = { "Netflix": "https://www.netflix.com/search?q=", "Disney+": "https://www.disneyplus.com/browse/search?q=", "Prime Video": "https://www.primevideo.com/search/?phrase=", "Apple TV": "https://tv.apple.com/search?term=", "HBO Max": "https://play.hbomax.com/search/result?q=", "爱奇艺": "https://www.iq.com/search?query=", "WeTV": "https://wetv.vip/en/search?q=", "Viu": "https://www.viu.com/ott/my/en/search?keyword=", "Crunchyroll": "https://www.crunchyroll.com/search?q=", "YouTube": "https://www.youtube.com/results?search_query=" };
  function 剧卡(台) { return function (x, i) { var 名 = x.o || x.n; return { n: x.n, im: x.im, 名次: i + 1, sub: [x.s ? "★ " + x.s.toFixed(1) : "", x.y || "", x.on ? "更新中" : ""].filter(Boolean).join(" · "), 开: function () { 弹({ n: x.n, o: x.o, im: x.im, 类: 台, 行: [台, x.s ? "评分 " + x.s.toFixed(1) + "（满分 10）" : "", x.y ? x.y + " 年开始" : "", x.on ? "还在更新" : "已完结或停更"], 标: x.g, 钮: [影台址[台] ? ["去 " + 台 + " 看", 影台址[台] + encodeURIComponent(名)] : ["Google 查哪里看", "https://www.google.com/search?q=" + encodeURIComponent(名 + " where to watch " + 英国名(位.c))], ["看预告片", "https://www.youtube.com/results?search_query=" + encodeURIComponent(名 + " trailer")], ["详细资料", x.u]] }); } }; }; }
  function 歌榜(m) { return [位条(), 段([["am", "Apple Music"], ["sp", "Spotify"], ["mv", "YouTube MV"]], 歌源, function (v) { 歌源 = v; 画(); }), 歌源 === "am" ? 墙((m.am || []).map(歌卡), 2) : 歌源 === "mv" ? 墙((m.mv || []).map(视卡), 1) : 列(m.sp || [], function (x, i) { return el("a", { class: "row", href: 外(x[1]), target: "_blank", rel: "noopener" }, el("span", { class: "rank" + (i < 3 ? " t" : "") }, i + 1), el("span", { class: "mid" }, el("span", { class: "name" }, x[0]), el("span", { class: "meta" }, x[3])), el("span", { class: "end" }, el("span", { class: "num" }, 万(x[2])), el("span", { class: "sub" }, "次（一天）"))); }, 40), 热尾(m)]; }
  /* ---------- 漫画、小说：热门、每天更新、去哪里看 ---------- */
  var 读页 = { comic: "hot", novel: "hot" }, 漫日 = new Date().getDay(), 镜页 = "updated";
  function 读行(x, i) { return el("a", { class: "row", href: 外(x[1]), target: "_blank", rel: "noopener" }, i === undefined ? null : el("span", { class: "rank" + (i < 3 ? " t" : "") }, i + 1), el("span", { class: "mid" }, el("span", { class: "name" }, x[5] || x[0]), x[5] ? el("span", { class: "orig2" }, x[0]) : null, el("span", { class: "meta" }, x[2] ? el("span", { class: "tag" }, x[2]) : null, x[3] ? el("span", {}, x[3]) : null, x[4] ? el("span", {}, "写到第 " + x[4] + " 章") : null))); }
  function 漫行(x) { return el("a", { class: "row", href: 外("https://www.webtoons.com/zh-hant/" + x[1]), target: "_blank", rel: "noopener" }, el("span", { class: "mid" }, el("span", { class: "name" }, x[0]), el("span", { class: "meta" }, x[2] ? el("span", { class: "tag" }, x[2]) : null, x[3] ? el("span", {}, x[3].replace("萬", " 万") + " 人喜欢") : null))); }
  function 画读(k, 热榜) {
    var 签 = [["hot", "热门榜"], ["up", "每天更新"], ["place", "去哪里看"]], 头 = [段(签, 读页[k], function (v) { 读页[k] = v; 画(); }, "看什么")], 现 = 读页[k];
    if (现 === "place") { if (!要(["places.js"])) return 头.concat(等()); return 头.concat(window.拾星地方(k), [注("每一家都用手机从马来西亚打开过。「没看到广告」是那天打开首页没有载入广告，里面的页可能不一样。只放正版的，盗版站不放。")]); }
    if (现 === "hot") return 头.concat(热榜());
    if (!要(["d-read.js"])) return 头.concat(等()); var R = D.read || {}, 时 = R.times || {};
    if (k === "comic") {
      var W = R.wt || {}, 日 = "日一二三四五六", 今 = new Date().getDay();
      return 头.concat([el("h2", {}, "LINE WEBTOON，免费中文条漫"), el("div", { class: "days" }, 段([0, 1, 2, 3, 4, 5, 6].map(function (n) { var d = (今 + n) % 7; return [d, n === 0 ? "今天" : n === 1 ? "明天" : "周" + 日[d]]; }), 漫日, function (v) { 漫日 = v; 画(true); }, "星期几")), 列((W.day || {})[漫日] || [], 漫行, 40), 注("每部漫画固定星期几出新的一话，点了就到 WEBTOON 看，有装 App 会直接打开。封面它不准别的网站用，所以只列名字。更新：" + (时["LINE WEBTOON"] || "—"))]);
    }
    var J = R.mirror || {}; return 头.concat([el("h2", {}, "镜文学，台湾原创小说"), 段([["updated", "刚更新"], ["new", "新书"]], 镜页, function (v) { 镜页 = v; 画(true); }), 墙((J[镜页] || []).map(function (x) { return { n: x[0], im: x[4], sub: [x[3], x[5] ? x[5] + " 章" : ""].filter(Boolean).join("，"), 开: function () { 弹({ n: x[0], im: x[4], 行: [x[3], x[5] ? "写到第 " + x[5] + " 章" : ""], d: x[2], 钮: [["去镜文学看", x[1]]] }); } }; })),
      el("h2", {}, "日本这星期最多人看的网络小说"), 列(R.syo || [], 读行, 15), (R.se || []).length ? el("h2", {}, "刚做好的英文经典，免费下载") : null, 列(R.se || [], function (x) { return el("a", { class: "row", href: 外(x[1]), target: "_blank", rel: "noopener" }, el("span", { class: "mid" }, el("span", { class: "name" }, x[0]), el("span", { class: "desc" }, x[2]), el("span", { class: "meta" }, x[3]))); }, 10), 注("镜文学有些章节要付费。日本的来自「小説家になろう」官方接口，整本免费，是日文的，手机浏览器可以整页翻译。英文经典来自 Standard Ebooks，没有版权问题。更新：" + (时["镜文学"] || "—"))]);
  }
  function 画影台() {
    if (!要(["d-tvp.js", "d-tv.js", "d-book.js"])) return 等(); tv = D.tv || tv; bk = D.book || bk; var P = D.tvp || {}, 现 = 记台("see", "Netflix"), 番 = {}, 书 = {};
    ["anime_hot", "anime_now", "anime_top", "anime_movie"].forEach(function (l) { (tv.lists[l] || []).forEach(function (a) { var x = tv.items[a[0]]; (x && x.w || []).forEach(function (w) { var L = 番[w[0]] = 番[w[0]] || []; if (L.indexOf(a[0]) < 0) L.push(a[0]); }); }); });
    ["manga_hot", "kr", "novel_hot", "manga_new", "manga_top"].forEach(function (l) { (bk.lists[l] || []).forEach(function (id) { var x = bk.items[id]; (x && x.w || []).forEach(function (w) { var L = 书[w[0]] = 书[w[0]] || []; if (L.indexOf(id) < 0) L.push(id); }); }); });
    ["items", "lists", "shop", "world"].forEach(function (a) { bk[a] = bk[a] || {}; }); var 影名 = Object.keys(P); Object.keys(番).forEach(function (k) { if (影名.indexOf(k) < 0) 影名.push(k); }); var 数 = function (k) { return (P[k] || []).length + (番[k] || []).length; }; 影名.sort(function (a, b) { return (b === "Netflix") - (a === "Netflix") || 数(b) - 数(a); });
    var 乐 = { am: "Apple Music", sp: "Spotify", mv: "YouTube MV" }, 店 = { shop: "大众书局", world: "Open Library", gut: "古登堡（免费）" }, 院 = {}; if (D.cine_MY && 位.c === "MY") D.cine_MY.cinemas.forEach(function (c) { 院[c.ch] = (院[c.ch] || 0) + 1; });
    if (!/^[书店]:/.test(现) && !数(现)) 现 = 影名[0]; if (现.slice(0, 2) === "书:" && !书[现.slice(2)]) 现 = 影名[0];
    var 格 = 台格([["影视平台", 影名.map(function (k) { return [k, k, 数(k)]; })], 位.c === "MY" ? ["戏院", (Object.keys(院).length ? Object.keys(院).sort(function (a, b) { return 院[b] - 院[a]; }).slice(0, 8) : ["GSC", "TGV", "FST", "10Star", "Paragon"]).map(function (k) { return ["院:" + k, k, 院[k]]; })] : null,
      ["音乐", Object.keys(乐).map(function (k) { return ["乐:" + k, 乐[k]]; })], ["书和漫画", Object.keys(店).map(function (k) { return ["店:" + k, 店[k]]; }).concat(Object.keys(书).sort(function (a, b) { return 书[b].length - 书[a].length; }).map(function (k) { return ["书:" + k, k, 书[k].length]; }))]], 现, function (v) {
        if (v.slice(0, 2) === "院:") { 院牌 = v.slice(2); 院页 = "now"; location.hash = "#/see/cinema"; } else if (v.slice(0, 2) === "乐:") { 歌源 = v.slice(2); location.hash = "#/see/music"; } else 换台("see")(v); });
    var 身;
    if (现.slice(0, 2) === "书:") { var b = 现.slice(2); 身 = [el("h2", {}, b), 墙((书[b] || []).map(书卡).filter(Boolean))]; }
    else if (现.slice(0, 2) === "店:") { var s = 现.slice(2); 身 = [el("h2", {}, 店[s])].concat(s === "shop" ? ["bc", "bl", "nl", "be", "nf", "bn", "bp", "mk"].map(function (k) { return 架("book", k); }) : s === "gut" ? [墙((bk.gut || []).map(古卡))] : [墙((bk.world.weekly || []).map(世卡))]); }
    else { 身 = [el("h2", {}, 现)].concat(现 === "Netflix" ? [架("movie", "nfm", 10), 架("drama", "nft", 10), 架("movie", "nfg"), 架("drama", "nftg")] : 现 === "Apple TV" ? [架("movie", "apple")] : []).concat([(P[现] || []).length ? el("h2", {}, "热门的剧") : null, (P[现] || []).length ? 墙(P[现].map(剧卡(现))) : null, (番[现] || []).length ? el("h2", {}, "动漫") : null, (番[现] || []).length ? 墙(番[现].map(function (id) { return 影卡(id); }).filter(Boolean)) : null]); }
    return [格, 台身(身.concat([注("剧按平台分，资料来自 TVmaze（CC BY-SA），各国上架的不一样，点进去看你那边有没有。")]))];
  }
  function 画看(k, 三) {
    if (k === "plat") return 画影台(); if (k === "cinema") return 画戏院();
    if (k === "music") { if (!要(["places.js", "music.js"])) return 等(); return window.拾星音乐(function () { var m = 热料(); return m ? 歌榜(m) : [位条()].concat(等()); }); }
    if (k === "video") { var v = 热料(); if (!v) return [位条()].concat(等()); return [位条(), 墙((v.yt || []).map(视卡), 1), 热尾(v)]; }
    if (k === "hot") {
      if (!要(["d-tv.js", "d-book.js"])) return 等(); tv = D.tv || tv; bk = D.book || bk; var o = 热料(true) || {};
      return [位.c === "MY" ? 排("戏院正在上映", (D.home.cine || []).map(影小卡), "#/see/cinema") : null, 架("movie", "nfm", 10), 架("drama", "nft", 10), 架("movie", "apple"), 架("anime", "hot"), 架("drama", "nftg", 10), 排("大家在听的歌", (o.am || []).slice(0, 15).map(歌卡), "#/see/music", 2), 架("comic", "mh"), 架("novel", "nh"), 架("book", "bc"), 架("book", "be")];
    }
    var 书的 = k === "comic" || k === "novel" || k === "book";
    if (!要([书的 ? "d-book.js" : "d-tv.js"])) return 等(); if (D.tv) tv = D.tv; if (D.book) bk = D.book;
    if (三 === "week") {
      var 日 = "日一二三四五六", 天 = [0, 1, 2, 3, 4, 5, 6].map(function (n) { var d = new Date(); d.setDate(d.getDate() + n); return [n, n === 0 ? "今天" : n === 1 ? "明天" : "周" + 日[d.getDay()]]; });
      return [el("div", { class: "days" }, 段(天, 哪天, function (v) { 哪天 = v; 画(); }, "哪一天")), 墙(番卡(tv.lists.anime_week, 哪天)), 注("时间是日本首播换成你手机的时间，各平台上架可能晚一点。")];
    }
    if (三 && 全部页[三]) return [墙(全部页[三][1](), 全部页[三][2])];
    if (k === "movie") return [架(k, "nfm"), 架(k, "apple"), 架(k, "am"), 架(k, "nfg"), 注("Netflix 是官方公布的 " + tv.nf_week + " 那一周。只放正版平台的链接。")];
    if (k === "anime") return [K开关(), 排("今天更新", 番卡(tv.lists.anime_week, 0), "#/see/anime/week"), 架(k, "free"), 架(k, "hot"), 架(k, "now"), 架(k, "top"), 注("分数是 AniList 的（满分 10）。写着免费的平台，有些集数还是要会员；每个国家能看的也不一样。Kazumi 是另外的开源 App，这里只帮你打开它，看什么来源由你自己在 App 里设定。")];
    if (k === "drama") { var 种 = ["", "韩剧", "华语", "欧美", "日剧", "其他"]; return [架(k, "nft"), el("h2", {}, "最近在更新的剧"), 段(种.map(function (z) { return [z, z || "全部"]; }), 剧种, function (v) { 剧种 = v; 画(); }), 墙((tv.lists.tv_new || []).filter(function (a) { return !剧种 || (tv.items[a[0]] || {}).la === 剧种; }).map(function (a) { return 影卡(a[0]); }).filter(Boolean)), 架(k, "nftg"), 注("剧的资料来自 TVmaze（CC BY-SA）。")]; }
    if (k === "comic") return 画读(k, function () { return [架(k, "mh"), 架(k, "mn"), 架(k, "mt"), 架(k, "kr"), 架(k, "cn"), 架(k, "mk"), 注("热度和评分来自 AniList，点开可以去正版平台看。书店的价钱是大众书局。")]; });
    if (k === "novel") return 画读(k, function () { return [架(k, "nh"), 架(k, "nt"), 架(k, "gut"), 架(k, "nl"), 架(k, "nf"), 注("名著来自古登堡计划，作者过世很久、没有版权问题，可以整本免费看。")]; });
    return [架(k, "bc"), 架(k, "bl"), 架(k, "be"), 架(k, "bn"), 架(k, "bp"), el("h2", {}, "全世界在看"), 段([["daily", "今天"], ["weekly", "本周"], ["monthly", "本月"], ["yearly", "今年"]], 世期, function (v) { 世期 = v; 画(); }), 墙((bk.world[世期] || []).map(世卡)), 注("榜和价钱来自大众书局；「全世界在看」来自 Open Library。")];
  }

  /* ---------- 玩 ---------- */
  var gm = { steam: {}, apps: {}, ios: {}, iapps: {}, epic: [], awards: {} };
  function 游价(x) { return x.free ? el("span", { class: "num price" }, "免费") : x.p ? [el("span", { class: "num price" }, rm(x.p)), x.off ? el("span", { class: "tag good" }, "-" + x.off + "%") : null, x.o > x.p ? el("span", { class: "sub was" }, rm(x.o)) : null] : el("span", { class: "sub" }, "还没定价"); }
  function 游行(a, i) {
    var x = gm.apps[a] || (D.home && D.home.apps[a]); if (!x) return el("div", { class: "row" });
    return el("button", { class: "row g", type: "button", onclick: function () { 游详(a, x); } }, i === undefined ? null : el("span", { class: "rank" + (i < 3 ? " t" : "") }, i + 1), 照(x.im, "gimg"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("span", { class: "buy" }, 游价(x)), x.r ? el("span", { class: "meta" }, el("span", {}, x.r + "% 好评"), el("span", {}, 万(x.rc) + " 人评")) : null));
  }
  function 游详(a, x) { 弹({ n: x.n, im: x.im, 横: 1, 买: x.free ? 0 : x.p, 类: "Steam", id: "s" + a, 行: [x.free ? "免费" : x.p ? rm(x.p) + (x.off ? "（打 " + (100 - x.off) / 10 + " 折，原价 " + rm(x.o) + "）" : "") : "", x.r ? x.r + "% 好评，" + 万(x.rc) + " 人评过" : "", x.y ? (x.soon ? "预计 " : "") + x.y + " 推出" : ""], 标: x.t, d: x.d, 钮: [["去 Steam", "https://store.steampowered.com/app/" + a]] }); }
  function 机行(i, n) { var x = gm.iapps[i]; if (!x) return el("div", { class: "row" }); return el("a", { class: "row", href: 外(x.u), target: "_blank", rel: "noopener" }, el("span", { class: "rank" + (n < 3 ? " t" : "") }, n + 1), 照(x.im, "aimg"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("span", { class: "meta" }, x.a)), el("span", { class: "end" }, el("span", { class: "num price" }, x.p ? rm(x.p) : "免费"))); }
  var 玩签 = [["hot", "热榜"], ["pc", "电脑游戏"], ["mc", "我的世界"], ["mobile", "手机游戏"], ["sale", "Steam 折扣"], ["free", "免费领"], ["award", "得奖"], ["plat", "选平台"]], 付 = "paid", 期 = "hot", 机付 = "free", 机期 = "";
  function 送卡(x) { var d = function (s) { var t = new Date(s); return (t.getMonth() + 1) + "月" + t.getDate() + "日" + t.getHours() + "点"; }; return { n: x.n, im: x.im, 角: x.now ? "现在免费" : "快来了", sub: x.now ? d(x.to) + "前领" : d(x.from) + "开始", 开: function () { 弹({ n: x.n, im: x.im, 横: 1, 行: [x.now ? "现在到 " + d(x.to) + " 免费领，领了就永远是你的" : d(x.from) + " 开始送"], d: x.d !== x.n ? x.d : "", 钮: [["去 Epic " + (x.now ? "领" : "看"), x.u]] }); } }; }
  /* ---------- Steam 折扣 ---------- */
  var 折现 = "hot", 折态 = { q: "", 排: "" };
  function 还剩(t) { var h = (t * 1000 - Date.now()) / 36e5; return h <= 0 ? "" : h < 24 ? "剩 " + Math.max(1, Math.round(h)) + " 小时" : "剩 " + Math.round(h / 24) + " 天"; }
  function 折行(x) {
    return el("button", { class: "row g", type: "button", onclick: function () { 折详(x); } }, 照(x.im, "gimg"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("span", { class: "buy" }, el("span", { class: "num price" }, rm(x.p)), el("span", { class: "tag good" }, "-" + x.off + "%"), el("span", { class: "sub was" }, rm(x.o))),
      el("span", { class: "meta" }, x.low ? el("span", { class: "tag low" }, "史上最低") : null, 盯着(x.a) ? el("span", { class: "tag" }, "盯着") : null, x.end ? el("span", {}, 还剩(x.end)) : null, x.r ? el("span", {}, x.r + "% 好评") : null)));
  }
  function 折详(x) {
    var 盯 = 盯着(x.a);
    弹({ n: x.n, im: x.im, 横: 1, 买: x.p, 类: "Steam", u: "https://store.steampowered.com/app/" + x.a, id: "s" + x.a, 行: [rm(x.p) + "，打 " + (100 - x.off) / 10 + " 折，原价 " + rm(x.o), x.low ? "现在就是史上最低价" + (x.us ? "（以前最低 US$" + x.us[1] + "）" : "") : x.ld ? "以前最低到过 US$" + x.ld[0] + "（" + x.ld[1] + "），现在是 US$" + x.us[0] : "", x.end ? "到 " + new Date(x.end * 1000).toLocaleString("zh-CN", { month: "long", day: "numeric", hour: "numeric" }) + " 结束" + (还剩(x.end) ? "，" + 还剩(x.end) : "") : "", x.r ? x.r + "% 好评，" + 万(x.rc) + " 人评过" : ""], 标: x.t,
      钮: [["去 Steam 买", "https://store.steampowered.com/app/" + x.a], [盯 ? "不用再盯着它" : "盯着它，更便宜就弹窗", function () { 盯游(x.a, 盯 ? 0 : x.p); }], ["看历史价格", "https://isthereanydeal.com/steam/app/" + x.a + "/"]] });
  }
  function 画折扣() {
    if (!要(["d-steam.js"])) return 等(); var L = (D.steam || {}).list || [], 现 = Date.now() / 1000, 盯们 = 响().g;
    var 分 = [["hot", "最多人买", function () { return true; }], ["low", "史上最低", function (x) { return x.low; }], ["big", "三折以下", function (x) { return x.off >= 70; }], ["cheap", "RM20 以下", function (x) { return x.p < 20; }], ["good", "好评最高", function (x) { return x.r >= 90 && x.rc >= 500; }], ["new", "刚开始打折", function (x) { return x.st > 现 - 3 * 86400; }], ["end", "快结束", function (x) { return x.end > 现 && x.end - 现 < 3 * 86400; }], ["mine", "我盯着的", function (x) { return 盯们[x.a]; }]].map(function (a) { return [a[0], a[1], L.filter(a[2])]; });
    var 表 = 分.filter(function (a) { return a[0] === 折现; })[0] || 分[0], 数 = el("p", { class: "lead", role: "status" }), 盒 = el("div");
    function 重画() {
      var q = 折态.q.toLowerCase().split(/\s+/).filter(Boolean), M = 表[2].filter(function (x) { var 字 = (x.n + " " + (x.t || []).join(" ")).toLowerCase(); return q.every(function (w) { return 字.indexOf(w) >= 0; }); });
      var 排 = 折态.排 || { big: "off", cheap: "p", good: "r", "new": "st", end: "end" }[折现]; if (排) M.sort({ off: function (a, b) { return b.off - a.off || a.p - b.p; }, p: function (a, b) { return a.p - b.p; }, r: function (a, b) { return (b.r || 0) - (a.r || 0) || (b.rc || 0) - (a.rc || 0); }, st: function (a, b) { return b.st - a.st; }, end: function (a, b) { return (a.end || 1e12) - (b.end || 1e12); } }[排]);
      数.textContent = M.length + " 个游戏"; 盒.textContent = ""; 盒.appendChild(M.length ? 列(M, 折行, 30) : el("p", { class: "empty" }, 折现 === "mine" ? "还没有盯着的。点开一个游戏，按「盯着它」，更便宜的时候就会弹窗告诉你。" : 折现 === "new" ? "这三天没有新开始的。" : "没有符合的。"));
    }
    var 框 = el("input", { type: "search", placeholder: "找游戏或类型，例如 恐怖", "aria-label": "找打折的游戏", oninput: function (e) { 折态.q = e.target.value; 重画(); } }); 框.value = 折态.q; 重画();
    return [台格([["", 分.map(function (a) { return [a[0], a[1], a[2].length]; })]], 表[0], function (v) { 折现 = v; 画(true); }), el("div", { class: "tools go1" }, 框, 选单(折态, "排", "排序", [["", "自动排"], ["off", "折扣大先"], ["p", "便宜先"], ["r", "好评先"], ["end", "快结束先"]], 重画)), 数, 盒,
      el("h2", {}, "有折扣要不要弹窗"), 响设(), 注("价钱是 Steam 马来西亚的。「史上最低」是跟 CheapShark 记的历史最低价比（美元，含各家正版店）。每小时更新，上次 " + ((D.steam || {}).updated || "—") + "。")];
  }

  /* ---------- 弹窗提醒：设定和清单都只在这台手机 ---------- */
  function 响() { var r = {}; try { r = JSON.parse(存.get("ring", "{}")) || {}; } catch (e) { } r.g = r.g || {}; r.p = r.p || {}; return r; }      // m: 全部/盯着的/不要；s: 看到哪个时间；g: 盯着的游戏和价钱；p: 想买的东西上次看到的价钱
  function 存响(r) { 存.set("ring", JSON.stringify(r)); 镜(); }
  function 盯着(a) { return !!响().g[a]; }
  function 盯游(a, 价) { var r = 响(); if (价) r.g[a] = 价; else delete r.g[a]; 存响(r); 说(价 ? "盯着了，更便宜就告诉你" : "不盯了"); 画(true); }
  function 响设() { return el("div", { class: "seg" }, [["", "热门的都弹"], ["mine", "只弹我盯着的"], ["off", "不要弹"]].map(function (a) { return el("button", { class: "pill", type: "button", "aria-pressed": (响().m || "") === a[0], onclick: function () { var r = 响(); r.m = a[0]; 存响(r); 画(true); } }, a[1]); })); }
  var 报着 = false;
  function 报喜() {      // 打开网站两秒后看一次：想买的有没有降价、Steam 有没有新折扣
    var 忙 = function () { return (窗 && 窗.open) || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "") || /^#\/(buy\/(pick|diy)|box)/.test(location.hash); }, r = 响(); if (报着 || 忙() || !window.fetch) return;
    if (r.t && Date.now() - r.t < 3 * 36e5) return;      // 三小时内弹过就不再弹
    var 想 = 盒().filter(function (x) { return x.k === "buy" && x.id && x.p; }), 版 = window.V ? "?v=" + window.V : ""; 报着 = true;
    Promise.all([想.length ? fetch("prices.json" + 版).then(function (a) { return a.json(); }) : {}, r.m === "off" ? {} : fetch("steam.json" + 版).then(function (a) { return a.json(); })]).then(function (R) {
      报着 = false; if (忙()) return; r = 响();      // 读的时候可能改过设定，重新拿一次
      var 价 = R[0], S = r.m === "off" ? {} : R[1], 降 = 想.filter(function (x) { var n = 价[x.id]; return n && n < (r.p[x.id] || x.p); }), 头 = !r.s, 新 = [];
      Object.keys(S).forEach(function (a) { var x = S[a]; if (r.g[a] ? x[1] < r.g[a] - 0.01 || (!头 && x[4] > r.s) : r.m !== "mine" && (头 ? x[3] : x[4] > r.s)) 新.push([a, x]); });
      新.sort(function (a, b) { return !!r.g[b[0]] - !!r.g[a[0]] || (头 ? (a[1][5] || 999) - (b[1][5] || 999) : b[1][3] - a[1][3] || b[1][2] - a[1][2]); }); if (头) 新 = 新.slice(0, 10);
      r.s = Math.max.apply(null, [r.s || 0].concat(Object.keys(S).map(function (a) { return S[a][4]; }))); if (!降.length && !新.length) { 存响(r); return; }
      降.forEach(function (x) { r.p[x.id] = 价[x.id]; }); 新.forEach(function (a) { if (r.g[a[0]]) r.g[a[0]] = a[1][1]; }); r.t = Date.now(); 存响(r);
      var 开单 = function () {
        if (窗) 窗.remove(); var 关 = function () { 窗.close(); };
        窗 = el("dialog", { class: "sheet", "aria-label": "有好消息" }, el("div", { class: "grab" }), el("button", { class: "x", type: "button", "aria-label": "关闭", onclick: 关 }, svg("M6 6l12 12M18 6L6 18")),
          降.length ? [el("h3", {}, "你想买的降价了"), el("ol", { class: "list" }, 降.map(function (x) { return el("li", {}, el("a", { class: "row", href: 外(x.u), target: "_blank", rel: "noopener" }, el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("span", { class: "buy" }, el("span", { class: "num price" }, 钱字(x, 价[x.id])), el("span", { class: "sub was" }, 钱字(x, x.p)))))); }))] : null,
          新.length ? [el("h3", {}, 头 ? "Steam 正在打折，这几个是史上最低" : "Steam 有新折扣"), el("ol", { class: "list" }, 新.slice(0, 12).map(function (a) { return el("li", {}, el("a", { class: "row", href: "https://store.steampowered.com/app/" + a[0], target: "_blank", rel: "noopener" }, el("span", { class: "mid" }, el("span", { class: "name" }, a[1][0]), el("span", { class: "buy" }, el("span", { class: "num price" }, rm(a[1][1])), el("span", { class: "tag good" }, "-" + a[1][2] + "%"), a[1][3] ? el("span", { class: "tag low" }, "史上最低") : null)))); })), el("div", { class: "btns" }, el("button", { class: "btn main", type: "button", onclick: function () { 关(); 折现 = 头 ? "low" : "new"; if (location.hash === "#/play/sale") 画(); else location.hash = "#/play/sale"; } }, 新.length > 12 ? "看全部 " + 新.length + " 个" : "去看 Steam 折扣"), el("button", { class: "btn", type: "button", onclick: function () { var q = 响(); q.m = q.m === "mine" ? "off" : "mine"; 存响(q); 关(); 说(q.m === "off" ? "以后不提醒了，在「玩、Steam 折扣」可以再打开" : "以后只提醒你盯着的"); } }, (r.m || "") === "mine" ? "以后不要提醒" : "以后只提醒我盯着的"))] : null);
        窗.addEventListener("click", function (e) { if (e.target === 窗) 关(); }); 窗.addEventListener("close", function () { document.body.classList.remove("hold"); }); document.body.appendChild(窗); document.body.classList.add("hold"); 窗.showModal();
      };
      if (document.querySelector(".fresh")) return;
      var 旧条 = document.querySelector(".deal-toast"); if (旧条) 旧条.remove();
      var 标 = 降.length ? "降价了" : "新史低", 名 = 降.length ? 降[0].n : 新[0][1][0], 价字 = 降.length ? 钱字(降[0], 价[降[0].id]) + (降.length + 新.length > 1 ? " · " + (降.length + 新.length) + " 项" : "") : rm(新[0][1][1]) + " -" + 新[0][1][2] + "%";
      var 条 = el("div", { class: "deal-toast", role: "status" }, el("span", { class: "deal-toast-k" }, 标), el("button", { class: "deal-toast-btn", type: "button", onclick: function () { 条.remove(); 开单(); } }, el("span", { class: "deal-toast-n" }, 名), el("span", { class: "deal-toast-p" }, 价字)), el("button", { class: "deal-toast-x", type: "button", "aria-label": "关闭提醒", onclick: function () { 条.remove(); } }, svg("M6 6l12 12M18 6L6 18")));
      document.body.appendChild(条);
      setTimeout(function () { if (条.parentNode) 条.remove(); }, 9500);
    }).catch(function () { 报着 = false; });
  }
  /* 手机通知读不到 localStorage，所以把两份清单抄一份到它看得到的地方（一样只在这台手机） */
  function 镜() {
    if (!window.indexedDB || 存.get("push", "") !== "1") return; var q = indexedDB.open("shixing", 1); q.onupgradeneeded = function () { q.result.createObjectStore("k"); };
    q.onsuccess = function () { try { var b = q.result.transaction("k", "readwrite"), s = b.objectStore("k"); s.put(盒().filter(function (x) { return x.k === "buy" && x.id; }).map(function (x) { return [x.id, x.n, x.p, x.c || ""]; }), "box"); s.put(响(), "ring"); } catch (e) { } };
  }
  function 开通知() {
    if (!("serviceWorker" in navigator) || !window.PushManager || !window.Notification) { 说(/iPhone|iPad/.test(navigator.userAgent) ? "要先用 Safari「加到主屏幕」，从桌面图标打开才能开" : "这个浏览器不支持通知"); return; }
    Notification.requestPermission().then(function (p) {
      if (p !== "granted") { 说("你没有允许通知，可以到手机设置里打开"); return; }
      return Promise.all([navigator.serviceWorker.register("sw.js"), fetch("push.pub").then(function (r) { return r.text(); })]).then(function (R) { return navigator.serviceWorker.ready.then(function (g) { var k = R[1].trim(), b = atob(k.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((k.length + 3) % 4)), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return g.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u }); }); })
        .then(function (s) { 存.set("push", "1"); 存.set("push-url", s.endpoint); 镜(); 画(true); });
    }).catch(function (e) { 说("没开成：" + (e && e.message || "再试一次")); });
  }
  function 通知卡() {
    var 有 = 存.get("push-url", "");
    return el("div", { class: "card" }, el("p", {}, 有 ? "这台手机准备好了。最后一步：按「复制」，把那串字贴给 Claude 一次，以后就会自己送。" : "每天早上 7 点多和晚上 7 点多各一次：你想买的降价了、盯着的游戏打折了、今天的重点。没打开网站也收得到。"), el("p", {}, "想买的清单不会离开这台手机，是手机自己比价钱。"),
      el("div", { class: "watch" }, 有 ? el("button", { class: "go free", type: "button", onclick: function () { (navigator.clipboard ? navigator.clipboard.writeText(有) : Promise.reject()).then(function () { 说("复制好了，贴给 Claude"); }, function () { window.prompt("长按复制", 有); }); } }, "复制") : el("button", { class: "go free", type: "button", onclick: 开通知 }, "开手机通知"), 有 ? el("button", { class: "go", type: "button", onclick: function () { navigator.serviceWorker.getRegistration().then(function (g) { return g && g.pushManager.getSubscription(); }).then(function (s) { return s && s.unsubscribe(); }).then(function () { 存.set("push", ""); 存.set("push-url", ""); 画(true); 说("关掉了"); }); } }, "关掉") : null));
  }

  /* ---------- 电脑游戏分平台：每个平台点进去看那个平台的 ---------- */
  var 电台 = { steam: ["Steam", "Steam", 画蒸], epic: ["Epic", "Epic", 画Epic], xbox: ["Xbox PC", "Xbox PC（Game Pass）", 画Xbox], gog: ["GOG", "GOG 现在最热", 画GOG], ubi: ["育碧", "育碧正在打折", function () { return 画店折("ubi", "育碧"); }], itch: ["itch.io", "itch.io 独立小游戏", 画itch], key: ["激活码店", "激活码店，常常比 Steam 便宜", 画码店] };
  function 电台们() { return Object.keys(电台).filter(function (k) { return k !== "gog" && k !== "itch" || (gm[k] || []).length; }).map(function (k) { return [k, 电台[k][0]]; }); }
  function 去搜(名, 址) { return el("form", { class: "tools go1", onsubmit: function (e) { e.preventDefault(); var v = e.target.querySelector("input").value.trim(); if (v) window.open(址 + encodeURIComponent(v), "_blank", "noopener"); } }, el("input", { type: "search", placeholder: "到 " + 名 + " 里找…", "aria-label": "到 " + 名 + " 里找" }), el("button", { class: "pill big", type: "submit" }, "去看")); }
  function 外游(x, i) { return el("a", { class: "row g", href: 外(x.u), target: "_blank", rel: "noopener" }, el("span", { class: "rank" + (i < 3 ? " t" : "") }, i + 1), 照(x.im && /gog-statics/.test(x.im) ? x.im.replace(/\.\w+$/, "_product_tile_349.jpg") : x.im, "gimg"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("span", { class: "buy" }, el("span", { class: "num price" }, x.p || "免费"), x.off ? el("span", { class: "tag good" }, "-" + x.off) : null, x.o ? el("span", { class: "sub was" }, x.o) : null), el("span", { class: "meta" }, x.s ? el("span", {}, "★ " + x.s) : null, x.b ? el("span", {}, x.b) : null, (x.g || []).map(function (a) { return el("span", {}, a); })))); }
  function 画蒸() {
    var s = gm.steam || {}, 键 = 期 === "hot" ? (付 === "paid" ? "hot" : "free") : 期 === "play" || 期 === "soon" ? 期 : 期 + (付 === "paid" ? "" : "_free");
    return [段([["paid", "要付钱的"], ["free", "免费的"]], 付, function (v) { 付 = v; if (期 === "play" || 期 === "soon") 期 = "hot"; 画(true); }), 段([["hot", "现在"], ["week", "本周"], ["month", "本月"], ["year", "今年"], ["play", "最多人在玩"], ["soon", "快推出"]], 期, function (v) { 期 = v; 画(true); }), el("a", { class: "in", href: "#/play/sale" }, "看 Steam 正在打折和史上最低"), 列(s[键] || [], 游行, 25),
      注("Steam 的资料，价钱是马币。周榜是官方每周畅销榜（全球，" + s.week_of + " 那一周），月榜、年榜是把每一周的名次加起来算的。更新：" + ((gm.times || {}).Steam || "—"))];
  }
  function 画Epic() { return [el("h3", { class: "sub-h" }, "免费送的"), 墙((gm.epic || []).map(送卡), 1), 去搜("Epic", "https://store.epicgames.com/en-US/browse?q="), el("h3", { class: "sub-h" }, "正在打折")].concat(画店折("epic", "Epic")); }
  function 画GOG() { return [去搜("GOG", "https://www.gog.com/en/games?query="), 列(gm.gog || [], 外游, 30), 注("GOG 的游戏买了就能下载留着，不用一直连网。价钱是美元，马来西亚付的。")]; }
  function 画itch() { return [去搜("itch.io", "https://itch.io/search?q="), 列(gm.itch || [], 外游, 30), 注("itch.io 是小团队和个人放游戏的地方，很多免费。价钱是美元。")]; }
  function 美(n) { return "US$" + n.toFixed(2); }
  function 店折行(x) {
    var 省 = x.sp && x.p ? x.sp - x.p : 0;
    return el("button", { class: "row g", type: "button", onclick: function () { 店折详(x); } }, 照(x.im, "gimg"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("span", { class: "buy" }, el("span", { class: "num price" }, x.us ? "约 " + rm(Math.round(x.p * 10) / 10) : "免费"), el("span", { class: "tag good" }, "-" + x.off + "%")),
      el("span", { class: "meta" }, x.店 ? el("span", { class: "tag" }, x.店) : null, 省 > 1 && x.us ? el("span", { class: "tag low" }, "比 Steam 便宜 " + rm(Math.round(省))) : 省 < -1 ? el("span", {}, "Steam 更便宜，" + rm(x.sp)) : null, x.r ? el("span", {}, x.r + "% 好评") : null)));
  }
  function 店折详(x) {
    var 店 = x.店 || x.家; 弹({ n: x.n, o: x.e, im: x.im, 横: 1, 买: x.p || 0, 类: 店, u: "https://www.cheapshark.com/redirect?dealID=" + x.u, 行: [x.us ? 美(x.us) + "，约 " + rm(x.p) + "（原价 " + 美(x.uo) + "）" : "现在免费（原价 " + 美(x.uo) + "）", x.sp ? "Steam 马来西亚现在卖 " + rm(x.sp) : "", x.r ? x.r + "% 好评，" + 万(x.rc) + " 人评过" : ""], 标: x.t,
      钮: [["去 " + 店 + (x.us ? " 买" : " 领"), "https://www.cheapshark.com/redirect?dealID=" + x.u], x.a ? ["在 Steam 看介绍", "https://store.steampowered.com/app/" + x.a] : null].filter(Boolean) });
  }
  var 店态们 = {};
  function 店折表(L, 注文, 哪) {
    var 店态 = 店态们[哪] = 店态们[哪] || { q: "", 排: "" };
    var 数 = el("p", { class: "lead", role: "status" }), 盒 = el("div");
    function 重() { var q = 店态.q.toLowerCase().split(/\s+/).filter(Boolean), M = L.filter(function (x) { var s = (x.n + " " + x.e + " " + (x.t || []).join(" ")).toLowerCase(); return q.every(function (w) { return s.indexOf(w) >= 0; }); }); if (店态.排) M.sort({ p: function (a, b) { return (a.p || 0) - (b.p || 0); }, off: function (a, b) { return b.off - a.off; }, r: function (a, b) { return (b.r || 0) - (a.r || 0) || (b.rc || 0) - (a.rc || 0); }, 省: function (a, b) { return ((b.sp || 0) - (b.p || 0)) * !!b.sp - ((a.sp || 0) - (a.p || 0)) * !!a.sp; }, rc: function (a, b) { return (b.rc || 0) - (a.rc || 0); } }[店态.排]); 数.textContent = M.length + " 个游戏"; 盒.textContent = ""; 盒.appendChild(M.length ? 列(M, 店折行, 30) : el("p", { class: "empty" }, "没有符合的。")); }
    var 框 = el("input", { type: "search", placeholder: "找游戏或类型", "aria-label": "找打折的游戏", oninput: function (e) { 店态.q = e.target.value; 重(); } }); 框.value = 店态.q; 重();
    return [el("div", { class: "tools go1" }, 框, 选单(店态, "排", "排序", [["", "推荐先"], ["rc", "最多人玩"], ["off", "折扣大先"], ["p", "便宜先"], ["r", "好评先"], ["省", "比 Steam 省"]], 重)), 数, 盒, 注(注文 + "更新：" + (((D.shop || {}).times || {})["各店折扣"] || "—"))];
  }
  function 画店折(键, 名) {
    if (!要(["d-shop.js"])) return 等(); var L = ((D.shop || {}).deals || {})[键] || []; L.forEach(function (x) { x.家 = 名; });
    return 店折表(L, "价钱是 " + 名 + " 的美元价换成马币，马来西亚结账时可能有自己的价，会差一点。折扣来自 CheapShark。", 键);
  }
  function 画码店() {      // 同一个游戏只列最便宜的那家
    if (!要(["d-shop.js"])) return 等(); var S = (D.shop || {}).deals || {}, 好 = {}; [["fan", "Fanatical"], ["gmg", "Green Man Gaming"], ["gp", "Gamesplanet"]].forEach(function (a) { (S[a[0]] || []).forEach(function (x) { x.店 = a[1]; var k = x.a || x.e; if (!好[k] || x.us < 好[k].us) 好[k] = x; }); });
    return 店折表(Object.keys(好).map(function (k) { return 好[k]; }).sort(function (a, b) { return (b.rc || 0) - (a.rc || 0); }), "这三家都是游戏公司授权的正版店，买到的是激活码，拿去 Steam 之类的平台输入。买之前看清楚页面有没有写马来西亚不能用。价钱是美元换马币。折扣来自 CheapShark。", "key");
  }
  var 盒现 = "all", 盒态 = { q: "", 类: "" }, 盒类 = { "Action & adventure": "动作冒险", "Role playing": "角色扮演", Shooter: "射击", Simulation: "模拟", Strategy: "策略", Platformer: "平台跳跃", "Family & kids": "亲子", Fighting: "格斗", "Racing & flying": "赛车飞行", "Puzzle & trivia": "解谜", "Card & board": "卡牌桌游", Sports: "运动", Classics: "经典", "Multi-player Online Battle Arena": "MOBA", Music: "音乐" };
  function 画Xbox() {
    if (!要(["d-xbox.js"])) return 等(); var X = D.xbox || {}, L = X.list || [], 新 = {}; (X["new"] || []).forEach(function (i, n) { 新[i] = n + 1; });
    var 数 = el("p", { class: "lead", role: "status" }), 盒 = el("div"), 片 = function (x) { return { n: x.n, im: x.im, 角: 新[x.i] ? "新加入" : "", sub: x.p ? rm(x.p) : "", 开: function () { 盒详(x); } }; };
    function 重() { var q = 盒态.q.toLowerCase().trim(), M = L.filter(function (x) { return (盒现 !== "new" || 新[x.i]) && (盒现 !== "off" || x.o) && (!盒态.类 || (x.g || []).indexOf(盒态.类) >= 0) && (!q || (x.n + " " + (x.d || "")).toLowerCase().indexOf(q) >= 0); }); if (盒现 === "new") M.sort(function (a, b) { return 新[a.i] - 新[b.i]; }); if (盒现 === "all") M.sort(function (a, b) { return (b.rc || 0) - (a.rc || 0); }); if (盒现 === "good") M = M.filter(function (x) { return x.rc >= 50; }).sort(function (a, b) { return b.r - a.r || b.rc - a.rc; }); 数.textContent = M.length + " 个游戏"; 盒.textContent = ""; 盒.appendChild(M.length ? 墙(M.map(片)) : el("p", { class: "empty" }, "没有符合的。")); }
    var 框 = el("input", { type: "search", placeholder: "在 Game Pass 里找", "aria-label": "在 Game Pass 里找", oninput: function (e) { 盒态.q = e.target.value; 重(); } }); 框.value = 盒态.q; 重();
    return [段([["all", "最多人玩"], ["new", "新加入"], ["good", "评分最高"], ["off", "单买在打折"]], 盒现, function (v) { 盒现 = v; 画(true); }), el("div", { class: "tools go1" }, 框, 选单(盒态, "类", "类型", [["", "所有类型"]].concat(Object.keys(盒类).filter(function (c) { return L.some(function (x) { return (x.g || []).indexOf(c) >= 0; }); }).map(function (c) { return [c, 盒类[c]]; })), 重)), 数, 盒, 注("这些都在 PC Game Pass 里：付月费就全部能玩，不用一个一个买。写的价钱是单独买断的马币价。资料来自微软商店。更新：" + ((X.times || {})["Xbox PC"] || "—"))];
  }
  function 盒详(x) { 弹({ n: x.n, im: x.im, 买: x.p || 0, 类: "Xbox PC", 行: [x.p ? "单独买 " + rm(x.p) + (x.o ? "（原价 " + rm(x.o) + "）" : "") : "", "有 PC Game Pass 就能玩", x.r ? "评分 " + x.r + "，" + 万(x.rc) + " 人评过" : "", x.y ? x.y + " 年推出" : ""], 标: (x.g || []).map(function (c) { return 盒类[c]; }), d: x.d, u: "https://www.xbox.com/en-MY/games/store/-/" + x.i, 钮: [["去 Xbox 看", "https://www.xbox.com/en-MY/games/store/-/" + x.i], ["看预告", "https://www.youtube.com/results?search_query=" + encodeURIComponent(x.n + " trailer")]] }); }

  function 画玩(k) {
    if (k === "sale") return 画折扣();
    if (k === "mc") { if (!要(["d-mc.js"]) || !要(["mc.js"])) return 等(); return window.拾星世界(); }
    if (!要(["d-game.js"])) return 等(); gm = D.game; var s = gm.steam || {}, 时 = gm.times || {};
    if (k === "plat") {
      var 现 = 记台("play", "steam"), 手台 = { ios: 1 }; if (!手台[现] && !电台们().some(function (a) { return a[0] === 现; })) 现 = "steam";
      return [台格([["电脑", 电台们()], ["手机", [["ios", "iPhone"], ["", "Android", 0, "https://play.google.com/store/games?hl=zh_CN"], ["", "TapTap", 0, "https://www.taptap.io/top/download"]]], ["主机（带你过去看）", 站组([["PlayStation", "https://store.playstation.com/en-my/pages/browse"], ["Xbox", "https://www.xbox.com/en-MY/games/browse"], ["Switch", "https://www.nintendo.com/my/games/"]])]], 现, 换台("play")),
        台身(手台[现] ? [el("h2", {}, "iPhone 马来西亚榜"), 块("免费", (gm.ios || {}).free, 机行, 20, "#/play/mobile"), 块("付费", (gm.ios || {}).paid, 机行, 10, "#/play/mobile")] : [el("h2", {}, 电台[现][1])].concat(电台[现][2]()))];
    }
    if (k === "hot") return [排("现在免费领", (gm.epic || []).map(送卡), "#/play/free", 1), 块("Steam 卖得最好", s.hot, 游行, 10, "#/play/pc"), 块("最多人在玩", s.play, 游行, 8, "#/play/pc"), 块("手机免费游戏", (gm.ios || {}).free, 机行, 8, "#/play/mobile"), 块("手机付费游戏", (gm.ios || {}).paid, 机行, 5, "#/play/mobile"), 块("正在打折", s.sale, 游行, 8, "#/play/sale")];
    if (k === "pc") {
      var 台 = 记台("pc", "steam"); if (!电台们().some(function (a) { return a[0] === 台; })) 台 = "steam";
      return [台格([["在哪里买、在哪里玩", 电台们()], ["带你过去看", 站组([["EA", "https://www.ea.com/games"], ["暴雪战网", "https://shop.battle.net/"], ["Rockstar", "https://store.rockstargames.com/"], ["微软商店", "https://apps.microsoft.com/games?hl=zh-cn&gl=MY"]])]], 台, 换台("pc")), 台身([el("h2", {}, 电台[台][1])].concat(电台[台][2]()))];
    }
    if (k === "mobile") { var o = gm.ios || {}; return [段([["free", "免费"], ["paid", "付费"], ["gross", "最赚钱"]], 机付, function (v) { 机付 = v; 画(); }), 段([["", "今天"], ["_month", "本月"], ["_year", "今年"]], 机期, function (v) { 机期 = v; 画(); }), 列(o[机付 + 机期] || [], 机行, 25), 注("iPhone 马来西亚的官方榜。苹果只公布当天的，本月和今年是这里从 " + o.since + " 开始每天记、自己加起来的（记了 " + o.days + " 天）。安卓的榜 Google 没有公开资料，两边的热门游戏大致一样。更新：" + (时["iPhone 游戏榜"] || "—"))]; }
    if (k === "free") return [墙((gm.epic || []).map(送卡), 1), el("h2", {}, "本来就免费、最多人玩"), 列(s.free || [], 游行, 15), 注("上面是 Epic 送的，要在期限内领，领了就永远是你的。")];
    var w = gm.awards || {}; return [el("h2", {}, "历年年度游戏"), 列(w.goty || [], function (g) { return el("a", { class: "row", href: "https://store.steampowered.com/search/?term=" + encodeURIComponent(g[2]), target: "_blank", rel: "noopener" }, el("span", { class: "year" }, g[0]), el("span", { class: "mid" }, el("span", { class: "name" }, g[1]), el("span", { class: "meta" }, g[2]))); }, 15),
      el("h2", {}, w.tga_year + " 年游戏大奖"), 列(w.tga || [], 奖行, 20), el("h2", {}, "手机年度最佳"), 列(w.mobile || [], 奖行), el("details", { class: "why" }, el("summary", {}, "资料来源"), el("p", {}, "年度游戏是 The Game Awards 颁的。"), (w.src || []).map(function (a) { return el("p", {}, 链(a[0], a[1])); }))];
  }
  function 奖行(a) { return el("div", { class: "row" }, el("span", { class: "mid" }, el("span", { class: "meta" }, a[0]), el("span", { class: "name" }, a[1] || a[2]), a[1] ? el("span", { class: "meta" }, a[2]) : null), el("span", { class: "end" }, el("span", { class: "sub" }, a[3]))); }

  /* ---------- 吃瓜 ---------- */
  function 多久前(t) { if (!t) return ""; var m = Math.round((Date.now() / 1000 - t) / 60); return m < 1 ? "刚刚" : m < 60 ? m + " 分钟前" : m < 1440 ? Math.round(m / 60) + " 小时前" : m < 43200 ? Math.round(m / 1440) + " 天前" : Math.round(m / 43200) + " 个月前"; }
  /* 每一行：[标题, 网址, 热度或时间, 出处或相关新闻, 图, 中文] */
  function 词形(s) {
    if (!s || /[\u4e00-\u9fffA-Z]/.test(s)) return s;
    var 上 = { nba: "NBA", f1: "F1", ai: "AI", gpt: "GPT", usd: "USD", myr: "MYR", epl: "EPL", ufc: "UFC", wwe: "WWE", bmw: "BMW", byd: "BYD", ev: "EV", ios: "iOS", pc: "PC", ps5: "PS5", gsc: "GSC", tgv: "TGV", jpj: "JPJ", kwsp: "KWSP", epf: "EPF", myniise: "MyNIISe", vs: "vs" };
    return s.split(/\s+/).map(function (w, i) { return 上[w] || (i > 0 && /^(of|in|on|at|to|for|and|the|a|an)$/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)); }).join(" ");
  }
  function 热行(x, i) {
    var 标 = x[5] || 词形(x[0]), 副 = x[5] ? 词形(x[0]) : (x[3] && x[3].length > 6 ? x[3] : "");
    return el("a", { class: "row", href: 外(x[1]), target: "_blank", rel: "noopener" }, el("span", { class: "rank" + (i < 3 ? " t" : "") }, i + 1),
      el("span", { class: "mid" }, el("span", { class: "news" }, 标), 副 && 副 !== 标 ? el("span", { class: "desc" }, 副) : null, el("span", { class: "meta" }, x[3] && x[3].length <= 6 ? el("span", {}, x[3]) : null, x[2] ? el("span", {}, 万(x[2]) + (x.类 ? x.类.slice(4) : /bilibili/.test(x[1]) ? " 次看" : /weibo|douyin|zhihu/.test(x[1]) ? " 热度" : /bsky/.test(x[1]) ? " 篇贴文" : /mastodon|\/@/.test(x[1]) ? " 次互动" : " 人在搜")) : null)), x[4] ? 照(x[4], "nimg") : null);
  }
  function 闻行(x) { return el("a", { class: "row", href: 外(x[1]), target: "_blank", rel: "noopener" }, el("span", { class: "mid" }, el("span", { class: "news" }, x[5] || x[0]), x[5] ? el("span", { class: "orig2" }, x[0]) : null, el("span", { class: "meta" }, x[3] ? el("span", {}, x[3]) : null, el("span", {}, 多久前(x[2])))), x[4] ? 照(x[4], "nimg") : null); }
  function 视卡(x, i) { return { n: x[5] || x[0], im: x[4], 名次: i + 1, 开: function () { window.open(外(x[1]), "_blank", "noopener"); } }; }
  function 歌卡(x, i) { return { n: x[0], im: x[4], 名次: i + 1, sub: x[3], 开: function () { 弹({ n: x[0], im: x[4], 行: [x[3]], 钮: [["Apple Music", x[1]], ["YouTube 听", "https://www.youtube.com/results?search_query=" + encodeURIComponent(x[0] + " " + x[3])], ["Spotify", "https://open.spotify.com/search/" + encodeURIComponent(x[0] + " " + x[3])]] }); } }; }
  function 段头(标题, 去) { return el("div", { class: "row-h" }, el("h2", {}, 标题), 去 ? el("a", { href: 去 }, "全部") : null); }
  function 块(标题, L, 画法, 几个, 去) { return L && L.length ? el("section", {}, 段头(标题, L.length > 几个 ? 去 : null), 列(L.slice(0, 几个), 画法, 19)) : null; }
  /* 选平台：分好类的格子。项＝[代号, 名字, 数量, 网址]；有网址的是带过去看，没有的点了就在这里看 */
  function 台格(组们, 现, 选) {
    return el("div", { class: "plat" }, 组们.filter(function (g) { return g && g[1].length; }).map(function (g) {
      return el("div", {}, g[0] ? el("h3", {}, g[0]) : null, el("div", { class: "apps", role: "group", "aria-label": g[0] || "选平台" }, g[1].map(function (a) {
        var 长 = Math.max.apply(null, a[1].split(/[\s（]/).map(function (w) { return w.length * (/[\u4e00-\u9fff]/.test(w) ? 1.9 : 1); })) > 9 ? "s" : null; return a[3] ? el("a", { class: 长, href: a[3], target: "_blank", rel: "noopener" }, el("span", {}, a[1]), svg(图标.out)) : el("button", { class: 长, type: "button", "aria-pressed": a[0] === 现, onclick: function () { 选(a[0]); } }, el("span", {}, a[1]), a[2] ? el("small", {}, 万(a[2])) : null);
      })));
    }));
  }
  function 站组(L) { return L.map(function (a) { return ["", a[0], 0, a[1]]; }); }
  function 记台(键, 备) { return 存.get("p-" + 键, 备); }
  function 换台(键) { return function (v) { 存.set("p-" + 键, v); 画(true); setTimeout(function () { var e = document.querySelector(".plat-body"); if (e && e.getBoundingClientRect().top > window.innerHeight * 0.75) e.scrollIntoView({ block: "center", behavior: "smooth" }); }, 60); }; }
  function 台身(L) { return el("div", { class: "plat-body" }, L); }
  /* 每个 App：[代号, 名字, 站内搜索的网址, 资料在哪：区＝跟着地区，全＝不分地区，空＝只能带过去搜] */
  var 台们 = [["xhs", "小红书", "https://www.xiaohongshu.com/search_result?keyword=", ""], ["douyin", "抖音", "https://www.douyin.com/search/", "全"], ["tt", "TikTok", "https://www.tiktok.com/search?q=", "区"], ["fb", "Facebook", "https://www.facebook.com/search/posts?q=", "区"], ["ig", "Instagram", "https://www.instagram.com/explore/search/keyword/?q=", "区"], ["th", "Threads", "https://www.threads.com/search?q=", "区"],
    ["x", "X", "https://x.com/search?f=live&q=", "区"], ["yt", "YouTube", "https://www.youtube.com/results?search_query=", "区"], ["l8", "Lemon8", "https://www.lemon8-app.com/discover/", "区"], ["weibo", "微博", "https://s.weibo.com/weibo?q=", "全"], ["bili", "B 站", "https://search.bilibili.com/all?keyword=", "全"], ["zhihu", "知乎", "https://www.zhihu.com/search?type=content&q=", "全"],
    ["tieba", "贴吧", "https://tieba.baidu.com/f/search/res?qw=", "全"], ["ptt", "PTT", "https://www.google.com/search?q=site%3Aptt.cc+", "全"], ["bsky", "Bluesky", "https://bsky.app/search?q=", "全"], ["masto", "Mastodon", "https://mastodon.social/search?q=", "全"], ["rd", "Reddit", "https://www.reddit.com/search/?q=", ""]], 台 = 存.get("app", "xhs");
  function 台的(k) { return 台们.filter(function (a) { return a[0] === k; })[0] || 台们[0]; }
  /* 没有资料的 App 不给看空白页，改成带过去：各家首页。要登录＝那边的搜索不登录看不到，多给一个 Google 的 */
  var 台家 = { xhs: "https://www.rednote.com/explore", douyin: "https://www.douyin.com/", tt: "https://www.tiktok.com/explore", fb: "https://www.facebook.com/", ig: "https://www.instagram.com/explore/", th: "https://www.threads.com/", x: "https://x.com/explore", yt: "https://www.youtube.com/", l8: "https://www.lemon8-app.com/", weibo: "https://m.weibo.cn/", bili: "https://www.bilibili.com/", zhihu: "https://www.zhihu.com/explore", tieba: "https://tieba.baidu.com/", ptt: "https://www.ptt.cc/bbs/index.html", bsky: "https://bsky.app/", masto: "https://mastodon.social/explore", rd: "https://www.reddit.com/r/popular/" };
  var 要登录 = { fb: "facebook.com", ig: "instagram.com", x: "x.com", zhihu: "zhihu.com", bsky: "bsky.app", masto: "mastodon.social", tieba: "tieba.baidu.com", rd: "reddit.com" };
  var 词台 = { tt: 1, fb: 1, ig: 1, th: 1 };      // 不准程序读的：列今天当地的热词，按一下就到那边看
  function 台数(k) { var n = D.appn || {}; if (词台[k]) return (n[热国()] || {})["词"] || 0; return (n["全"] || {})[k] || (n[热国()] || {})[k] || 0; }
  var 是手机 = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  /* 小红书的搜索网址在手机浏览器会显示「页面不见了」。安卓直接开 App（没装就转去 Google），iPhone 先问一下，电脑才开它的网页 */
  function 红搜(词) {
    var e = encodeURIComponent, 谷 = "https://www.google.com/search?q=" + e("site:rednote.com OR site:xiaohongshu.com " + 词), 路 = "search/result?keyword=" + e(词);
    if (/Android/i.test(navigator.userAgent)) { location.href = "intent://" + 路 + "#Intent;scheme=xhsdiscover;package=com.xingin.xhs;S.browser_fallback_url=" + e(谷) + ";end"; return; }
    if (!是手机) { window.open("https://www.xiaohongshu.com/search_result?keyword=" + e(词), "_blank", "noopener"); return; }
    弹({ n: "到小红书找「" + 词 + "」", 无图: 1, 副: 1, 类: "小红书", 体: el("div", { class: "mcget" }, el("a", { class: "btn main", href: "xhsdiscover://" + 路 }, "用小红书 App 打开"), el("a", { class: "btn", href: 谷, target: "_blank", rel: "noopener" }, "没有 App，用 Google 找")) });
  }
  document.addEventListener("click", function (e) {      // 网站里每一个去小红书搜的链接，手机上都走上面那条路
    var a = 是手机 && e.target.closest && e.target.closest('a[href^="https://www.xiaohongshu.com/search_result"]'); if (!a) return; e.preventDefault(); if (窗 && 窗.open) 窗.close(); 红搜(decodeURIComponent(a.href.split("keyword=")[1] || "").replace(/\+/g, " "));
  }, true);
  function 去台(k) {      // 打几个字，直接到那个 App 里看
    var p = 台的(k), 框 = el("input", { type: "search", placeholder: "到" + (/^[A-Z]/.test(p[1]) ? " " + p[1] + " " : p[1]) + "里找…", "aria-label": "到 " + p[1] + " 里找", enterkeyhint: "search" });
    var 去 = function () { var v = 框.value.trim(); if (!v) { 框.focus(); return; } if (k === "xhs") 红搜(v); else window.open(p[2] + encodeURIComponent(v), "_blank", "noopener"); };
    return el("div", {}, el("form", { class: "tools go1", onsubmit: function (e) { e.preventDefault(); 去(); } }, 框, el("button", { class: "pill big", type: "submit" }, "去看")),
      要登录[k] ? el("p", { class: "lead" }, p[1] + "要登录了才能搜。没登录的话，", el("button", { class: "in inb", type: "button", onclick: function () { var v = 框.value.trim(); if (!v) { 框.focus(); return; } window.open("https://www.google.com/search?q=" + encodeURIComponent("site:" + 要登录[k] + " " + v), "_blank", "noopener"); } }, "用 Google 找")) : null);
  }
  function 词钮(们, 址) { return el("div", { class: "chips" }, 们.map(function (w) { return el("a", { class: "pill", href: 址 + encodeURIComponent(w), target: "_blank", rel: "noopener" }, w); })); }
  var 红频 = "推荐", 柠频 = "热门";
  function 贴卡(x) { return { n: x[5] && typeof x[5] === "string" ? x[5] : x[0], im: x[4], 角: x[5] === 1 ? "视频" : "", sub: [x[3], x[2] ? 万(x[2]) + " 赞" : ""].filter(Boolean).join("，"), 开: function () { window.open(外(x[1]), "_blank", "noopener"); } }; }
  function 画台() {
    var 有 = function (k) { return 台数(k) > 0; }; if (!有(台)) 台 = ["xhs", "yt", "l8", "x", "tt"].filter(有)[0] || "yt";
    var p = 台的(台), 取名 = function (ks) { return ks.split(" ").map(function (k) { return 有(k) ? [k, 台的(k)[1]] : null; }).filter(Boolean); }, 没的 = 台们.filter(function (a) { return !有(a[0]); });
    var 格 = 台格([["这里就看得到", 取名("xhs l8 yt x bsky masto ptt douyin bili weibo zhihu tieba")], ["带着今天的热词过去看", 取名("tt fb ig th")], ["这里看不到，带你过去", 没的.map(function (a) { return ["", a[1], 0, 台家[a[0]]]; })]], p[0], function (k) { 台 = k; 存.set("app", 台); 画(true); });
    var 头 = [格, 去台(p[0])];
    if (p[0] === "xhs") {
      if (!要(["d-xhs.js"])) return 头.concat(等()); var C = (D.xhs || {}).ch || {}, 名 = Object.keys(C), 城 = 位.z || 位.n || 国字(位.c), 字 = function (们) { return el("div", { class: "chips" }, 们.map(function (w) { return el("button", { class: "pill", type: "button", onclick: function () { 红搜(w); } }, w); })); }; if (名.indexOf(红频) < 0) 红频 = 名[0];
      return 头.concat([段(名.map(function (n) { return [n, n]; }), 红频, function (v) { 红频 = v; 画(true); }, "频道"), 墙((C[红频] || []).map(贴卡), 0, 1), el("h2", {}, 城 + "，大家在找"), 字(["美食", "好去处", "咖啡", "探店", "拍照", "周末", "亲子", "酒店", "租房", "兼职", "二手", "夜市", "剪头发", "美甲"].map(function (w) { return 城 + " " + w; })),
        注("笔记来自小红书国际版公开的频道页，点了到它那边看，不用登录。每小时更新，上次 " + ((D.xhs || {}).t || "—") + "。按关键字找的话，它只让 App 和登录的人看，所以会打开 App。")]);
    }
    if (p[3] === "全") {
      if (!要(["d-gossip.js"])) return 头.concat(等()); var g = D.gossip || {}, L = (g.lists || {})[p[0]] || [];
      return 头.concat([列(L, p[0] === "ptt" ? 闻行 : 热行, 30), 注("每小时更新，上次 " + ((g.times || {})[p[0]] || g.updated || "—") + "。点一下就到" + p[1] + "看。")]);
    }
    var s = 热料(); if (!s) return 头.concat([位条()], 等()); var M = s[p[0]] || [];
    if (p[0] === "l8") { var K = Object.keys(M); if (K.indexOf(柠频) < 0) 柠频 = K[0]; return 头.concat([位条(), 段(K.map(function (n) { return [n, n]; }), 柠频, function (v) { 柠频 = v; 画(true); }, "分类"), 墙((M[柠频] || []).map(贴卡), 0, 1), 注("Lemon8 上你这个地区的贴文，点了就能看，不用登录。每小时更新。")]); }
    if (词台[p[0]]) {
      var 见 = {}, 词 = (s.g || []).map(function (x) { return x[0]; }).concat((s.x || []).map(function (x) { return x[0]; })).filter(function (w) { var k = w.toLowerCase().replace(/[#\s]/g, ""); if (见[k]) return false; 见[k] = 1; return true; });
      return 头.concat([位条(), el("h2", {}, "今天大家在聊的，到 " + p[1] + " 看"), 词钮(词.slice(0, 60), p[2]), 注(p[1] + " 不准别的网站读它的内容，所以这里没办法直接列出贴文，只能帮你选好今天的热词，按一下带你过去。" + (要登录[p[0]] ? "没登录的话它会先叫你登录；手机有装 App 会直接打开。" : "不用登录就能看。"))]);
    }
    return 头.concat([位条(), p[0] === "x" ? X词(M, 60) : 墙(M.map(视卡), 1), 注("点一下就到那边看。每小时更新。")]);
  }
  function X词(L, n) { if (!L.length) return el("p", { class: "empty" }, "这个地区没有 X 的热门资料。"); return el("div", { class: "chips" }, L.slice(0, n).map(function (x) { return el("a", { class: "pill", href: 外(x[1]), target: "_blank", rel: "noopener" }, x[0], x[2] ? el("small", {}, 万(x[2])) : null); })); }
  var 瓜签 = [["hot", "热榜"], ["app", "选平台"], ["star", "明星"], ["news", "新闻"], ["case", "社会案件"], ["world", "国际"], ["odd", "奇闻"]], 星源 = "star_my";
  var 热单 = { g: "Google 上大家在搜", x: "X 上在聊", yt: "YouTube 热门视频", mv: "YouTube 热门 MV", vi: "网上传开的事", news: "当地头条" };
  function 热尾(h, 国) { return 注("每小时更新，上次 " + ((h.t || {}).g || "—") + "。来源：Google 热搜、各家媒体、trends24（X）、Kworb（YouTube、Spotify）、Apple。" + (有热[位.c] ? "" : 国字(位.c) + "还没有自己的热榜，先放美国的。") + "标题是照原来的写，中文是翻译的，真假以原报道为准。"); }
  /* ---------- 新闻：每一家媒体都能单独看 ---------- */
  var 语名 = { zh: "中文", en: "英文", ms: "马来文", ja: "日文", ko: "韩文", th: "泰文", id: "印尼文", vi: "越南文" }, 报态 = {};
  function 报条(x, 名) { return [x[0], x[1], x[2] || 0, 名, x[3] || "", x[4] || ""]; }
  function 画报(cc) {
    var 国际 = cc === "WW", 头 = 国际 ? [] : [位条()]; if (!(D.papern || {})[cc]) return 头.concat([el("p", { class: "card note" }, 国字(cc) + "的媒体还没有收进来，先看国际的。")], 画报("WW"));
    if (!要(["d-news-" + cc + ".js"])) return 头.concat(等()); var P = D["news_" + cc] || { p: [] }, 有 = P.p.filter(function (x) { return x[4].length; }), 没 = P.p.filter(function (x) { return !x[4].length; });
    var 态 = 报态[cc] = 报态[cc] || { 家: 存.get("paper-" + cc, ""), 语: "", q: "", 开: false }, 语们 = []; 有.forEach(function (x) { if (语们.indexOf(x[2]) < 0) 语们.push(x[2]); }); 语们.sort(function (a, b) { return (b === "zh") - (a === "zh"); }); if (!有.some(function (x) { return x[0] === 态.家; })) 态.家 = "";
    var 这家 = 有.filter(function (x) { return x[0] === 态.家; })[0], 选 = function (k) { 态.家 = k; 态.开 = false; 存.set("paper-" + cc, k); 画(true); window.scrollTo(0, 0); };
    var 格 = el("details", { class: "card mchow papers" }, el("summary", {}, el("span", {}, 这家 ? 这家[1] : "全部 " + 有.length + " 家"), el("b", {}, "选报社")), 台格([["", [["", "全部", 有.length]]]].concat(语们.map(function (l) { return [语名[l] || l, 有.filter(function (x) { return x[2] === l; }).map(function (x) { return [x[0], x[1]]; })]; }), [["这里读不到，带你过去", 没.map(function (x) { return ["", x[1], 0, x[3]]; })]]), 态.家, 选));
    格.open = 态.开; 格.addEventListener("toggle", function () { 态.开 = 格.open; });
    var 数 = el("p", { class: "lead", role: "status" }), 盒 = el("div");
    function 重() {
      var q = 态.q.toLowerCase().split(/\s+/).filter(Boolean), 现 = Date.parse((P.t || "").replace(" ", "T") + ":00+08:00") / 1000 || 0, L = [];
      有.forEach(function (x) { if (这家 ? x !== 这家 : 态.语 && x[2] !== 态.语) return; x[4].forEach(function (a, i) { var b = 报条(a, x[1]); if (q.length && !q.every(function (w) { return (b[0] + " " + b[5]).toLowerCase().indexOf(w) >= 0; })) return; L.push([b[2] || 现 - i * 1500, b]); }); });
      if (!这家) L.sort(function (a, b) { return b[0] - a[0]; }); 数.textContent = L.length + " 条" + (这家 ? "" : "，最新的在前面"); 盒.textContent = ""; 盒.appendChild(L.length ? 列(L.map(function (a) { return a[1]; }), 闻行, 30) : el("p", { class: "empty" }, "没有符合的。"));
    }
    var 框 = el("input", { type: "search", placeholder: "在" + (这家 ? 这家[1] : "全部媒体") + "里找", "aria-label": "找新闻", oninput: function (e) { 态.q = e.target.value; 重(); } }); 框.value = 态.q; 重();
    return 头.concat([格, !这家 && 语们.length > 1 ? 段([["", "全部"]].concat(语们.map(function (l) { return [l, 语名[l] || l]; })), 态.语, function (v) { 态.语 = v; 画(true); }, "语言") : null, el("div", { class: "tools" }, 框), 数, 盒, 这家 ? el("a", { class: "btn", href: 外(这家[3]), target: "_blank", rel: "noopener" }, "到" + 这家[1] + "网站看更多") : null,
      注("标题来自各家媒体自己公开的订阅源、新闻目录或首页，点了到它那边看全文。每小时更新，上次 " + (P.t || "—") + "。中文标题有些是翻译的，真假以原报道为准。")]);
  }
  function 画瓜(k, 三) {
    if (k === "hot") {
      var h = 热料(); if (!h) return [位条()].concat(等());
      if (三 && 热单[三]) return [位条(), el("h2", {}, 热单[三]), 三 === "yt" || 三 === "mv" ? 墙((h[三] || []).map(视卡), 1) : 三 === "x" ? X词(h.x || [], 60) : 列(h[三] || [], 三 === "g" ? 热行 : 闻行, 30), 热尾(h)];
      return [位条(), 块(热单.g, h.g, 热行, 10, "#/gossip/hot/g"), 块(热单.vi, h.vi, 闻行, 8, "#/gossip/hot/vi"), 排(热单.yt, (h.yt || []).slice(0, 15).map(视卡), "#/gossip/hot/yt", 1),
        (h.x || []).length ? el("section", {}, 段头(热单.x, "#/gossip/hot/x"), X词(h.x, 18)) : null, 排(热单.mv, (h.mv || []).slice(0, 12).map(视卡), "#/gossip/hot/mv", 1), 块(热单.news, h.news, 闻行, 8, "#/gossip/hot/news"), 热尾(h)];
    }
    if (k === "app") return 画台();
    if (k === "news") return 画报(位.c);
    if (k === "world") return 画报("WW");
    if (!要(["d-gossip.js"])) return 等(); var g = D.gossip || {}, M = g.lists || {}, 尾 = 注("每小时更新，上次 " + (g.updated || "") + "。中文标题有些是翻译的，真假以原报道为准。");
    if (k === "star" && !(M[星源] || []).length) 星源 = ["star_my", "star", "kpop", "west", "jp"].filter(function (a) { return (M[a] || []).length; })[0] || 星源;
    if (k === "star") return [段([["star_my", "大马"], ["star", "港台"], ["kpop", "韩国"], ["west", "欧美"], ["jp", "日本"]].filter(function (a) { return (M[a[0]] || []).length; }), 星源, function (v) { 星源 = v; 画(); }), 列(M[星源] || [], 闻行, 30), 尾];
    return [列(M[k] || [], 闻行, 30), 尾];
  }

  /* ---------- 工作 ---------- */
  function 短址(s) { return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim().replace(/[^A-Za-z0-9\u4e00-\u9fff]+/g, "-").replace(/^-|-$/g, ""); }
  var E = encodeURIComponent;
  function 职站(q, 城) {      // 不给程序读的求职网站：带着地区和关键字直接打开
    var c = 位.c, 国英 = 英国名(c), 处 = 城 || 国字(c), I = { MY: "malaysia", US: "www", GB: "uk" }[c] || c.toLowerCase();
    var seek = function (域, 名) { return [名, "https://" + 域 + "/" + (短址(q) ? E(短址(q)) + "-jobs" : "jobs") + (短址(城) ? "/in-" + E(短址(城)) : "")]; };
    var 当地 = { MY: [seek("my.jobstreet.com", "JobStreet"), ["Hiredly", "https://my.hiredly.com/jobs" + (q ? "?keyword=" + E(q) : "")], ["Maukerja", "https://www.google.com/search?q=" + E("site:maukerja.my " + q + " " + 城)], ["Ricebowl", "https://www.google.com/search?q=" + E("site:ricebowl.my " + q + " " + 城)], ["MyFutureJobs（政府）", "https://www.myfuturejobs.gov.my/"], ["Facebook 招工社团", "https://www.facebook.com/search/groups?q=" + E("kerja kosong " + 城)]],
      SG: [seek("sg.jobstreet.com", "JobStreet"), ["MyCareersFuture（政府）", "https://www.mycareersfuture.gov.sg/search?search=" + E(q)]], ID: [seek("id.jobstreet.com", "JobStreet")], PH: [seek("ph.jobstreet.com", "JobStreet")], TH: [seek("th.jobsdb.com", "JobsDB")], HK: [seek("hk.jobsdb.com", "JobsDB")], AU: [seek("www.seek.com.au", "SEEK")], NZ: [seek("www.seek.co.nz", "SEEK")],
      TW: [["104 人力银行", "https://www.104.com.tw/jobs/search/?keyword=" + E(q)], ["1111", "https://www.1111.com.tw/search/job?ks=" + E(q)]], KR: [["사람인", "https://www.saramin.co.kr/zf_user/search?searchword=" + E(q)]], VN: [["VietnamWorks", "https://www.vietnamworks.com/viec-lam?q=" + E(q)]], IN: [["Naukri", "https://www.naukri.com/" + (短址(q) ? E(短址(q).toLowerCase()) + "-jobs" : "jobs-in-india")]],
      US: [["USAJOBS（政府）", "https://www.usajobs.gov/Search/Results?k=" + E(q)], ["Craigslist", "https://geo.craigslist.org/"]], GB: [["Find a job（政府）", "https://findajob.dwp.gov.uk/search?q=" + E(q) + "&w=" + E(城)], ["Reed", "https://www.reed.co.uk/jobs?keywords=" + E(q) + "&location=" + E(城)]], DE: [["StepStone", "https://www.stepstone.de/jobs/" + E(q)]], SE: [["Arbetsförmedlingen", "https://arbetsformedlingen.se/platsbanken/annonser?q=" + E(q)]], CA: [["Job Bank（政府）", "https://www.jobbank.gc.ca/jobsearch/jobsearch?searchstring=" + E(q) + "&locationstring=" + E(城)]] }[c] || [];
    return 当地.concat(/^(MY|SG|ID|PH|TH|VN|HK|TW|JP|KR|IN|AU|NZ|US|CA|GB|IE|DE|FR|ES|IT|NL|BE|CH|AT|SE|NO|DK|FI|PL|PT|CZ|HU|RO|GR|TR|ZA|BR|MX|AR|CL|CO|AE|SA|EG|IL|PK)$/.test(c) ? [["Indeed", "https://" + I + ".indeed.com/jobs?q=" + E(q) + "&l=" + E(城)]] : [], [ ["LinkedIn", "https://www.linkedin.com/jobs/search/?keywords=" + E(q) + "&location=" + E(城 || 国英 || 处)], ["Google 职缺", "https://www.google.com/search?udm=8&q=" + E((q ? q + " " : "") + "jobs near " + (城 || 国英 || 处))]]);
  }
  function 职链(u) { return u.slice(0, 2) === "h:" ? "https://my.hiredly.com/jobs/" + u.slice(2) : u; }
  function 职行(r) {
    var 距 = 位.la && r[3] ? 远近(位.la, 位.lo, r[3], r[4]) : 0;
    var 行 = el("a", { class: "row", href: 外(职链(r[8])), target: "_blank", rel: "noopener" }, el("span", { class: "mid" }, el("span", { class: "name" }, r[0]), el("span", { class: "desc" }, r[1]), r[7] ? el("span", { class: "buy" }, el("span", { class: "num price" }, r[7])) : null,
      el("span", { class: "meta" }, r[5] ? el("span", { class: "tag good" }, "可以在家做") : null, r[6] ? el("span", { class: "tag" }, r[6]) : null, r[2] ? el("span", {}, r[2] + (距 > 1 && 距 < 400 ? "，约 " + Math.round(距) + " 公里" : "")) : null, el("span", {}, 多久前(r[10])), el("span", {}, r[9]))));
    行.东 = { k: "fav", t: "工作", n: r[0] + "｜" + r[1], u: 职链(r[8]) }; return 行;
  }
  function 站排(L, 说) { return el("section", { class: "sites" }, el("p", { class: "lead" }, 说), el("div", { class: "seg" }, L.map(function (a) { return el("a", { class: "pill", href: a[1], target: "_blank", rel: "noopener" }, a[0], svg(图标.out)); }))); }
  var 职态 = { q: "", 类: "", 远: "近" };
  var 职签 = [["near", "我附近"], ["all", "全国"], ["far", "在家做"], ["site", "选网站"]];
  function 画职站() {
    var 有 = (D.jobs && D.jobs.n || {})[位.c], 份 = ((D.jobs || {}).far ? ["d-job-far.js"] : []).concat(有 ? ["d-job-" + 位.c + ".js"] : []); if (!份.length) return [位条(), 站排(职站("", 位.n), "到这些网站找")]; if (!要(份)) return [位条()].concat(等());
    var 站 = {}, 现 = 记台("job", ""); (D["job_" + 位.c] || []).forEach(function (r) { var k = r[9].trim(); (站[k] = 站[k] || []).push(r); }); (D.job_far || []).forEach(function (a) { if (!a[0] || a[0].charAt(0) !== "?" && a[0].match(/../g).indexOf(位.c) >= 0) { var k = a[1][9].trim(); (站[k] = 站[k] || []).push(a[1]); } });
    var 名 = Object.keys(站).sort(function (a, b) { return 站[b].length - 站[a].length; }); if (!站[现]) 现 = 名[0];
    return [位条(), 台格([["这里就看得到职缺", 名.map(function (k) { return [k, k, 站[k].length]; })], ["带着你的地区过去找", 站组(职站("", 位.n).filter(function (a) { return a[0] !== "Hiredly"; }))]], 现, 换台("job")), 台身(现 ? [el("h2", {}, 现), 列(站[现].slice().sort(function (a, b) { return b[10] - a[10]; }), 职行, 30)] : [el("p", { class: "empty" }, "这个地方还没有收到职缺，先到上面的网站找。")])];
  }
  function 画职(k) {
    if (k === "site") return 画职站();
    var 有 = (D.jobs && D.jobs.n || {})[位.c], 份 = k === "far" ? "far" : 位.c; if (k === "near" && !位.la) k = "all0";
    if (份 === "far" ? !(D.jobs && D.jobs.far) : !有) 份 = ""; if (份 && !要(["d-job-" + 份 + ".js"])) return [位条()].concat(等());
    var L = 份 === "far" ? (D.job_far || []).filter(function (a) { return !a[0] || a[0].charAt(0) !== "?" && a[0].match(/../g).indexOf(位.c) >= 0; }).map(function (a) { return a[1]; }) : 份 ? D["job_" + 份] : [];
    if (k === "near") L = L.map(function (r) { return [r, r[3] ? 远近(位.la, 位.lo, r[3], r[4]) : 9999]; }).filter(function (a) { return a[1] <= 60; }).map(function (a) { return a[0]; });
    var 数 = el("p", { class: "lead", role: "status" }), 盒 = el("div"), 站 = el("div");
    function 重画() {
      var q = 职态.q.toLowerCase().split(/\s+/).filter(Boolean), M = L.filter(function (r) { var 字 = (r[0] + " " + r[1] + " " + r[2]).toLowerCase(); return (!职态.类 || r[6] === 职态.类) && q.every(function (w) { return 字.indexOf(w) >= 0; }); });
      数.textContent = "找到 " + M.length.toLocaleString("en") + " 份" + (k === "near" ? "，60 公里以内，新的在前面" : "，新的在前面"); 盒.textContent = ""; 盒.appendChild(M.length ? 列(M, 职行, 30) : el("p", { class: "empty" }, L.length ? "没有符合的。换个字，或者到上面的网站找。英文字最多。" : "这个地方还没有收到职缺，先到上面的网站找。"));
      站.textContent = ""; 站.appendChild(站排(职站(职态.q.trim(), 位.n), "也到这些网站找，地区和关键字已经帮你带过去"));
    }
    var 框 = el("input", { type: "search", placeholder: "找：waiter、driver、accountant…", "aria-label": "找工作", oninput: function (e) { 职态.q = e.target.value; 重画(); } }); 框.value = 职态.q; 重画();
    return [位条(), k === "all0" ? el("p", { class: "card note" }, "选一个城市，就可以只看附近的。") : null, el("div", { class: "tools go1" }, 框, 选单(职态, "类", "种类", [["", "全部种类"], ["全职", "全职"], ["兼职", "兼职"], ["实习", "实习"], ["合约", "合约"], ["自由", "自由接案"]], 重画)), 站, 数, 盒,
      注("职缺来自 Hiredly、新加坡和瑞典政府、Arbeitnow、大公司自己的招聘页，在家做的来自 Himalayas、Jobicy、Remotive、RemoteOK、We Work Remotely。每天早晚更新，上次 " + ((D.jobs || {}).updated || "—") + "。要你先付钱、先买东西、先给银行密码的，都是骗人的。")];
  }

  /* ---------- 车 ---------- */
  var 车签 = [["new", "新车"], ["used", "二手车"], ["top", "最多人买"], ["keep", "养车"]];
  function 画车(k, 三) { if (!要(["car.js"])) return 等(); return window.拾星车(k, 三); }

  /* ---------- 天灾、金价、运动、赛车：从首页上面的大按钮进来 ---------- */
  var 专页 = { disaster: ["天灾", "live.js", function () { return window.拾星灾(); }], gold: ["金价", "live.js", function () { return window.拾星金(); }], sport: ["运动", "sport.js", function (a, b) { return window.拾星运动(a, b); }], race: ["赛车运动", "sport.js", function (a, b) { return window.拾星赛车(a, b); }] };

  /* ---------- 选店家 ---------- */
  function 画店() {
    if (!要(["d-pc.js", "d-ph.js", "d-gear.js", "parts.js"])) return 等(); 收资料(); var 店 = {}, 现 = 记台("shop", "Brightstar");
    [].concat(pc.list, (D.parts || {}).list || [], ph.list, 外设.gear, 外设.mob).forEach(function (x) { (店[x.s] = 店[x.s] || []).push(x); }); if (!店[现]) 现 = Object.keys(店)[0]; if (!现) return [el("p", { class: "empty" }, "暂时没有店家资料。")];
    var 手 = { "DirectD": 1, "Urban Republic": 1, "Machines": 1, "苹果官网": 1 }, 名 = Object.keys(店).sort(function (a, b) { return 店[b].length - 店[a].length; }), q = 态("shop" + 现).q, E2 = encodeURIComponent(q);
    return [台格([["电脑和配件", 名.filter(function (k) { return !手[k]; }).map(function (k) { return [k, k, 店[k].length]; })], ["手机和苹果", 名.filter(function (k) { return 手[k]; }).map(function (k) { return [k, k, 店[k].length]; })],
      ["带你过去搜", 站组([["Shopee", "https://shopee.com.my/" + (q ? "search?keyword=" + E2 : "")], ["Lazada", "https://www.lazada.com.my/" + (q ? "catalog/?q=" + E2 : "")], ["Google 购物", "https://www.google.com/search?udm=28&q=" + (E2 || "laptop")], ["Amazon 新加坡", "https://www.amazon.sg/" + (q ? "s?k=" + E2 : "")], ["淘宝", q ? "https://s.taobao.com/search?q=" + E2 : "https://www.taobao.com/"]])]], 现, 换台("shop")),
      台身([el("h2", {}, 现)].concat(找页(店[现].filter(function (x) { return !x.us && !x.used; }), 态("shop" + 现), "在 " + 现 + " 里找…", [["0-200", "200 以下"], ["200-1000", "200～1,000"], ["1000-4000", "1,000～4,000"], ["4000-999999", "4,000 以上"]], 电脑行, null, "件")))];
  }

  /* ---------- 二手 ---------- */
  function 二站(q) {
    var c = 位.c, 城 = 位.n, 中城 = 位.z || 位.n || 国字(c), kw = E(q), 州 = 短址(位.s || "").toLowerCase() || "malaysia", 旋 = { MY: "www.carousell.com.my", SG: "www.carousell.sg", HK: "www.carousell.com.hk", TW: "tw.carousell.com", PH: "www.carousell.ph" }[c], 湾 = { US: "www.ebay.com", GB: "www.ebay.co.uk", AU: "www.ebay.com.au", DE: "www.ebay.de", FR: "www.ebay.fr", CA: "www.ebay.ca", IT: "www.ebay.it", ES: "www.ebay.es" }[c];
    var L = [["Facebook 市集", "https://www.facebook.com/marketplace/" + (q ? "search/?query=" + kw : "")]];
    if (旋) L.push(["Carousell", "https://" + 旋 + (q ? "/search/" + kw : "/")]);
    if (c === "MY") L.push(["Mudah", "https://www.mudah.my/" + 州 + "/all" + (q ? "?q=" + kw : "")], ["CeX", "https://my.webuy.com/" + (q ? "search?stext=" + kw : "")], ["Shopee 二手", "https://shopee.com.my/search?keyword=" + E((q ? q + " " : "") + "used")]);
    ({ US: [["Craigslist", "https://geo.craigslist.org/"], ["OfferUp", "https://offerup.com/search?q=" + kw]], GB: [["Gumtree", "https://www.gumtree.com/search?q=" + kw]], AU: [["Gumtree", "https://www.gumtree.com.au/s-" + (短址(q) || "search") + "/k0"]], CA: [["Kijiji", "https://www.kijiji.ca/b-canada/" + (短址(q) || "for-sale") + "/k0l0"]], JP: [["Mercari", "https://jp.mercari.com/search?keyword=" + kw]], KR: [["당근", "https://www.daangn.com/kr/buy-sell/?search=" + kw]], TW: [["露天", "https://www.ruten.com.tw/find/?q=" + kw], ["虾皮二手", "https://shopee.tw/search?keyword=" + E(q + " 二手")]], HK: [["DCFever", "https://www.dcfever.com/trading/"]], IN: [["OLX", "https://www.olx.in/" + (短址(q) ? "items/q-" + E(短址(q)) : "")]], ID: [["OLX", "https://www.olx.co.id/" + (短址(q) ? "items/q-" + E(短址(q)) : "")]], TH: [["Kaidee", "https://www.kaidee.com/"]], VN: [["Chợ Tốt", "https://www.chotot.com/mua-ban?q=" + kw]], DE: [["Kleinanzeigen", "https://www.kleinanzeigen.de/s-" + (短址(q) || "anzeigen") + "/k0"]] }[c] || []).forEach(function (a) { L.push(a); });
    if (湾) L.push(["eBay", "https://" + 湾 + "/sch/i.html?_nkw=" + kw + "&LH_ItemCondition=3000"]);
    L.push(["小红书", "https://www.xiaohongshu.com/search_result?keyword=" + E(中城 + " 二手 " + q)], ["Facebook 社团", "https://www.facebook.com/search/groups?q=" + E((城 || 国字(c)) + " preloved " + q)], ["TikTok", "https://www.tiktok.com/search?q=" + E("preloved " + (城 || "") + " " + q)], ["Instagram", "https://www.instagram.com/explore/search/keyword/?q=" + E("preloved " + (城 || "") + " " + q)]);
    return L;
  }
  function 二行(x) {
    var 行 = el("a", { class: "row", href: 外(x.u), target: "_blank", rel: "noopener" }, x.im ? 照(x.im, "thumb") : null, el("span", { class: "mid" }, el("span", { class: "name" }, x.n), x.d ? el("span", { class: "desc" }, x.d) : null, x.p ? el("span", { class: "buy" }, el("span", { class: "num price" }, rm(x.p))) : null, el("span", { class: "meta" }, (x.g || []).map(function (g) { return el("span", { class: "tag" }, g); }), x.t ? el("span", {}, x.a && x.s === "PTT" ? x.a : "", x.s === "PTT" ? "，" + 多久前(x.t) : 多久前(x.t) + "放的") : null, el("span", {}, x.s))));
    行.东 = { k: "buy", t: x.s, n: x.n, im: x.im, u: x.u, p: x.p || 0 }; return 行;
  }
  var 二态 = { q: "", 源: "" };
  function 画二手() {
    var 要们 = ["d-used.js"].concat(位.c === "MY" ? ["d-pc.js", "d-ph.js", "d-gear.js", "parts.js"] : []); if (!要(要们)) return [位条()].concat(等()); 收资料();
    var 坛 = ((D.used || {}).by || {})[位.c] || [], 店 = 位.c !== "MY" ? [] : [].concat(pc.list, ph.list, 外设.gear, 外设.mob, (D.parts || {}).list || []).filter(function (x) { return (x.us || x.used) && !x.x; }).sort(function (a, b) { return a.p - b.p; });
    var 站 = el("div"), 盒 = el("div"), 现 = 二态.源 === "店" && 店.length || !坛.length ? "店" : "坛";
    function 重画() {
      var q = 二态.q.toLowerCase().split(/\s+/).filter(Boolean), 合 = function (x) { var 字 = (x.n + " " + (x.d || "")).toLowerCase(); return q.every(function (w) { return 字.indexOf(w) >= 0; }); };
      站.textContent = ""; 站.appendChild(台格([坛.length || 店.length ? ["这里就看得到", (坛.length ? [["坛", 位.c === "TW" ? "PTT" : "Lowyat 论坛", 坛.length]] : []).concat(店.length ? [["店", "店家的二手", 店.length]] : [])] : null, ["带你过去看，地区和关键字已经填好", 站组(二站(二态.q.trim()))]], 现, function (v) { 二态.源 = v; 画(true); })); 盒.textContent = "";
      var L = (现 === "坛" ? 坛 : 店).filter(合); if (坛.length || 店.length) 盒.appendChild(L.length ? 列(L, 现 === "坛" ? 二行 : function (x) { return 电脑行(x); }, 30) : el("p", { class: "empty" }, "这里没有，到上面的网站找，货最多。"));
    }
    var 框 = el("input", { type: "search", placeholder: "想找什么？例如 iphone、沙发", "aria-label": "找二手", oninput: function (e) { 二态.q = e.target.value; 重画(); } }); 框.value = 二态.q; 重画();
    return [位条(), el("div", { class: "tools" }, 框), 站, 坛.length || 店.length ? el("h2", {}, 现 === "坛" ? "网友在卖的" : "店家的二手和翻新货") : null, 盒,
      注("Facebook 市集、Mudah、Carousell、小红书不准别的网站抓他们的货，所以只能带你过去看。论坛的来自 Lowyat 和 PTT。面交最安全：约在人多的地方，看过、试过再给钱，不要先汇订金。")];
  }

  /* ---------- 搜一次找全部 ---------- */
  function 拿(们) { return Promise.all(们.map(function (f) { return 载(f).catch(function () { }); })); }
  var 找词 = "", 找次 = 0;
  function 画找() {
    var 盒 = el("div"), 框 = el("input", { type: "search", placeholder: "搜全部：iphone、复仇者联盟、司机…", "aria-label": "搜全部", enterkeyhint: "search" }), 钟 = 0; 框.value = 找词;
    function 跑() {
      找词 = 框.value.trim(); history.replaceState(null, "", "#/find" + (找词 ? "/" + encodeURIComponent(找词) : "")); 盒.textContent = ""; var 我 = ++找次; if (!找词) { 盒.appendChild(el("p", { class: "empty" }, "新货、二手、手机、电影、书、游戏、工作、GitHub、新闻，一次全部找。")); return; }
      var 词 = 找词.toLowerCase().split(/\s+/).filter(Boolean), 中 = function () { var s = [].slice.call(arguments).join(" ").toLowerCase(); return 词.every(function (w) { return s.indexOf(w) >= 0; }); }, q = encodeURIComponent(找词);
      盒.appendChild(站排([["Google", "https://www.google.com/search?q=" + q], ["YouTube", "https://www.youtube.com/results?search_query=" + q], ["TikTok", "https://www.tiktok.com/search?q=" + q], ["小红书", "https://www.xiaohongshu.com/search_result?keyword=" + q]].concat(二站(找词).slice(0, 4), [["Shopee", "https://shopee.com.my/search?keyword=" + q], ["Lazada", "https://www.lazada.com.my/catalog/?q=" + q]]), "也可以带着这几个字去"));
      var 总 = 0, 等着的 = 0, 况 = el("p", { class: "lead", role: "status" }, "正在找…"); 盒.appendChild(况);
      function 组(名, 们, 找, 法, 横) {
        var 位子 = el("section"); 盒.appendChild(位子); 等着的++;
        拿(们).then(function () { return 我 === 找次 ? 找() : []; }).catch(function () { return []; }).then(function (L) { if (我 !== 找次) return; 等着的--; 总 += L.length; if (L.length) { 位子.appendChild(el("div", { class: "row-h" }, el("h2", {}, 名), el("span", { class: "sub" }, L.length + " 个"))); 位子.appendChild(横 ? 墙(L.map(法).filter(Boolean).slice(0, 60)) : 列(L, 法, L.length > 6 ? 6 : 19)); }
          况.textContent = 等着的 ? "正在找…已经有 " + 总 + " 个" : 总 ? "一共 " + 总.toLocaleString("en") + " 个" : "这里没有。换个字，或者按上面的到别处找。"; });
      }
      var 头等 = function (x) { return x.n.toLowerCase().replace(/^(apple|samsung|xiaomi)\s+/, "").indexOf(词[0]) === 0 ? 0 : 1; }, 近价 = function (a, b) { return 头等(a) - 头等(b) || a.p - b.p; };      // 名字就是这个东西的排前面，配件排后面
      组("新货", ["d-pc.js", "d-ph.js", "d-gear.js", "parts.js"], function () { 收资料(); return [].concat(pc.list, ph.list, (D.parts || {}).list || [], 外设.gear, 外设.mob).filter(function (x) { return !x.us && !x.used && !x.x && 中(x.n, x.br, x.cpu, x.gpu, x.s, x.g); }).sort(近价); }, function (x) { return 机[x.id] ? 手机行(x) : 电脑行(x); });
      组("二手", ["d-used.js", "d-pc.js", "d-ph.js", "d-gear.js", "parts.js"], function () { 收资料(); return (((D.used || {}).by || {})[位.c] || []).filter(function (x) { return 中(x.n, x.d, (x.g || []).join(" ")); }).concat(位.c === "MY" ? [].concat(pc.list, ph.list, (D.parts || {}).list || [], 外设.gear, 外设.mob).filter(function (x) { return (x.us || x.used) && !x.x && 中(x.n, x.br); }) : []); }, function (x) { return x.s === "Lowyat" || x.s === "PTT" ? 二行(x) : 电脑行(x); });
      组("戏院", 位.c === "MY" ? ["d-cine-MY.js"] : [], function () { var C = 位.c === "MY" ? 院备(D.cine_MY) : {}; return Object.keys(C.films || {}).filter(function (k) { var f = C.films[k]; return 中(f.n, f.zh, f.lang, (f.g || []).join(" ")); }); }, function (k) { var C = D.cine_MY; return 片卡(C, k, 哪里放(C, k).length); }, 1);
      组("动漫、电影、剧", ["d-tv.js", "d-tvp.js"], function () { tv = D.tv || tv; var L = Object.keys(tv.items).filter(function (k) { var x = tv.items[k]; return k.charAt(0) !== "c" && 中(x.n, x.o, x.en, (x.g || []).join(" ")); }).map(function (k) { return [k]; }), P = D.tvp || {}, 见 = {}; Object.keys(P).forEach(function (p) { P[p].forEach(function (x) { if (!见[x.u] && 中(x.n, x.o, p, (x.g || []).join(" "))) { 见[x.u] = 1; L.push([null, p, x]); } }); }); return L; }, function (a, i) { return a[0] ? 影卡(a[0]) : Object.assign(剧卡(a[1])(a[2], i), { 名次: 0 }); }, 1);
      组("车", ["d-car.js", "car.js"], function () { return window.拾星车找(找词); }, function (x) { return window.拾星车行(x); });
      组("我的世界", ["d-mc.js", "mc.js"], function () { return window.拾星世界找(找词); }, function (x) { return window.拾星世界行(x); });
      组("书、漫画、小说", ["d-book.js"], function () { bk = D.book || bk; var L = Object.keys(bk.items || {}).filter(function (k) { var x = bk.items[k]; return 中(x.n, x.o, (x.g || []).join(" ")); }).map(function (k) { return ["书", k]; }); Object.keys(bk.shop || {}).forEach(function (s) { bk.shop[s].forEach(function (x) { if (中(x.n, x.a)) L.push(["店", x]); }); }); (bk.gut || []).forEach(function (x) { if (中(x.n, x.o, x.a)) L.push(["古", x]); }); return L; }, function (a) { return a[0] === "书" ? 书卡(a[1]) : a[0] === "店" ? Object.assign(店卡(a[1], 0), { 名次: 0 }) : 古卡(a[1]); }, 1);
      组("游戏", ["d-game.js", "d-steam.js", "d-shop.js", "d-xbox.js"], function () { gm = D.game || gm; var 见 = {}, S = (D.shop || {}).deals || {}, L = ((D.steam || {}).list || []).filter(function (x) { 见[x.a] = 1; return 中(x.n, (x.t || []).join(" ")); }); Object.keys(gm.apps || {}).forEach(function (a) { var x = gm.apps[a]; if (!见[a] && 中(x.n, (x.t || []).join(" "))) L.push(a); }); [["epic", "Epic"], ["ubi", "育碧"], ["fan", "Fanatical"], ["gmg", "Green Man Gaming"], ["gp", "Gamesplanet"]].forEach(function (a) { (S[a[0]] || []).forEach(function (x) { if (中(x.n, x.e)) L.push(Object.assign({}, x, { 店: a[1] })); }); }); return L.concat(((D.xbox || {}).list || []).filter(function (x) { return 中(x.n); }), (gm.gog || []).filter(function (x) { return 中(x.n); })); }, function (x) { return typeof x === "string" ? 游行(x) : x.uo ? 店折行(x) : x.i ? el("button", { class: "row g", type: "button", onclick: function () { 盒详(x); } }, 照(x.im, "gimg"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), x.p ? el("span", { class: "buy" }, el("span", { class: "num price" }, rm(x.p))) : null, el("span", { class: "meta" }, "Xbox PC Game Pass 有"))) : x.a ? 折行(x) : el("a", { class: "row g", href: 外(x.u), target: "_blank", rel: "noopener" }, 照(x.im && x.im.replace(/\.\w+$/, "_product_tile_349.jpg"), "gimg"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("span", { class: "buy" }, el("span", { class: "num price" }, x.p || "免费")), el("span", { class: "meta" }, "GOG"))); });
      组("工作", (D.jobs && D.jobs.n || {})[位.c] ? ["d-job-" + 位.c + ".js"] : [], function () { var 近 = function (r) { return 位.la && r[3] ? 远近(位.la, 位.lo, r[3], r[4]) : 9999; }; return (D["job_" + 位.c] || []).filter(function (r) { return 中(r[0], r[1], r[2], r[6]); }).sort(function (a, b) { return 近(a) - 近(b) || b[10] - a[10]; }); }, 职行);
      组("新闻", ["d-gossip.js", "d-news-WW.js"].concat((D.papern || {})[位.c] ? ["d-news-" + 位.c + ".js"] : []), function () { var g = (D.gossip || {}).lists || {}, 见 = {}, L = [], 报 = []; [位.c, "WW"].forEach(function (c) { ((D["news_" + c] || {}).p || []).forEach(function (x) { x[4].forEach(function (a) { 报.push(报条(a, x[1])); }); }); }); [报, g.star, g.star_my, g.kpop, g.west, g.jp, g.world, g.case, g.odd, g.ptt].forEach(function (A) { (A || []).forEach(function (x) { if (!见[x[1]] && 中(x[0], x[5], x[3])) { 见[x[1]] = 1; L.push(x); } }); }); return L.sort(function (a, b) { return (b[2] || 0) - (a[2] || 0); }); }, 闻行);
      组("歌", ["d-hot-" + 热国() + ".js"], function () { return ((D["hot_" + 热国()] || {}).am || []).filter(function (x) { return 中(x[0], x[3]); }); }, function (x) { return Object.assign(歌卡(x, 0), { 名次: 0 }); }, 1);
      组("GitHub", ["d-gh.js", "d-ghc.js"], function () { 收G(); return Object.keys(库).filter(function (k) { return 中(k, 库[k].d); }).sort(function (a, b) { return 库[b].s - 库[a].s; }).map(function (k) { return [k, 0]; }); }, function (x, i) { return 项目(x, i, ""); });
    }
    框.addEventListener("input", function () { clearTimeout(钟); 钟 = setTimeout(跑, 450); }); setTimeout(跑, 0);
    return [el("form", { class: "tools go1 finder", onsubmit: function (e) { e.preventDefault(); clearTimeout(钟); 框.blur(); 跑(); } }, 框, el("button", { class: "pill big", type: "submit" }, "找")), 盒];
  }
  function 搜条() { return el("form", { class: "tools go1 finder", onsubmit: function (e) { e.preventDefault(); 找词 = e.target.querySelector("input").value.trim(); location.hash = "#/find/" + encodeURIComponent(找词); } }, el("input", { type: "search", placeholder: "搜全部：东西、电影、工作…", "aria-label": "搜全部", enterkeyhint: "search" }), el("button", { class: "pill big", type: "submit" }, "找")); }

  /* ---------- 附近吃喝玩乐 ---------- */
  var 存档 = {}, 近类 = "餐厅", 近词 = "";
  function 取档(u) { return 存档[u] || (存档[u] = fetch(/#$/.test(u) ? u.slice(0, -1) : u + (window.V ? "?v=" + window.V : "")).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { delete 存档[u]; return null; })); }
  var 近组 = [["吃", ["餐厅", "美食中心", "咖啡", "快餐", "甜品面包", "酒吧"]], ["玩", ["景点", "海边和大自然", "公园", "乐园", "博物馆", "商场", "巴刹夜市"]], ["住和生活", ["酒店", "健身房", "医院诊所", "药房", "油站", "洗衣"]]];
  function 地方(x) {
    var 名 = x[0], 全 = 名 + " " + (位.n || ""), g = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(名 + " " + x[1] + "," + x[2]), 开 = x[5];
    弹({ n: x[3] || 名, o: 名, 无图: 1, 类: 近类, u: g, 行: [近类 + (x[4] ? "，" + x[4] : ""), "离" + (位.z || 位.n) + "中心" + (x.远 < 1 ? " 1 公里内" : "约 " + Math.round(x.远) + " 公里"), 开 ? "营业时间 " + 开 : ""], 钮: [["Google 地图看评分和照片", g], ["Waze 带路", "https://waze.com/ul?ll=" + x[1] + "%2C" + x[2] + "&navigate=yes"], ["小红书看人家怎么说", "https://www.xiaohongshu.com/search_result?keyword=" + encodeURIComponent(全)], ["TikTok 看影片", "https://www.tiktok.com/search?q=" + encodeURIComponent(全)], x[6] ? ["官网", x[6]] : null].filter(Boolean) });
  }
  function 近行(x) { return el("button", { class: "row", type: "button", onclick: function () { 地方(x); } }, el("span", { class: "mid" }, el("span", { class: "name" }, x[3] || x[0]), x[3] ? el("span", { class: "orig2" }, x[0]) : null, el("span", { class: "meta" }, x[4] ? el("span", { class: "tag" }, x[4]) : null, x[5] === "24/7" ? el("span", { class: "tag good" }, "24 小时") : null)), el("span", { class: "end" }, el("span", { class: "num" }, x.远 < 1 ? "<1" : Math.round(x.远)), el("span", { class: "sub" }, "公里"))); }
  function 近外(q) { var 处 = 位.n ? 位.n + " " + 英国名(位.c) : 英国名(位.c), s = encodeURIComponent((q || "food") + " near " + 处); return [["Google 地图", "https://www.google.com/maps/search/" + s], ["小红书", "https://www.xiaohongshu.com/search_result?keyword=" + encodeURIComponent((位.z || 位.n || 国字(位.c)) + " " + (q || "美食"))], ["TikTok", "https://www.tiktok.com/search?q=" + s], ["Instagram", "https://www.instagram.com/explore/search/keyword/?q=" + s], ["Tripadvisor", "https://www.tripadvisor.com/Search?q=" + encodeURIComponent((q || "things to do") + " " + 处)], ["Grab 外卖", "https://food.grab.com/"]]; }
  function 画近() {
    var 头 = [位条("换城市")], 有 = 位.c === "MY" || 位.c === "SG";
    if (!位.la) return 头.concat([el("p", { class: "card note" }, "先选一个城市，或者用你现在的位置，就看得到附近有什么。"), el("button", { class: "btn main start", type: "button", onclick: 选位 }, "选城市")]);
    if (!有) return 头.concat([el("p", { class: "card note" }, "附近的清单目前有马来西亚和新加坡，" + 国字(位.c) + "先带你到这些地方看。"), 站排(近外(""), "地区已经帮你带过去")]);
    var 盒 = el("div", {}, el("p", { class: "empty" }, "正在读…")), 数 = el("p", { class: "lead", role: "status" }), 全 = [];
    var 格 = []; [-0.28, 0, 0.28].forEach(function (a) { [-0.28, 0, 0.28].forEach(function (b) { var k = (位.c === "SG" ? "sg_" : "") + Math.floor((位.la + a) * 2) + "_" + Math.floor((位.lo + b) * 2); if (格.indexOf(k) < 0) 格.push(k); }); });
    function 重画() { var q = 近词.toLowerCase().split(/\s+/).filter(Boolean), M = 全.filter(function (x) { var s = x.join(" ").toLowerCase(); return q.every(function (w) { return s.indexOf(w) >= 0; }); }); 数.textContent = "找到 " + M.length.toLocaleString("en") + " 个" + 近类 + "，近的在前面"; 盒.textContent = ""; 盒.appendChild(M.length ? 列(M, 近行, 30) : el("p", { class: "empty" }, "这附近没有登记的，按上面的到别处找。")); }
    取档("near/index.json").then(function (I) { if (!I) { 盒.textContent = ""; 盒.appendChild(el("p", { class: "empty" }, "附近的资料还没准备好，先到上面的地方找。")); return; } return Promise.all(格.filter(function (k) { return I.tiles.indexOf(k) >= 0; }).map(function (k) { return 取档("near/" + k + ".json"); })).then(function (R) { R.forEach(function (o) { ((o || {})[近类] || []).forEach(function (x) { x.远 = 远近(位.la, 位.lo, x[1], x[2]); if (x.远 <= 30) 全.push(x); }); }); 全.sort(function (a, b) { return a.远 - b.远; }); 重画(); }); });
    var 框 = el("input", { type: "search", placeholder: "在" + 近类 + "里找：中餐、海鲜…", "aria-label": "找附近", oninput: function (e) { 近词 = e.target.value; 重画(); } }); 框.value = 近词;
    return 头.concat([台格(近组.map(function (g) { return [g[0], g[1].map(function (k) { return [k, k]; })]; }), 近类, function (v) { 近类 = v; 近词 = ""; 画(true); }), 站排(近外(近类), "想看评分、照片和人家推荐的"), el("div", { class: "tools" }, 框), 数, 盒, 注("地方来自 OpenStreetMap，是大家一起登记的，没有评分，也可能有关门了还没删的，去之前先在 Google 地图看一下。距离是从城市中心算的直线距离；用「现在的位置」也只取最近的城市，不会记你的准确位置。")]);
  }

  /* ---------- 旅行：天气、汇率、假期 ---------- */
  var 天气字 = { 0: ["晴天", "☀"], 1: ["大致晴", "☀"], 2: ["有云", "☁"], 3: ["阴天", "☁"], 45: ["有雾", "☁"], 48: ["有雾", "☁"], 51: ["毛毛雨", "☂"], 53: ["毛毛雨", "☂"], 55: ["毛毛雨", "☂"], 61: ["小雨", "☂"], 63: ["下雨", "☂"], 65: ["大雨", "☂"], 71: ["小雪", "❄"], 73: ["下雪", "❄"], 75: ["大雪", "❄"], 80: ["阵雨", "☂"], 81: ["阵雨", "☂"], 82: ["强阵雨", "☂"], 95: ["雷雨", "⚡"], 96: ["雷雨", "⚡"], 99: ["强雷雨", "⚡"] };
  function 查天气(la, lo) { return 取档("https://api.open-meteo.com/v1/forecast?latitude=" + la.toFixed(1) + "&longitude=" + lo.toFixed(1) + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&current=temperature_2m,weather_code&timezone=auto&forecast_days=7#"); }
  function 天气条(天数) {
    var 盒 = el("div", { class: "wx" }); if (!位.la) return null;
    查天气(位.la, 位.lo).then(function (w) { if (!w || !w.daily) { 盒.appendChild(el("p", { class: "lead" }, "天气没读到。")); return; } w.daily.time.slice(0, 天数).forEach(function (d, i) { var c = 天气字[w.daily.weather_code[i]] || ["", ""], 日 = new Date(d + "T00:00:00"), 雨 = w.daily.precipitation_probability_max[i]; 盒.appendChild(el("div", {}, el("b", {}, i === 0 ? "今天" : i === 1 ? "明天" : "周" + "日一二三四五六"[日.getDay()]), el("span", { class: "wxi", "aria-hidden": "true" }, c[1]), el("span", {}, c[0]), el("span", {}, Math.round(w.daily.temperature_2m_min[i]) + "～" + Math.round(w.daily.temperature_2m_max[i]) + "°"), 雨 != null ? el("small", {}, "下雨 " + 雨 + "%") : null)); }); });
    return 盒;
  }
  var 币名 = { MYR: "马币", SGD: "新币", USD: "美元", CNY: "人民币", TWD: "台币", HKD: "港币", JPY: "日元", KRW: "韩元", THB: "泰铢", IDR: "印尼盾", VND: "越南盾", PHP: "菲律宾比索", INR: "印度卢比", AUD: "澳元", GBP: "英镑", EUR: "欧元", NZD: "纽币", CAD: "加币", CHF: "瑞士法郎", AED: "阿联酋币", SAR: "沙特币", TRY: "土耳其币" }, 国币 = { MY: "MYR", SG: "SGD", TW: "TWD", HK: "HKD", US: "USD", GB: "GBP", JP: "JPY", KR: "KRW", TH: "THB", ID: "IDR", PH: "PHP", VN: "VND", AU: "AUD", IN: "INR", CN: "CNY", NZ: "NZD", CA: "CAD", AE: "AED", CH: "CHF" }, 换额 = 100, 换从 = "";
  function 汇率卡() {
    var 从 = 换从 || 国币[位.c] || "MYR", 盒 = el("ul", { class: "fx" }), 说明 = el("p", { class: "lead" }, "正在读汇率…"), 率 = null;
    function 算() { if (!率) return; 盒.textContent = ""; Object.keys(币名).filter(function (k) { return k !== 从 && 率[k]; }).forEach(function (k) { var v = 换额 / 率[从] * 率[k]; 盒.appendChild(el("li", {}, el("span", {}, 币名[k]), el("b", {}, v >= 1000 ? Math.round(v).toLocaleString("en") : v.toFixed(v < 1 ? 4 : 2)), el("small", {}, k))); }); }
    取档("https://open.er-api.com/v6/latest/USD#").then(function (r) { if (!r || !r.rates) { 说明.textContent = "汇率没读到，等一下再试。"; return; } 率 = r.rates; 说明.textContent = ""; 说明.appendChild(document.createTextNode("中间价，换钱店会差一点。")); 说明.appendChild(el("a", { class: "in", href: "https://www.exchangerate-api.com", target: "_blank", rel: "noopener" }, "汇率来自 Exchange Rate API")); 算(); });
    var 框 = el("input", { type: "number", inputmode: "decimal", min: "0", "aria-label": "多少钱", oninput: function (e) { 换额 = +e.target.value || 0; 算(); } }); 框.value = 换额; var 选 = el("select", { "aria-label": "哪一种钱", onchange: function (e) { 从 = 换从 = e.target.value; 算(); } }, Object.keys(币名).map(function (k) { var o = el("option", { value: k }, 币名[k] + " " + k); o.selected = k === 从; return o; }));
    return el("div", {}, el("div", { class: "tools go1 fxin" }, 框, 选), 盒, 说明);
  }
  function 假期们(几) {      // 从今天起的公共假期；马来西亚看你那个州的
    return 取档("holi.json").then(function (H) { var L = H && H[位.c]; if (!L) return []; if (位.c === "MY") L = L[位.s] || L[""]; var n = new Date(), 今 = n.getFullYear() + "-" + ("0" + (n.getMonth() + 1)).slice(-2) + "-" + ("0" + n.getDate()).slice(-2); return L.filter(function (x) { return x[0] >= 今; }).slice(0, 几); });
  }
  function 假字(x) { var d = new Date(x[0] + "T00:00:00"), 天 = Math.round((d - new Date(new Date().setHours(0, 0, 0, 0))) / 864e5); return [d.getMonth() + 1 + " 月 " + d.getDate() + " 日", "星期" + "日一二三四五六"[d.getDay()], 天 === 0 ? "就是今天" : 天 === 1 ? "明天" : "还有 " + 天 + " 天"]; }
  function 画旅行() {
    var 假 = el("div"), 处 = 位.n ? 位.n : 英国名(位.c), e2 = encodeURIComponent; 假期们(12).then(function (L) { 假.appendChild(L.length ? el("ol", { class: "list" }, L.map(function (x) { var f = 假字(x); return el("li", {}, el("div", { class: "row" }, el("span", { class: "mid" }, el("span", { class: "name" }, x[1]), el("span", { class: "meta" }, el("span", {}, f[0]), el("span", {}, f[1]), x[2] ? el("span", {}, "日期还没正式宣布") : null)), el("span", { class: "end" }, el("span", { class: "sub" }, f[2])))); })) : el("p", { class: "lead" }, "这个地区的假期还没有资料。")); });
    return [位条("换城市"), el("h2", {}, "天气"), 天气条(7) || el("p", { class: "lead" }, "选一个城市就看得到七天天气。"), el("h2", {}, "换钱"), 汇率卡(), el("h2", {}, "公共假期"), 假,
      el("h2", {}, "订机票、酒店、车票"), 台格([["机票", 站组([["Google 机票", "https://www.google.com/travel/flights?q=" + e2("flights from " + 处)], ["Skyscanner", "https://www.skyscanner.com.my/"], ["AirAsia", "https://www.airasia.com/"], ["Trip.com", "https://my.trip.com/flights/"]])], ["住", 站组([["Agoda", "https://www.agoda.com/"], ["Booking", "https://www.booking.com/"], ["Airbnb", "https://www.airbnb.com/"], ["Google 酒店", "https://www.google.com/travel/search?q=" + e2("hotels in " + 处)]])], 位.c === "MY" || 位.c === "SG" ? ["车和船", 站组([["Easybook", "https://www.easybook.com/"], ["redBus", "https://www.redbus.my/"], ["KTM 火车", "https://online.ktmb.com.my/"], ["Grab", "https://www.grab.com/my/"]])] : null, ["看攻略", 站组([["小红书", "https://www.xiaohongshu.com/search_result?keyword=" + e2((位.z || 位.n || 国字(位.c)) + " 旅行攻略")], ["TikTok", "https://www.tiktok.com/search?q=" + e2("travel " + 处)], ["YouTube", "https://www.youtube.com/results?search_query=" + e2(处 + " 旅行 vlog")], ["Tripadvisor", "https://www.tripadvisor.com/Search?q=" + e2(处)]])]]), el("a", { class: "btn main start", href: "#/near" }, "看附近吃喝玩乐"),
      注("天气来自 Open-Meteo，会把你选的城市的大概位置（只到小数点后一位）送过去问。假期来自公开的日历资料，农历和回历的日子以政府宣布为准。")];
  }

  /* ---------- 今天：一分钟看完 ---------- */
  function 画今天() {
    var h = D.home || {}, r = 热料(true) || {}, 日 = new Date(), 时 = 日.getHours(), 今 = 日.getFullYear() + "-" + ("0" + (日.getMonth() + 1)).slice(-2) + "-" + ("0" + 日.getDate()).slice(-2); gm = D.game || gm;
    var 有蒸 = 要(["d-steam.js"].concat(位.c === "MY" ? ["d-cine-MY.js"] : []), true) || D.steam, C = 位.c === "MY" ? 院备(D.cine_MY) : {}, 片 = Object.keys(C.films || {}).filter(function (k) { var d = C.films[k].d; return d && d <= 今 && (日 - new Date(d)) < 8 * 864e5; }).sort(function (a, b) { return C.films[a].d < C.films[b].d ? 1 : -1; });
    var 低 = 有蒸 ? ((D.steam || {}).list || []).filter(function (x) { return x.low; }).slice(0, 5) : [], 工 = (r.jb || []).slice(0, 5);
    var 假 = el("span", {}, "正在查下个假期…"); 假期们(1).then(function (L) { if (L[0]) { var f = 假字(L[0]); 假.textContent = "下个假期：" + L[0][1] + "（" + f[2] + "）"; } else 假.textContent = ""; });
    var 进 = el("div", { class: "prog", "aria-hidden": "true" }, el("i", { class: "done" }), el("i", { class: "now" }), el("i"), el("i"), el("i"));
    var 头 = el("div", { class: "brief-hero" },
      el("div", { class: "bh-top" }, el("span", {}, "✦ " + (日.getMonth() + 1) + " 月 " + 日.getDate() + " 日 · 星期" + "日一二三四五六"[日.getDay()]), el("span", {}, "1 分钟速览")),
      el("h2", {}, (时 < 5 ? "夜深了" : 时 < 11 ? "早安" : 时 < 14 ? "中午好" : 时 < 18 ? "下午好" : "晚上好") + "，今天值得看的事"),
      el("div", { class: "bh-sub" }, 假, 位.c === "MY" && (h.drop || []).length ? el("span", {}, el("b", {}, h.drop.length + " 件"), " 数码真降价") : null));
    return [进, 头, 灾条(h.dz), 天气条(3), 块("现在最热的", r.g, 热行, 5, "#/gossip/hot/g"), 块("网上传开的", r.vi, 闻行, 4, "#/gossip/hot/vi"), 片.length ? 排("这星期上映的新片", 片.map(function (k) { return 片卡(C, k, 哪里放(C, k).length); }), "#/see/cinema") : null, 排("今天更新的动漫", 番卡(h.week, 0), "#/see/anime/week"),
      排("今天免费领的游戏", (h.epic || []).filter(function (x) { return x.now; }).map(送卡), "#/play/free", 1), 低.length ? el("section", {}, 段头("Steam 史上最低", "#/play/sale"), 列(低, 折行, 19)) : null, 位.c === "MY" && (h.drop || []).length ? el("section", {}, 段头("降得最多", "#/buy/drop"), el("div", { class: "strip" }, h.drop.slice(0, 6).map(降卡))) : null, 工.length ? el("section", {}, 段头("新出的工作", "#/job"), 列(工, 职行, 19)) : null,
      el("p", { class: "foot" }, "看完了。更新于 " + (D.built || "").slice(5))];
  }

  /* ---------- 探索：全部频道与实用工具 ---------- */
  function 探格(组标题, 项们) {
    return el("section", { class: "exp-group" }, el("h2", {}, 组标题), el("div", { class: "exp-grid" }, 项们.map(function (a) {
      return el("a", { class: "exp-tile", href: a[0] }, el("span", { class: "exp-ic" + (a[4] ? " " + a[4] : "") }, svg(图标[a[1]])), el("div", { class: "exp-txt" }, el("b", {}, a[2]), el("span", {}, a[3])));
    })));
  }
  function 画探索() {
    var h = D.home || {};
    return [
      灾条(h.dz),
      探格("资讯与热榜", [
        ["#/gossip", "gossip", "吃瓜热搜", "各平台与本地头条", "hot"],
        ["#/gh", "gh", "GitHub 热榜", "开源项目与本地 AI"],
        ["#/today", "sun", "今日 1 分钟", "天气、假期与重点"],
        ["#/find", "find", "全站搜全部", "跨品类一次找齐"]
      ]),
      探格("生活与出行", [
        ["#/car", "car", "选车与养车", "新车、二手与油价", "green"],
        ["#/job", "job", "找工作", "本地与远程招聘", "green"],
        ["#/near", "eat", "附近吃喝玩", "周边美食与好去处"],
        ["#/trip", "trip", "天气与旅行", "汇率、假期与攻略"]
      ]),
      探格("实时情报", [
        ["#/disaster", "alert", "天灾预警", "水位、撤离与气象", "hot"],
        ["#/gold", "gold", "实时金价", "今日金价与走势"],
        ["#/sport", "ball", "体育赛事", "足球篮球赛程积分", "green"],
        ["#/race", "flag", "赛车运动", "F1、MotoGP 赛程"]
      ])
    ];
  }

  /* ---------- 首页：B4 黑胶多排横滑货架 ---------- */
  function 灾条(z) {      // 有州属要留意才出现；选了城市就只说你那一州
    if (位.c !== "MY" || !z || !z.z) return null; var 名 = { "Kuala Lumpur": "吉隆坡", "Johor": "柔佛", "Selangor": "雪兰莪", "Perak": "霹雳", "Melaka": "马六甲", "Penang": "槟城", "Pulau Pinang": "槟城", "Sabah": "沙巴", "Sarawak": "砂拉越", "Kedah": "吉打", "Perlis": "玻璃市", "Kelantan": "吉兰丹", "Terengganu": "登嘉楼", "Pahang": "彭亨", "Negeri Sembilan": "森美兰", "Putrajaya": "布城", "Labuan": "纳闽" }, 我 = 名[位.s], L = Object.keys(z.z), a;
    var 新 = function (t) { return t && (Date.now() - new Date(t.replace(" ", "T") + ":00+08:00")) / 36e5 < 10; }, 水 = 新(z.t), 撤 = 新(z.p), 有 = {};      // 三样各看各的有没有过期
    L.forEach(function (k) { var x = z.z[k], y = [水 ? x[0] : 0, 撤 ? x[1] : 0, x[3] && new Date(x[3] + "+08:00") > Date.now() ? x[2] : ""]; if (y[0] || y[1] || y[2]) 有[k] = y; }); L = Object.keys(有);
    if (!L.length || 我 && !有[我]) return null; a = 我 ? 有[我] : null; return el("a", { class: "dzbar", href: "#/disaster" }, svg(图标.alert), el("span", {}, 我 ? 我 + "：" + [a[2], a[0] ? a[0] + " 个河流站超险" : "", a[1] ? a[1] + " 个撤离中心" : ""].filter(Boolean).join("，") : L.slice(0, 3).join("、") + (L.length > 3 ? "等 " + L.length + " 州" : "") + "天灾预警"), svg(图标.chev));
  }
  function 焦卡(x) {
    var 壳 = x.开 ? el("button", { class: "card-spot", type: "button", onclick: x.开 }) : el("a", { class: "card-spot", href: 外(x.u), target: "_blank", rel: "noopener" });
    壳.appendChild(el("span", { class: "spot-pic" }, 照(x.im, "pimg", x.n), x.标 ? el("span", { class: "spot-tag" + (x.色 ? " " + x.色 : "") }, x.标) : null));
    壳.appendChild(el("span", { class: "spot-body" }, el("span", { class: "spot-t" }, x.n), x.sub ? el("span", { class: "spot-s" }, x.sub) : null));
    return 壳;
  }
  function 价卡(x) {
    var 壳 = x.开 ? el("button", { class: "card-deal", type: "button", onclick: x.开 }) : el("a", { class: "card-deal", href: 外(x.u), target: "_blank", rel: "noopener" });
    壳.appendChild(el("span", { class: "deal-pic" + (x.pc ? " pc" : "") }, 照(x.im, "pimg", x.n), x.标 ? el("span", { class: "spot-tag" + (x.色 ? " " + x.色 : "") }, x.标) : null));
    壳.appendChild(el("span", { class: "deal-body" }, el("span", { class: "deal-t" }, x.n), el("span", { class: "deal-p" }, el("span", { class: "deal-now" }, x.现), x.原 ? el("span", { class: "deal-was" }, x.原) : null)));
    return 壳;
  }
  function 首页() {
    var h = D.home || {}, r = 热料(true) || {}, 送 = (h.epic || []).map(送卡), 灾 = 灾条(h.dz); tv = D.tv || tv;
    // 1. 顶部 1 行星光快报条
    var 脉字 = [(h.cine || []).length && 位.c === "MY" ? h.cine.length + " 部热映" : "", (h.drop || []).length && 位.c === "MY" ? h.drop.length + " 件真降价" : "", (h.epic || []).filter(function (x) { return x.now; }).length ? "Epic 限时白嫖" : "", "最热与史低 1 分钟看完"].filter(Boolean).slice(0, 3).join(" · ");
    var 脉 = el("a", { class: "pulse", href: "#/today" }, el("span", { class: "pulse-k" }, "✦ 今日 1 分钟"), el("span", { class: "pulse-t" }, 脉字), svg(图标.chev));

    // 2. Shelf 1：今晚最热（大横卡横滑）
    var 焦 = [];
    if (位.c === "MY" && (h.cine || []).length) {
      var c0 = h.cine[0];
      焦.push({ n: c0[1], im: c0[2], 标: "✦ 戏院热映", sub: c0[3] || "全马院线正在上映", 开: function () { 读(["d-cine-MY.js"], function () { var C = 院备(D.cine_MY); if (C.films && C.films[c0[0]]) 开片(C, c0[0]); else location.hash = "#/see/cinema"; }); } });
    }
    (r.g || []).filter(function (x) { return x[4]; }).slice(0, 4).forEach(function (x, i) {
      焦.push({ n: x[5] || x[0], im: x[4], 标: "热搜 #" + (i + 1), 色: "hot", sub: (x[2] ? 万(x[2]) + " 人在搜" : "正在热议") + (x[5] ? " · " + x[0] : ""), u: x[1] });
    });
    (r.yt || []).slice(0, 3).forEach(function (x, i) {
      焦.push({ n: x[5] || x[0], im: x[4], 标: "YouTube #" + (i + 1), 色: "hot", sub: "马来西亚热门视频", u: x[1] });
    });

    // 3. Shelf 2：真降价 & 限时白嫖（方卡横滑）
    var 好 = [];
    if (位.c === "MY") (h.drop || []).slice(0, 5).forEach(function (x) {
      var 省 = x.b && x.b > x.p ? x.b - x.p : (x.o > x.p ? x.o - x.p : 0), 原 = x.b && x.b > x.p ? x.b : (x.o > x.p ? x.o : 0);
      好.push({ n: x.n, im: x.im, pc: 1, 标: 省 ? "省 " + rm(Math.round(省)) : "降价", 色: "green", 现: rm(x.p), 原: 原 ? rm(原) : "", u: x.u });
    });
    (h.epic || []).filter(function (x) { return x.now; }).forEach(function (x) {
      好.push({ n: x.n, im: x.im, 标: "限时免费", 现: "RM 0", 原: "白嫖", 开: 送卡(x).开 });
    });
    (h.steam || []).forEach(function (a) {
      var x = h.apps && h.apps[a];
      if (x && x.off > 0 && 好.length < 12) 好.push({ n: x.n, im: x.im, 标: "-" + x.off + "%", 色: "green", 现: rm(x.p), 原: x.o ? rm(x.o) : "", 开: function () { 游详(a, x); } });
    });

    // 4. Shelf 3：本季追番 & 戏院热映（2:3 海报横滑）
    var 番 = 番卡(h.week, 0), 影 = 位.c === "MY" && (h.cine || []).length ? h.cine.map(影小卡) : [];
    var 视 = 番.slice(0, 8).concat(影.slice(0, 8));

    // 5. 紧凑单行快捷胶囊（放在首屏三大货架之后，既不挤首屏又 1 划即达）
    var 快 = el("div", { class: "qrow" }, [["#/near", "eat", "附近吃喝"], ["#/trip", "trip", "天气旅行"], ["#/car", "car", "选车"], ["#/disaster", "alert", "天灾", 灾 ? "hot" : ""], ["#/gold", "gold", "金价"], ["#/sport", "ball", "运动"], ["#/race", "flag", "赛车"], ["#/job", "job", "工作"]].map(function (a) { return el("a", { href: a[0], class: a[3] || null }, svg(图标[a[1]]), a[2]); }));

    return [脉, 灾,
      焦.length ? el("section", {}, 段头("今晚" + 国字(热国()) + "最热", "#/gossip/hot"), el("div", { class: "strip" }, 焦.map(焦卡))) : null,
      好.length ? el("section", {}, 段头("真降价 & 限时白嫖", 位.c === "MY" && (h.drop || []).length ? "#/buy/drop" : "#/play/sale"), el("div", { class: "strip" }, 好.map(价卡))) : null,
      视.length ? 排("本季追番 & 戏院热映", 视, "#/see") : null,
      快,
      排("YouTube 热门", (r.yt || []).slice(0, 12).map(视卡), "#/gossip/hot/yt", 1),
      排("大家在听的歌", (r.am || []).slice(0, 15).map(歌卡), "#/see/music", 2),
      el("section", {}, 段头("GitHub 今天最热", "#/gh/daily"), 列((gh.lists.daily || []).slice().sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6), function (x, i) { return 项目(x, i, "daily"); })),
      块("大家在搜什么", r.g, 热行, 6, "#/gossip/hot/g"),
      块("网上传开的事", r.vi, 闻行, 5, "#/gossip/hot/vi"),
      (r.jb || []).length ? el("section", {}, 段头(国字(热国()) + "新出的工作", "#/job"), 列(r.jb.slice(0, 5), 职行)) : null,
      (r.us || []).length ? el("section", {}, 段头("刚放出来的二手", "#/buy/used"), 列(r.us.slice(0, 5), 二行)) : null];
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
  function 钱字(x, n) { return x.c ? x.c + n.toLocaleString("en") : rm(n); }
  function 现价表() { var m = {}; [pc.list, ph.list, (D.parts || {}).list, 外设.gear, 外设.mob].forEach(function (L) { (L || []).forEach(function (x) { m[x.id] = x; }); }); (D.partcc || []).forEach(function (c) { ((D["parts_" + c] || {}).list || []).forEach(function (x) { m[x.id] = x; }); }); ((D.steam || {}).list || []).forEach(function (x) { m["s" + x.a] = { p: x.p }; }); return m; }
  function 画盒(k, 三) {
    if (!开锁) { setTimeout(问密码, 0); return [el("p", { class: "empty" }, "这里要密码。"), el("div", { class: "btns" }, el("button", { class: "btn main", type: "button", onclick: 问密码 }, "输入密码"))]; }
    if (三 && 三.indexOf("in=") === 0) {      // 从另一台手机搬过来
      try { var 来 = JSON.parse(decodeURIComponent(escape(atob(三.slice(3).replace(/-/g, "+").replace(/_/g, "/"))))), 有 = 盒(), 加 = 来.filter(function (x) { return x && x.u && x.n && !有.some(function (y) { return y.u === x.u && y.k === x.k; }); }); 存.set("box", JSON.stringify(加.concat(有))); 镜(); 说("搬进来 " + 加.length + " 样"); } catch (e) { 说("这个链接坏了，重新复制一次"); }
      history.replaceState(null, "", "#/box/" + k);
    }
    var 全 = 盒(), L = 全.filter(function (x) { return x.k === k; }), 价 = {}; if (k === "buy") { if (L.some(function (x) { return x.id; }) && !要(["d-pc.js", "d-ph.js", "parts.js", "d-gear.js"].concat(L.some(function (x) { return /^s\d+$/.test(x.id); }) ? ["d-steam.js"] : [], (D.partcc || []).filter(function (c) { return L.some(function (x) { return x.c && x.c.trim() === { PH: "₱", SG: "S$", IN: "₹", TW: "NT$" }[c]; }); }).map(function (c) { return "parts-" + c + ".js"; })), true)) return 等(); 收资料(); 价 = 现价表(); }
    var 现 = function (x) { var y = 价[x.id]; return y ? y.p : x.p; }, 拿掉 = function (x) { 存.set("box", JSON.stringify(盒().filter(function (y) { return !(y.u === x.u && y.k === x.k); }))); 镜(); 画(); };
    var 表 = L.length ? el("ol", { class: "list" }, L.map(function (x) {
      var y = 价[x.id], 差 = y && x.p ? y.p - x.p : 0;
      return el("li", { class: "has" }, el(/^https:/.test(x.u) ? "a" : "div", /^https:/.test(x.u) ? { class: "row", href: x.u, target: "_blank", rel: "noopener" } : { class: "row" }, 照(x.im, "thumb"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), 现(x) ? el("span", { class: "buy" }, el("span", { class: "num price" }, 钱字(x, 现(x))), 差 ? el("span", { class: "sub " + (差 < 0 ? "down" : "up") }, "比放进来时" + (差 < 0 ? "便宜 " : "贵 ") + 钱字(x, Math.abs(差))) : null) : null,
        el("span", { class: "meta" }, x.t ? el("span", {}, x.t) : null, y && y.x ? el("span", { class: "tag warn" }, "现在缺货") : null, el("span", {}, new Date(x.at).getMonth() + 1 + "月" + new Date(x.at).getDate() + "日放的")))), el("button", { class: "star", type: "button", "aria-pressed": true, "aria-label": "拿掉 " + x.n, onclick: function () { 拿掉(x); } }, svg(图标.star)));
    })) : el("p", { class: "empty" }, k === "buy" ? "还没有东西。看到想买的，点旁边的星星就会放进来。" : "还没有收藏。点项目旁边的星星，或者海报里的「收藏」。");
    var 出 = [表];
    if (k === "buy") {
      var 名 = el("input", { type: "text", placeholder: "自己加一样，例如 椅子", "aria-label": "名字" }), 钱 = el("input", { type: "number", inputmode: "decimal", placeholder: "价钱", "aria-label": "价钱" });
      if (L.length) 出.push(el("div", { class: "card total" }, el("p", { class: "sum" }, "总共 ", el("span", { class: "num price" }, (function () { var m = {}; L.forEach(function (x) { m[x.c || ""] = (m[x.c || ""] || 0) + 现(x); }); return Object.keys(m).map(function (c) { return 钱字({ c: c }, Math.round(m[c] * 100) / 100); }).join(" ＋ "); })()))));
      出.push(el("form", { class: "tools own", onsubmit: function (e) { e.preventDefault(); if (!名.value.trim()) return; var A = 盒(); A.unshift({ k: "buy", t: "自己加的", n: 名.value.trim().slice(0, 80), im: "", u: "own:" + Date.now(), p: +钱.value || 0, id: "", at: Date.now() }); 存.set("box", JSON.stringify(A)); 画(); } }, 名, 钱, el("button", { class: "pill big", type: "submit" }, "加")));
    }
    if (全.length) {
      var 字 = L.map(function (x, i) { return (i + 1) + ". " + x.n + (现(x) ? "  " + 钱字(x, 现(x)) : "") + (/^https:/.test(x.u) ? "\n" + x.u : ""); }).join("\n");
      出.push(el("div", { class: "watch" }, L.length ? el("a", { class: "go", href: "https://wa.me/?text=" + encodeURIComponent(字), target: "_blank", rel: "noopener" }, "WhatsApp 发给别人") : null,
        el("button", { class: "go", type: "button", onclick: function () { var 址 = location.origin + location.pathname + "#/box/" + k + "/in=" + btoa(unescape(encodeURIComponent(JSON.stringify(全)))).replace(/\+/g, "-").replace(/\//g, "_"); (navigator.clipboard ? navigator.clipboard.writeText(址) : Promise.reject()).then(function () { 说("复制好了，到另一台手机打开"); }, function () { window.prompt("长按复制", 址); }); } }, "搬到另一台手机")));
    }
    出.push(注("这些只存在这台手机里，不会上传，我也看不到。清掉浏览器资料就会不见。iPhone 上，桌面图标打开的和 Safari 打开的是分开存的，固定用一个就好。")); return 出;
  }

  /* ---------- 关于 ---------- */
  function 链(t, u) { return el("a", { class: "in", href: u, target: "_blank", rel: "noopener" }, t); }
  function 关于() {
    var 时 = D.times || {};
    return [el("div", { class: "card" }, el("p", {}, "热榜、吃瓜和 GitHub 每小时更新，其他每天早上和晚上各更新一次。不用登录，没有广告，不记录你是谁，位置也只留在你手机里。"), el("p", {}, "放到手机桌面：iPhone 用 Safari 打开，点分享，再点「加到主屏幕」；安卓用 Chrome 打开，点右上三点，再点「加到主屏幕」。")),
      el("h2", {}, "手机通知"), 通知卡(), el("h2", {}, "你的地区"), 位条(), el("h2", {}, "资料更新时间"), el("div", { class: "card times" }, Object.keys(时).filter(function (k) { return 时[k]; }).map(function (k) { return el("p", {}, el("span", {}, k), el("span", {}, 时[k].slice(5))); }), el("div", { class: "watch" }, el("button", { class: "go", type: "button", onclick: function () { 查新(true); } }, "检查最新资料"))),
      el("h2", {}, "资料从哪里来"), el("div", { class: "card" }, el("p", {}, 链("GitHub", "https://github.com/trending"), "、", 链("Hugging Face", "https://huggingface.co/models?sort=trending"), "；模型速度：", 链("LLMCheck", "https://llmcheck.net/blog/best-local-llm-16gb-mac/"), "、", 链("willitrunai", "https://willitrunai.com/best-local-llm-for/m1-16gb")),
        el("p", {}, "价钱：", 链("NB Plaza", "https://www.nbplaza.com.my"), "、", 链("Ideal Tech", "https://idealtech.com.my"), "、", 链("Brightstar", "https://brightstarcomp.com"), "、", 链("DirectD", "https://www.directd.com.my"), "、", 链("苹果", "https://www.apple.com/my"), "。只比价，不卖东西，也不收店家的钱。"),
        el("p", {}, "显卡和处理器成绩：", 链("Tom's Hardware", "https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html"), "（2026 年 11 月）"), el("p", {}, "影视：", 链("GSC", "https://www.gsc.com.my"), "、", 链("Netflix 官方榜", "https://www.netflix.com/tudum/top10/malaysia"), "、", 链("AniList", "https://anilist.co"), "、", 链("Bangumi", "https://bgm.tv"), "、", 链("TVmaze", "https://www.tvmaze.com"), "、Apple、", 链("Wikidata", "https://www.wikidata.org")),
        el("p", {}, "游戏：", 链("Steam", "https://store.steampowered.com"), "、", 链("Epic", "https://store.epicgames.com"), "、", 链("微软商店", "https://www.xbox.com/en-MY/games"), "、GOG、itch.io、App Store；各店折扣：", 链("CheapShark", "https://www.cheapshark.com"), "；我的世界：", 链("Modrinth", "https://modrinth.com"), "、GitHub"), el("p", {}, "书：", 链("大众书局", "https://www.popularonline.com.my"), "、", 链("Open Library", "https://openlibrary.org"), "、", 链("古登堡计划", "https://www.gutenberg.org")), el("p", {}, "新闻：" + Object.keys(D.papern || {}).length + " 个地区、" + Object.keys(D.papern || {}).reduce(function (a, c) { return a + D.papern[c]; }, 0) + " 家媒体自己公开的订阅源、新闻目录和首页；热榜：", 链("Google 热搜", "https://trends.google.com/trending"), "、", 链("trends24", "https://trends24.in"), "、", 链("Kworb", "https://kworb.net"), "、Apple Music"), el("p", {}, "车：新车和规格 ", 链("CarBase", "https://www.carbase.my"), "；二手 ", 链("Carro", "https://carro.co/my/en/buy"), "、", 链("Motorist", "https://www.motorist.my/used-cars"), "、", 链("Caricarz", "https://www.caricarz.com"), "、", 链("Lowyat", "https://forum.lowyat.net/CarsForSale"), "；登记和油价 ", 链("data.gov.my", "https://data.gov.my"), "（CC BY 4.0）"), el("p", {}, "工作：", 链("Hiredly", "https://my.hiredly.com"), "、", 链("MyCareersFuture", "https://www.mycareersfuture.gov.sg"), "、", 链("JobTech", "https://jobtechdev.se"), "、", 链("Arbeitnow", "https://www.arbeitnow.com"), "、", 链("Himalayas", "https://himalayas.app"), "、", 链("Jobicy", "https://jobicy.com"), "、", 链("Remotive", "https://remotive.com"), "、", 链("RemoteOK", "https://remoteok.com"), "、", 链("We Work Remotely", "https://weworkremotely.com")), el("p", {}, "二手：", 链("Lowyat", "https://forum.lowyat.net/GarageSales"), "、", 链("PTT", "https://www.ptt.cc"), "；戏院：", 链("GSC", "https://www.gsc.com.my"), "、", 链("TGV", "https://www.tgv.com.my"), "、", 链("FST", "https://www.fst.com.my"), " 等每一家的官网", "；附近和地图：", 链("OpenStreetMap", "https://www.openstreetmap.org/copyright"), "（ODbL）；Steam 历史价：", 链("CheapShark", "https://www.cheapshark.com"), "；天气：", 链("Open-Meteo", "https://open-meteo.com"), "；城市：", 链("GeoNames", "https://www.geonames.org"), "（CC BY）"), el("p", {}, "直接听的音乐：", 链("Audius", "https://audius.co"), "、", 链("Radio Browser", "https://www.radio-browser.info"), "、", 链("NTS", "https://www.nts.live"), "、", 链("Mixcloud", "https://www.mixcloud.com"), "，由你的手机直接跟他们连线。"), el("p", {}, "影视和书只放正版平台的链接，这里不放片子。"))];
  }

  /* ---------- 换页 ---------- */
  var 旧址 = { "pc": "buy", "ph": "buy/phone", "tv": "see", "ai": "gh/ai" };
  function 位置() {
    var h = location.hash.replace(/^#\/?/, "").split("/"); if (旧址[h[0]]) { var 新 = h[0] === "pc" && /^(pick|diy|parts)$/.test(h[1]) ? "buy/" + h.slice(1).join("/") : 旧址[h[0]]; history.replaceState(null, "", "#/" + 新); h = 新.split("/"); }
    if (h[0] === "find") { try { 找词 = decodeURIComponent(h.slice(1).join("/")); } catch (e) { } return ["find", "", ""]; } if (h[0] !== "me" && h[0] !== "box" && h[0] !== "today" && h[0] !== "near" && h[0] !== "trip" && !副区[h[0]] && !专页[h[0]] && !底.some(function (x) { return x[0] === h[0]; })) h = ["home"];
    return [h[0], h[1] || "", h.slice(2).join("/")];
  }
  var 走时 = []; function 离开(f) { 走时.push(f); }
  var 上次 = null, 径 = [];      // 径＝在这里走过的页；上一页刚好是上一层才真的后退，不会退出网站
  function 画(留) {
    走时.splice(0).forEach(function (f) { try { f(); } catch (e) { } });
    等着 = null;      // 换了页，之前在等的那几份读好了也不用动现在这一页
    var p = 位置(), 区 = p[0], 签们 = { gh: Object.keys(GH页).map(function (k) { return [k, GH页[k]]; }), see: 看签, play: 玩签, gossip: 瓜签, box: 盒签, job: 职签, car: 车签 }[区] || [], 现 = 签们.some(function (x) { return x[0] === p[1]; }) ? p[1] : 签们.length ? 签们[0][0] : p[1];
    var 挑 = 区 === "buy" && (现 === "diy" && p[2] && p[2].charAt(0) !== "=" || 现 === "phone" && p[2] === "cmp"), 回 = 区 === "buy" ? (挑 ? "buy/" + 现 : "buy") : 区 === "see" ? "see/" + 现 : 区 === "gossip" ? "gossip/hot" : 区 === "car" ? "car/" + 现 : (专页[区] || /^(near|trip)$/.test(区)) ? "explore" : "home";
    var 子 = 专页[区] ? 专页[区][0] : 区 === "me" ? "关于" : 区 === "find" ? "搜全部" : 区 === "today" ? "今日快报" : 区 === "near" ? "附近" : 区 === "trip" ? "天气和旅行" : 区 === "buy" && 买页[现] ? (挑 ? (p[2] === "look" ? "看成品" : p[2] === "cmp" ? "比手机" : "选配件") : 买页[现][0]) : 区 === "see" && p[2] ? (p[2] === "week" ? "动漫更新时间" : (全部页[p[2]] || [""])[0]) : 区 === "gossip" && p[2] ? 热单[p[2]] || "" : 区 === "car" && p[2] && 现 === "new" ? (window.拾星车名 ? window.拾星车名(p[2]) : "车") : "";
    var 址 = [区, 现, p[2]].join("/").replace(/\/+$/, ""), 顶 = 址 !== 上次, 多口 = /^(me|find|today|near|trip|disaster|gold|sport|race)$/.test(区) || 区 === "buy" && p[2] === "look" || 区 === "car", 高 = window.scrollY;      // 多口＝很多地方都能进来的页，返回就回到刚才那一页
    // 顶栏：星夜星光徽标 + 内嵌地区切换胶囊 + 圆形工具钮
    var 标字 = 区 === "home" ? "拾星" : 副区[区] || (底.filter(function (x) { return x[0] === 区; })[0] || ["", "拾星"])[1];
    var 位钮 = el("button", { class: "loc-btn", type: "button", onclick: 选位, "aria-label": "换地区：" + 位字() }, svg(图标.pin), el("span", {}, (位.z || 位.n || 国字(位.c)) + " ▾"));
    bar.textContent = "";
    if (子) { bar.appendChild(el("a", { class: "back", href: "#/" + 回, "aria-label": "返回", onclick: function (e) { if (径.length > 1 && (多口 || 径[径.length - 2] === 回)) { e.preventDefault(); history.back(); } } }, svg(图标.back), el("h1", {}, 子))); bar.appendChild(el("span", { class: "bar-sp" })); if (/^(today|near|trip|disaster|gold)$/.test(区)) bar.appendChild(位钮); }
    else { bar.appendChild(el("a", { class: "logo", href: "#/home", onclick: 点星 }, el("span", { class: "logo-orb" }, svg(图标.star)), el(区 === "home" ? "h1" : "span", {}, 标字))); bar.appendChild(位钮); bar.appendChild(el("span", { class: "bar-sp" })); bar.appendChild(el("a", { class: "about", href: "#/find", "aria-label": "搜全部", onclick: function () { 找词 = ""; } }, svg(图标.find))); bar.appendChild(el("a", { class: "about", href: "#/me", "aria-label": "关于和更新时间" }, svg(图标.me))); }
    tabs.textContent = ""; tabs.hidden = !签们.length || !!子;
    if (!tabs.hidden) 签们.forEach(function (x) { var a = el("a", { href: "#/" + 区 + "/" + x[0], "aria-current": x[0] === 现 ? "page" : null }, x[1]); tabs.appendChild(a); if (x[0] === 现) setTimeout(function () { tabs.scrollLeft = a.offsetLeft - tabs.clientWidth / 2 + a.offsetWidth / 2; }, 0); });
    var 亮区 = 区 === "today" ? "home" : (副区[区] || 专页[区] || /^(near|trip|find|me|box)$/.test(区)) ? "explore" : 区;
    nav.textContent = ""; nav.appendChild(el("div", { class: "nav-dock" }, 底.map(function (x) { return el("a", { href: "#/" + x[0], "aria-current": x[0] === 亮区 ? "page" : null }, svg(图标[x[0]]), x[1]); })));
    if (窗 && 窗.open && 顶) 窗.close();
    if (顶) { var 旧醒 = document.querySelector(".deal-toast"); if (旧醒) 旧醒.remove(); }
    var L = 专页[区] ? (要([专页[区][1]]) ? 专页[区][2](p[1], p[2]) : 等()) : 区 === "home" ? 首页() : 区 === "explore" ? 画探索() : 区 === "gh" ? 画GH(现) : 区 === "buy" ? 画买(现, p[2]) : 区 === "see" ? 画看(现, p[2]) : 区 === "play" ? 画玩(现) : 区 === "gossip" ? 画瓜(现, p[2]) : 区 === "job" ? 画职(现) : 区 === "car" ? 画车(现, p[2]) : 区 === "box" ? 画盒(现, p[2]) : 区 === "find" ? 画找() : 区 === "today" ? 画今天() : 区 === "near" ? 画近() : 区 === "trip" ? 画旅行() : 关于();
    main.textContent = ""; L.forEach(function (x) { if (x) main.appendChild(x); }); main.className = "wrap at-" + 区;
    if (顶) window.scrollTo(0, 0); else if (!留) window.scrollTo(0, Math.min(高, document.documentElement.scrollHeight));
    上次 = [区, 现, 位置()[2]].join("/").replace(/\/+$/, ""); if (顶) { if (径[径.length - 2] === 上次) 径.pop(); else if (径[径.length - 1] !== 上次) 径.push(上次); }
    document.title = (子 || 副区[区] || (签们.filter(function (x) { return x[0] === 现; })[0] || ["", ""])[1] || (区 === "buy" ? "买" : 区 === "explore" ? "探索" : "")) + (区 === "home" ? "拾星" : " · 拾星");
  }
  window.拾星 = { el: el, svg: svg, 图标: 图标, 列: 列, 外: 外, rm: rm, 量: 量, 图: 图, 电脑行: 电脑行, 选单: 选单, 存: 存, 几天前: 几天前, 价头: 价头, 位: function () { return 位; }, 位条: 位条, 国字: 国字, 注: 注, 段: 段, 弹: 弹, 说: 说, 离开: 离开, 照: 照, 万: 万, 台格: 台格, 站组: 站组, 重画: function () { 画(true); }, 画: function () { 画(); }, 要: 要, 载: 载, 站排: 站排, 收钮: 收钮, 多久前: 多久前, 远近: 远近, 取档: 取档, 选位: 选位, 英国名: 英国名, 到底: 到底, pc: function () { return pc.list; } };
  if (!window.D) { main.textContent = ""; main.appendChild(el("p", { class: "empty" }, "资料没读到，请重新整理一次页面。")); return; }
  document.querySelector(".skip").addEventListener("click", function (e) { e.preventDefault(); main.focus(); });
  window.addEventListener("hashchange", function () { 画(); }); 画();
  /* 有没有新版：打开时、从后台回来时、开着每五分钟，各比一次版号。有新的就换；正在打字或看详情就先提醒，不打断 */
  function 换新(v) { try { sessionStorage.setItem("换过", v); } catch (e) { } location.replace(location.pathname + "?v=" + v + location.hash); }
  function 查新(手动) {
    if (!window.fetch || location.protocol === "file:") { if (手动) location.reload(); return; }
    fetch("version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      var 换过 = ""; try { 换过 = sessionStorage.getItem("换过") || ""; } catch (e) { }
      if (!j.v || j.v === window.V || location.search.indexOf("v=" + j.v) >= 0 || (!手动 && /^(127\.0\.0\.1|localhost)$/.test(location.hostname))) { if (手动) 说("已经是最新的，" + (D.built || "").slice(11) + " 更新"); return; }
      var 忙 = (窗 && 窗.open) || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "") || /^#\/(buy\/(pick|diy)|box)/.test(location.hash);
      if (手动 || (!忙 && 换过 !== j.v)) return 换新(j.v);
      if (!document.querySelector(".fresh")) document.body.appendChild(el("button", { class: "fresh", type: "button", onclick: function () { 换新(j.v); } }, "有新的，点一下更新"));
    }).catch(function () { if (手动) 说("没连上网络，等一下再试"); });
  }
  查新(); setTimeout(报喜, 2500); 镜();
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { 查新(); setTimeout(报喜, 2500); } });
  window.addEventListener("pageshow", function (e) { if (e.persisted) 查新(); });
  setInterval(function () { if (!document.hidden) 查新(); }, 3e5);
})();
