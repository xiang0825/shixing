/* 拾星 · 音乐直接听。Audius（音乐人自己放上来、开放给大家整首听）、全世界电台（Radio Browser 的公开目录）、NTS、Mixcloud 的官方播放器。
   都是你的手机直接跟那边连线，不经过拾星；换页也会继续播。 */
(function () {
  "use strict";
  var S = window.拾星, el = S.el, 存 = S.存, 页 = "listen", 态 = { g: "", q: "" }, 台态 = { g: "", q: "" }, 混态 = { g: "lo-fi", q: "" };
  var 名 = "app_name=shixing", A = "https://api.audius.co/v1/", 台主 = ["de1", "nl1", "at1", "fi1"], 存过 = {};
  function 问(u) { return 存过[u] || (存过[u] = fetch(u).then(function (r) { if (!r.ok) throw new Error("没读到，点一下再试"); return r.json(); }).catch(function (e) { delete 存过[u]; throw e instanceof TypeError ? new Error("没连上，点一下再试") : e; })); }
  function 台问(路, i) { i = i || 0; return 问("https://" + 台主[i] + ".api.radio-browser.info/json/" + 路).catch(function (e) { if (i + 1 < 台主.length) return 台问(路, i + 1); throw e; }); }
  function 长(s) { var m = Math.floor(s / 60), h = Math.floor(m / 60); return h ? h + " 小时 " + m % 60 + " 分" : m + ":" + ("0" + Math.floor(s % 60)).slice(-2); }

  /* ---------- 播放条：固定在底栏上面，换页不会停 ---------- */
  var 机 = null, 条 = null, 现 = null, 队 = [], 第 = 0;
  var 放图 = "M8 5v14l11-7z", 停图 = "M8 5v14M16 5v14";
  function 建() {
    if (机) return; 机 = new Audio(); 机.preload = "none";
    机.addEventListener("ended", 下首); 机.addEventListener("error", function () { if (!现 || !机.getAttribute("src")) return; 说况(现.台 ? "这个电台现在没有声音，换一个" : "这首播不出来"); if (!现.台 && 队.length > 1) setTimeout(下首, 1500); });
    机.addEventListener("playing", function () { 说况(""); 画条(); }); 机.addEventListener("pause", 画条); 机.addEventListener("waiting", function () { 说况(现 && 现.台 ? "正在接电台，要几秒…" : "正在接…"); });
  }
  var 况 = ""; function 说况(s) { 况 = s; 画条(); }
  function 播(L, i) {
    建(); 队 = L; 第 = i; 现 = L[i]; if (!现) return; 况 = 现.台 ? "正在接电台，要几秒…" : "正在接…"; 机.src = 现.src; var p = 机.play(); if (p) p.catch(function (e) { if (e.name === "NotAllowedError") 说况("按一下播放"); });
    if (现.记) 台问("url/" + 现.记).catch(function () { });      // 电台目录请大家播的时候告诉它一声，它才排得出热门
    if ("mediaSession" in navigator && window.MediaMetadata) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: 现.n, artist: 现.a || "拾星", artwork: 现.im ? [{ src: 现.im, sizes: "480x480" }] : [] });
      [["play", function () { 机.play(); }], ["pause", function () { 机.pause(); }], ["nexttrack", 队.length > 1 ? 下首 : null], ["previoustrack", 队.length > 1 ? function () { 播(队, (第 - 1 + 队.length) % 队.length); } : null]].forEach(function (a) { try { navigator.mediaSession.setActionHandler(a[0], a[1]); } catch (e) { } });
    }
    画条(); 标现();
  }
  function 下首() { if (现 && !现.台 && 队.length > 1) 播(队, (第 + 1) % 队.length); }
  function 关() { 机.pause(); 机.removeAttribute("src"); 机.load(); 现 = null; if (条) { 条.remove(); 条 = null; } document.body.classList.remove("playing"); 标现(); }
  function 画条() {
    if (!现) return; if (!条) { 条 = el("div", { class: "player", role: "region", "aria-label": "正在播" }); document.body.appendChild(条); document.body.classList.add("playing"); }
    var 在 = !机.paused; 条.textContent = "";
    [S.照(现.im, "pmus"), el("div", { class: "ptxt" }, el("b", {}, 现.n), el("span", {}, 况 || 现.a || "")), el("button", { type: "button", class: "pbtn", "aria-label": 在 ? "暂停" : "播放", onclick: function () { if (机.paused) { if (现.台) 机.src = 现.src; 机.play(); } else 机.pause(); } }, S.svg(在 ? 停图 : 放图)),
      队.length > 1 && !现.台 ? el("button", { type: "button", class: "pbtn", "aria-label": "下一首", onclick: 下首 }, S.svg("M6 5v14l9-7zM18 5v14")) : null, el("button", { type: "button", class: "pbtn", "aria-label": "关掉", onclick: 关 }, S.svg("M6 6l12 12M18 6L6 18"))].forEach(function (x) { if (x) 条.appendChild(x); });
  }
  function 标现() { [].forEach.call(document.querySelectorAll("[data-song]"), function (b) { b.setAttribute("aria-current", 现 && b.getAttribute("data-song") === 现.id ? "true" : "false"); }); }
  function 歌行(L) { return function (x, i) { return el("button", { class: "row song", type: "button", "data-song": x.id, "aria-current": 现 && 现.id === x.id ? "true" : "false", onclick: function () { if (现 && 现.id === x.id) { if (机.paused) 机.play(); else 机.pause(); } else 播(L, L.indexOf(x)); } }, S.照(x.im, "thumb mcicon"), el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("span", { class: "meta" }, x.a ? el("span", {}, x.a) : null, x.补 ? el("span", {}, x.补) : null)), el("span", { class: "end" }, S.svg(放图))); }; }
  function 装(盒, 做, 空) {      // 读好再放进去；读不到给一颗再试的钮
    盒.textContent = ""; 盒.appendChild(el("p", { class: "lead" }, "正在读…")); var 我 = 盒.次 = (盒.次 || 0) + 1;
    做().then(function (L) { if (我 !== 盒.次) return; 盒.textContent = ""; 盒.appendChild(L.length ? S.列(L, 歌行(L), 40) : el("p", { class: "empty" }, 空 || "没有找到，换个字试试。")); }, function (e) { if (我 !== 盒.次) return; 盒.textContent = ""; 盒.appendChild(el("button", { class: "btn", type: "button", onclick: function () { 装(盒, 做, 空); } }, e.message)); });
  }
  function 搜框(态, 字, 跑) { var 钟, f = el("input", { type: "search", placeholder: 字, "aria-label": 字, oninput: function (e) { 态.q = e.target.value; clearTimeout(钟); 钟 = setTimeout(跑, 500); } }); f.value = 态.q; S.离开(function () { clearTimeout(钟); }); return el("div", { class: "tools" }, f); }

  /* ---------- 整首免费听：Audius ---------- */
  var 歌类 = [["", "热门"], ["Pop", "流行"], ["Lo-Fi", "Lo-Fi 放松"], ["Electronic", "电子"], ["Hip-Hop/Rap", "嘻哈"], ["R&B/Soul", "R&B"], ["House", "House"], ["Ambient", "氛围"], ["Jazz", "爵士"], ["Acoustic", "不插电"], ["Rock", "摇滚"], ["Classical", "古典"], ["Soundtrack", "配乐"]];
  function 听() {
    var 盒 = el("div"), 跑 = function () {
      装(盒, function () { var q = 态.q.trim(); return 问(A + (q ? "tracks/search?query=" + encodeURIComponent(q) + "&" : "tracks/trending?time=week&" + (态.g ? "genre=" + encodeURIComponent(态.g) + "&" : "")) + 名).then(function (r) { return (r.data || []).filter(function (x) { return x.is_streamable !== false && !(x.is_stream_gated); }).map(function (x) { return { id: "a" + x.id, n: x.title, a: (x.user || {}).name || "", im: (x.artwork || {})["480x480"] || (x.artwork || {})["150x150"] || "", src: A + "tracks/" + x.id + "/stream?" + 名, 补: 长(x.duration || 0) }; }); }); });
    }; 跑();
    return [S.段(歌类, 态.g, function (v) { 态.g = v; 态.q = ""; S.重画(); }, "种类"), 搜框(态, "找歌或歌手", 跑), 盒, S.注("歌来自 Audius，是音乐人自己放上来给大家整首听的，没有广告。大牌歌手的歌通常不在这里，去「排行榜」用 Spotify、Apple Music 听。")];
  }

  /* ---------- 电台 ---------- */
  var 台类 = [["", "当地热门"], ["zh", "中文"], ["pop", "流行"], ["kpop", "K-pop"], ["chillout", "放松"], ["jazz", "爵士"], ["classical", "古典"], ["news", "新闻"], ["anime", "动漫"], ["lofi", "Lo-Fi"], ["oldies", "老歌"]];
  function 台() {
    var cc = S.位().c, 盒 = el("div"), 跑 = function () {
      装(盒, function () {
        var q = 台态.q.trim(), 参 = "hidebroken=true&is_https=true&reverse=true&limit=200&order=" + (!q && (!台态.g || 台态.g === "zh") ? "votes&" : "clickcount&") + (q ? "name=" + encodeURIComponent(q) : 台态.g === "zh" ? "language=chinese" : 台态.g ? "tag=" + 台态.g : "countrycode=" + cc);
        return 台问("stations/search?" + 参).then(function (L) {
          var 见 = {}, 出 = L.filter(function (x) { var u = x.url_resolved || x.url, k = x.name.trim().toLowerCase(); if (!/^https:/.test(u) || x.hls === 1 && !机能("application/vnd.apple.mpegurl") || 见[k] || 见[u] || x.lastcheckok !== 1 || !q && 台态.g === "zh" && x.countrycode === "CN") return false; 见[k] = 见[u] = 1; return true; }).map(function (x) { return { id: "r" + x.stationuuid, 记: x.stationuuid, 台: 1, 国: x.countrycode, n: x.name.trim(), a: [x.country, x.language].filter(Boolean).join("，").slice(0, 40), im: /^https:/.test(x.favicon) ? x.favicon : "", src: x.url_resolved || x.url, 补: (x.tags || "").split(",").slice(0, 2).join("、") }; });
          var 近 = { MY: 0, SG: 1, TW: 2, HK: 3 }; if (!q && 台态.g === "zh") 出.sort(function (a, b) { return (a.国 in 近 ? 近[a.国] : 9) - (b.国 in 近 ? 近[b.国] : 9); }); return 出;
        });
      }, "这里没有找到电台。");
    }; 跑();
    var N = [["1", "https://stream-relay-geo.ntslive.net/stream"], ["2", "https://stream-relay-geo.ntslive.net/stream2"]].map(function (a) { return { id: "nts" + a[0], 台: 1, n: "NTS " + a[0], a: "伦敦的独立电台，不停放各地的好音乐", im: "", src: a[1] }; });
    return [S.位条("换地区"), S.段(台类, 台态.g, function (v) { 台态.g = v; 台态.q = ""; S.重画(); }, "种类"), 搜框(台态, "找电台，例如 988、BBC", 跑), !台态.g && !台态.q ? S.列(N, 歌行(N), 19) : null, 盒, S.注("电台名单来自 Radio Browser，是大家一起登记的公开目录，声音直接从电台那边来，按下去要等一到四秒才有声音。有些电台自己会播广告，也可能有登记错或停播的。")];
  }
  function 机能(t) { return !!document.createElement("audio").canPlayType(t); }

  /* ---------- Mixcloud ---------- */
  var 混类 = [["lo-fi", "Lo-Fi"], ["chillout", "放松"], ["house", "House"], ["deep-house", "Deep House"], ["techno", "Techno"], ["hip-hop", "嘻哈"], ["rnb", "R&B"], ["jazz", "爵士"], ["disco", "Disco"], ["trance", "Trance"], ["drum-bass", "Drum & Bass"], ["ambient", "氛围"], ["k-pop", "K-pop"], ["reggae", "雷鬼"], ["classical", "古典"]];
  function 开混(x) {
    if (现) 关(); S.弹({ n: x.name, 无图: 1, 副: 1, 类: "Mixcloud", u: x.url, 行: [(x.user || {}).name || "", 长(x.audio_length || 0)], 标: (x.tags || []).slice(0, 4).map(function (t) { return t.name; }), 体: el("iframe", { class: "mix", title: "Mixcloud 播放器", src: "https://www.mixcloud.com/widget/iframe/?hide_cover=1&light=1&feed=" + encodeURIComponent(x.key), allow: "autoplay; encrypted-media", loading: "lazy" }), 钮: [["到 Mixcloud 听", x.url]] });
  }
  function 混() {
    var 盒 = el("div"), 跑 = function () {
      盒.textContent = ""; 盒.appendChild(el("p", { class: "lead" }, "正在读…")); var 我 = 盒.次 = (盒.次 || 0) + 1, q = 混态.q.trim();
      问("https://api.mixcloud.com/" + (q ? "search/?type=cloudcast&q=" + encodeURIComponent(q) + "&" : "discover/" + 混态.g + "/popular/?") + "limit=60").then(function (r) {
        if (我 !== 盒.次) return; 盒.textContent = ""; var L = r.data || []; 盒.appendChild(L.length ? S.列(L, function (x) { return el("button", { class: "row song", type: "button", onclick: function () { 开混(x); } }, S.照((x.pictures || {}).large, "thumb mcicon"), el("span", { class: "mid" }, el("span", { class: "name" }, x.name), el("span", { class: "meta" }, el("span", {}, (x.user || {}).name || ""), el("span", {}, 长(x.audio_length || 0)), x.play_count ? el("span", {}, S.万(x.play_count) + " 次播放") : null)), el("span", { class: "end" }, S.svg(放图))); }, 30) : el("p", { class: "empty" }, "没有找到，换个字试试。"));
      }, function (e) { if (我 !== 盒.次) return; 盒.textContent = ""; 盒.appendChild(el("button", { class: "btn", type: "button", onclick: 跑 }, e.message)); });
    }; 跑();
    return [S.段(混类, 混态.g, function (v) { 混态.g = v; 混态.q = ""; S.重画(); }, "种类"), 搜框(混态, "找混音或 DJ", 跑), 盒, S.注("来自 Mixcloud，用它自己的播放器播，一场通常一两个小时。关掉小窗就会停；想边听边做别的，按「到 Mixcloud 听」用它的 App。")];
  }

  window.拾星音乐 = function (榜) {
    return [S.段([["listen", "直接听"], ["radio", "电台"], ["mix", "DJ 混音"], ["chart", "排行榜"], ["place", "更多地方"]], 页, function (v) { 页 = v; S.画(); }, "怎么听")].concat(页 === "radio" ? 台() : 页 === "mix" ? 混() : 页 === "chart" ? 榜() : 页 === "place" ? window.拾星地方("music") : 听());
  };
})();
