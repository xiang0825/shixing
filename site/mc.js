/* 拾星 · 我的世界。整合包、模组、光影、材质包直接问 Modrinth 开放的接口，档案也直接从他们那里下载；
   自己组的整合包和打包成 zip 都在你手机或电脑里做，不经过别人。 */
(function () {
  "use strict";
  var S = window.拾星, el = S.el, 存 = S.存, 服 = "https://api.modrinth.com/v2/", M = {}, 中名 = {}, 中简 = {};
  function 同步() { M = window.D.mc || {}; M.ver = M.ver || []; 中名 = M.name || {}; 中简 = M.zh || {}; } 同步();
  var 手机 = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent), 苹果电脑 = /Mac/.test(navigator.platform || "");
  var 边 = 存.get("mc-side", "java"), 种 = "modpack", 态 = { q: "", v: 存.get("mc-v", ""), l: 存.get("mc-l", ""), c: "", s: "downloads" }, 岩 = { q: "" };
  var 种们 = [["modpack", "整合包"], ["mod", "模组"], ["shader", "光影"], ["resourcepack", "材质包"], ["datapack", "数据包"]];
  var 载们 = [["fabric", "Fabric"], ["neoforge", "NeoForge"], ["forge", "Forge"], ["quilt", "Quilt"]], 载名 = { iris: "Iris", optifine: "OptiFine", minecraft: "原版", datapack: "数据包", canvas: "Canvas", vanilla: "原版" }; 载们.forEach(function (a) { 载名[a[0]] = a[1]; });
  var 类名 = { adventure: "冒险", challenging: "高难度", combat: "战斗", "kitchen-sink": "什么都有", lightweight: "轻量", magic: "魔法", multiplayer: "多人", optimization: "优化", quests: "任务", technology: "科技", cursed: "搞怪", decoration: "装饰", economy: "经济", equipment: "装备", food: "食物", "game-mechanics": "玩法", library: "前置库", management: "管理", minigame: "小游戏", mobs: "生物", social: "社交", storage: "储物", transportation: "交通", utility: "实用", worldgen: "地形", cartoon: "卡通", fantasy: "奇幻", realistic: "写实", "semi-realistic": "半写实", "vanilla-like": "接近原版", modded: "配合模组", simplistic: "简约", themed: "主题", tweaks: "小改动", potato: "很省电脑", low: "省电脑", medium: "中等", high: "吃显卡", screenshot: "拍照用", "16x": "16 倍", "32x": "32 倍", "64x": "64 倍", "128x": "128 倍" };
  var 类们 = { modpack: ["adventure", "lightweight", "optimization", "technology", "magic", "quests", "combat", "challenging", "multiplayer", "kitchen-sink"], mod: ["optimization", "technology", "magic", "adventure", "mobs", "worldgen", "food", "decoration", "equipment", "storage", "transportation", "utility", "game-mechanics", "social", "economy", "minigame", "cursed", "library"], shader: ["potato", "low", "medium", "high", "vanilla-like", "realistic", "semi-realistic", "fantasy", "cartoon"], resourcepack: ["vanilla-like", "simplistic", "realistic", "themed", "decoration", "combat", "utility", "modded", "16x", "32x", "64x", "128x"], datapack: ["adventure", "game-mechanics", "worldgen", "mobs", "equipment", "utility", "decoration"] };

  /* ---------- 问 Modrinth ---------- */
  var 问过 = {};
  function 问(路, 参) {
    var u = 服 + 路 + (参 ? "?" + Object.keys(参).map(function (k) { return k + "=" + encodeURIComponent(typeof 参[k] === "string" || typeof 参[k] === "number" ? 参[k] : JSON.stringify(参[k])); }).join("&") : "");
    return 问过[u] || (问过[u] = fetch(u).then(function (r) { if (r.status === 429) throw new Error("问得太快了，等一分钟再试"); if (r.status === 404) return null; if (!r.ok) throw new Error("没读到，点一下再试"); return r.json(); }).catch(function (e) { delete 问过[u]; throw e instanceof TypeError ? new Error("没连上网络，点一下再试") : e; }));
  }
  function 大小(n) { return n >= 1048576 ? (n / 1048576).toFixed(n >= 104857600 ? 0 : 1) + "MB" : Math.max(1, Math.round(n / 1024)) + "KB"; }
  function 净(x) {      // 搜到的和直接查的，栏位名字不同，变成一样
    var 类 = x.categories || [], 载 = x.loaders || 类.filter(function (c) { return 载名[c]; }), 版 = x.game_versions || x.versions || [], 有 = {}; 版.forEach(function (v) { 有[v] = 1; });
    var 正 = M.ver.filter(function (v) { return 有[v]; });
    return { id: x.project_id || x.id, slug: x.slug, t: x.project_type, n: x.title, zn: 中名[x.project_id || x.id] || "", d: 中简[x.project_id || x.id] || x.description || "", od: x.description || "", im: x.icon_url || "", 图: (x.gallery && x.gallery[0] && (x.gallery[0].url || x.gallery[0])) || "", dl: x.downloads || 0, by: x.author || "", 类: 类.filter(function (c) { return 类名[c]; }), 载: 载, 版: 正.length ? 正 : 版.slice().reverse(), up: (x.date_modified || x.updated || "").slice(0, 10) };
  }
  function 中的吗(s) { return /[\u4e00-\u9fff]/.test(s); }
  function 对中(q, 几) {      // 中文名先，再来是翻好的简介；大小写不分，可以打几个词
    var 词 = q.toLowerCase().split(/\s+/).filter(Boolean), 中 = function (s) { s = s.toLowerCase(); return 词.every(function (w) { return s.indexOf(w) >= 0; }); }, 号 = Object.keys(中名).filter(function (k) { return 中(中名[k]); });
    return 号.concat(Object.keys(中简).filter(function (k) { return !中名[k] && 中(中简[k]); })).slice(0, 几);
  }
  function 搜(起) {      // 回 {n: 一共几个, L: [...]}
    var q = 态.q.trim(), 面 = [["project_type:" + 种]]; if (态.v) 面.push(["versions:" + 态.v]); if (态.l && (种 === "mod" || 种 === "modpack")) 面.push(["categories:" + 态.l]); if (态.c) 面.push(["categories:" + 态.c]);
    if (q && 中的吗(q)) {      // 中文：先在中文名和翻好的简介里找
      var 号 = 对中(q, 900);
      if (!号.length) return Promise.resolve({ n: 0, L: [] }); var 份 = []; for (var i = 0; i < 号.length; i += 100) 份.push(问("projects", { ids: 号.slice(i, i + 100) }));
      return Promise.all(份).then(function (R) { var 序 = {}; 号.forEach(function (k, i) { 序[k] = i; }); var L = [].concat.apply([], R).filter(function (x) { return x && x.project_type === 种 && (!态.v || x.game_versions.indexOf(态.v) >= 0) && (!态.l || (种 !== "mod" && 种 !== "modpack") || x.loaders.indexOf(态.l) >= 0) && (!态.c || (x.categories || []).concat(x.additional_categories || []).indexOf(态.c) >= 0); }).sort(function (a, b) { return !!中名[b.id] - !!中名[a.id] || b.downloads - a.downloads; }).map(净); return { n: L.length, L: 起 ? [] : L }; });
    }
    return 问("search", { query: q, limit: 40, offset: 起, index: q && 态.s === "downloads" ? "relevance" : 态.s, facets: 面 }).then(function (r) { return { n: r.total_hits, L: r.hits.map(净) }; });
  }
  function 选版(L, 载) {      // 正式版优先，再来才是测试版；列出来的已经是新的在前
    var 合 = L.filter(function (v) { return !载 || v.loaders.indexOf(载) >= 0 || (载 === "quilt" && v.loaders.indexOf("fabric") >= 0); }); if (载 === "quilt") 合.sort(function (a, b) { return (b.loaders.indexOf("quilt") >= 0) - (a.loaders.indexOf("quilt") >= 0); });
    return 合.filter(function (v) { return v.version_type === "release"; })[0] || 合[0] || null;
  }
  function 版们(号, 游) { return 问("project/" + 号 + "/version", 游 ? { game_versions: [游], include_changelog: "false" } : { include_changelog: "false" }).then(function (L) { return L || []; }); }
  function 主档(v) { return v.files.filter(function (f) { return f.primary; })[0] || v.files[0]; }
  function 前置(v, 游, 载, 见) {      // 一起要装的，一层一层找齐。回 [{id, v, f}]，找不到的放 缺
    见 = 见 || {}; 见[v.project_id] = 1; var 要 = (v.dependencies || []).filter(function (d) { if (d.dependency_type !== "required" || !d.project_id || 见[d.project_id]) return false; 见[d.project_id] = 1; return true; });
    return Promise.all(要.map(function (d) {
      return 版们(d.project_id, 游).then(function (L) { var w = L.filter(function (x) { return x.id === d.version_id; })[0] || 选版(L, 载); if (!w) return [{ id: d.project_id, 缺: 1 }]; return 前置(w, 游, 载, 见).then(function (R) { return [{ id: d.project_id, v: w, f: 主档(w) }].concat(R); }); });
    })).then(function (R) { return [].concat.apply([], R); });
  }
  function 名们(号) { var 份 = []; for (var i = 0; i < 号.length; i += 100) 份.push(问("projects", { ids: 号.slice(i, i + 100) })); return Promise.all(份).then(function (R) { var m = {}; [].concat.apply([], R).forEach(function (x) { if (x) m[x.id] = x; }); return m; }); }

  /* ---------- 打包：zip 不压缩，直接装进去 ---------- */
  var 表 = null; function 验(b) { if (!表) { 表 = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; 表[n] = c >>> 0; } } var r = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) r = 表[(r ^ b[i]) & 255] ^ (r >>> 8); return (r ^ 0xFFFFFFFF) >>> 0; }
  function 打包(档, 类) {      // [{n: 路径, b: Uint8Array}] → Blob
    var 身 = [], 目 = [], 位 = 0, 码 = new TextEncoder();
    档.forEach(function (f) {
      var n = 码.encode(f.n), 和 = 验(f.b), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, 和, true); h.setUint32(18, f.b.length, true); h.setUint32(22, f.b.length, true); h.setUint16(26, n.length, true);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 0x21, true); c.setUint32(16, 和, true); c.setUint32(20, f.b.length, true); c.setUint32(24, f.b.length, true); c.setUint16(28, n.length, true); c.setUint32(42, 位, true);
      身.push(h.buffer, n, f.b); 目.push(c.buffer, n); 位 += 30 + n.length + f.b.length;
    });
    var 目长 = 目.reduce(function (a, x) { return a + (x.byteLength || x.length); }, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, 档.length, true); e.setUint16(10, 档.length, true); e.setUint32(12, 目长, true); e.setUint32(16, 位, true);
    return new Blob(身.concat(目, [e.buffer]), { type: 类 || "application/zip" });
  }
  function 存档(blob, 名) { var u = URL.createObjectURL(blob), a = el("a", { href: u, download: 名 }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 6e4); }
  function 全下(档们, 报, 停) {      // [{url, filename, 夹}]，四个四个下载
    var 出 = [], i = 0, 好 = 0;
    function 走() { if (停.signal.aborted || i >= 档们.length) return Promise.resolve(); var k = i++, f = 档们[k]; return fetch(f.url, { signal: 停.signal }).then(function (r) { if (!r.ok) throw new Error("有一个没下载到，再试一次"); return r.arrayBuffer(); }).then(function (b) { 出[k] = { n: (f.夹 || "") + f.filename, b: new Uint8Array(b) }; if (!停.signal.aborted) 报(++好, 档们.length); return 走(); }).catch(function (e) { 停.abort(); throw e; }); }
    return Promise.all([走(), 走(), 走(), 走()]).then(function () { return 打包(出); });
  }
  function 夹(t) { return t === "shader" ? "shaderpacks/" : t === "resourcepack" ? "resourcepacks/" : t === "datapack" ? "datapacks/" : "mods/"; }
  function 下载钮(字, 档, 主) { return el("a", { class: "btn" + (主 ? " main" : ""), href: S.外(档.url), download: 档.filename, rel: "noopener" }, 字); }
  function 打包钮(字, 档们, 名, 主) {
    var b = el("button", { class: "btn" + (主 ? " main" : ""), type: "button" }, 字); b.onclick = function () {
      var 重 = 档们.reduce(function (a, f) { return a + (f.size || 0); }, 0); if (重 > (手机 ? 150 : 700) * 1048576 && !window.confirm("一共 " + 大小(重) + "，" + (手机 ? "手机可能会撑不住" : "会用很多内存") + "，还是要下载吗？")) return;
      var 停 = new AbortController(), 离 = function () { if (!document.contains(b)) 停.abort(); }; b.disabled = true; b.textContent = "正在下载…"; S.离开(function () { setTimeout(离, 0); });
      全下(档们, function (n, 共) { 离(); b.textContent = "正在下载 " + n + " / " + 共; }, 停).then(function (z) {
        if (停.signal.aborted) return; var 字名 = typeof 名 === "function" ? 名() : 名, 链 = el("a", { class: "btn main", href: URL.createObjectURL(z), download: 字名 }, "没有自动存的话，点这里保存"); b.replaceWith(链); 链.click(); S.说("好了，在下载里");
      }, function (e) { b.disabled = false; b.textContent = e instanceof TypeError || e.name === "AbortError" ? "没下载完，点一下再试" : e.message; });
    }; return b;
  }

  /* ---------- 我的整合包 ---------- */
  function 我包() { var r = {}; try { r = JSON.parse(存.get("mcpack", "{}")) || {}; } catch (e) { } r.L = Array.isArray(r.L) ? r.L : []; r.n = r.n || "我的整合包"; r.l = r.l || "fabric"; r.v = r.v || M.ver[0]; return r; }
  function 存包(r) { 存.set("mcpack", JSON.stringify(r)); }
  function 在包(id) { return 我包().L.some(function (x) { return x.id === id; }); }
  function 进出(x, 游, 载) { var r = 我包(), i = r.L.findIndex(function (y) { return y.id === x.id; }); if (i >= 0) r.L.splice(i, 1); else { if (!r.L.length) { if (游) r.v = 游; if (载 && 载名[载] && 载们.some(function (a) { return a[0] === 载; })) r.l = 载; } r.L.push({ id: x.id, n: x.zn || x.n, im: x.im, t: x.t }); } 存包(r); S.说(i >= 0 ? "拿掉了" : "放进来了，一共 " + r.L.length + " 个"); }

  /* ---------- 点开一个 ---------- */
  function 开(x) {
    var 身 = el("div", { class: "mcget" }), 游 = 态.v && x.版.indexOf(态.v) >= 0 ? 态.v : x.版[0], 载 = 态.l, 次 = 0, 试 = 态.v ? 0 : 3;      // 试＝最新的只有测试版时，往前再找几个有正式版的
    function 画身(L) {
      身.textContent = ""; var 有载 = [], 认 = x.t === "mod" || x.t === "modpack"; if (认) { L.forEach(function (v) { v.loaders.forEach(function (l) { if (载们.some(function (a) { return a[0] === l; }) && 有载.indexOf(l) < 0) 有载.push(l); }); }); 有载.sort(function (a, b) { return 载们.findIndex(function (q) { return q[0] === a; }) - 载们.findIndex(function (q) { return q[0] === b; }); }); if (有载.indexOf(载) < 0) 载 = 有载[0] || ""; if (!有载.length && L.length) L = []; }
      var 选 = el("select", { "aria-label": "游戏版本", onchange: function (e) { 试 = 0; 游 = e.target.value; 读(); } }, x.版.map(function (v) { var o = el("option", { value: v }, "Minecraft " + v); o.selected = v === 游; return o; }));
      身.appendChild(el("div", { class: "tools mcsel" }, 选, 认 && 有载.length ? el("select", { "aria-label": "加载器", onchange: function (e) { 载 = e.target.value; 画身(L); } }, 有载.map(function (l) { var o = el("option", { value: l }, 载名[l]); o.selected = l === 载; return o; })) : null));
      var v = 选版(x.t === "datapack" ? L.filter(function (w) { return w.loaders.indexOf("datapack") >= 0; }) : L, 认 ? 载 : ""); if (!v) { 身.appendChild(el("p", { class: "lead" }, "这个版本没有，换一个试试。")); return; }
      var f = 主档(v), 我 = ++次; 身.appendChild(el("p", { class: "lead" }, v.version_number + (v.version_type === "release" ? "" : "（测试版）") + "，" + 大小(f.size) + "，" + v.date_published.slice(0, 10)));
      if (x.t === "modpack") {
        if (!手机) { 身.appendChild(el("a", { class: "btn main", href: "modrinth://modpack/" + x.id }, "用 Modrinth App 装")); 身.appendChild(el("a", { class: "btn", href: "prismlauncher://import?url=" + encodeURIComponent(f.url) }, "用 Prism Launcher 装")); }
        身.appendChild(下载钮("下载整合包", f, 手机)); var 里 = (v.dependencies || []).filter(function (d) { return d.project_id; }), 盒 = el("div");
        身.appendChild(el("p", { class: "lead" }, 手机 ? "整合包要在电脑上玩。下载好传到电脑，拖进启动器就会自动装。" : "上面两个按钮要先装好启动器。没反应的话，按「下载整合包」，再把档案拖进启动器。"));
        if (里.length) 身.appendChild(el("button", { class: "go", type: "button", onclick: function (e) { e.target.disabled = true; e.target.textContent = "正在读…"; 名们(里.map(function (d) { return d.project_id; })).then(function (m) { e.target.remove(); 盒.appendChild(el("p", { class: "mclist" }, Object.keys(m).sort(function (a, b) { return m[b].downloads - m[a].downloads; }).map(function (k) { return 中名[k] || m[k].title; }).join("、"))); }, function (er) { e.target.disabled = false; e.target.textContent = er.message; }); } }, "看里面有哪 " + 里.length + " 个模组")); 身.appendChild(盒); return;
      }
      var 位 = el("div", {}, 下载钮("下载", f, 1)); 身.appendChild(位);
      if (x.t === "mod") 前置(v, 游, 载).then(function (R) {
        if (我 !== 次 || !R.length) return; var 好 = R.filter(function (r) { return r.f; }), 缺 = R.filter(function (r) { return r.缺; }), 总 = 好.reduce(function (a, r) { return a + r.f.size; }, f.size);
        return 名们(R.map(function (r) { return r.id; })).then(function (m) {
          if (我 !== 次) return; var 叫 = function (r) { return 中名[r.id] || (m[r.id] || {}).title || r.id; }; 位.textContent = "";
          if (好.length) 位.appendChild(打包钮("一起下载（" + (好.length + 1) + " 个，" + 大小(总) + "）", [f].concat(好.map(function (r) { return r.f; })), x.slug + "-" + 游 + ".zip", 1));
          位.appendChild(el("p", { class: "lead" }, "它还要有：" + R.map(叫).join("、") + "。" + (好.length ? "「一起下载」是一个 zip，解开以后全部放进 mods 资料夹。" : "") + (缺.length ? "其中 " + 缺.map(叫).join("、") + " 没有这个版本。" : "")));
          位.appendChild(el("div", { class: "watch" }, el("a", { class: "go free", href: S.外(f.url), download: f.filename }, "只要这个"), 好.map(function (r) { return el("a", { class: "go", href: S.外(r.f.url), download: r.f.filename }, 叫(r)); })));
        });
      }).catch(function () { });
      else 身.appendChild(el("p", { class: "lead" }, x.t === "shader" ? "不用解压，放进 shaderpacks 资料夹。要先装 Iris（Fabric、NeoForge）才能开光影。" : x.t === "resourcepack" ? "不用解压，放进 resourcepacks 资料夹，再到游戏的「选项、资源包」打开。" : "放进世界存档里的 datapacks 资料夹。"));
    }
    function 读() { 身.textContent = ""; 身.appendChild(el("p", { class: "lead" }, "正在读…")); 版们(x.id, 游).then(function (L) {
      var i = x.版.indexOf(游); if (试 > 0 && i >= 0 && i + 1 < x.版.length && !L.some(function (v) { return v.version_type === "release" && (x.t !== "datapack" || v.loaders.indexOf("datapack") >= 0); })) { 试--; 游 = 试 ? x.版[i + 1] : x.版[0]; return 读(); }
      试 = 0; 画身(L); }, function (e) { 身.textContent = ""; 身.appendChild(el("button", { class: "btn", type: "button", onclick: 读 }, e.message)); }); }
    读(); var 可放 = x.t === "mod" || x.t === "shader" || x.t === "resourcepack";
    S.弹({ n: x.zn || x.n, o: x.n, im: x.图, 横: 1, 无图: !x.图, 副: 1, 类: "我的世界" + (种们.filter(function (a) { return a[0] === x.t; })[0] || ["", ""])[1], u: "https://modrinth.com/project/" + x.slug, 行: [S.万(x.dl) + " 次下载" + (x.up ? "，" + x.up + " 更新过" : "")], 标: x.类.slice(0, 6).map(function (c) { return 类名[c]; }), d: x.d, 体: 身,
      钮: [可放 ? [在包(x.id) ? "从我的整合包拿掉" : "放进我的整合包", function () { 进出(x, 游, 载); S.重画(); }] : null, x.t === "modpack" ? ["看人家怎么玩", "https://www.youtube.com/results?search_query=" + encodeURIComponent("minecraft " + x.n)] : ["作者的说明", "https://modrinth.com/project/" + x.slug]].filter(Boolean) });
  }
  function 行(x) {
    return el("button", { class: "row", type: "button", onclick: function () { 开(x); } }, S.照(x.im, "thumb mcicon"), el("span", { class: "mid" }, el("span", { class: "name" }, x.zn || x.n), x.zn ? el("span", { class: "orig2" }, x.n) : null, x.d ? el("span", { class: "desc" }, x.d) : null,
      el("span", { class: "meta" }, el("span", {}, S.万(x.dl) + " 次下载"), x.版.length ? el("span", {}, x.版[x.版.length - 1] === x.版[0] ? x.版[0] : x.版[x.版.length - 1] + "～" + x.版[0]) : null, 在包(x.id) ? el("span", { class: "tag good" }, "在我的整合包") : null)));
  }

  /* ---------- 第一次玩 ---------- */
  function 怎么装() {
    var A = M.app || []; return el("details", { class: "card mchow" }, el("summary", {}, "第一次装？看这里，三步"), el("ol", {}, el("li", {}, "电脑上要有正版的 Java 版 Minecraft。"), el("li", {}, "装一个启动器，以后整合包都交给它：", el("div", { class: "watch" }, [].concat.apply([], A.map(function (a) { return (苹果电脑 ? [["mac", "Mac"], ["win", "Windows"]] : [["win", "Windows"], ["mac", "Mac"]]).map(function (p) { return el("a", { class: "go", href: S.外(a[2][p[0]]) }, a[0] + " " + p[1] + " 版"); }); })))), el("li", {}, "回来这里挑整合包，按「用…装」就会自动下载全部模组。单独的模组放进 mods 资料夹。")), A.map(function (a) { return el("p", {}, a[0] + "：" + a[1] + "。"); }));
  }

  /* ---------- 手机版（基岩版） ---------- */
  function 开岩(x) {
    S.弹({ n: x.n, im: "", 无图: 1, 副: 1, 类: "我的世界手机版", u: "https://github.com/" + x.r, 行: [x.r.split("/")[0] + " 做的，" + x.t + " 更新", S.万(x.dl) + " 次下载"], d: x.d,
      体: el("div", { class: "mcget" }, x.f.map(function (f, i) { return 下载钮((x.f.length > 1 ? f[0] : "下载") + "（" + 大小(f[2]) + "）", { url: f[1], filename: f[0] }, i === 0); }), el("p", { class: "lead" }, "下载好点开它，就会自动用我的世界打开、自己装进去。iPhone 在「文件」里长按它，选「共享」，再选 Minecraft。装好以后，在世界设定里的「行为包」或「资源包」打开。")), 钮: [["作者的说明", "https://github.com/" + x.r]] });
  }
  function 岩页() {
    var 数 = el("p", { class: "lead", role: "status" }), 盒 = el("div");
    function 重() { var q = 岩.q.toLowerCase().split(/\s+/).filter(Boolean), L = (M.be || []).filter(function (x) { var s = (x.n + " " + x.d + " " + x.r).toLowerCase(); return q.every(function (w) { return s.indexOf(w) >= 0; }); }); 数.textContent = L.length + " 个，都可以直接下载"; 盒.textContent = ""; 盒.appendChild(L.length ? S.列(L, function (x) { return el("button", { class: "row", type: "button", onclick: function () { 开岩(x); } }, S.照(x.im, "thumb mcicon"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), x.d ? el("span", { class: "desc" }, x.d) : null, el("span", { class: "meta" }, el("span", {}, S.万(x.dl) + " 次下载"), el("span", {}, x.t + " 更新")))); }, 30) : el("p", { class: "empty" }, "没有符合的，换个字试试。")); }
    var 框 = el("input", { type: "search", placeholder: "找附加包，例如 furniture", "aria-label": "找手机版附加包", oninput: function (e) { 岩.q = e.target.value; 重(); } }); 框.value = 岩.q; 重();
    return [el("div", { class: "tools" }, 框), 数, 盒, S.台格([["更多手机版的在这些网站，要过去下载", S.站组([["CurseForge", "https://www.curseforge.com/minecraft-bedrock"], ["MCPEDL", "https://mcpedl.com/"], ["MC 官方市集", "https://www.minecraft.net/en-us/marketplace"]])]]), S.注("手机版的资料来自 GitHub 上作者自己发布的附加包，档案直接从作者那里下载。手机版跟电脑版的模组不能混着用。")];
  }

  /* ---------- 我的整合包这一页 ---------- */
  function 包页() {
    var r = 我包(); if (!r.L.length) return [el("p", { class: "empty" }, "还没有东西。到「电脑版」挑模组，点开后按「放进我的整合包」，最后在这里变成一个档案。")];
    var 况 = el("p", { class: "lead", role: "status" }, "正在找合适的版本…"), 果 = {}, 能 = {}, 模数 = 0, 表 = el("ol", { class: "list" }), 钮 = el("div", { class: "mcget" });
    var 改 = function (k) { return function (e) { r = 我包(); r[k] = e.target.value; 存包(r); S.重画(); }; };
    r.L.forEach(function (x) { var 态字 = el("span", { class: "tag" }, "在找…"); 果[x.id] = 态字; 表.appendChild(el("li", { class: "has" }, el("div", { class: "row" }, S.照(x.im, "thumb mcicon"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("span", { class: "meta" }, el("span", {}, (种们.filter(function (a) { return a[0] === x.t; })[0] || ["", ""])[1]), 态字))), el("button", { class: "star", type: "button", "aria-label": "拿掉 " + x.n, onclick: function () { 进出(x); S.重画(); } }, S.svg("M6 6l12 12M18 6L6 18")))); });
    var 光 = r.L.some(function (x) { return x.t === "shader"; }) && r.l !== "forge" && !r.L.some(function (x) { return x.id === "YL57xq9U"; }), 要 = r.L.concat(光 ? [{ id: "YL57xq9U", n: "Iris 光影加载", t: "mod", 补: 1 }] : []), 见 = {}; 要.forEach(function (x) { 见[x.id] = 1; });
    Promise.all(要.map(function (x) { return 版们(x.id, r.v).then(function (L) { var 有 = 载们.filter(function (a) { return L.some(function (w) { return w.loaders.indexOf(a[0]) >= 0; }); }); if (x.t === "mod" && !x.补) { 模数++; 有.concat(有.some(function (a) { return a[0] === "fabric"; }) && !有.some(function (a) { return a[0] === "quilt"; }) ? [["quilt"]] : []).forEach(function (a) { 能[a[0]] = (能[a[0]] || 0) + 1; }); } var v = 选版(L, x.t === "mod" ? r.l : ""), 字 = 果[x.id]; if (!v) { if (字) { 字.className = "tag warn"; 字.textContent = 有.length && x.t === "mod" ? "只有 " + 有.map(function (a) { return a[1]; }).join("、") + " 的" : r.v + " 没有"; } return []; } if (字) { 字.className = "tag good"; 字.textContent = v.version_number; } var 一 = { id: x.id, v: v, f: 主档(v), t: x.t, 补: x.补 }; return x.t === "mod" ? 前置(v, r.v, r.l, 见).then(function (R) { return [一].concat(R.map(function (y) { return Object.assign(y, { t: "mod", 补: 1 }); })); }) : [一]; }); })).then(function (R) {
      var 全 = [].concat.apply([], R), 有过 = {}, 好 = 全.filter(function (y) { if (!y.f || 有过[y.f.filename]) return false; 有过[y.f.filename] = 1; return true; }), 少 = 全.filter(function (y) { return y.缺; }).length, 自己 = 好.filter(function (y) { return !y.补; }).length, 总 = 好.reduce(function (a, y) { return a + y.f.size; }, 0), 名 = function () { return 我包().n.replace(/[\\/:*?"<>|]/g, " ").trim() || "我的整合包"; };
      况.textContent = 自己 + " 个可以用" + (r.L.length > 自己 ? "，" + (r.L.length - 自己) + " 个没有这个版本" : "") + (好.length > 自己 ? "，自动补上 " + (好.length - 自己) + " 个前置" : "") + (少 ? "，有 " + 少 + " 个前置找不到" : "") + "。一共 " + 大小(总) + "。"; var 更 = 载们.map(function (a) { return a; }).sort(function (a, b) { return (能[b[0]] || 0) - (能[a[0]] || 0); })[0]; if ((能[更[0]] || 0) > (能[r.l] || 0)) 钮.appendChild(el("button", { class: "btn", type: "button", onclick: function () { var q = 我包(); q.l = 更[0]; 存包(q); S.重画(); } }, "换成 " + 更[1] + "，" + (能[更[0]] === 模数 ? 模数 + " 个模组都能用" : "有 " + 能[更[0]] + " 个模组能用"))); if (!自己) return;
      var 载版 = (M.load || {})[r.l]; if (载版 && typeof 载版 === "object") 载版 = 载版[r.v]; var 键 = { fabric: "fabric-loader", quilt: "quilt-loader", forge: "forge", neoforge: "neoforge" }[r.l];
      if (载版) 钮.appendChild(el("button", { class: "btn main", type: "button", onclick: function () {
        var 依 = { minecraft: r.v }; 依[键] = 载版; var 单 = { formatVersion: 1, game: "minecraft", versionId: "1.0.0", name: 名(), summary: "在拾星组的", files: 好.map(function (y) { return { path: 夹(y.t) + y.f.filename, hashes: { sha1: y.f.hashes.sha1, sha512: y.f.hashes.sha512 }, downloads: [y.f.url], fileSize: y.f.size }; }), dependencies: 依 };
        存档(打包([{ n: "modrinth.index.json", b: new TextEncoder().encode(JSON.stringify(单, null, 1)) }], "application/x-modrinth-modpack+zip"), 名() + ".mrpack"); S.说("好了，拖进启动器就会自动装");
      } }, "做成整合包（给启动器用）")); else 钮.appendChild(el("p", { class: "lead" }, 载名[r.l] + " 还没有 " + r.v + " 的版本，换一个加载器。"));
      钮.appendChild(打包钮("全部模组打包下载（" + 大小(总) + "）", 好.map(function (y) { return { url: y.f.url, filename: y.f.filename, 夹: 夹(y.t), size: y.f.size }; }), function () { return 名() + ".zip"; }));
      钮.appendChild(el("p", { class: "lead" }, "第一个很小，拖进 Modrinth App 或 Prism 就会自己下载全部、装好 " + 载名[r.l] + "。第二个是全部档案，解开后放进 .minecraft 资料夹，加载器要自己先装。"));
    }).catch(function (e) { 况.textContent = e.message; });
    var 名框 = el("input", { type: "text", "aria-label": "整合包名字", oninput: function (e) { r = 我包(); r.n = e.target.value.trim().slice(0, 40); 存包(r); } }); 名框.value = r.n;
    return [el("div", { class: "tools" }, 名框), el("div", { class: "tools mcsel" }, el("select", { "aria-label": "游戏版本", onchange: 改("v") }, M.ver.map(function (v) { var o = el("option", { value: v }, "Minecraft " + v); o.selected = v === r.v; return o; })), el("select", { "aria-label": "加载器", onchange: 改("l") }, 载们.map(function (a) { var o = el("option", { value: a[0] }, a[1]); o.selected = a[0] === r.l; return o; }))), 况, 表, 钮];
  }

  /* ---------- 电脑版（Java） ---------- */
  function 电脑页() {
    var 数 = el("p", { class: "lead", role: "status" }), 盒 = el("div"), 钟 = 0, 次 = 0;
    function 跑() {
      var 我 = ++次; 数.textContent = "正在找…"; 盒.textContent = "";
      盒.appendChild(S.列([], 行, 40, function (已) { return 搜(已.length).then(function (r) { if (我 !== 次) return []; 数.textContent = r.n ? r.n.toLocaleString("en") + " 个" : 中的吗(态.q) ? "中文只找得到比较有名的，试试英文名" : "没有符合的"; return 已.length >= r.n ? [] : r.L; }); }));
    }
    var 变 = function () { 存.set("mc-v", 态.v); 存.set("mc-l", 态.l); 跑(); };
    var 框 = el("input", { type: "search", placeholder: { modpack: "找整合包：优化、cobblemon…", mod: "找模组：机械动力、jei…", shader: "找光影：bsl…", resourcepack: "找材质包：faithful…", datapack: "找数据包：terralith…" }[种], "aria-label": "找" + 种们.filter(function (a) { return a[0] === 种; })[0][1], oninput: function (e) { 态.q = e.target.value; clearTimeout(钟); 钟 = setTimeout(跑, 450); } }); 框.value = 态.q;
    var 初 = setTimeout(跑, 0); S.离开(function () { clearTimeout(初); clearTimeout(钟); 次++; });
    return [S.段(种们, 种, function (v) { 种 = v; 态.c = ""; S.重画(); }, "哪一种"), el("div", { class: "tools" }, 框), el("div", { class: "tools mcf" }, S.选单(态, "v", "游戏版本", [["", "所有版本"]].concat(M.ver.map(function (v) { return [v, v]; })), 变), 种 === "mod" || 种 === "modpack" ? S.选单(态, "l", "加载器", [["", "所有加载器"]].concat(载们), 变) : null,
      S.选单(态, "c", "类型", [["", "所有类型"]].concat(类们[种].map(function (c) { return [c, 类名[c]]; })), 变), S.选单(态, "s", "排序", [["downloads", "最多人下载"], ["follows", "最多人收藏"], ["updated", "最近更新"], ["newest", "最新推出"]], 变)), 怎么装(), 数, 盒,
      S.台格([["只放在 CurseForge 的（例如 RLCraft、All the Mods），要过去下载", S.站组([["CurseForge", "https://www.curseforge.com/minecraft/search?class=modpacks"], ["MC 百科（中文介绍）", "https://www.mcmod.cn/modpack.html"]])]]), S.注("资料和档案都来自 Modrinth，作者自己放上去的，每个都直接从官方下载，不经过拾星。中文简介是机器翻的。")];
  }
  /* 给「搜全部」用：回一个 Promise 也行 */
  window.拾星世界找 = function (q) {
    同步(); if (中的吗(q)) { var 号 = 对中(q, 40); return 号.length ? 问("projects", { ids: 号 }).then(function (L) { return L.sort(function (a, b) { return !!中名[b.id] - !!中名[a.id] || b.downloads - a.downloads; }).map(净); }) : Promise.resolve([]); }
    return 问("search", { query: q, limit: 20, facets: [["project_type:mod", "project_type:modpack", "project_type:shader", "project_type:resourcepack"]] }).then(function (r) { return r.hits.filter(function (x) { return x.downloads > 5000; }).map(净); });
  };
  window.拾星世界行 = 行;
  window.拾星世界 = function () {
    同步(); var 几 = 我包().L.length;
    return [S.段([["java", "电脑版"], ["be", "手机版"], ["mine", "我的整合包" + (几 ? "（" + 几 + "）" : "")]], 边, function (v) { 边 = v; 存.set("mc-side", v); S.画(); }, "哪一版")].concat(边 === "be" ? 岩页() : 边 === "mine" ? 包页() : 电脑页());
  };
})();
