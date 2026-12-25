/* 拾星 · 漫画、小说、音乐还能去哪里看、哪里听。每一家都在 2026-12-25 用手机身份从马来西亚打开过；
   「没看到广告」＝那天打开首页，没有向广告网络要东西。项＝[名字, 网址, 一句话, 标签们] */
(function () {
  "use strict";
  var S = window.拾星, el = S.el, 无 = "没看到广告", 有 = "有广告", 免 = "免费";
  var 表 = {
    comic: [["中文", [
      ["LINE WEBTOON", "https://www.webtoons.com/zh-hant/", "条漫最多，每天都有新的一话。也有 App", [免, 无]],
      ["CCC 追漫台", "https://www.creative-comic.tw/zh", "台湾文化单位办的，台湾原创漫画", [无]],
      ["BOOK☆WALKER 台湾", "https://www.bookwalker.com.tw/", "台湾角川的电子书，买了就能一直看，有免费试读", ["要买", 有]],
      ["MOJOIN", "https://www.mojoin.com/", "台湾原创漫画和小说", [免, 有]]]],
      ["英文（日本漫画官方版，跟日本同步）", [
        ["MANGA Plus", "https://mangaplus.shueisha.co.jp/updates", "集英社官方，《海贼王》这些最新几话免费看。也有 App", [免, 无]],
        ["Manga UP!", "https://global.manga-up.com/", "Square Enix 官方，每天送点数可以看", ["每天送", 无]],
        ["Tapas", "https://tapas.io/comics", "英文条漫和小说，每天更新", [无]],
        ["INKR", "https://comics.inkr.com/", "日漫、韩漫、欧美漫画都有", [无]],
        ["Comikey", "https://comikey.com/", "跟日本出版社合作的官方英文版", [无]],
        ["GlobalComix", "https://globalcomix.com/", "独立漫画最多", [无]],
        ["Omoi", "https://www.omoi.com/", "以前叫 Azuki，正版日漫", [有]]]],
      ["日文（原版，很多整部免费）", [
        ["カドコミ", "https://comic-walker.com/", "角川的，免费连载很多", [免, 无]],
        ["サンデーうぇぶり", "https://www.sunday-webry.com/", "小学馆 Sunday 系的漫画", [免, 无]],
        ["少年ジャンプ＋", "https://shonenjumpplus.com/", "集英社，原创连载第一次看都免费", [免, 有]],
        ["となりのヤングジャンプ", "https://tonarinoyj.jp/", "《一拳超人》在这里连载", [免, 有]],
        ["pixiv コミック", "https://comic.pixiv.net/", "各家出版社集合在一起", [免, 有]]]]],
    novel: [["中文", [
      ["镜文学", "https://www.mirrorfiction.com/", "台湾的原创小说，每天更新", [无]],
      ["维基文库", "https://zh.wikisource.org/zh-hans/", "古典名著、诗词、历史文献，全部免费", [免, 无]],
      ["古登堡中文书", "https://www.gutenberg.org/browse/languages/zh", "没有版权问题的中文老书，可以下载", [免, 无]],
      ["角角者", "https://www.kadokado.com.tw/", "台湾角川的原创小说。有些分类是成人的，自己留意", [无]],
      ["u-Pustaka 国家图书馆", "https://www.u-pustaka.gov.my/", "马来西亚国家图书馆的网上借书，要先登记会员", [免, 无]]]],
      ["英文", [
        ["Standard Ebooks", "https://standardebooks.org/ebooks", "把经典重新排版得很漂亮，可以下载到手机", [免, 无]],
        ["Scribble Hub", "https://www.scribblehub.com/", "网络小说，每天很多新章节", [免, 无]],
        ["Royal Road", "https://www.royalroad.com/fictions/trending", "最大的英文网络小说站，奇幻最多", [免, 有]],
        ["Wattpad", "https://www.wattpad.com/", "什么都有，爱情最多。也有 App", [免, 有]],
        ["WebNovel", "https://www.webnovel.com/", "中国网文的英文版，也有原创", [有]],
        ["Inkitt", "https://www.inkitt.com/", "新作者的小说", [免, 无]],
        ["J-Novel Club", "https://j-novel.club/", "日本轻小说官方英文版，要会员，有试读", ["要会员", 无]]]],
      ["日文", [
        ["カクヨム", "https://kakuyomu.jp/", "角川的网络小说", [免, 无]],
        ["小説家になろう", "https://syosetu.com/", "很多动画的原作都从这里来", [免, 有]]]],
      ["用听的", [
        ["LibriVox", "https://librivox.org/", "志愿者念的有声书，全部免费，英文最多", [免, 无]]]]],
    music: [["整首、整场免费听", [
      ["Mixcloud", "https://www.mixcloud.com/", "DJ 混音、电台节目，一放就一两个小时", [免, 无]],
      ["SoundCloud", "https://soundcloud.com/discover", "新人和混音最多。也有 App", [免, 无]],
      ["Audiomack", "https://audiomack.com/", "嘻哈、非洲节奏最多，可以离线听", [免, 无]],
      ["Bandcamp", "https://bandcamp.com/discover", "直接跟歌手买，大部分可以先整首听", [无]],
      ["SomaFM", "https://somafm.com/", "三十几个电台，靠听众捐款，说明不放广告", [免, 无]],
      ["Internet Archive 现场", "https://archive.org/details/etree", "几十万场演唱会录音", [免, 无]],
      ["Jamendo", "https://www.jamendo.com/start", "独立音乐人，可以免费下载", [免, 无]],
      ["Free Music Archive", "https://freemusicarchive.org/music/charts/this-week", "可以合法下载来做影片配乐", [免, 有]]]],
      ["马来西亚", [
        ["JOOX", "https://www.joox.com/my-zh_cn", "中文歌很多，有歌词。要登录", [无]],
        ["SYOK", "https://syok.my/", "Astro 的电台都在这里，像 MY FM、MELODY", [免, 有]]]],
      ["大家都用的", [
        ["YouTube Music", "https://music.youtube.com/", "什么都有，免费版会插广告", [免, 有]],
        ["Spotify", "https://open.spotify.com/", "免费版会插广告", [免, 有]],
        ["Deezer", "https://www.deezer.com/en/", "有免费版和会员", []],
        ["Tidal", "https://tidal.com/", "音质最好，要会员", ["要会员"]],
        ["Radio Garden", "https://radio.garden/", "转地球听全世界的电台", [免, 有]]]]]
  };
  window.拾星地方 = function (哪) {
    return 表[哪].map(function (g) {
      return el("section", {}, el("h2", {}, g[0]), el("ol", { class: "list" }, g[1].map(function (x) {
        return el("li", {}, el("a", { class: "row", href: S.外(x[1]), target: "_blank", rel: "noopener" }, el("span", { class: "mid" }, el("span", { class: "name" }, x[0]), el("span", { class: "desc" }, x[2]), el("span", { class: "meta" }, x[3].map(function (t) { return el("span", { class: "tag" + (t === 无 || t === 免 ? " good" : "") }, t); }))), el("span", { class: "end" }, S.svg(S.图标.out))));
      })));
    });
  };
})();
