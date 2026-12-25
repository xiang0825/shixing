/* 只管手机通知，不碰网页的读取（所以不会害网页变旧）。
   被叫醒时自己去读最新价钱，跟存在这台手机里的清单比，再决定显示什么。 */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
function 库(做) { return new Promise(function (好) { var q = indexedDB.open("shixing", 1); q.onupgradeneeded = function () { q.result.createObjectStore("k"); }; q.onerror = function () { 好(null); }; q.onsuccess = function () { 做(q.result, 好); }; }); }
function 取(键) { return 库(function (d, 好) { var r = d.transaction("k").objectStore("k").get(键); r.onsuccess = function () { 好(r.result); }; r.onerror = function () { 好(null); }; }); }
function 放(键, 值) { return 库(function (d, 好) { var t = d.transaction("k", "readwrite"); t.objectStore("k").put(值, 键); t.oncomplete = function () { 好(1); }; t.onerror = function () { 好(0); }; }); }
function 读(u) { return fetch(u + "?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); }).catch(function () { return {}; }); }
self.addEventListener("push", function (e) {
  e.waitUntil(Promise.all([取("box"), 取("ring"), 取("sent"), 读("prices.json"), 读("steam.json"), 读("brief.json")]).then(function (R) {
    var 想 = R[0] || [], 响 = R[1] || {}, 送过 = R[2] || {}, 价 = R[3], 蒸 = R[4], 报 = R[5], 盯 = 响.g || {}, 行 = [], 标 = "", 址 = "./";
    想.forEach(function (x) { var n = 价[x[0]], 前 = 送过[x[0]] || x[2]; if (n && 前 && n < 前) { 行.push(x[1].slice(0, 30) + " " + (x[3] || "RM ") + n + "，原来 " + 前); 送过[x[0]] = n; } });
    if (行.length) { 标 = "你想买的降价了"; 址 = "./#/box/buy"; }
    var 游 = []; Object.keys(盯).forEach(function (a) { var x = 蒸[a], 前 = 送过["s" + a] || 盯[a]; if (x && (x[1] < 前 - 0.01 || 响.s && x[4] > Math.max(响.s, 送过["t" + a] || 0))) { 送过["t" + a] = x[4]; 游.push(x[0].slice(0, 26) + " RM " + x[1] + "，-" + x[2] + "%" + (x[3] ? "，史上最低" : "")); 送过["s" + a] = x[1]; } });
    if (游.length) { 标 = 标 ? "降价和游戏折扣" : "你盯着的游戏打折了"; if (址 === "./") 址 = "./#/play/sale"; 行 = 行.concat(游); }
    if (!行.length) { 标 = 报.t || "拾星更新了"; 行 = 报.l && 报.l.length ? 报.l : ["打开看看今天有什么。"]; 址 = "./#/today"; }
    return 放("sent", 送过).then(function () { return self.registration.showNotification(标, { body: 行.slice(0, 4).join("\n"), icon: "icon-180.png", badge: "icon-180.png", tag: "shixing", data: 址 }); });
  }));
});
self.addEventListener("notificationclick", function (e) { e.notification.close(); var u = new URL(e.notification.data || "./", self.registration.scope).href; e.waitUntil(self.clients.matchAll({ type: "window" }).then(function (L) { if (L[0]) return L[0].navigate(u).then(function (c) { return (c || L[0]).focus(); }); return self.clients.openWindow(u); })); });
