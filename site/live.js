/* 拾星 · 天灾和金价。地震直接问美国地质局，金价直接问 gold-api.com，打开就是最新的；
   水位、撤离中心、警报一小时更新一次。你在哪里只在手机里比对，不会传出去。 */
(function () {
  "use strict";
  var S = window.拾星, el = S.el, 段 = S.段, 注 = S.注, 外 = S.外, 存 = S.存, 照 = S.照, 说 = S.说, 要 = S.要, 站排 = S.站排, 多久前 = S.多久前, E = encodeURIComponent, 图标 = S.图标, svg = S.svg;
  var 等 = function () { return [el("p", { class: "empty" }, "正在读…")]; };
  var NS = "http://www.w3.org/2000/svg";
  function sv(t, a, 子) { var e = document.createElementNS(NS, t), k; for (k in a || {}) if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), a[k]); else if (a[k] !== null && a[k] !== undefined) e.setAttribute(k, a[k]); (子 || []).forEach(function (c) { if (c) e.appendChild(c); }); return e; }

  /* ================= 天灾 ================= */
  var 州英 = { "Kuala Lumpur": "吉隆坡", "Johor": "柔佛", "Selangor": "雪兰莪", "Perak": "霹雳", "Melaka": "马六甲", "Penang": "槟城", "Pulau Pinang": "槟城", "Sabah": "沙巴", "Sarawak": "砂拉越", "Kedah": "吉打", "Perlis": "玻璃市", "Kelantan": "吉兰丹", "Terengganu": "登嘉楼", "Pahang": "彭亨", "Negeri Sembilan": "森美兰", "Putrajaya": "布城", "Labuan": "纳闽" };
  var 种序 = ["水灾", "地震", "海啸", "火灾", "风暴", "山崩", "火山", "旱灾"], 种码 = { "水灾": "fl", "地震": "eq", "海啸": "st", "火灾": "fi", "风暴": "st", "山崩": "ls", "火山": "vo", "旱灾": "dr" };
  var 态 = { 种: "", 图: "", }, 震 = null, 震时 = 0, 震坏 = false;
  function 我州() { var p = S.位(); return p.c === "MY" ? 州英[p.s] || "" : ""; }
  var 码们 = "AF AL DZ AD AO AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RO RU RW WS ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VE VN YE ZM ZW HK MO GL NC PF GU AS MP TF".split(" ");
  var 美州 = /^(Alabama|Alaska|Arizona|Arkansas|California|CA|Colorado|Connecticut|Delaware|Florida|Georgia \(US\)|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|NV|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming)$/;
  var 名码 = null, 名序 = null;
  function 找国(地) {      // 「40 km E of Yakutat, Alaska」→ US
    if (!名码) { 名码 = { "burma (myanmar)": "MM", "turkey": "TR", "democratic republic of the congo": "CD", "east timor": "TL", "timor leste": "TL", "micronesia": "FM", "south korea": "KR", "north korea": "KP", "czech republic": "CZ", "ivory coast": "CI", "mx": "MX", "solomon islands": "SB", "marshall islands": "MH", "northern mariana islands": "MP", "falkland islands": "FK", "south georgia and the south sandwich islands": "GS", "puerto rico": "PR", "u.s. virgin islands": "US", "new caledonia": "NC", "hawaii": "US", "alaska": "US", "aleutian islands": "US", "kuril islands": "RU", "kamchatka": "RU", "sumatra": "ID", "java": "ID", "banda sea": "ID", "molucca sea": "ID", "flores": "ID", "mindanao": "PH", "luzon": "PH", "honshu": "JP", "hokkaido": "JP", "kyushu": "JP", "izu islands": "JP", "bonin islands": "JP", "ryukyu islands": "JP", "crete": "GR", "sicily": "IT", "xinjiang": "CN", "sichuan": "CN", "xizang": "CN", "tibet": "CN" }; 码们.forEach(function (c) { 名码[S.英国名(c).toLowerCase()] = c; }); }
    var 尾 = 地.split(",").pop().trim(); if (美州.test(尾)) return "US"; var k = 尾.toLowerCase().replace(/ region$| border region$/, "").replace(/^(off the (east |west |north |south )?coast of |near the coast of |south of |north of |east of |west of |southeast of |southwest of |northeast of |northwest of |the )+/, "");
    if (名码[k]) return 名码[k]; if (/south georgia|south sandwich|mid-atlantic|ridge|rise$/.test(k)) return ""; if (!名序) 名序 = Object.keys(名码).filter(function (n) { return n.length > 3; }).sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < 名序.length; i++) if (new RegExp("(^|[^a-z])" + 名序[i].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-z])").test(k)) return 名码[名序[i]]; return "";
  }
  var 向 = { N: "北", S: "南", E: "东", W: "西", NE: "东北", NW: "西北", SE: "东南", SW: "西南", NNE: "北偏东", ENE: "东偏北", ESE: "东偏南", SSE: "南偏东", SSW: "南偏西", WSW: "西偏南", WNW: "西偏北", NNW: "北偏西" };
  function 地字(p) { var m = /^(\d+) km (\w+) of (.+)$/.exec(p); return m && 向[m[2]] ? m[3] + " 的" + 向[m[2]] + "边 " + m[1] + " 公里" : p; }
  function 读震() {
    if (Date.now() - 震时 < 9e4) return; 震时 = Date.now();
    Promise.all(["2.5_day", "4.5_week"].map(function (f) { return fetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/" + f + ".geojson").then(function (r) { return r.json(); }); })).then(function (R) {
      var 见 = {}, L = []; R.forEach(function (d) { d.features.forEach(function (f) { if (见[f.id]) return; 见[f.id] = 1; var p = f.properties || {}, g = f.geometry && f.geometry.coordinates; if (!g || typeof p.mag !== "number" || p.type && p.type !== "earthquake") return; L.push({ 种: "地震", 国: 找国(p.place || ""), 州: "", 名: 地字(p.place || ""), 震: p.mag, 深: Math.round(g[2]), 时: p.time / 1000, 级: p.mag >= 7 ? 3 : p.mag >= 6 || p.alert === "orange" || p.alert === "red" ? 2 : p.mag >= 5 ? 1 : 0, la: g[1], lo: g[0], 网: p.url, 啸: p.tsunami }); }); });
      震 = L.sort(function (a, b) { return b.时 - a.时; }); 震坏 = false; if (/^#\/disaster/.test(location.hash)) S.重画();
    }).catch(function () { if (!震) { 震坏 = true; if (/^#\/disaster/.test(location.hash)) S.重画(); } });
  }
  function 收(D) {      // 全部变成同一种样子：种、国、州、名、细、时、级、座标
    var L = [];
    (D.旧 ? [] : (D.water || {}).L || []).forEach(function (x) { var 线 = [0, x[5], x[6], x[7]][x[3]]; L.push({ 种: "水灾", 水: 1, 国: "MY", 州: x[2], 名: x[0].replace(/^Sg\.? /, "Sungai ").replace(/\s*\((F\d?|N|RHN|[A-Z]{1,3}\d?)\)$/, "") + "（" + x[1] + "）", 细: "水位 " + x[4].toFixed(2) + " 米，超过" + ["", "警戒", "警告", "危险"][x[3]] + "线 " + (x[4] - 线).toFixed(2) + " 米", 时: x[8], 级: x[3], la: x[9], lo: x[10], 网: "https://publicinfobanjir.water.gov.my/" }); });
    (D.撤旧 ? [] : D.pps || []).forEach(function (x) { L.push({ 种: x[3] === "火灾" ? "火灾" : x[3] === "水灾" ? "水灾" : 种码[x[3]] ? x[3] : "水灾", 撤: 1, 国: "MY", 州: x[2], 名: x[0] + "（" + x[1] + "）", 细: x[3] + "撤离中心，现在有 " + x[4] + " 人、" + x[5] + " 家", 级: x[4] >= 100 ? 3 : 2, la: x[6], lo: x[7], 网: "https://infobencanajkmv2.jkm.gov.my/landing/", 时: 0 }); });
    (D.球 || []).forEach(function (x) { if (x[6] < Date.now() / 1000 - 4 * 86400 && x[0] !== "旱灾") return; L.push({ 种: x[0], 国: x[0] === "旱灾" ? "" : x[2], 州: "", 球: 1, 名: x[0] === "风暴" ? "气旋 " + x[3] : x[0] === "火山" ? "火山 " + x[3] : x[0] === "海啸" ? "海啸消息 " + x[3] : x[0] === "旱灾" ? (旱名(x[3]) + "大范围旱灾") : x[0] === "火灾" ? "山火" : "水灾", 细: x[0] === "旱灾" ? "大约 " + Math.round(x[4] / 1e4).toLocaleString("en") + " 万平方公里的农地受影响" : x[0] === "风暴" && x[4] ? "最大风速每小时 " + x[4] + " 公里" : x[0] === "火灾" ? "烧了大约 " + x[4].toLocaleString("en") + " 公顷" : "", 量: x[4], 时: x[6], 始: x[5], 级: x[1] ? x[1] + 1 : 0, la: x[7], lo: x[8], 网: x[9] }); });
    var p = S.位(); (震 || []).forEach(function (x) { if (x.震 >= 4.5 || x.国 === p.c || p.la && S.远近(p.la, p.lo, x.la, x.lo) < 1200) L.push(x); });
    return L;
  }
  function 旱名(s) { return s.split(/,\s*/).map(function (a) { return { "Central America": "中美洲", "East Africa": "东非", "Central Sahel": "萨赫勒中部", "Northern South America": "南美洲北部", "Panama Isthmus": "巴拿马地峡", "South-East Asia": "东南亚", "Southern Africa": "非洲南部", "Middle East": "中东", "Central Asia": "中亚", "Europe": "欧洲", "Eastern Europe": "东欧", "Western Europe": "西欧", "Australia": "澳洲", "North America": "北美洲", "South America": "南美洲", "India": "印度", "China": "中国", "West Africa": "西非", "North Africa": "北非" }[a.trim()] || a.trim(); }).join("、"); }
  function 签(种, 字) { return el("span", { class: "dz " + 种码[种] }, 字 || 种); }
  function 灾行(x) {
    return el("a", { class: "row", href: 外(x.网), target: "_blank", rel: "noopener" }, x.震 ? el("span", { class: "mag m" + Math.min(3, x.级) }, x.震.toFixed(1)) : el("span", { class: "lv l" + x.级 }, x.撤 ? "撤离" : ["注意", "警戒", "警告", "危险"][x.级]),
      el("span", { class: "mid" }, el("span", { class: "name" }, x.种 === "地震" ? x.名 : x.名), x.细 ? el("span", { class: "desc" }, x.细) : null, el("span", { class: "meta" }, 签(x.种), x.震 ? el("span", {}, "深 " + x.深 + " 公里") : null, x.时 ? el("span", {}, x.球 ? "资料到" + 多久前(x.时).replace("刚刚", "今天") : 多久前(x.时)) : null, x.啸 && x.震 >= 6.5 ? el("span", { class: "tag warn" }, "震在海里，留意官方海啸通知") : null, 我距(x))));
  }
  function 我距(x) { var p = S.位(); if (!p.la || !x.la) return null; var d = S.远近(p.la, p.lo, x.la, x.lo); return d < 1500 ? el("span", {}, "离你 " + Math.round(d) + " 公里") : null; }
  function 闻行(a) { var r = el("a", { class: "row", href: 外(a[1]), target: "_blank", rel: "noopener" }, el("span", { class: "mid" }, el("span", { class: "news" }, a[6] || a[0]), a[6] ? el("span", { class: "orig2" }, a[0]) : null, el("span", { class: "meta" }, 签(a[4]), el("span", {}, a[3]), el("span", {}, 多久前(a[2])))), a[7] ? 照(a[7], "nimg s") : null); return r; }
  function 收起(L, 画, 几, 类) { var ol = el("ol", { class: "list" }), n = 0, b = el("button", { class: "more slim", type: "button", onclick: function () { 加(200); } }); function 加(k) { L.slice(n, n + k).forEach(function (x) { ol.appendChild(el("li", {}, 画(x))); }); n += k; b.textContent = "还有 " + (L.length - n) + " 条"; b.style.display = n >= L.length ? "none" : ""; } 加(几); return el("div", { class: 类 || null }, ol, b); }

  /* ---------- 地图：哪里有事就点在哪里 ---------- */
  var 景 = { pm: [99.45, -6.95, 5.5, 5.85], em: [109.3, -7.6, 10.3, 7], a: [90, -27, 58, 39], w: [-172, -74, 356, 132] };
  function 地图(L) {
    var M = window.D.map; if (!M) return null; var 哪 = 态.图 || (S.位().c === "MY" ? /沙巴|砂拉越|纳闽/.test(我州()) ? "em" : "pm" : /^(SG|ID|TH|PH|VN|TW|HK|BN|KH|LA|MM|CN|MO)$/.test(S.位().c) ? "a" : "w"), v = 景[哪], 单 = v[2] / 100, p = S.位(), 子 = [];
    子.push(sv("rect", { x: v[0] - 5, y: v[1] - 5, width: v[2] + 10, height: v[3] + 10, class: "sea" })); 子.push(sv("path", { d: 哪 === "w" ? M.w : M.a, class: "land", "stroke-width": 单 * .12 })); if (哪 !== "w") 子.push(sv("path", { d: M.b, class: "bord", "stroke-width": 单 * .2 }));
    if (哪 !== "w") Object.keys(M.my).forEach(function (k) {
      var 级 = 0; L.forEach(function (x) { if (x.州 === k && x.级 > 级) 级 = x.级; }); var s = sv("path", { d: M.my[k][0], class: "st s" + 级 + (k === 我州() ? " me" : ""), "stroke-width": 单 * (k === 我州() ? .5 : .14), tabindex: /m$/.test(哪) ? 0 : null, role: "button", "aria-label": k, onclick: function () { 去州(k); } }); 子.push(s);
    });
    if (/m$/.test(哪)) Object.keys(M.my).forEach(function (k) { if (/吉隆坡|布城|纳闽/.test(k)) return; var t = sv("text", { x: M.my[k][1], y: -M.my[k][2], class: "sn", "font-size": 单 * 3.9, "text-anchor": "middle" }); t.textContent = k; 子.push(t); });
    L.slice().sort(function (a, b) { return a.级 - b.级; }).forEach(function (x) {
      if (!x.la && !x.lo) return; if (x.lo < v[0] || x.lo > v[0] + v[2] || -x.la < v[1] || -x.la > v[1] + v[3]) return; if (x.种 === "旱灾") return;
      var r = 单 * (x.震 ? .5 + Math.max(0, x.震 - 3) * .42 : x.球 && x.种 === "火灾" ? .42 : .75 + x.级 * .22), c = sv("circle", { cx: x.lo, cy: -x.la, r: r, class: "pin " + 种码[x.种], "stroke-width": 单 * .15, onclick: function (e) { e.stopPropagation(); 详(x); } }), t = sv("title"); t.textContent = (x.震 ? x.震.toFixed(1) + " 级 " : "") + x.名; c.appendChild(t); 子.push(c);
    });
    if (p.la) 子.push(sv("circle", { cx: p.lo, cy: -p.la, r: 单 * .9, class: "youpin", "stroke-width": 单 * .45 }));
    return el("div", { class: "dmap" }, 段([["pm", "半岛"], ["em", "沙巴砂拉越"], ["a", "东南亚"], ["w", "全世界"]], 哪, function (k) { 态.图 = k; S.重画(); }, "看哪里"), sv("svg", { viewBox: v.join(" "), role: "img", "aria-label": "灾害地图" }, 子), el("div", { class: "dkey" }, 种序.slice(0, 7).filter(function (k) { return L.some(function (x) { return x.种 === k && (x.la || x.lo); }); }).map(function (k) { return el("span", {}, el("i", { class: 种码[k] }), k); }), p.la ? el("span", {}, el("i", { class: "you" }), "你") : null, 哪 !== "w" ? el("span", {}, "州的颜色看最严重的那一处：浅＝警戒，橙＝警告，红＝危险") : null));
  }
  var 找州 = null; function 去州(k) { if (找州) 找州(k); }
  function 详(x) { S.弹({ n: (x.震 ? x.震.toFixed(1) + " 级地震" : x.名), 无图: 1, 行: [x.震 ? x.名 : "", x.州 || (x.国 ? S.国字(x.国) : ""), x.细, x.震 ? "深 " + x.深 + " 公里" : "", x.时 && !x.球 ? 多久前(x.时) : ""], 标: [x.种], 类: "天灾", 钮: [["看原来的资料", x.网], ["Google 地图看位置", "https://www.google.com/maps?q=" + x.la + "," + x.lo]] }); }

  var 急话 = { MY: [["999", "报警、救护车、消防"], ["15999", "福利局 Talian Kasih"]], SG: [["995", "救护车、消防"], ["999", "报警"]], TW: [["119", "救护车、消防"], ["110", "报警"]], HK: [["999", "报警、救护车、消防"]], JP: [["119", "救护车、消防"], ["110", "报警"]], KR: [["119", "救护车、消防"], ["112", "报警"]], TH: [["1669", "救护车"], ["199", "消防"], ["191", "报警"]], ID: [["112", "紧急求助"]], PH: [["911", "紧急求助"]], VN: [["114", "消防"], ["115", "救护车"], ["113", "报警"]], US: [["911", "紧急求助"]], CA: [["911", "紧急求助"]], GB: [["999", "紧急求助"]], AU: [["000", "紧急求助"]], NZ: [["111", "紧急求助"]], IN: [["112", "紧急求助"]] };
  function 画灾() {
    if (!要(["d-disaster.js", "map.js"])) return [S.位条()].concat(等()); 读震(); var 钟 = setInterval(function () { if (!document.hidden) 读震(); }, 12e4); S.离开(function () { clearInterval(钟); });
    var D = window.D.disaster || {}, 水龄 = (D.water || {}).t ? (Date.now() - new Date(D.water.t.replace(" ", "T") + ":00+08:00")) / 36e5 : 99; D.旧 = 水龄 > 10; D.撤旧 = !D.pps_t || (Date.now() - new Date(D.pps_t.replace(" ", "T") + ":00+08:00")) / 36e5 > 10; var 总 = 收(D), 全 = 总.filter(function (x) { return 态.种 ? x.种 === 态.种 : x.种 !== "旱灾"; }), p = S.位(), 州 = 我州(), 闻 = D.闻 || {}, 组 = {}, 数 = {};
    function 放(国, 州, 键, x) { var k = 国 === "MY" ? "MY|" + 州 : 国 || "其他"; 组[k] = 组[k] || { 国: 国, 州: 国 === "MY" ? 州 : "", 灾: [], 闻: [] }; 组[k][键].push(x); }
    总.forEach(function (x) { 数[x.种] = (数[x.种] || 0) + 1; }); 全.forEach(function (x) { 放(x.国, x.州, "灾", x); }); Object.keys(闻).forEach(function (c) { 闻[c].forEach(function (a) { if (!态.种 || a[4] === 态.种) { 放(c, a[5], "闻", a); } }); });
    /* 你那边现在怎样 */
    var 警 = (D.warn || []).filter(function (w) { return new Date(w[2] + "+08:00") > Date.now(); }), 警我 = 州 ? 警.filter(function (w) { return w[3].indexOf(州) >= 0; }) : [], 我灾 = 总.filter(function (x) {      // 地震只看两天内、离得近的；别的灾看你那一州，或者 GDACS 说你的国家有橙色红色
      if (x.震) { if (Date.now() / 1000 - x.时 > 172800) return false; var 远2 = p.la ? S.远近(p.la, p.lo, x.la, x.lo) : 0; return p.la ? x.震 >= 4 && 远2 < 300 || x.震 >= 5.5 && 远2 < 800 || x.震 >= 7 && 远2 < 2000 : x.国 === p.c && x.震 >= 6; }
      return x.级 >= 2 && x.种 !== "旱灾" && (州 && x.州 === 州 || x.球 && x.国 === p.c);
    });
    var 河 = 我灾.filter(function (x) { return x.水; }), 河险 = 河.filter(function (x) { return x.级 === 3; }).length, 险 = 警我.length || 我灾.length, 我 = el("section", { class: "dnow " + (我灾.some(function (x) { return x.级 >= 3; }) ? "bad" : 险 || p.c === "MY" && (D.旧 || !(D.water || {}).L || 州 && !((D.water.州 || {})[州] && D.water.州[州][0] > 0)) ? "mid" : "ok") }, el("b", {}, (州 || (p.c === "MY" ? "马来西亚" : S.国字(p.c))) + (险 ? "现在要留意" : p.c === "MY" && !州 ? "：选你的城市，先看你那一州" : p.c === "MY" && (D.旧 || !(D.water || {}).L || 州 && !((D.water.州 || {})[州] && D.water.州[州][0] > 0)) ? "：水位资料这次没读到，看水利局官网" : p.c === "MY" ? "现在没有灾情警报" : "附近没读到大的灾情，警报看当地官方")),
      警我.map(function (w) { return el("p", {}, w[0] + "，到 " + 日时(w[2])); }), 河.length ? el("p", {}, 河.length + " 个河流水位站超过警告线" + (河险 ? "，其中 " + 河险 + " 个超过危险线" : "") + "。") : null, 我灾.filter(function (x) { return !x.水; }).slice(0, 4).map(function (x) { return el("p", {}, x.震 ? "地震 " + x.震.toFixed(1) + " 级，" + x.名 + "，" + 多久前(x.时) : x.名 + (x.细 ? "：" + x.细 : "")); }), p.c === "MY" && !州 ? el("button", { class: "pill", type: "button", onclick: function () { S.选位(); } }, "选城市") : null);
    /* 照地方排：你那一州、你的国家、再来严重的先 */
    var 键 = Object.keys(组).sort(function (a, b) { return 分(b) - 分(a); }); function 分(k) { var g = 组[k], 级 = g.灾.reduce(function (m, x) { return Math.max(m, x.级); }, 0); return (州 && g.州 === 州 ? 1e6 : 0) + (g.国 === p.c ? 1e5 : 0) + (g.国 === "MY" && g.州 === "" ? -500 : 0) + (k === "其他" ? -1e4 : 0) + 级 * 1000 + g.闻.length * 60 + g.灾.length; }
    function 一处(k) {
      var g = 组[k], 火 = g.灾.filter(function (x) { return x.球 && x.种 === "火灾"; }), 灾 = g.灾.filter(function (x) { return !(x.球 && x.种 === "火灾"); }).sort(function (a, b) { return b.级 - a.级 || (b.震 || 0) - (a.震 || 0) || b.时 - a.时; }), 名 = g.国 === "MY" ? g.州 || "马来西亚（没写哪一州）" : g.国 ? S.国字(g.国) : "海上和其他地方";
      if (火.length) { var 大 = 火.reduce(function (m, x) { return x.量 > m.量 ? x : m; }); 灾.push(火.length === 1 ? 大 : { 种: "火灾", 球: 1, 级: 大.级, 名: "山火 " + 火.length + " 处", 细: "最大的烧了大约 " + 大.量.toLocaleString("en") + " 公顷", 网: 大.网, la: 0, lo: 0 }); }
      var 州况 = g.州 && D.water && D.water.州 && D.water.州[g.州]; return el("section", { id: "地-" + (g.州 || g.国 || "其他"), class: "dplace" }, el("div", { class: "row-h" }, el("h2", {}, 名), el("span", { class: "dcnt" }, [灾.length ? 灾.length + " 处灾情" : "", g.闻.length ? g.闻.length + " 条新闻" : ""].filter(Boolean).join("，"))), 州况 && 州况[0] > 0 && !D.旧 ? el("p", { class: "lead" }, 州况[0] + " 个河流水位站，" + (州况[0] - 州况[1] - 州况[2] - 州况[3]) + " 个正常" + (州况[3] ? "，" + 州况[3] + " 个危险" : "") + "。") : null,
        灾.length ? 收起(灾, 灾行, 4) : null, g.闻.length ? 收起(g.闻, 闻行, 灾.length ? 3 : 4, "dnews") : null);
    }
    var 近 = 键.filter(function (k) { return 组[k].国 === p.c; }), 远 = 键.filter(function (k) { return 组[k].国 !== p.c; }), 远盒 = el("div"), n = 0, 多 = el("button", { class: "more", type: "button", onclick: 加 }); function 加() { 远.slice(n, n + 8).forEach(function (k) { 远盒.appendChild(一处(k)); }); n += 8; 多.textContent = "还有 " + Math.max(0, 远.length - n) + " 个地方"; 多.style.display = n >= 远.length ? "none" : ""; } 加(); S.到底(多);
    找州 = function (k) {
      while (!document.getElementById("地-" + k) && 远.indexOf("MY|" + k) >= n) 加(); var e = document.getElementById("地-" + k); if (e) return e.scrollIntoView({ behavior: "smooth", block: "start" });
      var w = 警.filter(function (a) { return a[3].indexOf(k) >= 0; }).map(function (a) { return a[0]; }), 站 = ((D.water || {}).州 || {})[k];
      说(w.length ? k + "：" + w.join("、") : 态.种 && 总.some(function (x) { return x.州 === k; }) ? k + "没有" + 态.种 + "，按「全部」看别的" : D.旧 || !站 || 站[0] <= 0 ? k + "的水位这次没读到" : k + "没读到灾情，" + 站[0] + " 个水位站都没超过警戒");
    };
    return [S.位条(), 我, 段([["", "全部"]].concat(种序.filter(function (k) { return 数[k] || k === "地震" || k === "旱灾" && (D.球 || []).some(function (x) { return x[0] === k; }) || Object.keys(闻).some(function (c) { return 闻[c].some(function (a) { return a[4] === k; }); }) || 态.种 === k; }).map(function (k) { return [k, k]; })), 态.种, function (k) { 态.种 = k; S.重画(); }, "哪一种"), 地图(全), 水龄 > 3 && !D.旧 && p.c === "MY" ? el("p", { class: "lead" }, "水位是 " + Math.round(水龄) + " 小时前的，半夜不更新，急的看水利局官网。") : null, !震 ? el("p", { class: "lead" }, 震坏 ? "地震资料没读到，看一下网络。" : "正在问美国地质局最新的地震…") : null,
      p.c === "MY" && D.撤旧 ? el("a", { class: "where jkm", href: "https://infobencanajkmv2.jkm.gov.my/landing/", target: "_blank", rel: "noopener" }, svg(图标.alert), el("b", {}, "现在开着的撤离中心"), el("span", {}, "去福利局官网看")) : null,
      警.length && p.c === "MY" ? el("section", {}, el("h2", {}, "气象局警报"), el("ol", { class: "list" }, 警.map(function (w) { return el("li", {}, el("button", { class: "row", type: "button", onclick: function () { S.弹({ n: w[0], 无图: 1, 行: [(日时(w[1]) ? "从 " + 日时(w[1]) + " " : "") + "到 " + 日时(w[2])], 标: w[3], d: w[4], 类: "天灾", 钮: [["气象局官网", "https://www.met.gov.my/"]] }); } }, el("span", { class: "mid" }, el("span", { class: "name" }, w[0]), el("span", { class: "desc" }, w[3].join("、") || "看详细"), el("span", { class: "meta" }, el("span", {}, "到 " + 日时(w[2])), w[3].indexOf(州) >= 0 && 州 ? el("span", { class: "tag warn" }, "有你那一州") : null)))); }))) : null
    ].concat(近.map(一处), !近.length ? [el("p", { class: "lead" }, S.国字(p.c) + "现在没有读到灾情。")] : [], 远.length ? [el("h2", { class: "dfar" }, "其他地方")] : [], [远盒, 多,
      el("section", {}, el("h2", {}, "有事打这个"), el("div", { class: "card call" }, (急话[p.c] || [["112", "多数国家的紧急电话"]]).map(function (a) { return el("a", { href: "tel:" + a[0] }, el("b", {}, a[0]), el("span", {}, a[1])); }))),
      站排([["水利局水位", "https://publicinfobanjir.water.gov.my/"], ["福利局撤离中心", "https://infobencanajkmv2.jkm.gov.my/landing/"], ["气象局", "https://www.met.gov.my/"], ["大马空气指数", "https://eqms.doe.gov.my/APIMS/main"], ["美国地质局地震", "https://earthquake.usgs.gov/earthquakes/map/"], ["全球灾害 GDACS", "https://www.gdacs.org/"], ["雷达和风向 Windy", "https://www.windy.com/"]], "看官方原来的资料"),
      注("水位来自水利局，上次 " + ((D.water || {}).t || "—") + (D.撤旧 ? "；撤离中心福利局不给这里读，要到它的官网看" : "；撤离中心来自福利局 " + D.pps_t) + "；警报来自气象局。地震来自美国地质局，这页开着每两分钟看一次。全世界的水灾、气旋、火山、山火来自 GDACS（联合国和欧盟），一天一次，上次 " + (D.球_t || "—") + "。新闻是从各家媒体的标题自动挑的，偶尔会放错。真的有危险，听当地消防和官方的。")]);
  }
  function 日时(s) { if (!s) return ""; var d = new Date(s.length > 16 ? s + "+08:00" : s.replace(" ", "T") + ":00+08:00"), h = d.getHours(); if (isNaN(h)) return ""; return (d.getMonth() + 1) + " 月 " + d.getDate() + " 日" + (h === 23 && d.getMinutes() > 50 ? "晚上" : " " + ("0" + h).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2)); }

  /* ================= 金价 ================= */
  var 盎 = 31.1034768, 金 = { 价: {}, 时: 0, 率: null, 前: 0 }, 币 = "", 量 = { 克: 10, 色: "0.916" }, 段长 = "180";
  var 色们 = [["0.999", "999 足金"], ["0.916", "916（22K）"], ["0.835", "835"], ["0.75", "750（18K）"], ["0.585", "585（14K）"]], 币国 = { MY: "MYR", SG: "SGD", TW: "TWD", HK: "HKD", US: "USD", GB: "GBP", JP: "JPY", KR: "KRW", TH: "THB", ID: "IDR", PH: "PHP", VN: "VND", AU: "AUD", IN: "INR", CN: "CNY", BN: "BND" }, 币头 = { MYR: "RM ", SGD: "S$", TWD: "NT$", HKD: "HK$", USD: "US$", GBP: "£", JPY: "¥", KRW: "₩", THB: "฿", IDR: "Rp ", PHP: "₱", VND: "₫", AUD: "A$", INR: "₹", CNY: "¥", BND: "B$" };
  function 钱(n) { return (币头[币] || 币 + " ") + (n >= 1000 ? Math.round(n) : n >= 100 ? +n.toFixed(1) : +n.toFixed(2)).toLocaleString("en", { minimumFractionDigits: n < 100 ? 2 : 0 }); }
  function 画金() {
    if (!要(["d-gold.js"])) return 等(); var G = window.D.gold || {}, K = G.k || []; 币 = 币 || 币国[S.位().c] || "MYR";
    var 大 = el("p", { class: "goldnow" }, "…"), 况 = el("p", { class: "sub2" }, "正在问最新的价…"), 表 = el("div", { class: "facts" }), 别 = el("div", { class: "facts" }), 值 = el("p", { class: "big" }), 停 = false;
    function 率() { return 币 === "USD" ? 1 : 币 === "MYR" && G.usd && G.usd[1] ? G.usd[1] : 金.率 ? 金.率[币] || 0 : 0; }
    function 克价() { return 金.价.XAU && 率() ? 金.价.XAU / 盎 * 率() : 0; }
    function 填() {
      var g = 克价(); if (!g) { if (金.坏) 况.textContent = "没读到最新的价，看一下网络，等一下会自己再试。"; return; }
      大.textContent = 钱(g * .999) + " 一克"; 大.className = "goldnow" + (金.前 && 金.价.XAU !== 金.前 ? 金.价.XAU > 金.前 ? " up1" : " dn1" : "");
      var t = new Date(金.时); 况.textContent = "999 足金，国际现价。" + ("0" + t.getHours()).slice(-2) + ":" + ("0" + t.getMinutes()).slice(-2) + ":" + ("0" + t.getSeconds()).slice(-2) + " 更新，开着每 30 秒看一次。";
      表.textContent = ""; 色们.forEach(function (a) { 表.appendChild(el("div", {}, el("span", {}, a[1]), el("b", {}, 钱(g * a[0])), el("small", {}, "一克"))); }); 表.appendChild(el("div", {}, el("span", {}, "一盎司"), el("b", {}, 钱(g * 盎)), el("small", {}, "31.1 克")));
      别.textContent = ""; [["XAG", "白银"], ["XPT", "铂金"], ["XPD", "钯金"]].forEach(function (a) { if (金.价[a[0]]) 别.appendChild(el("div", {}, el("span", {}, a[1]), el("b", {}, 钱(金.价[a[0]] / 盎 * 率())), el("small", {}, "一克"))); }); 算();
    }
    function 算() { var g = 克价(); 值.textContent = g ? "大约值 " + 钱(g * 量.色 * 量.克) : "…"; }
    function 问() {
      if (停) return; 问率(); var 单 = Date.now() - (金.别时 || 0) > 3e5 ? ["XAU", "XAG", "XPT", "XPD"] : ["XAU"]; if (单.length > 1) 金.别时 = Date.now();
      Promise.all(单.map(function (k) { return fetch("https://api.gold-api.com/price/" + k, { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { if (!(d.price > 0)) { if (k === "XAU") throw 0; return; } { if (k === "XAU") { 金.前 = 金.价.XAU || 0; 金.时 = Date.now(); } 金.价[k] = d.price; } }); })).then(function () { 金.坏 = false; 填(); }, function () { 金.坏 = true; 金.别时 = 0; 填(); });
    }
    function 问率() { if (金.率) return; fetch("https://open.er-api.com/v6/latest/USD").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { if (d && d.rates && d.rates.MYR) { 金.率 = d.rates; 填(); } }).catch(function () { if (!率()) { 金.坏 = true; 填(); } }); }
    var 钟 = setInterval(function () { if (!document.hidden) 问(); }, 3e4); S.离开(function () { 停 = true; clearInterval(钟); }); 填(); 问(); 算();
    var 末 = K[K.length - 1], 昨 = K[K.length - 2], 差 = 末 && 昨 ? 末[2] - 昨[2] : 0, 线盒 = el("div"), 重线 = function () { 线盒.textContent = ""; var n = +段长, 起 = new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), L = K.filter(function (x) { return x[0] >= 起; }); if (K.length > 3) { 线盒.appendChild(段([["30", "一个月"], ["180", "半年"], ["365", "一年"], ["800", "两年"]], 段长, function (v) { 段长 = v; 重线(); })); 线盒.appendChild(L.length < 4 ? el("p", { class: "lead" }, "这段时间的价还太少，看长一点的。") : el("div", { class: "card" }, 线图(L.map(function (x) { return x[2]; }), L.map(function (x) { return x[0]; })))); } }; 重线();
    var 克框 = el("input", { type: "number", inputmode: "decimal", min: 0, step: "any", value: 量.克, "aria-label": "几克", oninput: function (e) { 量.克 = Math.max(0, +e.target.value || 0); 算(); } });
    return [el("div", { class: "card gold" }, 大, 况, el("div", { class: "tools" }, el("select", { "aria-label": "用什么钱算", onchange: function (e) { 币 = e.target.value; S.重画(); } }, Object.keys(币头).map(function (k) { var o = el("option", { value: k }, { MYR: "马来西亚令吉", SGD: "新加坡元", TWD: "新台币", HKD: "港币", USD: "美元", GBP: "英镑", JPY: "日元", KRW: "韩元", THB: "泰铢", IDR: "印尼盾", PHP: "菲律宾比索", VND: "越南盾", AUD: "澳元", INR: "印度卢比", CNY: "人民币", BND: "汶莱元" }[k]); o.selected = k === 币; return o; })))),
      el("h2", {}, "各种成色"), 表, el("h2", {}, "我的金值多少"), el("div", { class: "card calc" }, 值, el("div", { class: "nfs" }, el("label", { class: "nf" }, el("span", {}, "几克"), el("span", { class: "nfi" }, 克框, el("small", {}, "克"))), el("label", { class: "nf" }, el("span", {}, "成色"), el("select", { class: "nfsel", "aria-label": "成色", onchange: function (e) { 量.色 = e.target.value; 算(); } }, 色们.map(function (a) { var o = el("option", { value: a[0] }, a[1]); o.selected = a[0] === 量.色; return o; })))), el("p", { class: "sub2" }, "这是金子本身的价。跟金店买会加利润和工钱，916 首饰通常贵一成以上；卖回去会比这个低。")),
      末 ? el("h2", {}, "国家银行金币 Kijang Emas") : null, 末 ? el("div", { class: "facts oil" }, el("div", {}, el("span", {}, "一盎司，你跟它买"), el("b", {}, "RM " + 末[2].toLocaleString("en")), el("small", { class: 差 > 0 ? "hot2" : 差 < 0 ? "down" : null }, 差 ? "比前一天" + (差 > 0 ? "贵 " : "便宜 ") + Math.abs(差).toLocaleString("en") : "跟前一天一样")), el("div", {}, el("span", {}, "一盎司，你卖给它"), el("b", {}, "RM " + 末[1].toLocaleString("en")), el("small", {}, 末[0].slice(5).replace("-", "/") + " 的价"))) : null, 线盒,
      el("h2", {}, "其他贵金属"), 别, 站排([["国家银行金价", "https://www.bnm.gov.my/kijang-emas-prices"], ["Maybank 黄金户口", "https://www.maybank2u.com.my/maybank2u/malaysia/en/personal/rates/gold_and_silver.page"], ["Public Gold", "https://publicgold.com.my/"], ["附近金店", "https://www.google.com/maps/search/" + E("kedai emas gold shop")]], "买金卖金"),
      注("实时价来自 gold-api.com（国际现货，美元一盎司），换成" + (币 === "MYR" ? "令吉用国家银行 " + ((G.usd || [])[0] || "") + " 的汇率" : "当地的钱用当天汇率") + "。Kijang Emas 是国家银行公开的每日价，走势图用它的卖出价。只给你参考，不是买卖建议。")];
  }
  function 线图(L, 日) {
    var 低 = Math.min.apply(null, L), 高 = Math.max.apply(null, L), 宽 = 340, 高2 = 130, X = function (i) { return i / (L.length - 1) * (宽 - 8) + 4; }, Y = function (v) { return 高 === 低 ? 65 : 高2 - 14 - (v - 低) / (高 - 低) * (高2 - 28); }, 字 = el("p", { class: "sub2", role: "status" }), 原 = "从 " + 日[0].replace(/-/g, "/") + " 到现在" + (L[L.length - 1] >= L[0] ? "涨了 " : "跌了 ") + Math.abs((L[L.length - 1] / L[0] - 1) * 100).toFixed(1) + "%。手指放在线上看每一天。"; 字.textContent = 原;
    var 竖 = sv("line", { y1: 0, y2: 高2, class: "cross", x1: -9, x2: -9 }), 点 = sv("circle", { r: 4, class: "dot", cx: -9, cy: -9 }), s = sv("svg", { viewBox: "0 0 " + 宽 + " " + 高2, class: "oilline big2", role: "img", "aria-label": 原 }, [sv("polyline", { points: L.map(function (v, i) { return X(i).toFixed(1) + "," + Y(v).toFixed(1); }).join(" ") }), 竖, 点]);
    function 指(e) { var b = s.getBoundingClientRect(), i = Math.max(0, Math.min(L.length - 1, Math.round(((e.clientX - b.left) / b.width * 宽 - 4) / (宽 - 8) * (L.length - 1)))); 竖.setAttribute("x1", X(i)); 竖.setAttribute("x2", X(i)); 点.setAttribute("cx", X(i)); 点.setAttribute("cy", Y(L[i])); 字.textContent = 日[i].replace(/-/g, "/") + "：RM " + L[i].toLocaleString("en"); }
    s.addEventListener("pointermove", 指); s.addEventListener("pointerdown", 指); s.addEventListener("pointerleave", function () { 竖.setAttribute("x1", -9); 竖.setAttribute("x2", -9); 点.setAttribute("cx", -9); 字.textContent = 原; });
    return el("div", {}, s, el("div", { class: "oilx" }, el("span", {}, "最低 " + 低.toLocaleString("en")), el("span", {}, "最高 " + 高.toLocaleString("en")), el("span", {}, "现在 " + L[L.length - 1].toLocaleString("en"))), 字);
  }
  window.拾星灾 = 画灾; window.拾星金 = 画金;
})();
