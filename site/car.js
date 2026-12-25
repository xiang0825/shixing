/* 拾星 · 车。新车（全部牌子、车款、款式和规格）、二手车、最多人买、养车。
   全部是马来西亚的资料；算月供、路税、油钱都在手机里算。 */
(function () {
  "use strict";
  var S = window.拾星, el = S.el, 段 = S.段, 注 = S.注, 外 = S.外, rm = S.rm, 存 = S.存, 列 = S.列, 说 = S.说, 照 = S.照, 万 = S.万, 选单 = S.选单, 要 = S.要, 站排 = S.站排, E = encodeURIComponent;
  var 等 = function () { return [el("p", { class: "empty" }, "正在读…")]; };
  var 总 = function () { return window.D.car || { b: [], m: [] }; }, 牌料 = function (b) { return window.D["car_" + b.replace(/-/g, "_")] || {}; };

  /* ---------- 中文 ---------- */
  var 中牌 = { perodua: "国产", proton: "宝腾", toyota: "丰田", honda: "本田", nissan: "日产", mazda: "马自达", mitsubishi: "三菱", bmw: "宝马", "mercedes-benz": "奔驰 马赛地", volkswagen: "大众 福士", hyundai: "现代", kia: "起亚", ford: "福特", peugeot: "标致", isuzu: "五十铃", suzuki: "铃木", volvo: "富豪 沃尔沃", audi: "奥迪", lexus: "雷克萨斯 凌志", mini: "迷你", subaru: "斯巴鲁", "land-rover": "路虎 揽胜", porsche: "保时捷", byd: "比亚迪", chery: "奇瑞", jaecoo: "捷酷", "great-wall": "长城 哈弗 坦克 欧拉 魏牌", haval: "哈弗", tesla: "特斯拉", zeekr: "极氪", xpeng: "小鹏", leapmotor: "零跑", jetour: "捷途", geely: "吉利", gac: "广汽", aion: "埃安", denza: "腾势", neta: "哪吒", mg: "名爵", maxus: "大通", wuling: "五菱", jaguar: "捷豹", jeep: "吉普", infiniti: "英菲尼迪", chevrolet: "雪佛兰", citroen: "雪铁龙", renault: "雷诺", lotus: "莲花", maserati: "玛莎拉蒂", "alfa-romeo": "阿尔法罗密欧", smart: "精灵", icaur: "奇瑞", foton: "福田", dongfeng: "东风", jac: "江淮", jmc: "江铃", seres: "赛力斯", borgward: "宝沃", daihatsu: "大发", ferrari: "法拉利", lamborghini: "林宝坚尼 兰博基尼", bentley: "宾利", "rolls-royce": "劳斯莱斯", "aston-martin": "阿斯顿马丁", mclaren: "迈凯伦" };
  var 中款 = { corolla: "花冠 卡罗拉", camry: "佳美 凯美瑞", vios: "威驰", yaris: "雅力士", hilux: "海拉克斯", alphard: "埃尔法", vellfire: "威尔法", harrier: "", fortuner: "", city: "锋范", civic: "思域", accord: "雅阁", crv: "", jazz: "飞度", odyssey: "奥德赛", golf: "高尔夫", polo: "", passat: "帕萨特", beetle: "甲壳虫", tiguan: "途观", xtrail: "奇骏", almera: "", teana: "天籁", sylphy: "轩逸", cclass: "", pajero: "帕杰罗", lancer: "蓝瑟", outlander: "欧蓝德", triton: "", tucson: "途胜", santafe: "圣达菲", elantra: "伊兰特", sonata: "索纳塔", carnival: "嘉华", cayenne: "卡宴", macan: "", panamera: "帕拉梅拉", jimny: "吉姆尼", swift: "雨燕", forester: "森林人", prado: "", landcruiser: "陆地巡洋舰", dolphin: "海豚", seal: "海豹", sealion7: "海狮", modely: "", model3: "" };
  var 型名 = { Sedan: "轿车", Hatchback: "掀背", SUV: "SUV", MPV: "MPV", PickUp: "皮卡", Pickup: "皮卡", Truck: "皮卡", Coupe: "跑车", Convertible: "敞篷", Wagon: "旅行车", Van: "货车", Commercial: "商用车", Crossover: "SUV" };
  var 能名 = { "油": "汽油", "柴": "柴油", "混": "混动", "插": "插电混动", "电": "纯电" };
  function 型(t) { return 型名[t] || (/pick/i.test(t || "") ? "皮卡" : t || ""); }
  function 能字(s) { return (s || "").split("").map(function (c) { return 能名[c] || ""; }).filter(Boolean).join("、"); }
  var 大名 = { Price: "各地价钱", Options: "可以加装", "Annual Costs": "每年要付", "Five Years": "养车大约花多少（来源估的）", Warranty: "保固", Powertrain: "动力", Drivetrain: "变速箱和驱动", "Performance And Efficiency": "加速和油耗", Dimensions: "尺寸和轮胎", Chassis: "底盘", "Crash Safety Ratings": "碰撞测试", Safety: "安全", Lighting: "灯", Cabin: "车厢", Convenience: "方便的功能" };
  var 小名 = { Peninsular: "半岛", Langkawi: "浮罗交怡", Sabah: "沙巴", Labuan: "纳闽", Sarawak: "砂拉越", Insurance: "保险（没有折扣时）", "Road Tax": "路税", "Warranty Manufacturer": "原厂保固", "Warranty Extended": "延长保固", Notes: "备注", "Engine Tech": "引擎技术", "Five Total": "五年一共（一年走两万公里）", Total: "第一年一共", "Fuel Costs": "第一年油钱", "Servicing Costs": "第一年保养", "Consumable Costs": "第一年耗材（轮胎、电池这些）", Capacity: "排量", Horsepower: "马力", Arrangement: "气缸排列", Torque: "扭力", "Timing Type": "正时", Fuel: "用什么", "Bore x Stroke": "缸径×行程", "Compression Ratio": "压缩比", "Number of Motors": "几个电机", "Motor Horsepower": "电机马力", "Motor Torque": "电机扭力", "Battery Type": "电池种类", "Battery Capacity": "电池容量", "EV Range": "充满能跑", "Charging Rate (AC)": "慢充功率", "Charger Type (AC)": "慢充插头", "Charging Rate (DC)": "快充功率", "Charger Type (DC)": "快充插头", V2L: "对外供电", Type: "种类", "Transmission Name": "变速箱名称", Manufacturer: "谁做的", Driveline: "驱动", Ratios: "几速",
    "0-100 km/h": "0 到 100 公里", "Top Speed": "最高时速", "Rated Economy": "官方油耗", Co2: "二氧化碳", Length: "长", Width: "宽", Height: "高", Wheelbase: "轴距", Doors: "车门", Seats: "座位", "Boot Space": "后车厢", "Fuel Tank": "油箱", Weight: "重量", "Tyre Front": "前轮胎", "Tyre Rear": "后轮胎", "Spare Tyre": "备胎", "Factory Tyres": "原厂轮胎", "Wiper Blade (Driver)": "雨刷（司机边）", "Wiper Blade (Passenger)": "雨刷（乘客边）", "Wiper Blade (Rear)": "雨刷（后面）", Assembly: "哪里组装", "Front Suspension": "前悬挂", "Rear Suspension": "后悬挂", "Front Wheels": "前轮圈", "Rear Wheels": "后轮圈", "Front Brakes": "前刹车", "Rear Brakes": "后刹车", Steering: "方向盘", "Chassis Notes": "底盘备注",
    Airbags: "安全气囊", "ABS/EBD": "ABS 防锁死", "Stability Control": "车身稳定", Alarm: "警报", Immobilizer: "防盗锁", "Airbag Disable Function": "气囊可以关", "Child Safety Lock": "儿童锁", "Seat Belts": "安全带", "Blind Spot Info System": "盲点提醒", ISOFIX: "儿童座椅接口", "Autonomous Braking System": "自动刹车", "Lane-keeping Assist": "车道保持", "Collision Warning": "碰撞提醒", "Seatbelt Reminder": "没绑安全带提醒", "Night Vision": "夜视", "Safety Notes": "安全备注", Headlamps: "头灯", Taillamps: "尾灯", "Front Foglamps": "前雾灯", "LED Daytime Running Lights": "日行灯", "Rear Foglamps": "后雾灯", "Wing Mirror Turn Indicators": "后视镜转向灯",
    "Seats Front": "前座", "Seats Rear": "后座", "Front Air-con": "前面冷气", "Rear Air-con": "后面冷气", Sunroof: "天窗", "Power Sockets": "电源插口", "Interior Lighting": "车内灯", Cupholders: "杯架", Sunshades: "遮阳帘", Audio: "音响和屏幕", "Power Windows": "电动窗", "Auto Start/Stop": "停车自动熄火", "Cruise Control": "定速巡航", "Engine Start": "怎么启动", Tiptronic: "手自一体", "Hill Start Assist": "上坡辅助", "Paddle Shift": "换挡拨片", "Auto Headlamps": "自动头灯", "Steering Audio Control": "方向盘控制音响", "Auto Wipers": "自动雨刷", "Steering Tilt": "方向盘上下调", Bluetooth: "蓝牙", "Steering Telescopic": "方向盘前后调", Navigation: "导航", "Electric Steering Adjustment": "电动调方向盘", "Parking Sensor Front": "前面停车感应", "Parking Sensor Rear": "后面停车感应", "Head-up Display": "抬头显示", Locks: "车锁", "Reverse Camera": "倒车镜头", "Auto Parking": "自动停车", "Power Door": "电动车门", "Folding Wing Mirrors": "后视镜可以折", "Boot Operation": "后车厢怎么开", "Instrument Cluster": "仪表板", "Parking Brake": "手刹", "Convenience Notes": "其他功能", "ASEAN NCAP": "东盟 NCAP", EuroNCAP: "欧洲 NCAP", ANCAP: "澳洲 ANCAP" };
  var 值名 = { "Petrol": "汽油", "Diesel": "柴油", "Electric": "纯电", "Petrol Hybrid": "汽油混动", "Petrol Hybrid/REV": "汽油混动", "Petrol Plug-in Hybrid": "插电混动", "Yes": "有", "No": "没有", "None": "没有", "Malaysia": "马来西亚", "Thailand": "泰国", "Japan": "日本", "China": "中国", "Germany": "德国", "Indonesia": "印尼", "Korea": "韩国", "South Korea": "韩国", "United Kingdom": "英国", "Spain": "西班牙", "Italy": "意大利", "Hungary": "匈牙利", "Mexico": "墨西哥", "Austria": "奥地利", "Slovakia": "斯洛伐克", "Belgium": "比利时", "France": "法国", "Sweden": "瑞典", "India": "印度", "Front Wheel Drive": "前轮驱动", "Rear Wheel Drive": "后轮驱动", "All Wheel Drive": "四轮驱动", "Four Wheel Drive": "四轮驱动", "Conventional Automatic": "自动挡", "Single Ratio Automatic": "自动挡（单速）", "Dual-clutch Automatic (Wet)": "双离合自动挡（湿式）", "Dual-clutch Automatic (Dry)": "双离合自动挡（干式）", "Continuously Variable Automatic": "CVT 自动挡", "Continuously Variable Transmission": "CVT 自动挡", "CVT": "CVT 自动挡", "Manual": "手动挡", "Automated Manual": "自动离合手动挡", "Electronic": "电子手刹", "Keyless Push Button": "免钥匙，按钮启动", "Keyless Push Start": "免钥匙，按钮启动", "Manual Key": "插钥匙启动", "Keyless Operation": "免钥匙", "Remote Control Activation": "遥控", "Full LCD Monitor": "全液晶", "Ventilated Disc": "通风碟刹", "Solid Disc": "实心碟刹", "Drum": "鼓刹", "Drums": "鼓刹", "Chain": "链条", "Belt": "皮带", "All Seats": "全部座位", "For All Seats": "全部座位", "Front Seats Only": "只有前座", "Adaptive Cruise Control": "自适应巡航（会跟车）", "Passive Cruise Control": "普通定速", "Steering Correction": "会自动修正方向", "Warning Only": "只提醒", "Space Saver": "小备胎", "Tyre Repair Kit": "没有备胎，有补胎工具", "Full Size": "全尺寸备胎", "Lithium Iron Phosphate (LFP)": "磷酸铁锂", "Lithium-ion": "锂离子", "Multi-link": "多连杆", "MacPherson Strut": "麦弗逊", "MacPherson Struts": "麦弗逊", "Torsion Beam": "扭力梁", "Double Wishbones": "双叉臂", "Double Wishbone": "双叉臂", "Unibody": "一体式车身", "Ladder Frame": "大梁车架", "Manual for Rear Doors": "后门手动儿童锁", "Rear Vents": "后座有出风口", "Rear AC Vents": "后座有出风口", "LED Projector": "LED 鱼眼头灯", "Panoramic Glass Roof": "全景玻璃顶", "Panoramic Sliding Sunroof": "全景天窗", "Manual Operation": "手动开", "Handbrake": "手拉手刹", "Foot Brake": "脚踩手刹" };
  function 值(v, 小) {
    if (!v) return "—"; var z = v === "Electronic" && 小 !== "Parking Brake" ? "电子" : v === "Manual Operation" && 小 !== "Boot Operation" ? "手动" : v === "Manual" && 小 && 小 !== "Type" && 小 !== "Transmission Name" ? "手动" : 值名[v]; if (z) return z; if (v.length > 70) return v;
    v = v.replace(/ ?\/ Unlimited km ?\* ?whichever comes first/i, " / Unlimited km");
    return v.replace(/^Yes, /, "有，").replace(/ seconds\b/, " 秒").replace(/ litres\b/i, " 公升").replace(/(\d) hp at ([\d,]+)( to [\d,]+)? rpm/, function (_, a, b, c) { return a + " 匹（" + b + (c ? c.replace(" to ", "～") : "") + " 转）"; }).replace(/(\d) hp\b/, "$1 匹").replace(/ Nm at ([\d,]+)( to [\d,]+)? rpm/, function (_, b, c) { return " Nm（" + b + (c ? c.replace(" to ", "～") : "") + " 转）"; })
      .replace(/(\d+) years?/ig, "$1 年").replace(/(\d) \/ Unlimited km/i, "$1，不限公里").replace(/年 \/ Unlimited km/ig, "年，不限公里").replace(/年 \/ /g, "年或 ").replace(/ ?\* whichever comes first/i, "（先到为准）").replace("(Peninsular ref.)", "（照半岛价算）").replace(/ inch\b/, " 寸").replace(/ \(NEDC\)/, "（NEDC）").replace(/ \(WLTP\)/, "（WLTP）");
  }
  function 找值(规, 大, 小) { for (var i = 0; i < 规.length; i++) if (规[i][0] === 大) for (var j = 0; j < 规[i][1].length; j++) if (规[i][1][j][0] === 小) return 规[i][1][j][1]; return ""; }
  function 拆(表, i) { return (表 || []).map(function (g) { return [g[0], g[1].map(function (r) { return [r[0], typeof r[1] === "string" ? r[1] : r[1][i]]; }).filter(function (r) { return r[1]; })]; }).filter(function (g) { return g[1].length; }); }
  function 数(s) { var m = /[\d,]+(\.\d+)?/.exec(s || ""); return m ? +m[0].replace(/,/g, "") : 0; }

  /* ---------- 算钱 ---------- */
  function 月供(借, 率, 年) { 年 = Math.max(1, 年 || 1); var r = 率 / 1200, n = 年 * 12; return 借 <= 0 ? 0 : r ? 借 * r / (1 - Math.pow(1 + r, -n)) : 借 / n; }
  function 路税(cc, 轿) {      // 半岛私人汽油、柴油车；跟 CarBase 上一百多款对过，全部一样
    var 表 = 轿 ? [[1000, 20], [1200, 55], [1400, 70], [1600, 90], [1800, 200, .4, 1600], [2000, 280, .5, 1800], [2500, 380, 1, 2000], [3000, 880, 2.5, 2500], [Infinity, 2130, 4.5, 3000]] : [[1000, 20], [1200, 85], [1400, 100], [1600, 120], [1800, 300, .3, 1600], [2000, 360, .4, 1800], [2500, 440, .8, 2000], [3000, 840, 1.6, 2500], [Infinity, 1640, 1.6, 3000]];
    var a = 表.filter(function (x) { return cc <= x[0]; })[0]; return cc > 0 ? a[1] + (a[2] ? (cc - a[3]) * a[2] : 0) : 0;
  }
  var 贷 = { 首: +存.get("car-dp", 10), 率: +存.get("car-ir", 6.75), 年: +存.get("car-yr", 9) };
  function 数框(名, 值0, 尾, 变, 步) { var i = el("input", { type: "number", inputmode: "decimal", min: 0, step: 步 || "any", value: 值0, "aria-label": 名, oninput: function () { 变(Math.max(0, +i.value || 0)); } }); return el("label", { class: "nf" }, el("span", {}, 名), el("span", { class: "nfi" }, i, el("small", {}, 尾))); }
  function 月供卡(价, 可改, 知会) {
    var 出 = el("p", { class: "big" }), 细 = el("p", { class: "sub2" }), 现价 = 价;
    function 算() { var 年 = Math.max(1, 贷.年 || 1), 借 = 现价 * (1 - Math.min(100, 贷.首) / 100), m = 月供(借, 贷.率, 年); 出.textContent = "每个月 " + rm(Math.round(m)); 细.textContent = "先付 " + rm(Math.round(现价 - 借)) + "，借 " + rm(Math.round(借)) + "，利息一共约 " + rm(Math.round(m * 年 * 12 - 借)) + "。"; 存.set("car-dp", 贷.首); 存.set("car-ir", 贷.率); 存.set("car-yr", 年); if (知会) 知会(m); }
    var 卡 = el("div", { class: "card calc" }, 出, 细, el("div", { class: "nfs" }, 可改 ? 数框("车价", 价, "RM", function (v) { 现价 = v; 算(); }) : null, 数框("首付", 贷.首, "%", function (v) { 贷.首 = v; 算(); }), 数框("年利率", 贷.率, "%", function (v) { 贷.率 = v; 算(); }), 数框("几年", 贷.年, "年", function (v) { if (v >= 1) { 贷.年 = Math.min(30, v); 算(); } })), el("p", { class: "sub2" }, "2026 年 6 月起，新车贷照还欠的钱算利息（EIR），银行报给你的就是这个数。以前说的平息大约要乘 1.8 才是它。最后以银行批的为准。"));
    算(); 卡.换价 = function (p) { 现价 = p; 算(); }; return 卡;
  }

  /* ---------- 不在马来西亚：先给当地的网站 ---------- */
  var 各国 = { SG: [["sgCarMart", "https://www.sgcarmart.com/"], ["Motorist 新加坡", "https://www.motorist.sg/"], ["Carousell", "https://www.carousell.sg/categories/cars-32/"]], TW: [["8891 新车", "https://c.8891.com.tw/"], ["8891 二手车", "https://auto.8891.com.tw/"], ["Yahoo 汽车", "https://autos.yahoo.com.tw/"]], HK: [["28Car", "https://www.28car.com/"]], US: [["Cars.com", "https://www.cars.com/"], ["Edmunds", "https://www.edmunds.com/"], ["CarGurus", "https://www.cargurus.com/"], ["KBB", "https://www.kbb.com/"]], GB: [["Auto Trader", "https://www.autotrader.co.uk/"], ["Parkers", "https://www.parkers.co.uk/"]], JP: [["カーセンサー", "https://www.carsensor.net/"]], KR: [["엔카", "https://www.encar.com/"]], TH: [["One2car", "https://www.one2car.com/"], ["Headlight Magazine", "https://www.headlightmag.com/"]], ID: [["Mobil123", "https://www.mobil123.com/"], ["Oto", "https://www.oto.com/"]], PH: [["AutoDeal", "https://www.autodeal.com.ph/"]], VN: [["Chợ Tốt Xe", "https://xe.chotot.com/"]], AU: [["carsales", "https://www.carsales.com.au/"], ["Drive", "https://www.drive.com.au/"]], IN: [["CarDekho", "https://www.cardekho.com/"], ["CarWale", "https://www.carwale.com/"]] };
  function 外国() { var c = S.位().c; return c === "MY" ? null : el("div", {}, 站排((各国[c] || []).concat([["Facebook 市集", "https://www.facebook.com/marketplace/category/vehicles"], ["Google 找当地的车", "https://www.google.com/search?q=" + E("cars for sale " + c)]]), S.国字(c) + "的车先到这些网站看"), el("p", { class: "card note" }, "下面的车价、路税和油价是马来西亚的。")); }

  /* ---------- 新车 ---------- */
  var 新 = { q: "", ty: "", f: "", p: "", z: "", s: "hot", 停: "" }, 全牌 = false;
  function 牌名(b) { var x = 总().b.filter(function (a) { return a[0] === b; })[0]; return x ? x[1] : b; }
  function 牌标(b) { return "https://www.carbase.my/assets/img/car-make/30x60-retina/" + b + ".png"; }
  function 换图(u, s) { return (u || "").replace(/\/s\d+(x2)?-(?=[^/]*$)/, "/" + s + "-"); }      // 同一张照片有好几种大小：s1x2 小图，s19 大图
  function 大图(u, 名) { if (!u) return 照("", "carhero", 名); var i = el("img", { class: "carhero", src: 外(换图(u, "s19")), alt: 名, decoding: "async", referrerpolicy: "no-referrer" }), 试 = 0; i.addEventListener("error", function () { 试++; if (试 === 1) i.src = 外(换图(u, "s1x2")); else if (试 === 2) i.src = 外(u); else i.replaceWith(照("", "carhero", 名)); }); return i; }
  function 在卖(r) { var y = new Date().getFullYear(); return r[8] >= y - 1 || r[8] >= y - 4 && r[10] >= 20; }      // 两年内有新款式，或者年份旧一点但上个月还有人买
  function 价段(a, b) { return !a ? "价钱没写" : a === b || !b ? rm(a) : rm(a) + " ～ " + b.toLocaleString("en"); }
  function 车图(u, 类) { if (!u) return 照("", 类, "", S.图标.car); var i = el("img", { class: 类, src: 外(换图(u, "s1x2")), alt: "", loading: "lazy", decoding: "async", referrerpolicy: "no-referrer" }), 试 = 0; i.addEventListener("error", function () { 试++; if (试 === 1 && i.src !== 外(u)) i.src = 外(u); else i.replaceWith(照("", 类, "", S.图标.car)); }); return i; }
  function 款行(r, i) {
    return el("a", { class: "row", href: "#/car/new/" + r[0] + "~" + r[1] }, 车图(r[7], "nimg"), el("span", { class: "mid" }, el("span", { class: "name" }, 牌名(r[0]) + " " + r[2]), el("span", { class: "buy" }, el("span", { class: "num price" }, 价段(r[3], r[4]))),
      el("span", { class: "meta" }, [型(r[5]), 能字(r[6]), r[13] ? r[13] + " 座" : "", r[9] > 1 ? r[9] + " 个款式" : "", !在卖(r) && r[8] ? "最后是 " + r[8] + " 年款" : ""].filter(Boolean).map(function (t) { return el("span", {}, t); }), r[10] ? el("span", { class: "tag good" }, "上月卖 " + r[10].toLocaleString("en") + " 辆") : null)));
  }
  function 合字(r) { return (牌名(r[0]) + " " + r[0] + " " + r[2] + " " + (中牌[r[0]] || "") + " " + (中款[r[1].replace(/-/g, "")] || "") + " " + 型(r[5]) + " " + 能字(r[6])).toLowerCase(); }
  function 配(字, q) { return q.every(function (w) { return 字.indexOf(w) >= 0 || 字.replace(/[\s-]/g, "").indexOf(w.replace(/[\s-]/g, "")) >= 0; }); }
  function 找车(L, 态, 牌) {
    var 数行 = el("p", { class: "lead", role: "status" }), 盒 = el("div");
    function 重() {
      var q = 态.q.toLowerCase().split(/\s+/).filter(Boolean), 价 = (态.p || "0-99999999").split("-");
      var M = L.filter(function (r) { return (q.length || 态.停 || 在卖(r)) && (!态.ty || 型(r[5]) === 态.ty) && (!态.f || r[6].indexOf(态.f) >= 0) && (!态.z || (态.z === "7" ? r[13] >= 6 : r[13] === +态.z)) && (!态.p || r[3] >= +价[0] && r[3] < +价[1]) && 配(合字(r), q); });
      M.sort(function (a, b) { return 态.s === "lo" ? (a[3] || 1e9) - (b[3] || 1e9) : 态.s === "hi" ? b[3] - a[3] : 态.s === "az" ? (牌名(a[0]) + a[2]).localeCompare(牌名(b[0]) + b[2]) : (在卖(b) - 在卖(a)) || b[10] - a[10] || b[11] - a[11] || b[8] - a[8] || (a[3] || 1e9) - (b[3] || 1e9); });
      数行.textContent = M.length + " 款" + (态.停 || q.length ? "，旧款也在里面" : "，现在还在卖的"); 盒.textContent = ""; 盒.appendChild(列(M, 款行, 30));
    }
    var 框 = el("input", { type: "search", placeholder: 牌 ? "找 " + 牌 + " 的车款…" : "找牌子或车款：Myvi、丰田、SUV…", "aria-label": "找车", oninput: function (e) { 态.q = e.target.value; 重(); } }); 框.value = 态.q; 重();
    return [el("div", { class: "tools go1" }, 框), el("div", { class: "tools carf" }, 选单(态, "ty", "车型", [["", "全部车型"], ["轿车", "轿车"], ["掀背", "掀背"], ["SUV", "SUV"], ["MPV", "MPV"], ["皮卡", "皮卡"], ["跑车", "跑车"], ["敞篷", "敞篷"], ["旅行车", "旅行车"], ["商用车", "商用车"]], 重), 选单(态, "f", "用什么", [["", "油或电"], ["油", "汽油"], ["混", "混动"], ["插", "插电混动"], ["电", "纯电"], ["柴", "柴油"]], 重), 选单(态, "p", "价钱", [["", "全部价钱"], ["1-50000", "5 万以下"], ["50000-80000", "5～8 万"], ["80000-120000", "8～12 万"], ["120000-180000", "12～18 万"], ["180000-300000", "18～30 万"], ["300000-99999999", "30 万以上"]], 重), 选单(态, "z", "座位", [["", "几座都行"], ["7", "6 座以上"], ["5", "5 座"], ["4", "4 座"], ["2", "2 座"]], 重), 选单(态, "s", "排序", [["hot", "最多人买"], ["lo", "便宜的先"], ["hi", "贵的先"], ["az", "照名字"]], 重), 选单(态, "停", "旧款", [["", "只看在卖的"], ["1", "旧款也看"]], 重)), 数行, 盒];
  }
  function 画新(三) {
    手.来 = ""; if (!要(["d-car.js"])) return 等();
    if (三 === "cmp") return 画比();
    if (三.indexOf("~") > 0) return 画款(三.split("~")[0], 三.split("~")[1]);
    if (三) { var L = 总().m.filter(function (r) { return r[0] === 三; }); if (!L.length) return [el("p", { class: "empty" }, "没有这个牌子的新车资料。")]; return [比条()].concat(找车(L, { q: "", ty: "", f: "", p: "", z: "", s: "hot", 停: L.some(在卖) ? "" : "1" }, 牌名(三)), [注尾()]); }
    var B = 总().b.slice().sort(function (a, b) { return b[3] - a[3] || b[2] - a[2]; }), 格 = el("div", { class: "cbs" });
    function 摆() { 格.textContent = ""; B.slice(0, 全牌 ? 99 : 11).forEach(function (a) { var 短 = a[1].replace(/-Benz$/, ""); 格.appendChild(el("a", { href: "#/car/new/" + a[0] }, 照(牌标(a[0]), "clogo", 短.slice(0, 2).toUpperCase()), el("span", {}, 短))); }); if (!全牌 && B.length > 11) 格.appendChild(el("button", { type: "button", onclick: function () { 全牌 = true; 摆(); } }, el("b", {}, "+" + (B.length - 11)), el("span", {}, "全部牌子"))); }
    摆(); return [外国(), 比条(), 格].concat(找车(总().m, 新, ""), [注尾()]);
  }
  function 注尾() { return 注("新车资料来自 CarBase.my，一个星期更新一次，上次 " + (总().at || "—") + "。价钱是半岛上路价，没有算保险。卖几辆是政府公开的新登记资料。规格写「来源没写」就是那边没填，买之前问清楚经销商。"); }

  /* ---------- 一款车 ---------- */
  function 选中(键) { try { return JSON.parse(存.get("carcmp", "[]")).indexOf(键) >= 0; } catch (e) { return false; } }
  function 比单() { try { var L = JSON.parse(存.get("carcmp", "[]")); return Array.isArray(L) ? L.filter(function (x) { return typeof x === "string" && /^[a-z0-9-]+~[a-z0-9-]+~[^~]+$/.test(x); }) : []; } catch (e) { return []; } }
  function 比放(键) { var L = 比单(), i = L.indexOf(键); if (i >= 0) L.splice(i, 1); else { if (L.length >= 4) { 说("最多比四款，先拿掉一款"); return; } L.push(键); } 存.set("carcmp", JSON.stringify(L)); 说(i >= 0 ? "拿掉了" : L.length < 2 ? "放进来了，再选一款就能比" : "放进来了，可以比了"); S.重画(); }
  function 比条() { var L = 比单(); return L.length ? el("div", { class: "cmpbar" }, el("span", {}, "已选 " + L.length + " 款车"), L.length > 1 ? el("a", { class: "pill big", href: "#/car/new/cmp" }, "开始比") : el("span", { class: "sub" }, "再选一款"), el("button", { class: "go", type: "button", onclick: function () { 存.set("carcmp", "[]"); S.重画(); } }, "清掉")) : null; }
  function 规表(规) { return el("div", { class: "spec" }, 规.map(function (g, i) { return el("details", { open: i < 3 || /Powertrain|Performance|Safety/.test(g[0]) ? "" : null }, el("summary", {}, 大名[g[0]] || g[0], el("small", {}, g[1].length + " 项")), el("dl", {}, g[1].map(function (r) { return el("div", { class: r[1] === "没有" || r[1] === "来源没写" ? "off" : null }, el("dt", {}, g[0] === "Options" ? r[0] : 小名[r[0]] || r[0]), el("dd", {}, 值(r[1], r[0]))); }))); })); }
  function 横表(头, 规们, 只异) {      // 几个款式排在一起比。头＝[[名字, 价钱, 图, 拿掉]]
    var 序 = [], 表 = {}; 规们.forEach(function (规, i) { 规.forEach(function (g) { if (!表[g[0]]) { 表[g[0]] = [[], {}]; 序.push(g[0]); } g[1].forEach(function (r) { var o = 表[g[0]]; if (!o[1][r[0]]) { o[1][r[0]] = []; o[0].push(r[0]); } o[1][r[0]][i] = r[1]; }); }); });
    var 身 = []; 序.forEach(function (大) {
      if (大 === "Options") return; var 行 = 表[大][0].map(function (小) { var v = 规们.map(function (_, i) { return 表[大][1][小][i] || ""; }); return [小, v]; }).filter(function (r) { return !只异 || r[1].some(function (x) { return x !== r[1][0]; }); });
      if (!行.length) return; 身.push(el("tr", { class: "gh" }, el("th", { colspan: 头.length + 1 }, 大名[大] || 大)));
      行.forEach(function (r) { 身.push(el("tr", {}, el("th", {}, 小名[r[0]] || r[0]), r[1].map(function (v) { return el("td", { class: v === "没有" ? "no0" : null }, 值(v, r[0])); }))); });
    });
    return el("div", { class: "cmpwrap" }, el("table", { class: "cmp" }, el("thead", {}, el("tr", {}, el("th", {}, ""), 头.map(function (h) { return el("th", {}, h[2] ? 照(h[2], "cmpcar") : null, el("span", {}, h[0]), h[1] ? el("b", { class: "win" }, rm(h[1])) : null, h[3] ? el("button", { class: "go", type: "button", onclick: h[3] }, "拿掉") : null); }))), el("tbody", {}, 身.length ? 身 : [el("tr", {}, el("td", { colspan: 头.length + 1 }, "这几款的规格全部一样。"))])));
  }
  var 式态 = {}, 只异 = true;
  function 画款(b, m) {
    var r = 总().m.filter(function (a) { return a[0] === b && a[1] === m; })[0]; if (r && !要(["d-car-" + b + ".js"])) return 等();
    var x = r && 牌料(b)[m]; if (!x) return [el("p", { class: "empty" }, "没有这款车的资料。")];
    var 键 = b + "~" + m, 态 = 式态[键] = 式态[键] || { y: 0, v: "" }, 名 = 牌名(b) + " " + x.n, 新年 = [], 身 = el("div");
    x.v.forEach(function (v) { var y = v[4] ? 1 : v[3]; if (新年.indexOf(y) < 0) 新年.push(y); }); var 年们 = 新年.concat((x.o || []).filter(function (y) { return 新年.indexOf(y) < 0; })).sort(function (a, c) { return (a === 1 ? -9999 : -a) - (c === 1 ? -9999 : -c); });      // 1＝现在卖的
    if (年们.indexOf(态.y) < 0) 态.y = x.v.some(function (v) { return v[4] && v[3] === 态.y; }) ? 1 : 年们[0];
    function 旧料() { return window.D["caro_" + 键.replace(/\W/g, "_")] || { v: [], t: [] }; }
    function 那年() {      // 那一年的款式：[代号, 名字, 价钱, 规格]
      var L = []; x.v.forEach(function (v, i) { if ((v[4] ? 1 : v[3]) === 态.y) L.push([v[0], v[1] + (态.y === 1 && v[3] && v[3] < x.v[0][3] ? "（" + v[3] + "）" : ""), v[2], function () { return 拆(x.t, i); }, ""]); });
      if ((x.o || []).indexOf(态.y) >= 0) { var o = 旧料(); o.v.forEach(function (v, i) { if (v[3] === 态.y) L.push([v[0], v[1], v[2], function () { return 拆(o.t, i); }, v[4]]); }); } return L;
    }
    function 摆() {
      if ((x.o || []).indexOf(态.y) >= 0 && !旧料().v.length) { 身.textContent = ""; 身.appendChild(等()[0]); S.载("car/" + 键 + ".js").then(摆, function () { 身.textContent = ""; 身.appendChild(el("p", { class: "empty" }, "没读到，换一年再点回来试试。")); }); return; }
      var L = 那年(), 现 = L.filter(function (v) { return v[0] === 态.v; })[0] || L[0]; 身.textContent = ""; if (!现) { 身.appendChild(el("p", { class: "empty" }, "这一年没有资料。")); return; } 态.v = 现[0];
      var 规 = 现[3](), 比键 = 键 + "~" + 现[0], 旧 = 态.y !== 1, 电 = 找值(规, "Powertrain", "EV Range"), 马 = 找值(规, "Powertrain", "Horsepower") || 找值(规, "Powertrain", "Motor Horsepower");
      var 格 = [["价钱", 现[2] ? rm(现[2]) : "没写"], ["月供大约", 现[2] ? rm(Math.round(月供(现[2] * (1 - Math.min(100, 贷.首) / 100), 贷.率, 贷.年))) : "—"], ["马力", 马 ? 数(马) + " 匹" : "—"], 电 ? ["充满能跑", 值(电)] : ["油耗", 值(找值(规, "Performance And Efficiency", "Rated Economy")).replace(/\s*[（(].*/, "")], ["座位", 找值(规, "Dimensions", "Seats") || "—"], ["后车厢", 值(找值(规, "Dimensions", "Boot Space"))], ["路税一年", 找值(规, "Annual Costs", "Road Tax") ? rm(数(找值(规, "Annual Costs", "Road Tax"))) : "—"], ["保险一年", 找值(规, "Annual Costs", "Insurance") ? rm(Math.round(数(找值(规, "Annual Costs", "Insurance")))) : "—"], ["气囊", /^\d/.test(找值(规, "Safety", "Airbags")) ? 数(找值(规, "Safety", "Airbags")) + " 个" : "没写"]];
      [L.length > 1 ? el("div", { class: "vlist" }, L.map(function (v) { return el("button", { type: "button", "aria-pressed": v === 现, onclick: function () { 态.v = v[0]; 摆(); } }, el("span", {}, v[1]), el("b", {}, v[2] ? rm(v[2]) : "")); })) : el("p", { class: "lead" }, 现[1]),
        el("div", { class: "facts" }, 格.map(function (g) { return el("div", {}, el("span", {}, g[0]), el("b", {}, g[1])); })),
        el("div", { class: "btns two" }, el("button", { class: "btn main", type: "button", onclick: function () { 比放(比键); } }, 选中(比键) ? "拿出来不比" : "放进来比"), S.收钮({ k: 旧 ? "fav" : "buy", t: "新车", n: 名 + " " + 现[1], im: x.im, u: "https://www.carbase.my/" + b + "/" + m + "/" + 现[0], p: 现[2] })),
        现[2] && !旧 ? el("h2", {}, "分期每个月付多少") : null, 现[2] && !旧 ? 月供卡(现[2], false, function (m) { var e = 身.querySelectorAll(".facts b")[1]; if (e) e.textContent = rm(Math.round(m)); }) : null,
        el("h2", {}, "全部规格"), 规.length ? 规表(规) : el("p", { class: "empty" }, "来源没有写这一款的规格。"),
        L.length > 1 ? 同年比(L) : null].forEach(function (e) { if (e) 身.appendChild(e); });
    }
    function 同年比(L) { var 盒 = el("div"), 开 = false, b1 = el("button", { class: "more", type: "button", onclick: function () { 开 = !开; b1.textContent = 开 ? "收起来" : "这 " + L.length + " 个款式差在哪里"; 盒.textContent = ""; if (开) 盒.appendChild(横表(L.map(function (v) { return [v[1], v[2]]; }), L.map(function (v) { return v[3](); }), true)); } }, "这 " + L.length + " 个款式差在哪里"); return el("div", {}, b1, 盒); }
    var 分 = x.r || [], s = x.s || [], 图 = x.im || r[7]; 摆();
    var 年排 = 年们.length > 1 ? 段(年们.map(function (y) { return [y, y === 1 ? "现在卖的" : y ? y + " 年" : "没写年份"]; }), 态.y, function (y) { 态.y = y; 态.v = ""; S.重画(); }, "哪一年的") : null;
    var 图月 = 总().mon || [];
    return [比条(), 大图(图, 名), el("h2", { class: "cart" }, 名), el("p", { class: "lead" }, [型(r[5]), 能字(r[6]), 价段(r[3], r[4]), 在卖(r) ? "" : r[8] ? "最后是 " + r[8] + " 年款，现在没有卖新的" : ""].filter(Boolean).join("，")), 分[0] || 分[1] || s[0] ? el("div", { class: "tags" }, 分[0] ? el("span", { class: "tag" }, "专家 " + 分[0].toFixed(1) + " / 5") : null, 分[1] ? el("span", { class: "tag" }, "车主 " + 分[1].toFixed(1) + " / 5") : null, s[0] ? el("span", { class: "tag good" }, "上月卖 " + s[0].toLocaleString("en") + " 辆，全国第 " + s[2]) : null) : null,
      年排, 身, x.c.length ? el("h2", {}, "有什么颜色") : null, x.c.length ? el("div", { class: "cols" }, x.c.map(function (c) { return el("span", {}, el("i", { style: /^#?[0-9a-f]{3,8}$/i.test(c[1]) ? "background:" + (c[1].charAt(0) === "#" ? c[1] : "#" + c[1]) : null }), c[0]); })) : null,
      s[1] ? el("h2", {}, "有多少人买") : null, s[1] ? el("div", { class: "card" }, el("p", {}, "最近十二个月新登记 " + s[1].toLocaleString("en") + " 辆" + (s[4].length ? "。最多人选：" + s[4].slice(0, 3).map(function (c) { return 色字(c[0]) + " " + c[1] + "%"; }).join("、") : "") + "。"), 柱(s[3], 图月)) : null,
      x.u ? el("a", { class: "more", href: "#/car/used/" + b + "~" + x.k }, "看 " + x.u + " 辆二手的 " + x.n) : null,
      站排([["CarBase 原来的页", "https://www.carbase.my/" + b + "/" + m], ["YouTube 试车", "https://www.youtube.com/results?search_query=" + E(名 + " review malaysia")], ["官网", "https://www.google.com/search?q=" + E(牌名(b) + " Malaysia official website " + x.n)], ["找经销商", "https://www.google.com/maps/search/" + E(牌名(b) + " showroom")]], "想看更多"), 注尾()];
  }
  function 柱(L, 月) { var 大 = Math.max.apply(null, L.concat([1])); return el("div", { class: "bars", role: "img", "aria-label": "每个月登记几辆：" + L.join("、") }, L.map(function (n, i) { return el("span", {}, el("small", {}, i === L.length - 1 || n === 大 ? 万(n) : ""), el("i", { style: "height:" + Math.max(2, Math.round(n / 大 * 74)) + "px" }), el("em", {}, 月[i] ? +月[i].slice(5) + "月" : "")); })); }
  function 画比() {
    var L = 比单(); if (L.length < 1) return [el("p", { class: "empty" }, "还没有放车进来。点开一款车，按「放进来比」。"), el("a", { class: "more", href: "#/car/new" }, "去选车")];
    var 份 = []; L.forEach(function (k) { var p = k.split("~"), f = "d-car-" + p[0] + ".js"; if (份.indexOf(f) < 0) 份.push(f); }); if (!要(份, true)) return 等();
    var 旧份 = []; L.forEach(function (k) { var p = k.split("~"), x = 牌料(p[0])[p[1]]; if (x && !x.v.some(function (v) { return v[0] === p[2]; })) { var f = "car/" + p[0] + "~" + p[1] + ".js"; if (旧份.indexOf(f) < 0) 旧份.push(f); } }); if (旧份.length && !要(旧份, true)) return 等();
    var 头 = [], 规们 = []; L.forEach(function (k) {
      var p = k.split("~"), x = 牌料(p[0])[p[1]]; if (!x) return; var i = x.v.findIndex(function (v) { return v[0] === p[2]; }), 源 = x; if (i < 0) { 源 = window.D["caro_" + (p[0] + "~" + p[1]).replace(/\W/g, "_")] || { v: [] }; i = 源.v.findIndex(function (v) { return v[0] === p[2]; }); } if (i < 0) return;
      头.push([牌名(p[0]) + " " + x.n + " " + 源.v[i][1] + " " + (源.v[i][3] || ""), 源.v[i][2], 换图(x.im, "s1x2"), function () { 比放(k); }]); 规们.push(拆(源.t, i));
    });
    if (!头.length) return [el("p", { class: "empty" }, "放进来的车找不到资料了。"), el("button", { class: "more", type: "button", onclick: function () { 存.set("carcmp", "[]"); S.重画(); } }, "清掉，重新选")];
    return [段([[true, "只看不一样的"], [false, "全部规格"]], 只异, function (v) { 只异 = v; S.重画(); }), 横表(头, 规们, 只异 && 头.length > 1), L.length < 4 ? el("a", { class: "more", href: "#/car/new" }, "再加一款") : null];
  }

  /* ---------- 二手车 ---------- */
  var 源名 = { k: "Carro", m: "Motorist", c: "Caricarz", l: "Lowyat 私人卖" }, 手 = { q: "", b: "", k: "", y: "", p: "", km: "", l: "", src: "", s: "new" }, 行情表 = null, 行情料 = null;
  function 手料() { return window.D.ucar || { b: [], k: [], L: [], times: {} }; }
  function 手网(r) { return r[6] === "m" ? "https://www.motorist.my/used-car/" + r[7] : r[6] === "c" ? "https://www.caricarz.com/used-car/" + r[7].replace(/^(\d+)\/(.*)$/, "$2/$1") : r[6] === "k" ? "https://carro.co/my/en/buy/" + r[7] : "https://forum.lowyat.net/topic/" + r[7]; }
  function 手图(r) { return !r[8] ? "" : r[6] === "m" ? "https://www.motorist.my/cdn-cgi/image/format=auto,onerror=redirect,width=480,fit=scale-down/https://motorist.my/photo/sale/" + r[8] + "/thumb" : r[6] === "k" ? "https://s3-ap-southeast-1.amazonaws.com/carro.co/" + r[8] : "https://static-content-live.caricarz.com/media_library/car/" + r[8]; }
  function 中位(L) { var a = L.slice().sort(function (x, y) { return x - y; }), n = a.length; return n ? n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2 : 0; }
  function 行情() {      // 每一款每一年的价钱
    if (行情表 && 行情料 === window.D.ucar) return 行情表; 行情料 = window.D.ucar; 行情表 = {};
    手料().L.forEach(function (r) { if (r[4] && r[2] && 手料().k[r[1]][1]) { [r[1] + "|" + r[2], r[1] + "|" + r[2] + "|" + 升(r)].forEach(function (k) { (行情表[k] = 行情表[k] || []).push(r[4]); }); } }); return 行情表;
  }
  function 升(r) { var c = r[13] || 0; if (r[14] === "Electric") return "电"; var m = c ? null : /(?:^|[^\d.])([0-6]\.\d)(?!\d)/.exec(r[0]); return c ? (c / 1000).toFixed(1) : m ? m[1] : "?"; }      // 同一款的 1.3 和 1.5 价钱差很多，分开比
  function 差多少(r) { var L = r[4] && r[2] && 升(r) !== "?" ? 行情()[r[1] + "|" + r[2] + "|" + 升(r)] : null; if (!L || L.length < 6) return 0; return Math.round((r[4] / 中位(L) - 1) * 100); }
  function 手牌(r) { var k = 手料().k[r[1]]; return 手料().b[k[0]]; }
  function 手款(r) { var k = 手料().k[r[1]]; return k[2] ? 手牌(r)[1] + " " + k[2] : 手牌(r)[1]; }
  function 里(n) { return n ? (n >= 1e4 ? (n / 1e4).toFixed(n % 1e4 ? 1 : 0).replace(/\.0$/, "") + " 万" : n.toLocaleString("en")) + " 公里" : ""; }
  function 差签(d) { return d <= -35 ? el("span", { class: "tag warn" }, "便宜得太多，小心") : d <= -8 ? el("span", { class: "tag good" }, "比同年的便宜 " + -d + "%") : d >= 15 ? el("span", { class: "tag" }, "比同年的贵 " + d + "%") : null; }
  function 手行(r) {
    var b = el("button", { class: "row", type: "button", onclick: function () { 手详(r); } }, 照(手图(r), "nimg", "", S.图标.car), el("span", { class: "mid" }, el("span", { class: "name" }, r[0]), el("span", { class: "buy" }, r[4] ? el("span", { class: "num price" }, rm(r[4])) : el("span", { class: "sub" }, "价钱要问"), r[11] ? el("span", { class: "sub was" }, rm(r[11])) : null),
      el("span", { class: "meta" }, [r[2] ? r[2] + " 年" : "", 里(r[3]), r[10] ? r[10] + " 手" : "", r[5], 源名[r[6]]].filter(Boolean).map(function (t) { return el("span", {}, t); }), 差签(差多少(r)))));
    b.东 = { k: "buy", t: "二手车", n: r[0], im: 手图(r), u: 手网(r), p: r[4] || 0 }; return b;
  }
  function 手详(r) {
    var k = 手料().k[r[1]], b = 手牌(r), d = 差多少(r), 同 = []; Object.keys(行情()).forEach(function (a) { var p = a.split("|"); if (p.length === 2 && +p[0] === r[1] && 行情()[a].length >= 2) 同.push([+p[1], 中位(行情()[a]), 行情()[a].length]); }); 同.sort(function (a, c) { return c[0] - a[0]; });
    var 新款 = 新车有(b[0], k[1]), 今年 = new Date().getFullYear();
    S.弹({ n: r[0], im: 手图(r), 横: 1, 买: r[4] || 0, 类: "二手车", u: 手网(r), 行: [r[4] ? rm(r[4]) + (r[11] ? "（原来 " + rm(r[11]) + "）" : "") : "价钱要问卖家", r[4] && r[2] > 今年 - 12 ? "九成分期九年，每个月大约 " + rm(Math.round(月供(r[4] * .9, 贷.率, 9))) : ""], 标: [r[2] ? r[2] + " 年" : "", 里(r[3]), r[10] ? r[10] + " 手车主" : "", r[12] === "A" ? "自动挡" : r[12] === "M" ? "手动挡" : "", r[13] ? r[13] + " cc" : "", { Petrol: "汽油", Diesel: "柴油", Hybrid: "混动", Electric: "纯电" }[r[14]] || r[14], 色中[r[15]] ? 色中[r[15]] + "色" : r[15], r[5], r[16] ? "进口翻新车" : "", 源名[r[6]]],
      体: el("div", {}, d ? el("p", { class: "d" }, d < -8 ? "比这里同款同排量 " + r[2] + " 年的中间价低 " + -d + "%。" + (d <= -35 ? "低太多，常常是泡过水、撞过、有问题的，或者只是写首付的价钱，先问清楚。" : "") : d > 8 ? "比这里同款同排量 " + r[2] + " 年的中间价高 " + d + "%。" : "价钱跟这里同款同排量 " + r[2] + " 年的差不多。") : null, 同.length > 1 ? el("div", { class: "where-list" }, el("h4", {}, 手款(r) + " 每一年大概多少钱"), el("div", { class: "yp" }, 同.slice(0, 14).map(function (a) { return el("span", { class: a[0] === r[2] ? "on" : null }, el("small", {}, a[0] + "（" + a[2] + " 辆）"), el("b", {}, rm(Math.round(a[1] / 100) * 100))); }))) : null),
      钮: [["去看这辆车", 手网(r)]].concat(新款 ? [["看这款的全部规格", function () { 式态[新款[0] + "~" + 新款[1]] = { y: r[2], v: "" }; location.hash = "#/car/new/" + 新款[0] + "~" + 新款[1]; }]] : [], [["买之前怎么检查", function () { location.hash = "#/car/keep"; }]]) });
  }
  function 简(m) { var a; m = m.toLowerCase(); do { a = m; m = m.replace(/-(sedan|hatchback|hatch|coupe|sportback|gran-coupe|gran-tourer|active-tourer|convertible|cabriolet|touring|tourer|avant|wagon|roadster|5-door|electric|ev|phev|amg|class|e-power|s-hybrid|recharge-pure-electric)$/, ""); } while (a !== m); return m.replace(/^amg-(?=[a-z])/, "").replace(/[^a-z0-9]/g, ""); }
  function 新车有(b, k) { return k ? 总().m.filter(function (r) { return r[0] === b && 简(r[1]) === k; }).sort(function (a, c) { return c[8] - a[8]; })[0] : null; }
  function 手站(b, k) {
    var m = k ? 简名(k) : "", 卡数 = b ? m ? (手料().kc || {})[b + "/" + m] || 0 : 0 : 手料().ka || 0, q = (b ? 手料().b.filter(function (a) { return a[0] === b; }).map(function (a) { return a[1]; })[0] || b : "") + (k ? " " + k : "");
    return [["Mudah", "https://www.mudah.my/malaysia/cars-for-sale" + (q ? "?q=" + E(q) : "")], ["Carlist", "https://www.carlist.my/used-cars-for-sale/" + (b ? b + "/" : "") + (b && m ? m + "/" : "") + "malaysia"], ["Carsome", "https://www.carsome.my/buy-car" + (b ? "/" + b : "") + (b && m ? "/" + m : "")], ["Carro" + (卡数 ? "（" + 卡数.toLocaleString("en") + " 辆）" : ""), "https://carro.co/my/en/buy" + (b ? "/" + b : "") + (b && m ? "/" + m : "")], ["Facebook 市集", "https://www.facebook.com/marketplace/category/vehicles" + (q ? "?query=" + E(q) : "")], ["Motorist", "https://www.motorist.my/used-cars" + (q ? "?keywords=" + E(q) : "")], ["Caricarz", "https://www.caricarz.com/used-cars-for-sale" + (b ? "/" + b : "")]];
  }
  var 色中 = { White: "白", Black: "黑", Silver: "银", Grey: "灰", Gray: "灰", Red: "红", Blue: "蓝", Brown: "棕", Green: "绿", Orange: "橙", Yellow: "黄", Purple: "紫", Gold: "金", Beige: "米", Pink: "粉红", Maroon: "暗红", Bronze: "古铜", Champagne: "香槟" };
  function 简名(n) { return n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function 画手(三) {
    if (!要(["d-ucar.js", "d-car.js"])) return [外国()].concat(等());
    var U = 手料(), 全 = U.L; if (!三) 手.来 = ""; else { var p = 三.split("~"); if (手.来 !== 三) { 手 = { q: "", b: p[0], k: p[1] || "", y: "", p: "", km: "", l: "", src: "", s: "new", 来: 三 }; } }
    var 数行 = el("p", { class: "lead", role: "status" }), 盒 = el("div"), 站 = el("div"), 选 = el("div"), 几牌 = {}, 几州 = {};
    全.forEach(function (r) { var b = U.b[U.k[r[1]][0]][0]; 几牌[b] = (几牌[b] || 0) + 1; if (r[5]) 几州[r[5]] = (几州[r[5]] || 0) + 1; });
    function 款选() { var n = {}; 全.forEach(function (r) { var k = U.k[r[1]]; if (U.b[k[0]][0] === 手.b && k[1]) n[k[1]] = [(n[k[1]] || [0])[0] + 1, k[2]]; }); return [["", "全部车款"]].concat(Object.keys(n).sort(function (a, b) { return n[b][0] - n[a][0]; }).map(function (k) { return [k, n[k][1] + "（" + n[k][0] + "）"]; })); }
    function 款名字() { var a = U.k.filter(function (k) { return U.b[k[0]][0] === 手.b && k[1] === 手.k; })[0]; return a ? a[2] : ""; }
    function 摆选() {
      选.textContent = ""; 选.appendChild(el("div", { class: "tools carf" }, 选单(手, "b", "牌子", [["", "全部牌子"]].concat(U.b.slice().sort(function (a, b) { return (几牌[b[0]] || 0) - (几牌[a[0]] || 0); }).map(function (b) { return [b[0], b[1] + "（" + (几牌[b[0]] || 0) + "）"]; })), function () { 手.k = ""; 摆选(); 重(); }), 选单(手, "k", "车款", 手.b ? 款选() : [["", "先选牌子"]], 重),
        选单(手, "p", "价钱", [["", "全部价钱"], ["1-15000", "1.5 万以下"], ["15000-30000", "1.5～3 万"], ["30000-50000", "3～5 万"], ["50000-80000", "5～8 万"], ["80000-150000", "8～15 万"], ["150000-99999999", "15 万以上"]], 重), 选单(手, "y", "年份", [["", "哪一年都行"]].concat([1, 3, 5, 8, 10, 15].map(function (n) { var y = new Date().getFullYear() - n; return [String(y), y + " 年以后"]; })), 重), 选单(手, "km", "里程", [["", "几公里都行"], ["30000", "3 万以内"], ["60000", "6 万以内"], ["100000", "10 万以内"], ["150000", "15 万以内"]], 重), 选单(手, "l", "地点", [["", "全国"]].concat(Object.keys(几州).filter(function (k) { return 几州[k] > 2; }).sort(function (a, b) { return 几州[b] - 几州[a]; }).map(function (k) { return [k, k + "（" + 几州[k] + "）"]; })), 重),
        选单(手, "src", "哪个网站", [["", "全部网站"], ["k", "Carro"], ["m", "Motorist"], ["c", "Caricarz"], ["l", "Lowyat 私人卖"]], 重), 选单(手, "s", "排序", [["new", "新放出来的"], ["deal", "比同年便宜的"], ["lo", "便宜的先"], ["hi", "贵的先"], ["km", "里程少的先"], ["y", "年份新的先"]], 重)));
    }
    function 重() {
      var q = 手.q.toLowerCase().split(/\s+/).filter(Boolean), 价 = 手.p.split("-");
      var M = 全.filter(function (r) { var k = U.k[r[1]], b = U.b[k[0]]; return (!手.b || b[0] === 手.b) && (!手.k || k[1] === 手.k) && (!手.p || r[4] >= +价[0] && r[4] < +价[1]) && (!手.y || r[2] >= +手.y) && (!手.km || r[3] && r[3] <= +手.km) && (!手.l || r[5] === 手.l) && (!手.src || r[6] === 手.src) && (!q.length || 配((r[0] + " " + b[1] + " " + k[2] + " " + (中牌[b[0]] || "") + " " + (中款[k[1]] || "") + " " + (r[5] || "") + " " + (r[2] || "")).toLowerCase(), q)); });
      if (手.s === "deal") { M = M.map(function (r) { return [差多少(r), r]; }).filter(function (a) { return a[0] <= -8 && a[0] > -35; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (a) { return a[1]; }); }
      else M.sort(function (a, b) { return 手.s === "lo" ? (a[4] || 1e9) - (b[4] || 1e9) : 手.s === "hi" ? (b[4] || 0) - (a[4] || 0) : 手.s === "km" ? (a[3] || 1e9) - (b[3] || 1e9) : 手.s === "y" ? (b[2] || 0) - (a[2] || 0) || (a[3] || 1e9) - (b[3] || 1e9) : (b[9] || 0) - (a[9] || 0); });
      数行.textContent = "找到 " + M.length.toLocaleString("en") + " 辆"; 盒.textContent = ""; 盒.appendChild(M.length ? 列(M, 手行, 30) : el("p", { class: "empty" }, "没有符合的。换个条件，或者到上面的网站找。")); 站.textContent = ""; 站.appendChild(站排(手站(手.b, 款名字()), "也到这些网站找" + (手.b ? "，牌子和车款已经帮你带过去" : "")));
    }
    var 框 = el("input", { type: "search", placeholder: "找：Myvi、City 2019、宝马…", "aria-label": "找二手车", oninput: function (e) { 手.q = e.target.value; 重(); } }); 框.value = 手.q; 摆选(); 重();
    return [外国(), el("div", { class: "tools go1" }, 框), 选, 站, 数行, 盒, 注("二手车来自 Carro（" + (U.times["Carro"] || "—") + "，每款最新的 18 辆）、Motorist（" + (U.times["Motorist"] || "—") + "）、Caricarz（" + (U.times["Caricarz"] || "—") + "）和 Lowyat 论坛，一天读一次，卖掉的隔天会不见。「比同年的便宜」是拿这里同款、同年、同排量的中间价来比，款式和车况不一样，只当参考。Mudah、Carlist、Carsome 不给别人读，所以带你过去看。先看车、再付钱，不要先汇订金。")];
  }

  /* ---------- 最多人买 ---------- */
  var 榜态 = { 看: "款", 月: "", 能: "" };
  function 色字(c) { return /^[\u4e00-\u9fff]{1,2}$/.test(c) ? c + "色" : c; }
  function 月字(m) { return m ? m.slice(0, 4) + " 年 " + +m.slice(5) + " 月" : ""; }
  function 画榜() {
    if (!要(["d-carstat.js", "d-car.js"])) return 等();
    var T = window.D.carstat || {}, 月们 = T.months || [], 末 = 月们.length - 1; if (末 < 0) return [el("p", { class: "empty" }, "暂时没有登记资料。")];
    var i = 月们.indexOf(榜态.月); if (i < 0) { i = 末; 榜态.月 = 月们[末]; }
    var 全年 = 榜态.月2 === "年", 取 = function (x) { return 全年 ? x[5].slice(-12).reduce(function (a, b) { return a + b; }, 0) : x[5][i]; }, 前 = function (x) { return 全年 || !i ? 0 : x[5][i - 1]; };
    var L = T.list.filter(function (x) { return !榜态.能 || x[7].indexOf(榜态.能) >= 0; }).map(function (x) { return { n: x[0] + " " + x[1], 厂: x[0], c: 取(x), o: 前(x), b: x[2], k: x[3], 色: x[6] }; });
    if (榜态.看 === "牌") { var 合 = {}; L.forEach(function (x) { var n = 总().b.some(function (a) { return a[0] === x.b; }) ? 牌名(x.b) : x.厂; 合[n] = 合[n] || { n: n, c: 0, o: 0, b: x.b, 牌: 1 }; 合[n].c += x.c; 合[n].o += x.o; }); L = Object.keys(合).map(function (k) { return 合[k]; }); }
    L = L.filter(function (x) { return x.c > 0; }).sort(function (a, b) { return b.c - a.c; }); var 大 = L.length ? L[0].c : 1, 共 = 全年 ? T.total.slice(-12).reduce(function (a, b) { return a + b; }, 0) : T.total[i], F = T.fuel[月们[i]] || {}, 电 = F.electric || 0, 混 = (F.hybrid_petrol || 0) + (F.hybrid_diesel || 0);
    var 换 = function () { S.重画(); };
    return [段([["款", "车款"], ["牌", "牌子"]], 榜态.看, function (v) { 榜态.看 = v; 换(); }), el("div", { class: "tools carf" }, 选单(榜态, 全年 ? "月2" : "月", "哪个月", [].concat(月们.slice().reverse().map(function (m) { return [m, m.replace("-", " / ")]; }), [["年", "十二个月"]]), function () { var v = 全年 ? 榜态.月2 : 榜态.月; if (v === "年") { 榜态.月2 = "年"; 榜态.月 = 月们[末]; } else { 榜态.月 = v; 榜态.月2 = ""; } 换(); }), 选单(榜态, "能", "用什么", [["", "油或电"], ["油", "汽油"], ["混", "混动"], ["电", "纯电"], ["柴", "柴油"]], 换)),
      el("p", { class: "lead" }, (全年 ? "最近十二个月" : 月字(月们[i])) + "全国新登记 " + 共.toLocaleString("en") + " 辆" + (全年 ? "" : "，纯电 " + Math.round(电 / 共 * 100) + "%，混动 " + Math.round(混 / 共 * 100) + "%") + "。"), el("div", { class: "card" }, 柱(T.total, 月们)),
      列(L, function (x, n) {
        var 新款 = x.牌 ? null : 新车有(x.b, x.k), 址 = x.牌 ? 总().b.some(function (a) { return a[0] === x.b; }) ? "#/car/new/" + x.b : "" : 新款 ? "#/car/new/" + 新款[0] + "~" + 新款[1] : "", 变 = x.o > 20 ? Math.round((x.c / x.o - 1) * 100) : 0;
        return el(址 ? "a" : "div", { class: "row", href: 址 || null }, el("span", { class: "rank" + (n < 3 ? " t" : "") }, n + 1), 新款 ? 车图(新款[7], "nimg s") : x.牌 && 址 ? 照(牌标(x.b), "clogo") : null, el("span", { class: "mid" }, el("span", { class: "name" }, x.n), el("span", { class: "meter" }, el("i", { style: "width:" + Math.max(1, x.c / 大 * 100) + "%" })), el("span", { class: "meta" }, 新款 && 新款[3] ? el("span", {}, rm(新款[3]) + " 起") : null, 变 ? el("span", { class: 变 > 0 ? "down" : "" }, "比上个月" + (变 > 0 ? "多 " : "少 ") + Math.abs(变) + "%") : null, x.色 && x.色[0] ? el("span", {}, "最多人选" + 色字(x.色[0][0])) : null)), el("span", { class: "end" }, el("span", { class: "num" }, x.c.toLocaleString("en"))));
      }, 40), 注("来自马来西亚政府公开资料 data.gov.my（陆路交通局每一辆新登记的车，CC BY 4.0），一个月更新一次。全新的和进口翻新的都算在里面。")];
  }

  /* ---------- 养车 ---------- */
  var 养 = { 公里: +存.get("car-km", 1200), 耗: +存.get("car-lt", 6.5), 油: 存.get("car-oil", "ron95_budi95"), cc: 1500, 轿: "1" };
  var 油们 = [["ron95_budi95", "RON95（BUDI95，大马人）"], ["ron95", "RON95（没有津贴）"], ["ron97", "RON97"], ["diesel", "柴油"]];
  function 画养() {
    if (!要(["d-carstat.js"])) return 等();
    var O = (window.D.carstat || {}).oil || [], 今 = O[0] || {}, 上 = O[1] || {}, 出 = el("p", { class: "big" }), 细 = el("p", { class: "sub2" }), 税 = el("p", { class: "big" });
    function 算油() { var p = +今[养.油] || 0, 升 = 养.公里 * 养.耗 / 100; var 超 = 养.油 === "ron95_budi95" && 升 > 300 && 今.ron95 ? 升 - 300 : 0; 出.textContent = "一个月大约 " + rm(Math.round((升 - 超) * p + 超 * (今.ron95 || 0))); 细.textContent = "用 " + Math.round(升) + " 公升，每公升 RM " + p.toFixed(2) + (超 ? "；超过 300 公升的 " + Math.round(超) + " 公升没有津贴，照 RM " + 今.ron95.toFixed(2) + " 算" : "") + "。"; 存.set("car-km", 养.公里); 存.set("car-lt", 养.耗); 存.set("car-oil", 养.油); }
    function 算税() { 税.textContent = "一年 " + rm(Math.round(路税(养.cc, 养.轿 === "1") * 100) / 100); } 算油(); 算税();
    var 油卡 = 油们.map(function (a) { var v = 今[a[0]], d = v && 上[a[0]] ? Math.round((v - 上[a[0]]) * 100) / 100 : 0; return v ? el("div", {}, el("span", {}, a[1]), el("b", {}, "RM " + v.toFixed(2)), el("small", { class: d > 0 ? "hot2" : d < 0 ? "down" : null }, d ? (d > 0 ? "涨 " : "降 ") + Math.abs(d).toFixed(2) : "跟上星期一样")) : null; });
    var 线 = O.filter(function (x) { return x.ron97 > 0; }).slice(0, 26).reverse();
    return [外国(), el("h2", {}, "这个星期的油价"), el("p", { class: "lead" }, (今.date || "").replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$2 月 $3 日") + "起，每公升。每星期四换一次。"), el("div", { class: "facts oil" }, 油卡), 线.length > 5 ? el("div", { class: "card" }, el("p", {}, "RON97 最近半年"), 折线(线.map(function (x) { return x.ron97; }), 线.map(function (x) { return x.date; }))) : null,
      el("h2", {}, "一个月油钱多少"), el("div", { class: "card calc" }, 出, 细, el("div", { class: "nfs" }, 数框("一个月走", 养.公里, "公里", function (v) { 养.公里 = v; 算油(); }), 数框("油耗", 养.耗, "L/100km", function (v) { 养.耗 = v; 算油(); })), el("div", { class: "tools" }, 选单(养, "油", "哪种油", 油们, 算油)), el("p", { class: "sub2" }, "小车大约 5～6，轿车 6～7，SUV 7～9，皮卡 8～10。塞车会更高。")),
      el("h2", {}, "路税多少"), el("div", { class: "card calc" }, 税, el("div", { class: "nfs" }, 数框("排量", 养.cc, "cc", function (v) { 养.cc = v; 算税(); }, 1)), el("div", { class: "tools" }, 选单(养, "轿", "车型", [["1", "轿车、掀背、跑车"], ["", "SUV、MPV、皮卡"]], 算税)), el("p", { class: "sub2" }, "半岛的私人汽油车和柴油车。沙巴、砂拉越、浮罗交怡更便宜；电动车照电机功率算，点进车款里看。")),
      el("h2", {}, "分期算一算"), 月供卡(60000, true),
      站排([["更新路税（JPJ）", "https://public.jpj.gov.my/"], ["查和付罚单（PDRM）", "https://mybayar.rmp.gov.my/"], ["预约验车（Puspakom GiCheck）", "https://gicheck.my/"], ["查 BUDI95 剩几公升", "https://www.budimadani.gov.my/"], ["Touch 'n Go", "https://www.touchngo.com.my/"], ["找充电站", "https://www.plugshare.com/"], ["附近油站", "https://www.google.com/maps/search/petrol+station"], ["附近修车厂", "https://www.google.com/maps/search/car+workshop"], ["买卖车过户说明", "https://www.jpj.gov.my/"]], "办手续、找地方"),
      el("div", { class: "card" }, el("p", {}, "买二手前先做这五件事："), el("p", {}, "1. 叫卖家给你看车卡（geran），名字和车牌要对。"), el("p", {}, "2. 用车牌查有没有欠罚单。"), el("p", {}, "3. 带去 Puspakom 或信得过的修车厂检查，看有没有泡过水、撞过。"), el("p", {}, "4. 看维修记录，里程要对得上。"), el("p", {}, "5. 没看到车之前，不要先汇订金。")), 注("油价来自政府公开资料 data.gov.my，上次 " + ((window.D.carstat || {}).oilat || "—") + "。BUDI95 是给有 MyKad 和驾照的大马人，每个月 300 公升。")];
  }
  function 折线(L, 日) {
    var 低 = Math.min.apply(null, L), 高 = Math.max.apply(null, L), 宽 = 320, 点 = L.map(function (v, i) { return (i / (L.length - 1) * (宽 - 8) + 4).toFixed(1) + "," + (高 === 低 ? 40 : 66 - (v - 低) / (高 - 低) * 54).toFixed(1); }), N = "http://www.w3.org/2000/svg", s = document.createElementNS(N, "svg"), p = document.createElementNS(N, "polyline");
    s.setAttribute("viewBox", "0 0 " + 宽 + " 76"); s.setAttribute("class", "oilline"); s.setAttribute("role", "img"); s.setAttribute("aria-label", "从 RM " + L[0].toFixed(2) + " 到 RM " + L[L.length - 1].toFixed(2)); p.setAttribute("points", 点.join(" ")); s.appendChild(p);
    return el("div", {}, s, el("div", { class: "oilx" }, el("span", {}, (日[0] || "").slice(5).replace("-", "/") + "　RM " + L[0].toFixed(2)), el("span", {}, "最高 RM " + 高.toFixed(2)), el("span", {}, "现在 RM " + L[L.length - 1].toFixed(2))));
  }

  window.拾星车 = function (k, 三) { return k === "used" ? 画手(三) : k === "top" ? 画榜() : k === "keep" ? 画养() : 画新(三); };
  window.拾星车名 = function (三) { return 三 === "cmp" ? "比车" : 三.indexOf("~") > 0 ? 牌名(三.split("~")[0]) + " " + ((总().m.filter(function (r) { return r[0] + "~" + r[1] === 三; })[0] || [])[2] || "") : 牌名(三); };
  window.拾星车找 = function (词) { var q = 词.toLowerCase().split(/\s+/).filter(Boolean); return 总().m.filter(function (r) { return 配(合字(r), q); }).sort(function (a, b) { return 在卖(b) - 在卖(a) || b[10] - a[10]; }); };
  window.拾星车行 = 款行;
})();
