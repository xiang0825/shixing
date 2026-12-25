/* 拾星 · 配件、自己组、帮我配。资料在 parts.js（window.D.parts）。全部在你手机里算，不送到任何地方。 */
(function () {
  "use strict";
  var S = window.拾星, el = S.el, 列 = S.列, 量 = S.量, 存 = S.存;
  var 单 = { b: 5000, u: "game", r: 0, m: false, k: "", 货: false }, 句 = "", 出过 = false, 懂了 = "";
  /* 每个地区一份配件：[钱的符号, 1 令吉大约等于多少（只用来换算预算和门槛，不拿来标价）] */
  var 币们 = { MY: ["RM ", 1], PH: ["₱", 14], SG: ["S$", 0.31], IN: ["₹", 21], TW: ["NT$", 8] };
  var P, 全, 号, 类, 类名, 区 = "", 币 = 币们.MY, 率 = 1, 行情;
  function rm(n) { return 区 === "MY" ? S.rm(n) : 币[0] + (n % 1 ? n.toFixed(2) : n.toLocaleString("en")); }
  function 装(c) {      // 换地区＝换一份配件
    if (区 === c) return; var 旧率 = 率, 换过 = !!区; 区 = c; 币 = 币们[c] || 币们.MY; 率 = 币[1];
    P = c === "MY" ? window.D.parts : window.D["parts_" + c]; P.gpu = window.D.parts.gpu; P.cpu = window.D.parts.cpu; P.cats = window.D.parts.cats; 全 = P.list; 号 = {}; 类 = {}; 类名 = {}; 行情 = {};
    P.cats.forEach(function (k) { 类名[k[0]] = k[1]; 类[k[0]] = []; }); 全.forEach(function (x) { 号[x.id] = x; if (类[x.c]) 类[x.c].push(x); });
    全.forEach(function (x) { var k = 规键(x); if (k && 有货(x) && (!行情[k] || x.p < 行情[k])) 行情[k] = x.p; });
    单.b = 单.动过 && 换过 ? 整(单.b / 旧率 * 率) : 单.动过 ? 单.b : 整(5000 * 率); 懂了 = "";
  }
  function 整(n) { var k = Math.pow(10, Math.max(1, Math.floor(Math.log10(n)) - 1)); return Math.round(n / k) * k; }
  function 地头() {      // 页面最上面：在哪里、看的是哪里的货
    var 我 = S.位().c; return [S.位条(), 我 !== 区 ? el("p", { class: "card note" }, S.国字(我) + "的店家价钱还没有收进来，先放马来西亚的。" + (我 === "CN" ? "那边买不到 RTX 5090、4090，只有 5090 D 这类特供版，下面的型号不一定有。" : "")) : null];
  }
  var 序 = ["cpu", "mb", "ram", "gpu", "ssd", "psu", "case", "cool", "mon"], 可不要 = { gpu: 1, cool: 1, mon: 1 }, 板大 = { ITX: 1, mATX: 2, ATX: 3, EATX: 4 };
  var 有货 = function (x) { return !x.x && !x.us; }, 便宜 = function (a, b) { return a.p - b.p; };

  /* ---------- 规格 ---------- */
  function 标(x) {
    return ({
      cpu: [x.sk, x.ig ? "有核显" : "没核显", x.fan ? "送风扇" : "不送风扇"], mb: [x.sk, "DDR" + x.dd, x.ff, x.wf && "Wi-Fi"], ram: ["DDR" + x.dd, x.gb + "GB", x.mhz && x.mhz + "MHz", x.so && "笔记本用"],
      gpu: [x.g, x.vr && x.vr + "GB 显存", x.f && "约 " + Math.round(x.f[0]) + " 帧", x.len && "长 " + x.len + "mm"], ssd: [x.t, 量(x.gb)], psu: [x.w + "W", x.ef && "80+ " + x.ef, x.sfx && "SFX 小电源"],
      case: ["装得下 " + x.ff, x.gl && "显卡 ≤" + x.gl + "mm", x.rad && "水冷 ≤" + x.rad], cool: [x.t, x.rad && x.rad + "mm", x.tw && "双塔"], mon: [x.in + " 寸", x.res, x.hz + "Hz", x.pan]
    }[x.c] || []).filter(Boolean);
  }
  /* 动＝点整行做什么（选它、换它、看详情）；绝不直接跳去店家 */
  function 行(x, 尾, 多, 动) {
    var 倍 = 多 || 1, 省 = x.o ? x.o - x.p : 0, 变 = x.b ? x.p - x.b : 0;
    var 整 = el(动 ? "button" : "div", 动 ? { class: "row", type: "button", onclick: 动 } : { class: "row" }, S.图(x), el("span", { class: "mid" },
      el("span", { class: "name" }, x.n, 多 > 1 ? " ×" + 多 : ""),
      el("span", { class: "buy" }, el("span", { class: "num price" }, rm(x.p * 倍)), 省 ? el("span", { class: "sub was" }, rm(x.o * 倍)) : null, 变 < 0 ? el("span", { class: "sub down" }, "降了 " + rm(-变 * 倍) + " · " + S.几天前(x.bd)) : null),
      el("span", { class: "meta" }, 标(x).map(function (t) { return el("span", { class: "tag" }, t); })),
      el("span", { class: "meta" }, el("span", {}, x.s), x.x ? el("span", {}, "缺货，价钱可能是旧的") : null, x.us ? el("span", { class: "tag warn" }, "二手") : null), 尾 || null));
    return 整;
  }

  function 看件(x) {      // 配件页点开的详情
    S.弹({ n: x.n, im: x.im, 横: 0, u: x.u, id: x.id, 买: x.p, 币: 区 === "MY" ? "" : 币[0], 类: x.s, 行: [rm(x.p) + (x.o ? "（原价 " + rm(x.o) + "）" : ""), x.x ? "现在缺货" : "有货", x.s], 标: 标(x), 钮: (x.so ? [] : [["放进我的组装", function () { 放(x); var 错 = 冲突(读选())[0]; S.说(错 ? "放进去了，不过" + 错 : "放进去了"); }]]).concat([["去 " + x.s + " 买", x.u]]) });
  }

  /* ---------- 装不装得上 ---------- */
  function 要多少瓦(选) { var c = 选.cpu, g = 选.gpu; return Math.max(450, Math.ceil(((c ? c.w : 90) + (g ? g.w || 200 : 0) + 90) * 1.25 / 50) * 50); }
  function 不合(选, x) {      // 装不上的原因；装得上回空字
    var 新 = {}; 序.forEach(function (k) { 新[k] = 选[k]; }); 新[x.c] = x;
    var c = 新.cpu, m = 新.mb, r = 新.ram, g = 新.gpu, k = 新.case, l = 新.cool, w = 新.psu, 动 = x.c;
    if (x.so) return "这是笔记本用的内存";
    if (c && m && c.sk !== m.sk && (动 === "cpu" || 动 === "mb")) return "插槽不同：处理器是 " + c.sk + "，主板是 " + m.sk;
    if (m && r && m.dd !== r.dd && (动 === "mb" || 动 === "ram")) return "主板用 DDR" + m.dd + "，内存是 DDR" + r.dd;
    if (c && !m && r && 动 !== "mb") { var d = c.sk === "AM4" ? 4 : c.sk === "LGA1700" ? 0 : 5; if (d && d !== r.dd) return c.sk + " 只能用 DDR" + d; }
    if (m && k && 板大[m.ff] > 板大[k.ff] && (动 === "mb" || 动 === "case")) return "主板是 " + m.ff + "，机箱最大只装 " + k.ff;
    if (g && k && g.len && k.gl && g.len > k.gl && (动 === "gpu" || 动 === "case")) return "显卡长 " + g.len + "mm，机箱最多 " + k.gl + "mm";
    if (l && k && l.rad && k.rad && l.rad > k.rad && (动 === "cool" || 动 === "case")) return "水冷 " + l.rad + "mm，机箱最多 " + k.rad + "mm";
    if (l && k && l.h && k.chh && l.h > k.chh && (动 === "cool" || 动 === "case")) return "散热高 " + l.h + "mm，机箱最多 " + k.chh + "mm";
    if (l && c && !(c.sk.charAt(0) === "A" ? l.a : l.i) && (动 === "cool" || 动 === "cpu")) return "散热扣具不支援 " + c.sk;
    if (w && w.w < 要多少瓦(新) && (动 === "psu")) return "电源不够，建议 " + 要多少瓦(新) + "W 以上";
    return "";
  }
  function 冲突(选) {      // 整套里装不上的地方（电源大小另外在提醒里说）
    var 错 = []; 序.forEach(function (k) { var w = k !== "psu" && 选[k] && 不合(选, 选[k]); if (w && 错.indexOf(w) < 0) 错.push(w); }); return 错;
  }
  function 换上(选, x) {      // 选这一样；跟它装不上的拿掉，回拿掉了哪些
    var 新 = {}, 掉 = []; 新[x.c] = x;
    序.forEach(function (k) { if (k === x.c || !选[k]) return; if (k !== "psu" && 不合(新, 选[k])) 掉.push(类名[k]); else 新[k] = 选[k]; });
    序.forEach(function (k) { if (新[k]) 选[k] = 新[k]; else delete 选[k]; }); if (x.c === "ram" || !选.ram) 选.数 = 1; return 掉;
  }
  function 还要(选, k) { return !选[k] && (!可不要[k] || (k === "gpu" && !!选.cpu && !选.cpu.ig) || (k === "cool" && !!选.cpu && !选.cpu.fan)); }      // 没核显一定要显卡，没送风扇一定要散热
  function 提醒(选) {
    var c = 选.cpu, m = 选.mb, g = 选.gpu, l = 选.cool, w = 选.psu, k = 选.case, 出 = [];
    if (c && !c.ig && !g) 出.push("这颗处理器没有内建显示，一定要加显卡，不然没有画面。");
    if (c && !c.fan && !l) 出.push("这颗处理器没有送风扇，要加一个散热。");
    if (c && c.w > 160 && l && l.t === "风冷" && !l.tw) 出.push("这颗处理器很热，建议换双塔风冷或 240 以上的水冷。");
    if (w && w.w < 要多少瓦(选)) 出.push("电源小了，这套建议 " + 要多少瓦(选) + "W 以上。");
    if (c && m && /9\d{3}X/.test(c.n) && /A620|B650|X670/.test(m.ch)) 出.push("主板可能要先更新 BIOS 才认得这颗处理器，买的时候请店家帮你更新。");
    if (g && k && g.len && !k.gl) 出.push("机箱没写能放多长的显卡（这张 " + g.len + "mm），买之前问一下。");
    if (选.ram && 选.ram.kit < 2 && (选.数 || 1) < 2) 出.push("只有一条内存也能用；以后加到两条会快一点。");
    return 出;
  }
  function 帧(g, c, 档) {      // 显卡跑得到的帧，被处理器拖住就打折
    var f = g && (g.f || P.gpu[g.g || g]); if (!f) return 0;
    var a = f[档], b = c ? c * 2.04 : 1e9;
    return Math.pow(Math.pow(a, -6) + Math.pow(b, -6), -1 / 6);
  }
  function 总(选) { return 序.reduce(function (s, k) { return s + (选[k] ? 选[k].p * (k === "ram" ? 选.数 || 1 : 1) : 0); }, 0); }
  var 档名 = ["1080p", "2K", "4K"];

  var 选牌 = {};
  function 牌们(k, L) {      // 这种配件有哪些牌子，多的排前面
    var m = {}; L.forEach(function (x) { if (x.br) m[x.br] = (m[x.br] || 0) + 1; });
    return Object.keys(m).sort(function (a, b) { return m[b] - m[a] || (a < b ? -1 : 1); }).map(function (b) { return [b, b + " " + m[b]]; });
  }
  function 牌排(k, L, 变) {
    var 们 = 牌们(k, L); if (选牌[k] && !们.some(function (a) { return a[0] === 选牌[k]; })) 选牌[k] = "";
    return S.段([["", "全部牌子"]].concat(们), 选牌[k] || "", function (v) { 选牌[k] = v; 变 ? 变() : S.画(); }, "牌子");
  }

  /* ---------- 配件分区 ---------- */
  var 找 = {};
  function 配件页(三) {
    var k = 类[三] ? 三 : "cpu", 态 = 找[k] = 找[k] || { q: "", 排: "p", 规: "" };
    var 规们 = { cpu: ["sk", "插槽"], mb: ["sk", "插槽"], ram: ["dd", "代数"], gpu: ["g", "型号"], ssd: ["gb", "容量"], psu: ["w", "瓦数"], case: ["ff", "装得下"], cool: ["t", "种类"], mon: ["res", "清晰度"] }[k];
    var 值 = {}; 类[k].forEach(function (x) { if (x[规们[0]]) 值[x[规们[0]]] = 1; });
    var 名值 = function (v) { return k === "ram" ? "DDR" + v : k === "ssd" ? 量(+v) : k === "psu" ? v + "W" : v; };
    var 选项 = Object.keys(值).sort(function (a, b) { return (+a || 0) - (+b || 0) || (a < b ? -1 : 1); }).map(function (v) { return [v, 名值(v)]; });
    var 数 = el("p", { class: "lead", role: "status" }), 盒 = el("div");
    function 重画() {
      var q = 态.q.toLowerCase().split(/\s+/).filter(Boolean);
      var L = 类[k].filter(function (x) { var 字 = (x.n + " " + 标(x).join(" ") + " " + x.s).toLowerCase(); return (!选牌[k] || x.br === 选牌[k]) && (!态.规 || String(x[规们[0]]) === 态.规) && q.every(function (w) { return 字.indexOf(w) >= 0; }); });
      var 分 = { "-f": function (x) { return x.g && x.f ? -x.f[0] / x.p : x.g ? 0 : -(x.g || 0) / x.p; }, "-g": function (x) { return -(typeof x.g === "number" ? x.g : 0); }, "-mt": function (x) { return -(x.mt || 0); }, "gb": function (x) { return x.p / x.gb; }, "-hz": function (x) { return -(x.hz || 0); } }[态.排];
      L.sort(分 ? function (a, b) { return 分(a) - 分(b) || a.p - b.p; } : 态.排 === "-p" ? function (a, b) { return b.p - a.p; } : 便宜);
      数.textContent = "找到 " + L.length + " 件"; 盒.textContent = ""; 盒.appendChild(列(L, function (x) { var 一 = 行(x, null, 1, function () { 看件(x); }); 一.东 = { k: "buy", t: x.s, n: x.n, im: x.im, u: x.u, p: x.p, id: x.id, 币: 区 === "MY" ? "" : 币[0] }; return 一; }, 20));
    }
    var 排项 = [["p", "便宜先"], ["-p", "贵的先"]].concat({ cpu: [["-g", "打游戏强先"], ["-mt", "多工强先"]], gpu: [["-f", "最划算先"]], ram: [["gb", "每 GB 便宜先"]], ssd: [["gb", "每 GB 便宜先"]], mon: [["-hz", "刷新率高先"]] }[k] || []);
    var 框 = el("input", { type: "search", placeholder: "找" + 类名[k], "aria-label": "找" + 类名[k], oninput: function (e) { 态.q = e.target.value; 重画(); } }); 框.value = 态.q;
    重画();
    return [el("div", { class: "seg", role: "group", "aria-label": "哪种配件" }, P.cats.map(function (c) { return el("a", { class: "pill", href: "#/buy/parts/" + c[0], "aria-current": c[0] === k ? "page" : null }, c[1]); })),
      牌排(k, 类[k]),
      el("div", { class: "tools" }, 框, S.选单(态, "规", 规们[1], [["", "所有" + 规们[1]]].concat(选项), 重画), S.选单(态, "排", "排序", 排项, 重画)), 数, 盒, S.价头(P)];
  }

  /* ---------- 自己组 ---------- */
  function 仓() { return 区 === "MY" ? "build" : "build-" + 区; }
  function 读选() {
    var 选 = {}, s = {}; try { s = JSON.parse(存.get(仓(), "{}")) || {}; } catch (e) { s = {}; }
    序.forEach(function (k) { if (号[s[k]]) 选[k] = 号[s[k]]; }); 选.数 = s.n === 2 ? 2 : 1; return 选;
  }
  function 存选(选) { var s = { n: 选.数 || 1 }; 序.forEach(function (k) { if (选[k]) s[k] = 选[k].id; }); 存.set(仓(), JSON.stringify(s)); }
  function 放(x) { var 选 = 读选(); 选[x.c] = x; if (x.c === "ram") 选.数 = 1; 存选(选); }
  function 清单字(选) {
    var L = ["电脑配置（" + S.国字(区) + "，拾星 " + (P.updated || "").slice(0, 10) + "）"];
    序.forEach(function (k) { var x = 选[k]; if (x) L.push(类名[k] + "：" + x.n + (k === "ram" && 选.数 > 1 ? " ×2" : "") + "  " + rm(x.p * (k === "ram" ? 选.数 || 1 : 1)) + "（" + x.s + "）"); });
    L.push("总共：" + rm(总(选))); return L.join("\n");
  }
  /* ---------- 看成品：自己拼的立体图，零件直接用选好的 ---------- */
  var 预看 = null;      // 从「帮我配」点进来只是看看，不盖掉自己组的那套
  function 看钮(选, 只看) { return 选.case || 选.mb || 选.gpu ? el("a", { class: "btn main look-btn", href: "#/buy/diy/look", onclick: function () { 预看 = 只看 ? 选 : null; } }, "看成品") : null; }
  function 成品页(选) {
    var 有 = 序.filter(function (k) { return 选[k]; }); if (!有.length) return [el("p", { class: "empty" }, "还没有选零件。"), el("a", { class: "btn main start", href: "#/buy/diy/cpu" }, "开始挑")];
    var 台 = el("div", { class: "stage" }, el("p", { class: "empty" }, "正在拼起来…")), 牌 = el("p", { class: "lead pick-tip", role: "status" }, "用手指转着看，两指放大。点零件看是哪一个。"), 控 = null;
    var 键 = function (名, 做) { var b = el("button", { class: "pill", type: "button", onclick: function () { if (控) 做(b); } }, 名); return b; };
    var 排 = el("div", { class: "seg" }, 键("关灯", function (b) { b.textContent = 控.灯() ? "关灯" : "开灯"; }), 键("拿掉玻璃", function (b) { b.textContent = 控.侧板() ? "装回玻璃" : "拿掉玻璃"; }), 键("停下来", function (b) { b.textContent = 控.转() ? "停下来" : "自动转"; }), 选.mon ? 键("连屏幕一起看", function (b) { b.textContent = 控.屏幕() ? "只看主机" : "连屏幕一起看"; }) : null, 键("正面", function () { 控.角度(0.35); }), 键("侧面", function () { 控.角度(1.45); }));
    import("./look.js" + (window.V ? "?v=" + window.V : "")).then(function (m) {
      if (!document.contains(台)) return; 台.textContent = ""; 控 = m.拼(台, 选, function (名, x) { 牌.textContent = ""; 牌.appendChild(el("b", {}, 名 + "：")); 牌.appendChild(document.createTextNode(x.n + "，" + rm(x.p))); });
      S.离开(function () { 控.收(); }); var 钮们 = 排.children; 钮们[2].textContent = 控.转着() ? "停下来" : "自动转"; if (选.mon) 钮们[3].textContent = 控.带着屏() ? "只看主机" : "连屏幕一起看";
    }).catch(function () { 台.textContent = ""; 台.appendChild(el("p", { class: "empty" }, "这个浏览器画不出立体图，下面看实物照片。")); });
    var 没 = 序.filter(function (k) { return 还要(选, k); });
    return [台, 牌, 排, 没.length ? el("p", { class: "card note" }, "还没选" + 没.map(function (k) { return 类名[k]; }).join("、") + "，这几样先不画，或用普通的代替。") : null,
      el("h2", {}, "实物照片"), el("div", { class: "strip" }, 有.map(function (k) { var x = 选[k]; return el("button", { class: "card-p shot", type: "button", onclick: function () { 看件(x); } }, el("span", { class: "pic" }, S.图(x)), el("span", { class: "t" }, x.n), el("span", { class: "s" }, 类名[k] + "，" + rm(x.p))); })),
      el("div", { class: "card total" }, el("p", { class: "sum" }, "总共 ", el("span", { class: "num price" }, rm(总(选)))), 成绩(选), 带走(选)),
      el("h2", {}, "看厂家的 3D 模型"), el("p", { class: "lead" }, "上面是照尺寸和颜色画的示意图，不是厂家模型。BuildCores 有很多真的模型，可是它不让别的网站把清单带进去，只能一样一样搜。按一下会先帮你复制好名字，过去贴上就行。"),
      el("div", { class: "chips" }, 有.map(function (k) { var 址 = { cpu: "CPU", mb: "Motherboard", ram: "RAM", gpu: "GPU", ssd: "Storage", psu: "PSU", case: "PCCase", cool: "CPUCooler", mon: "Monitor" }[k]; return el("a", { class: "pill", href: "https://www.buildcores.com/products/" + 址, target: "_blank", rel: "noopener", onclick: function () { if (navigator.clipboard) navigator.clipboard.writeText(选[k].n.replace(/（.*?）/g, "")).catch(function () { }); } }, 类名[k]); }))];
  }
  function 带走(选) {
    var 字 = 清单字(选), 链 = location.origin + location.pathname + "#/buy/diy/=" + 序.map(function (k) { return 选[k] ? 选[k].id : ""; }).join(".") + "." + (选.数 || 1);
    return el("div", { class: "watch" }, el("button", { class: "go", type: "button", onclick: function (e) { var b = e.target; (navigator.clipboard ? navigator.clipboard.writeText(字 + "\n" + 链) : Promise.reject()).then(function () { b.textContent = "复制好了"; }, function () { window.prompt("长按复制", 字.replace(/\n/g, "；") + " " + 链); }); } }, "复制清单"),
      el("a", { class: "go", href: "https://wa.me/?text=" + encodeURIComponent(字 + "\n" + 链), target: "_blank", rel: "noopener" }, "WhatsApp 给店家"));
  }
  function 成绩(选) {
    var c = 选.cpu, g = 选.gpu, f = g && P.gpu[g.g] ? [0, 1, 2].map(function (i) { return Math.round(帧(g, c && c.g, i)); }) : null;
    return f ? el("p", {}, "打大作（最高画质，平均）：1080p 约 " + f[0] + " 帧，2K 约 " + f[1] + " 帧，4K 约 " + f[2] + " 帧。") : null;
  }
  function 组装页(三) {
    if (三 && 三.charAt(0) === "=") {      // 别人分享的清单
      var a = 三.slice(1).split("."), 收 = { 数: +a[9] === 2 ? 2 : 1 }; 序.forEach(function (k, i) { if (号[a[i]]) 收[k] = 号[a[i]]; }); 存选(收); history.replaceState(null, "", "#/buy/diy"); 三 = "";
    }
    var 选 = 读选();
    if (三 === "look") return 成品页(预看 || 选); 预看 = null;
    if (类[三]) return 挑页(选, 三);
    var 错 = 冲突(选), 警 = 提醒(选), 缺 = 序.filter(function (k) { return 还要(选, k); }), 有 = 序.some(function (k) { return 选[k]; });
    var 下 = 下一样(选, "");
    return [el("a", { class: "btn main start", href: "#/buy/diy/" + (下 || "cpu") }, !有 ? "开始挑" : 下 ? "继续挑" + 类名[下] : "都挑好了，想改就点下面"),
      el("ol", { class: "list" }, 序.map(function (k) {
        var x = 选[k], 去 = function () { location.hash = "#/buy/diy/" + k; };
        if (!x) return el("li", {}, el("button", { class: "row empty-slot", type: "button", onclick: 去 }, el("span", { class: "plus" }, "+"), el("span", { class: "mid" }, el("span", { class: "name" }, "选" + 类名[k]), 可不要[k] ? el("span", { class: "meta" }, k === "mon" ? "有屏幕就不用" : k === "gpu" ? "不打游戏可以不要" : "有些处理器会送") : null)));
        return el("li", {}, el("div", { class: "slot" }, el("div", { class: "slot-h" }, el("span", { class: "slot-n" }, 类名[k])), 行(x, null, k === "ram" ? 选.数 : 1, 去),
          el("div", { class: "watch in" }, el("button", { class: "go", type: "button", onclick: 去 }, "换一个"), k === "ram" && x.kit < 2 ? el("button", { class: "go", type: "button", onclick: function () { 选.数 = 选.数 > 1 ? 1 : 2; 存选(选); S.画(); } }, 选.数 > 1 ? "改成一条" : "买两条") : null,
            el("a", { class: "go", href: S.外(x.u), target: "_blank", rel: "noopener" }, "去店里买"), el("button", { class: "go", type: "button", "aria-label": "拿掉" + 类名[k], onclick: function () { delete 选[k]; 存选(选); S.画(); } }, "拿掉"))));
      })),
      el("div", { class: "card total" }, el("p", { class: "sum" }, "总共 ", el("span", { class: "num price" }, rm(总(选)))), 成绩(选),
        选.cpu ? el("p", {}, "建议电源：" + 要多少瓦(选) + "W 以上") : null, 错.length ? el("p", { class: "bad" }, "有装不上的地方：" + 错.join("；") + "。点「换一个」换掉其中一样。") : null, 有 && 缺.length ? el("p", {}, "还差：" + 缺.map(function (k) { return 类名[k]; }).join("、")) : 有 && !错.length ? el("p", {}, "这套装得起来。") : null,
        看钮(选), 有 ? 带走(选) : null, 有 ? el("div", { class: "watch" }, el("button", { class: "go", type: "button", onclick: function () { if (window.confirm("全部拿掉，重新来过？")) { 存.set(仓(), "{}"); S.画(); } } }, "全部清掉")) : null),
      警.length ? el("div", { class: "card note" }, 警.map(function (t) { return el("p", {}, t); })) : null,
      null];
  }
  function 下一样(选, 从) {      // 从这一样往后找还没挑的；处理器没核显才催显卡，没送风扇才催散热
    var 起 = 从 ? 序.indexOf(从) + 1 : 0, 要 = function (k) { return 还要(选, k); };
    return 序.slice(起).filter(要)[0] || 序.filter(要)[0] || "";
  }
  var 看装不上 = false;
  function 挑页(选, k) {
    var L = 类[k].filter(function (x) { return !x.so; }).sort(k === "gpu" ? function (a, b) { return (b.f ? 1 : 0) - (a.f ? 1 : 0) || a.p - b.p; } : 便宜), 好 = [], 坏 = [];
    L.forEach(function (x) { var w = 不合(选, x); (w ? 坏 : 好).push([x, w]); });
    var 态 = { q: "" }, 盒 = el("div"), 数 = el("p", { class: "lead", role: "status" }), 能 = 好.map(function (a) { return a[0]; }), 排 = 牌排(k, 能);
    function 重画() {
      var q = 态.q.toLowerCase().split(/\s+/).filter(Boolean), M = (看装不上 ? 好.concat(坏) : 好).filter(function (a) { if (选牌[k] && a[0].br !== 选牌[k]) return false; var 字 = (a[0].n + " " + 标(a[0]).join(" ")).toLowerCase(); return q.every(function (w) { return 字.indexOf(w) >= 0; }); });
      数.textContent = (选牌[k] ? 选牌[k] + " " : "") + "装得上的有 " + M.filter(function (a) { return !a[1]; }).length + " 件" + (坏.length ? 看装不上 ? "，下面写红字的点了会把装不上的那样拿掉" : "（另外 " + 坏.length + " 件跟你选好的装不上，收起来了）" : ""); 盒.textContent = "";
      盒.appendChild(列(M, function (a) { return 行(a[0], a[1] ? el("span", { class: "bad" }, a[1]) : 选[k] === a[0] ? el("span", { class: "tag good" }, "现在选的") : null, 1, function () {
        var 掉 = 换上(选, a[0]); 存选(选); S.说(掉.length ? "换好了。" + 掉.join("、") + "装不上，拿掉了，再挑一次" : 类名[k] + "选好了，共 " + rm(总(选))); var 下 = 下一样(选, k); location.hash = "#/buy/diy" + (下 ? "/" + 下 : "");
      }); }, 20));
    }
    重画();
    var 步 = 序.indexOf(k) + 1, 跳 = 下一样(选, k);
    return [el("div", { class: "steps", role: "group", "aria-label": "第 " + 步 + " 步" }, 序.map(function (c) { return el("a", { href: "#/buy/diy/" + c, "aria-label": 类名[c] + (选[c] ? "，选好了" : ""), "aria-current": c === k ? "step" : null, class: 选[c] ? "done" : "" }); })),
      el("div", { class: "row-h" }, el("h2", {}, "选" + 类名[k]), el("a", { href: "#/buy/diy" + (跳 && 跳 !== k ? "/" + 跳 : "") }, 可不要[k] ? "不用，下一样" : "先跳过")),
      el("p", { class: "lead" }, "点一下就选它。" + (k === "gpu" ? "帧数是 1080p 最高画质，多款大作平均。" : "") + (总(选) ? "目前共 " + rm(总(选)) : "")),
      排,
      el("div", { class: "tools" }, el("input", { type: "search", placeholder: "找" + 类名[k], "aria-label": "找" + 类名[k], oninput: function (e) { 态.q = e.target.value; 重画(); } }),
        坏.length ? el("button", { class: "pill", type: "button", "aria-pressed": 看装不上, onclick: function (e) { 看装不上 = !看装不上; e.target.setAttribute("aria-pressed", 看装不上); 重画(); } }, "装不上的也看") : null), 数, 盒];
  }

  /* ---------- 帮我配 ---------- */
  var 字数 = { 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  function 中文数(s) {      // 四千五 → 4500，一万二 → 12000
    var v = function (c) { return c in 字数 ? 字数[c] : c === "十" ? 10 : /^十[一二三四五六七八九]$/.test(c) ? 10 + 字数[c.charAt(1)] : parseFloat(c) || 0; };
    var m = /([一二两三四五六七八九十\d.]+)万(?:零?([一二两三四五六七八九\d])百|([一二两三四五六七八九\d]))?/.exec(s);      // 一万五百＝10500，一万五＝15000
    if (m) return v(m[1]) * 1e4 + (m[2] ? v(m[2]) * 100 : m[3] ? v(m[3]) * 1e3 : 0);
    m = /([一二两三四五六七八九\d.]+)千([一二两三四五六七八九\d])?/.exec(s); if (m) return v(m[1]) * 1e3 + (m[2] ? v(m[2]) * 100 : 0);
    m = /([一二两三四五六七八九])百/.exec(s); return m ? v(m[1]) * 100 : 0;
  }
  function 听懂(s) {
    var o = {}, t = " " + s.toLowerCase().replace(/，|。|、/g, " ") + " ", m;
    var 干净 = t.replace(/(rtx|rx|gtx)\s*\d{4}\s*(ti|xt|gre)?/g, " ").replace(/\b\d{3,4}\s*(p|hz|帧|x\s*\d+)/g, " ").replace(/\d+\s*(gb|tb|g|寸|吋|帧)\b/g, " ").replace(/(i[3579]|r[3579])[- ]?\d+\w*/g, " ");
    if ((m = /rm\s*([\d,]{3,7})(?![\d]*k)/.exec(干净)) || (m = /(?:预算|budget)[^\d]{0,4}([\d,]{3,7})\b/.exec(干净))) o.b = +m[1].replace(/,/g, "");
    else if ((m = /(?:rm|预算|budget)[^\d]{0,3}(\d+(?:\.\d+)?)\s*k/.exec(干净)) || (m = /(\d+(?:\.\d+)?)\s*k\s*(?:预算|块|令吉|以内|以下|左右|内|rm)/.exec(干净)) || (m = /\b([13]|[5-9]|1\d|\d\.\d)k\b/.exec(干净))) o.b = m[1] * 1000;
    else if (/[一二两三四五六七八九十\d][万千百]/.test(干净)) o.b = 中文数(干净);
    else if ((m = /\b(\d{1,2},?\d{3})\b/.exec(干净))) o.b = +m[1].replace(",", "");
    var 剩 = o.b && m ? 干净.replace(m[0], " ") : 干净;      // 说预算的那几个字拿掉，剩下的 2k、4k 才是清晰度
    o.轻 = /瓦罗兰特|无畏契约|valorant|打瓦|玩瓦|lol|英雄联盟|cs ?2|cs ?go|dota|传说对决|roblox|minecraft|我的世界|原神|genshin|fifa|星铁|永劫|堡垒|fortnite|apex/.test(t);
    o.重 = /黑神话|悟空|赛博|cyberpunk|gta|3a|大作|怪物猎人|老头环|艾尔登|elden|战地|battlefield|使命召唤|cod|荒野|starfield|光追/.test(t);
    if (/剪片|剪辑|剪影片|影片制作|设计|photoshop|premiere|达芬奇|davinci|blender|渲染|3d|画图|修图|autocad|cad|直播|obs/.test(t)) o.u = "make";
    if (/本地\s*ai|跑\s*ai|大模型|llm|stable diffusion|comfy|炼丹|ai 画图|生图|模型/.test(t)) o.u = "ai";
    if (!o.u && (o.轻 || o.重 || /游戏|打机|电竞|gaming|game|steam/.test(t))) o.u = "game";
    if (!o.u && /读书|上课|功课|作业|报告|办公|文书|word|excel|上网|追剧|看片|老人|父母|爸|妈|office|work|zoom/.test(t)) o.u = "work";
    if (/4k|uhd/.test(剩) || /2160\s*p/.test(t)) o.r = 2; else if (/2k|qhd/.test(剩) || /1440\s*p/.test(t)) o.r = 1; else if (/1080|fhd/.test(t)) o.r = 0;
    if (/(有|已经有|不用|不要|不需要).{0,3}(屏幕|显示器|monitor)/.test(t)) o.m = false; else if (/屏幕|显示器|monitor|整套|全套|一整套/.test(t)) o.m = true;
    if (/笔记本|手提|laptop|带去|带着|携带|出门|宿舍/.test(t)) o.k = "本"; else if (/台式|桌机|desktop|组装|组一台|主机/.test(t)) o.k = "机";
    if (/wi-?fi|无线/.test(t)) o.wf = true; if (/白色|全白|白的/.test(t)) o.白 = true;
    if (/amd|ryzen|锐龙|农企/.test(t)) o.c = "A"; else if (/intel|英特尔|i[579]\b/.test(t)) o.c = "L";
    if (/nvidia|英伟达|n卡|rtx/.test(t)) o.g = "RTX"; else if (/a卡|radeon|\brx\b/.test(t)) o.g = "RX";
    if ((m = /(16|32|64)\s*g/.exec(t))) o.ram = +m[1]; if (/1\s*tb|1\s*t\b/.test(t)) o.ssd = 1000; else if (/2\s*tb|2\s*t\b/.test(t)) o.ssd = 2000;
    return o;
  }
  var 只有货 = false;
  function 规键(x) { return x.c === "ram" ? "r" + x.dd + "-" + x.gb : x.c === "gpu" ? "g" + x.g : x.c === "ssd" ? "s" + x.t + x.gb : x.c === "cpu" ? "c" + x.n : ""; }
  function 能用(x) {      // 缺货的价钱常常是几个月前的：比现在有货的同规格便宜三成以上，就不拿来配，免得配出一台买不到的价钱
    if (x.us) return false; if (!x.x) return true; if (只有货) return false; var 今 = 行情[规键(x)]; return x.c === "ram" ? !!今 && x.p >= 今 * 0.7 : !今 || x.p >= 今 * 0.7;
  }
  function 最便宜(k, f) { return (类[k] || []).filter(能用).filter(f).sort(便宜)[0]; }
  function 内存们(dd, 要) {      // 凑到这么多 GB 最便宜的办法：一条，或两条一样的
    var 好 = null; 类.ram.filter(能用).forEach(function (x) { if (x.so || x.dd !== dd) return; [1, x.kit < 2 ? 2 : 1].forEach(function (n) { if (x.gb * n >= 要 && (!好 || x.p * n < 好.x.p * 好.n)) 好 = { x: x, n: n }; }); }); return 好;
  }
  function 配(o) {
    只有货 = !!o.货; var B = o.b, 出 = null, 最少 = null, 候 = [], 屏 = null, 要 = o.ram || (o.u === "make" || o.u === "ai" ? 32 : 16), 盘 = o.ssd || 500;
    if (o.m) {
      var 清 = ["1080p", "2K", "4K"][o.r || 0], 顶 = B * 0.3;
      屏 = 类.mon.filter(能用).filter(function (x) { return x.res === 清 && x.in >= 23 && x.in <= 32 && (o.u !== "game" || x.hz >= (o.r === 2 ? 60 : 120)); }).sort(便宜)[0] || null;
      if (屏 && 屏.p > 顶 && o.r) 屏 = 最便宜("mon", function (x) { return x.res === "1080p" && x.in >= 23; });
    }
    var 剩 = B - (屏 ? 屏.p : 0), 白 = o.白 ? /white|snow|ice|白/i : null;
    var C = 类.cpu.filter(能用).filter(function (c) { return (!o.c || c.sk.charAt(0) === o.c) && c.g >= (o.u === "work" ? 20 : 40); });
    var G = {}; 类.gpu.filter(能用).forEach(function (g) { if (g.f && (!o.g || g.g.indexOf(o.g + " ") === 0) && (!G[g.g] || g.p < G[g.g].p)) G[g.g] = g; });
    var 卡 = Object.keys(G).map(function (k) { return G[k]; }); if (o.u === "work" || o.u === "make") 卡 = 卡.concat([null]);
    C.forEach(function (c) {
      var m = 最便宜("mb", function (x) { return x.sk === c.sk && (!o.wf || x.wf) && (c.w <= 165 || !/^(A520|A620|H610|H810)/.test(x.ch)); });
      if (!m) return;      // 很吃电的处理器不配最低阶主板
      卡.forEach(function (g) {
        if (!g && !c.ig) return;
        [要, 要 > 16 && !o.ram ? 16 : 0].forEach(function (GB) {
          if (!GB) return;
          var r = 内存们(m.dd, GB), s = 最便宜("ssd", function (x) { return x.t === "NVMe" && x.gb >= 盘; }) || 最便宜("ssd", function (x) { return x.gb >= 盘 && x.t !== "HDD"; }); if (!r || !s) return;
          var 选 = { cpu: c, mb: m, ram: r.x, 数: r.n, gpu: g || undefined, ssd: s };
          if (!c.fan) { 选.cool = 最便宜("cool", function (x) { return (c.sk.charAt(0) === "A" ? x.a : x.i) && x.p >= 40 * 率 && (c.w <= 160 ? x.t === "风冷" && (c.w <= 95 || !x.h || x.h >= 120) : x.tw || x.rad >= 240); }); if (!选.cool) return; }
          选.psu = 最便宜("psu", function (x) { return x.w >= Math.max(550, 要多少瓦(选)) && x.ef && !x.sfx; });
          var 箱 = function (x) { return x.p >= 60 * 率 && !不合(选, x); }; 选.case = (白 && 最便宜("case", function (x) { return 箱(x) && 白.test(x.n); })) || 最便宜("case", 箱); if (!选.psu || !选.case) return;
          var 钱 = 总(选); if (!最少 || 钱 < 总(最少)) 最少 = 选; if (钱 > 剩) return;
          var f = 帧(g, c.g, o.r || 0), 分 = o.u === "game" ? f : o.u === "ai" ? (g ? (g.vr || 0) * 12 + g.f[0] / 8 : 0) + (GB >= 32 ? 20 : 0) : o.u === "make" ? c.mt + (g ? g.f[0] / 3 : 0) + (GB >= 32 ? 14 : 0) : c.g * 0.6 + c.mt * 0.4 - 钱 / (150 * 率);
          选.分 = 分; 选.钱 = 钱; 候.push(选);
        });
      });
    });
    if (候.length) {      // 成绩差不到 3% 的，当成一样，挑便宜的
      var 顶分 = Math.max.apply(null, 候.map(function (x) { return x.分; })); 出 = 候.filter(function (x) { return x.分 >= 顶分 - Math.abs(顶分) * 0.03; }).sort(function (a, b) { return a.钱 - b.钱; })[0];
    }
    if (!出) { if (最少 && 屏) 最少.mon = 屏; return { 最少: 最少, 屏: 屏 }; }
    // 剩下的钱：先换大硬盘，再加内存，都够才换
    var 大 = 盘 < 1000 && 最便宜("ssd", function (x) { return x.t === "NVMe" && x.gb >= 1000; }); if (大 && o.u !== "work" && 总(出) - 出.ssd.p + 大.p <= 剩) 出.ssd = 大;
    var 多 = 要 < 32 && o.u !== "work" && 内存们(出.mb.dd, 32); if (多 && 总(出) - 出.ram.p * 出.数 + 多.x.p * 多.n <= 剩) { 出.ram = 多.x; 出.数 = 多.n; }
    if (屏) 出.mon = 屏; return { 选: 出, 屏: 屏 };
  }
  function 处理器分(s) { var m = /(\d{4,5}\w*|\d{3}\w?)/.exec((s || "").replace(/^(R|C|CU|i)\d-?/, "")), k = m && m[1].toUpperCase(); return k ? (P.cpu[k] || P.cpu[k.replace(/F$/, "")] || P.cpu[k + "K"] || [0])[0] : 0; }
  function 现成(o) {
    if (区 !== "MY") return [];
    var L = S.pc().filter(function (x) { return !x.x && !x.pre && x.k === "机" && x.p <= o.b && !/workstation|agentx/i.test(x.n); });
    if (o.u === "work") return L.filter(function (x) { return !x.gpu && x.ram >= 16 && x.ssd >= 500 && !/3\d{3}[GU]/i.test(x.cpu); }).sort(便宜).slice(0, 3);
    var 显存 = { "RTX 5090": 32, "RTX 5080": 16, "RTX 5070 Ti": 16, "RTX 5070": 12, "RX 9070 XT": 16, "RX 9070": 16, "RX 9070 GRE": 12, "RTX 5060 Ti 16GB": 16, "RX 9060 XT 16GB": 16, "RTX 3060": 12 };
    return L.map(function (x) { return [x, 帧(x.gpu, 处理器分(x.cpu) || 60, o.r || 0)]; }).filter(function (a) { return a[1] && (!o.g || a[0].gpu.indexOf(o.g + " ") === 0); }).sort(function (a, b) {
      var 分 = function (z) { return o.u === "ai" ? (显存[z[0].gpu] || 8) * 12 + z[1] / 8 : Math.round(z[1]); }; return 分(b) - 分(a) || a[0].p - b[0].p;
    }).slice(0, 3).map(function (a) { a[0].帧 = Math.round(a[1]); return a[0]; });
  }
  var 本档 = ["RTX 3050", "RTX 4050", "RTX 5050", "RTX 4060", "RTX 5060", "RTX 4070", "RTX 5070", "RTX 5070 Ti", "RTX 5080", "RTX 5090"];
  function 笔记本(o) {
    if (区 !== "MY") return [];
    var L = S.pc().filter(function (x) { return !x.x && x.k === "本" && x.p <= o.b && (x.ram >= 16 || x["起"]); });
    if (o.u === "work") return L.filter(function (x) { return !x.gpu && (x.ssd >= 500 || x["起"]) && !/^(N\d|R[357]-?3\d{3}U|Celeron|Athlon)/i.test(x.cpu || ""); }).sort(便宜).slice(0, 3);
    return L.filter(function (x) { return 本档.indexOf(x.gpu) >= 0; }).sort(function (a, b) { return 本档.indexOf(b.gpu) - 本档.indexOf(a.gpu) || a.p - b.p; }).slice(0, 3);
  }
  var 用途 = [["game", "打游戏"], ["work", "读书办公"], ["make", "剪片设计"], ["ai", "跑本地 AI"]];
  function 说一遍(o) {
    return ["预算 " + rm(o.b), (用途.filter(function (u) { return u[0] === o.u; })[0] || ["", ""])[1] + (o.重 ? "（大作）" : o.轻 ? "（网游）" : ""), o.u === "game" ? 档名[o.r || 0] : "", o.m ? "要连屏幕" : "", o.k === "本" ? "想要笔记本" : o.k === "机" ? "台式机" : "", o.c === "A" ? "用 AMD" : o.c === "L" ? "用 Intel" : "", o.g ? (o.g === "RTX" ? "用 N 卡" : "用 A 卡") : "", o.wf ? "要 Wi-Fi" : "", o.白 ? "机箱要白色" : "", o.ram ? o.ram + "GB 内存" : "", o.ssd ? 量(o.ssd) + " 硬盘" : ""].filter(Boolean).join(" · ");
  }
  function 选钮(说, 键, 项) {
    return el("div", { class: "field" }, el("span", { class: "label" }, 说), el("div", { class: "seg", role: "group", "aria-label": 说 }, 项.map(function (x) { return el("button", { class: "pill", type: "button", "aria-pressed": 单[键] === x[0], onclick: function () { 单[键] = x[0]; S.画(); } }, x[1]); })));
  }
  function 帮配页() {
    var 语 = window.SpeechRecognition || window.webkitSpeechRecognition;
    var 话 = el("textarea", { rows: "3", "aria-label": "说说你要什么", placeholder: "例：" + (区 === "MY" ? "四千块" : 整(4000 * 率)) + "，平时打瓦，偶尔玩黑神话，要连屏幕", oninput: function (e) { 句 = e.target.value; } }); 话.value = 句;
    function 听() {
      var r = new 语(); r.lang = "zh-CN"; r.onresult = function (e) { 话.value = 句 = (句 ? 句 + " " : "") + e.results[0][0].transcript; }; r.onerror = function () { 话.placeholder = "没听到，用打字的也可以"; }; r.start();
    }
    function 跑() {
      var b = +钱.value || 0; if (b) 单.b = b; 单.动过 = 1;
      if (句.trim()) { var o = 听懂(句), 旧 = { 动过: 1, b: 单.b, u: 单.u, r: 单.r, m: 单.m, k: 单.k, 货: 单.货 }; 单 = 旧; Object.keys(o).forEach(function (k) { if (o[k] !== undefined && o[k] !== false || k === "m") 单[k] = o[k]; }); 懂了 = 说一遍(单); } else 懂了 = "";
      句 = ""; 出过 = true; S.画(); var 果 = document.getElementById("result"); if (果) 果.scrollIntoView();
    }
    var 钱 = el("input", { type: "number", inputmode: "numeric", min: "100", step: "any", "aria-label": "预算", onchange: function (e) { if (+e.target.value) { 单.b = +e.target.value; 单.动过 = 1; if (出过) S.画(); } } }); 钱.value = 单.b;
    var 页 = [
      el("div", { class: "card" }, el("label", { class: "label", for: "say" }, "说说你要什么"), (话.id = "say", 话), el("div", { class: "watch" }, 语 ? el("button", { class: "go", type: "button", onclick: 听 }, "用讲的") : null, el("button", { class: "pill big", type: "button", onclick: 跑 }, "帮我配"))),
      el("div", { class: "card" }, el("div", { class: "field" }, el("span", { class: "label" }, "预算（" + 币[0].trim() + "）"), el("div", { class: "tools" }, 钱, [2500, 3500, 5000, 7000, 10000].map(function (n) { return 整(n * 率); }).map(function (n) { return el("button", { class: "pill", type: "button", "aria-pressed": 单.b === n, onclick: function () { 单.b = n; 单.动过 = 1; 出过 = true; 懂了 = ""; S.画(); } }, n.toLocaleString("en")); }))),
        选钮("主要做什么", "u", 用途), 单.u === "game" ? 选钮("屏幕清晰度", "r", [[0, "1080p"], [1, "2K"], [2, "4K"]]) : null, 选钮("屏幕要不要一起买", "m", [[false, "有屏幕了"], [true, "一起买"]]), 选钮("想看哪种", "k", [["", "都比较"], ["机", "台式机"], ["本", "笔记本"]]), 选钮("缺货的配件", "货", [[false, "也拿来配"], [true, "只要有货的"]]),
        el("button", { class: "pill big", type: "button", onclick: 跑 }, "开始配"))];
    return 出过 ? 页.concat(结果()) : 页;
  }
  function 结果() {
    var o = 单, 出 = [el("h2", { id: "result" }, "结果")]; if (懂了) 出.push(el("p", { class: "lead" }, "我听到的是：" + 懂了 + "。不对的话，在上面改选项。"));
    var A = o.k === "本" ? {} : 配(o), 选 = A.选, M = o.k === "本" ? [] : 现成({ b: o.b - (A.屏 ? A.屏.p : 0), u: o.u, r: o.r, g: o.g }), N = o.k === "机" ? [] : 笔记本(o), f = 选 && 选.gpu ? Math.round(帧(选.gpu, 选.cpu.g, o.r || 0)) : 0;
    // 一句话结论
    var 本钱 = 选 ? 总(选) - (选.mon ? 选.mon.p : 0) : 0, 判 = "";
    if (o.k !== "本") {
      if (o.u === "work") 判 = M[0] && (!选 || M[0].p <= 本钱) ? "读书办公买现成的比较划算：" + M[0].n + " 只要 " + rm(M[0].p) + (选 ? "，自己组要 " + rm(本钱) : "") + "。" : 选 ? "自己组比较划算，要 " + rm(本钱) + "。" : "";
      else if (o.u === "game" && M[0] && 选) 判 = M[0].帧 > f * 1.03 || (M[0].帧 >= f * 0.97 && M[0].p < 本钱) ? "这个预算买现成的比较值：" + M[0].n + "（约 " + M[0].帧 + " 帧，" + rm(M[0].p) + "），自己组同样的钱约 " + f + " 帧。现在内存零买很贵，整机反而便宜。" : "这个预算自己组比较值：约 " + f + " 帧，最强的现成整机约 " + M[0].帧 + " 帧。";
      else if (M[0] && !选) 判 = "这个预算零买配件组不起来，买现成的可以：" + M[0].n + "，" + rm(M[0].p) + "。";
      if (o.u === "game" && o.轻 && !o.重) 判 += "只打网游的话，RTX 5050 这一级就很够了，不用买到最贵。";
    }
    if (判) 出.push(el("div", { class: "card verdict" }, el("p", {}, 判)));
    if (o.k !== "本") {
      出.push(el("h2", {}, "自己组"));
      if (选) {
        出.push(el("p", { class: "lead" }, "互相装得上，剩 " + rm(o.b - 总(选)) + "。" + (序.some(function (k) { return 选[k] && 选[k].x; }) ? "写着缺货的，买之前先问店家。" : "")), el("ol", { class: "list" }, 序.filter(function (k) { return 选[k]; }).map(function (k) { return el("li", {}, el("div", { class: "slot" }, el("div", { class: "slot-h" }, el("span", { class: "slot-n" }, 类名[k])), 行(选[k], null, k === "ram" ? 选.数 : 1, function () { 看件(选[k]); }))); })));
        var 警 = 提醒(选); 出.push(el("div", { class: "card total" }, el("p", { class: "sum" }, "总共 ", el("span", { class: "num price" }, rm(总(选)))), 成绩(选), o.u === "ai" && 选.gpu && 选.gpu.vr ? el("p", {}, 选.gpu.vr + "GB 显存，大约跑得动 " + Math.round(选.gpu.vr * 0.85 / 0.6) + "B 参数以内的模型（Q4 压缩）。") : null, 看钮(选, true), 带走(选), el("div", { class: "watch" }, el("button", { class: "go free", type: "button", onclick: function () { 存选(选); location.hash = "#/buy/diy"; } }, "拿去自己改"))));
        if (警.length) 出.push(el("div", { class: "card note" }, 警.map(function (t) { return el("p", {}, t); })));
      } else 出.push(el("p", { class: "card note" }, A.最少 ? "这个预算零买配件组不起来，最少要 " + rm(总(A.最少)) + "。先看下面现成的，或者把预算加上去。" : "这些条件凑不成一台，先看下面现成的。"));
      if (区 === "MY") 出.push(el("h2", {}, "现成整机"), M.length ? 列(M, function (x) { return S.电脑行(x, x.帧 && o.u !== "work" ? "约 " + x.帧 + " 帧（" + 档名[o.r || 0] + "）" : "16GB＋512GB 起里最便宜"); }, 6) : el("p", { class: "empty" }, "这个预算没有合适的整机。"));
      if (A.屏) 出.push(el("p", { class: "lead" }, "整机的预算已经先扣掉屏幕的 " + rm(A.屏.p) + "。"));
    }
    if (o.k !== "机" && 区 === "MY") 出.push(el("h2", {}, "笔记本"), N.length ? 列(N, function (x) { return S.电脑行(x, x.gpu ? x.gpu : ""); }, 6) : el("p", { class: "empty" }, "这个预算没有合适的笔记本。"), o.u !== "work" && N.length ? el("p", { class: "lead" }, "笔记本的显卡同名但比台式的弱两三成，好处是带得走、连屏幕一起。") : null);
    return 出;
  }
  function 进(f, 头) { return function (三) { var 我 = S.位().c; 装(我 !== "MY" && window.D["parts_" + 我] ? 我 : "MY"); var L = f(三); return 头 && !(三 && (类[三] || 三 === "look") && f === 组装页) ? 地头().concat(L) : L; }; }
  装("MY");
  window.拾星组装 = { pick: 进(帮配页, 1), diy: 进(组装页, 1), parts: 进(配件页, 1), 听懂: 听懂, 配: 配, 不合: 不合, 现成: 现成 };
})();
