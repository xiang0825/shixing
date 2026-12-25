/* 看成品：照选好的零件拼一台可以转着看的电脑。
   尺寸用真的：机箱放得下多大的主板和显卡、显卡多长、内存几条、水冷多大；颜色和灯看商品名字。
   外形是示意，不是厂家的模型。1 个单位＝100 毫米。x＝宽（玻璃那边是正），y＝高，z＝深（正面是正）。 */
import * as T from "three";
import { OrbitControls } from "./lib/OrbitControls.js";
import { RoomEnvironment } from "./lib/RoomEnvironment.js";
import { RoundedBoxGeometry } from "./lib/RoundedBoxGeometry.js";

const 白的 = n => /white|snow|ice\b|blanc|arctic|白/i.test(n || "") && !/black\s*\/?\s*white/i.test(n || "");
const 有灯 = n => /rgb|led|lumi|aura|infinity|neon/i.test(n || "");
const 板寸 = { ITX: [1.7, 1.7], mATX: [2.44, 2.44], ATX: [3.05, 2.44], EATX: [3.05, 2.77] };
const 箱寸 = { ITX: [1.9, 3.3, 3.5], mATX: [2.15, 4.2, 3.9], ATX: [2.25, 4.75, 4.2], EATX: [2.4, 5.3, 4.8] };

export function 拼(放, 选, 点到) {
  const 场 = new T.Scene(), 景 = new T.PerspectiveCamera(34, 1, 0.1, 80);
  const 画 = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  画.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); 画.toneMapping = T.ACESFilmicToneMapping; 画.toneMappingExposure = 1.05; 画.shadowMap.enabled = true; 画.shadowMap.type = T.PCFSoftShadowMap;
  放.appendChild(画.domElement); 画.domElement.setAttribute("role", "img"); 画.domElement.setAttribute("aria-label", "电脑成品的立体图，可以用手指转");
  const 环 = new T.PMREMGenerator(画); const 房 = new RoomEnvironment(), 环图 = 环.fromScene(房, 0.04); 场.environment = 环图.texture; 房.dispose(); 场.environmentIntensity = 0.42; 环.dispose();

  const 灯们 = [], 转的 = [], 可点 = [], 全 = new T.Group(); 场.add(全);
  const 料 = (色, 粗 = 0.5, 金 = 0.2, 多 = {}) => new T.MeshStandardMaterial(Object.assign({ color: 色, roughness: 粗, metalness: 金 }, 多));
  const 黑 = 料(0x0f1113, 0.5, 0.4), 深 = 料(0x070809, 0.7, 0.2), 白 = 料(0xeef0f2, 0.45, 0.12), 银 = 料(0xb9bec4, 0.3, 0.9), 铜 = 料(0xc98a55, 0.35, 0.9);
  const 色 = n => (白的(n) ? 白 : 黑), 反 = n => (白的(n) ? 料(0xd6dade, 0.5, 0.2) : 深);
  const 灯料 = () => { const m = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); 灯们.push([m, 灯们.length * 0.045]); return m; };
  function 盒(w, h, d, m, x, y, z, 圆 = 0.03, 进 = 全) { const g = 圆 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(圆, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d), o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; 进.add(o); return o; }
  function 筒(r, h, m, 进 = 全, 段 = 40) { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 段), m); o.castShadow = true; 进.add(o); return o; }
  function 字(文, 宽, 高, 底, 前, 大 = 0.5) {      // 把字画成贴图
    const c = document.createElement("canvas"), k = 220; c.width = Math.round(宽 * k); c.height = Math.round(高 * k); const g = c.getContext("2d");
    if (底) { g.fillStyle = 底; g.fillRect(0, 0, c.width, c.height); } g.fillStyle = 前; g.textBaseline = "middle"; let s = c.height * 大; g.font = "700 " + s + "px -apple-system,Helvetica,Arial,sans-serif"; const w = g.measureText(文).width; if (w > c.width * 0.92) { s *= c.width * 0.92 / w; g.font = "700 " + s + "px -apple-system,Helvetica,Arial,sans-serif"; }
    g.fillText(文, c.width * 0.04, c.height / 2); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return new T.Mesh(new T.PlaneGeometry(宽, 高), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
  }
  function 归(组, 件, 名) { 组.traverse(o => { if (o.isMesh) o.userData.件 = [名, 件]; }); 可点.push(组); return 组; }
  function 组(进 = 全) { const g = new T.Group(); 进.add(g); return g; }

  /* 风扇：朝 +z 吹 */
  function 扇(径, 亮, 浅, 进) {
    const g = 组(进), m = 浅 ? 白 : 黑, r = 径 / 2, 形 = new T.Shape(), 角 = r * 0.18;
    形.moveTo(-r + 角, -r); 形.lineTo(r - 角, -r); 形.quadraticCurveTo(r, -r, r, -r + 角); 形.lineTo(r, r - 角); 形.quadraticCurveTo(r, r, r - 角, r); 形.lineTo(-r + 角, r); 形.quadraticCurveTo(-r, r, -r, r - 角); 形.lineTo(-r, -r + 角); 形.quadraticCurveTo(-r, -r, -r + 角, -r);
    const 洞 = new T.Path(); 洞.absarc(0, 0, r * 0.93, 0, Math.PI * 2, true); 形.holes.push(洞);
    const 框 = new T.Mesh(new T.ExtrudeGeometry(形, { depth: 0.23, bevelEnabled: false, curveSegments: 40 }), m); 框.position.z = -0.115; 框.castShadow = 框.receiveShadow = true; g.add(框);
    if (亮) { const l = new T.Mesh(new T.TorusGeometry(r * 0.88, r * 0.05, 8, 56), 灯料()); l.position.z = 0.09; g.add(l); const l2 = l.clone(); l2.position.z = -0.09; g.add(l2); }
    const 叶 = 组(g), 叶料 = 亮 ? 料(0xaeb6be, 0.4, 0, { transparent: true, opacity: 0.42 }) : 浅 ? 料(0xdfe3e7, 0.5, 0) : 料(0x26292d, 0.6, 0.1);
    const 心 = 筒(r * 0.3, 0.16, m, 叶, 24); 心.rotation.x = Math.PI / 2;
    for (let i = 0; i < 9; i++) { const b = new T.Mesh(new T.BoxGeometry(r * 0.3, r * 0.5, 0.025), 叶料), a = i / 9 * Math.PI * 2; b.position.set(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, 0); b.rotation.set(0.55 * Math.sin(a + Math.PI / 2), 0.55 * Math.cos(a + Math.PI / 2) * -1, a - Math.PI / 2); 叶.add(b); }
    转的.push(叶); return g;
  }

  /* ---------- 机箱 ---------- */
  const 箱 = 选.case, 主 = 选.mb, 卡 = 选.gpu, 冷 = 选.cool, 芯 = 选.cpu, 存 = 选.ram, 源 = 选.psu, 盘 = 选.ssd, 屏 = 选.mon;
  const 型 = 箱 ? 箱.ff : 主 ? 主.ff : "ATX", 卡长 = (卡 && (卡.len || ({ "RTX 5090": 340, "RTX 5080": 320, "RTX 5070 Ti": 305, "RX 9070 XT": 305, "RTX 5070": 280, "RX 9070": 290 }[卡.g] || 245))) / 100 || 0;
  let [W, H, D] = 箱寸[型] || 箱寸.ATX; if (箱 && 箱.gl) D = Math.min(5.2, Math.max(D - 0.5, 箱.gl / 100 + 0.55)); D = Math.max(D, 卡长 + 0.6); if (冷 && 冷.rad) D = Math.max(D, 冷.rad / 100 + 0.7);
  /* 款式：热门的几款照真的样子改——双舱（侧面进风、前面整片玻璃）、转角斜切、木条前脸、弧面玻璃、大网孔。认不出就用一般的样子 */
  const 名箱 = 箱 ? 箱.n : "", 款 = /o11|h9\b|h6\b|pano|sector|vision|infinity|xt ?view|mb530|c8\b|gamma|king 65|p20|p30|prism|dual[- ]?chamber|cube/i.test(名箱) ? "双舱" : /\by[4-8]0\b|hyte/i.test(名箱) ? "斜角" : /king 95|curve|cg5|cg6|ch780|ds900|view 290|wave/i.test(名箱) ? "弧面" : /\bnorth\b|wood|bamboo|walnut|oak/i.test(名箱) ? "木条" : /torrent|lancool|4000d|5000d|flow|mesh|airflow|ch560|ch360|meshify|tour|air /i.test(名箱) ? "网孔" : "";
  if (款 === "双舱" || 款 === "弧面") W = Math.max(W, 2.75); if (款 === "斜角") W = Math.max(W, 2.9);
  const 箱料 = 色(名箱), 全景 = !!{ 双舱: 1, 斜角: 1, 弧面: 1 }[款] || 款 !== "木条" && 款 !== "网孔" && /pano|aqua|o11|glass|tempered|view|king|vision|seaview|h9|h6|y60|y70|c8|lumi/i.test(名箱), 箱灯 = 有灯(名箱) || 全景;
  const 玻 = new T.MeshPhysicalMaterial({ color: 白的(名箱) ? 0xffffff : 0xaab4be, transparent: true, opacity: 0.07, roughness: 0.02, metalness: 0, clearcoat: 1, side: T.DoubleSide, depthWrite: false });
  const 壳 = 组(), 厚 = 0.05;
  盒(W, 0.09, D, 箱料, 0, -H / 2, 0, 0.03, 壳); 盒(W, 厚, D, 箱料, 0, H / 2, 0, 0.02, 壳); 盒(W, H, 厚, 箱料, 0, 0, -D / 2, 0.02, 壳); 盒(厚, H, D, 箱料, -W / 2, 0, 0, 0.02, 壳);
  for (const z of [-D / 2 + 0.05, D / 2 - 0.05]) if (z < 0 || !全景) 盒(0.1, H, 0.1, 箱料, W / 2 - 0.05, 0, z, 0.02, 壳);
  for (const x of [-W / 2 + 0.25, W / 2 - 0.25]) for (const z of [-D / 2 + 0.4, D / 2 - 0.4]) 盒(0.24, 0.14, 0.42, 深, x, -H / 2 - 0.1, z, 0.04, 壳);
  const 顶网 = new T.InstancedMesh(new T.BoxGeometry(W * 0.72, 0.012, 0.035), 深, 34), 阵 = new T.Matrix4(); for (let i = 0; i < 34; i++) 顶网.setMatrixAt(i, 阵.makeTranslation(0, H / 2 + 厚 / 2 + 0.004, -D * 0.38 + i * D * 0.76 / 33)); 壳.add(顶网);
  const 侧玻 = new T.Mesh(new T.BoxGeometry(0.035, H - 0.06, D - 0.06), 玻); 侧玻.position.set(W / 2, 0, 0); 壳.add(侧玻);
  if (全景) {
    const 切 = 款 === "斜角" ? 0.62 : 款 === "弧面" ? 0.5 : 0, p = new T.Mesh(new T.BoxGeometry(W - 0.06 - 切, H - 0.06, 0.035), 玻); p.position.set(-切 / 2, 0, D / 2); 壳.add(p);
    if (切) {      // 转角：斜切一片，或弯过去
      侧玻.scale.z = (D - 0.06 - 切) / (D - 0.06); 侧玻.position.z = -切 / 2;
      if (款 === "斜角") { const q = new T.Mesh(new T.BoxGeometry(Math.SQRT2 * 切, H - 0.06, 0.035), 玻); q.position.set(W / 2 - 切 / 2, 0, D / 2 - 切 / 2); q.rotation.y = Math.PI / 4; 壳.add(q); }
      else { const q = new T.Mesh(new T.CylinderGeometry(切, 切, H - 0.06, 28, 1, true, 0, Math.PI / 2), 玻); q.position.set(W / 2 - 切, 0, D / 2 - 切); 壳.add(q); }
      // 上下盖跟着缺一角：盖住多出来的地面影子不用理，颜色一样看不出来
    }
  }
  else if (款 === "木条") {      // 前脸一条条木头
    盒(W, H, 0.05, 箱料, 0, 0, D / 2 + 0.015, 0.02, 壳); const 木 = 料(白的(名箱) || /oak|light/i.test(名箱) ? 0xc9a06b : 0x7a4a26, 0.65, 0.02), 条 = new T.InstancedMesh(new T.BoxGeometry(0.075, H - 0.24, 0.09), 木, 14); for (let i = 0; i < 14; i++) 条.setMatrixAt(i, 阵.makeTranslation(-W / 2 + 0.16 + i * (W - 0.32) / 13, 0, D / 2 + 0.075)); 条.castShadow = true; 壳.add(条);
  }
  else if (款 === "网孔") {      // 前面大网孔，看得到里面的风扇
    for (const x of [-W / 2 + 0.06, W / 2 - 0.06]) 盒(0.12, H, 0.08, 箱料, x, 0, D / 2 + 0.02, 0.02, 壳); 盒(W, 0.16, 0.08, 箱料, 0, H / 2 - 0.08, D / 2 + 0.02, 0.02, 壳); 盒(W, 0.3, 0.08, 箱料, 0, -H / 2 + 0.15, D / 2 + 0.02, 0.02, 壳);
    const 横 = 44, 网 = new T.InstancedMesh(new T.BoxGeometry(W - 0.2, 0.018, 0.02), 箱料, 横), 竖 = new T.InstancedMesh(new T.BoxGeometry(0.018, H - 0.4, 0.02), 箱料, 18); for (let i = 0; i < 横; i++) 网.setMatrixAt(i, 阵.makeTranslation(0, -H / 2 + 0.34 + i * (H - 0.52) / (横 - 1), D / 2 + 0.03)); for (let i = 0; i < 18; i++) 竖.setMatrixAt(i, 阵.makeTranslation(-W / 2 + 0.14 + i * (W - 0.28) / 17, 0.07, D / 2 + 0.03)); 壳.add(网); 壳.add(竖);
  }
  else { 盒(W, H, 0.06, 箱料, 0, 0, D / 2 + 0.02, 0.03, 壳); const 网 = new T.InstancedMesh(new T.BoxGeometry(W * 0.8, 0.03, 0.02), 深, 60); for (let i = 0; i < 60; i++) 网.setMatrixAt(i, 阵.makeTranslation(0, -H * 0.42 + i * H * 0.84 / 59, D / 2 + 0.06)); 壳.add(网); }
  if (箱) { const 牌 = 字(箱.br || "", 0.9, 0.16, "", 白的(名箱) ? "#50565c" : "#cfd4d9", 0.7); 牌.position.set(-W / 2 + 0.55, -H / 2 + 0.16, D / 2 + 0.075); 壳.add(牌); 归(壳, 箱, "机箱"); }
  // 电源仓
  const 仓 = H > 3.6 && 款 !== "双舱" && 款 !== "斜角" ? 0.98 : 0; if (仓) { const g = 组(); 盒(W - 0.14, 仓, D - 0.12, 白的(名箱) ? 料(0xe1e4e7, 0.5, 0.1) : 料(0x121416, 0.6, 0.35), 0.01, -H / 2 + 仓 / 2 + 0.04, 0, 0.02, g); if (源) { const t = 字((源.br || "") + "  " + 源.w + "W" + (源.ef ? "  80+ " + 源.ef : ""), 1.7, 0.24, "", 白的(名箱) ? "#30353a" : "#e6e9ec", 0.62); t.rotation.y = Math.PI / 2; t.position.set(W / 2 - 0.055, -H / 2 + 仓 * 0.55, -D / 2 + 1.2); g.add(t); 归(g, 源, "电源"); } }
  else if (源 && (款 === "双舱" || 款 === "斜角")) { const g = 组(); const t = 字((源.br || "") + "  " + 源.w + "W" + (源.ef ? "  80+ " + 源.ef : ""), 1.7, 0.2, "", 白的(名箱) ? "#50565c" : "#cfd4d9", 0.62); t.rotation.y = Math.PI / 2; t.position.set(-W / 2 + 0.09, -H / 2 + 0.3, -D / 2 + 1.2); g.add(t); 归(g, 源, "电源（在背面那一舱）"); }
  else if (源) { const g = 组(); 盒(1.25, 0.85, 1.25, 色(源.n), -W / 2 + 0.75, -H / 2 + 0.5, D / 2 - 0.8, 0.04, g); 归(g, 源, "电源"); }

  /* ---------- 主板 ---------- */
  const [BH, BD] = 板寸[主 ? 主.ff : 型 === "EATX" ? "ATX" : 型] || 板寸.ATX, bx = -W / 2 + 0.24, 上 = H / 2 - (冷 && 冷.rad ? 0.62 : 0.36), by = 上 - BH / 2, bz = -D / 2 + 0.12 + BD / 2, 板浅 = 主 && 白的(主.n);
  const 芯y = 上 - 0.82, 芯z = -D / 2 + 0.12 + 0.98;
  if (主) {
    const g = 组(), 热 = 板浅 ? 料(0xdde1e5, 0.35, 0.6) : 料(0x33383d, 0.35, 0.75); 盒(0.05, BH, BD, 板浅 ? 料(0xe9ecee, 0.6, 0.05) : 料(0x111418, 0.6, 0.1), bx, by, bz, 0.01, g);
    盒(0.32, BH > 2 ? 1.25 : 0.9, 0.36, 热, bx + 0.18, 上 - 0.72, -D / 2 + 0.36, 0.05, g); 盒(0.26, 0.24, 1.0, 热, bx + 0.15, 上 - 0.18, 芯z, 0.05, g);
    盒(0.07, 0.42, 0.42, 银, bx + 0.05, 芯y, 芯z, 0.01, g); for (let i = 0; i < 4; i++) 盒(0.07, 1.36, 0.055, 深, bx + 0.05, 芯y, 芯z + 0.52 + i * 0.105, 0, g);
    const 槽 = BH > 3 ? 3 : BH > 2 ? 2 : 1; for (let i = 0; i < 槽; i++) 盒(0.1, 0.07, 0.95, i ? 深 : 银, bx + 0.07, 上 - 1.72 - i * 0.62, -D / 2 + 0.85, 0.01, g);
    if (BH > 2) { 盒(0.13, 0.62, 0.7, 热, bx + 0.09, by - BH / 2 + 0.52, bz + BD / 2 - 0.5, 0.04, g); if (有灯(主.n) || /rog|aorus|strix|mpg|meg|steel|taichi/i.test(主.n)) { const l = 盒(0.02, 0.05, 0.6, 灯料(), bx + 0.165, by - BH / 2 + 0.52, bz + BD / 2 - 0.5, 0, g); l.castShadow = false; } }
    const t = 字((主.br || "") + " " + (主.ch || ""), 0.95, 0.15, "", 板浅 ? "#3a4046" : "#d9dde1", 0.75); t.rotation.y = Math.PI / 2; t.position.set(bx + 0.345, 上 - 0.72, -D / 2 + 0.36); t.rotation.z = Math.PI / 2; t.rotation.order = "YXZ"; g.add(t); 归(g, 主, "主板");
  }
  if (存) {
    const g = 组(), 根 = Math.min(4, (存.kit || 1) * (选.数 || 1)), 位 = 根 === 1 ? [1] : 根 === 2 ? [1, 3] : 根 === 3 ? [0, 1, 3] : [0, 1, 2, 3], 亮 = 有灯(存.n);
    位.forEach(i => { const z = 芯z + 0.52 + i * 0.105; 盒(0.34, 1.32, 0.062, 白的(存.n) ? 白 : 料(0x24282c, 0.35, 0.6), bx + 0.25, 芯y, z, 0.012, g); if (亮) { const l = 盒(0.07, 1.3, 0.058, 灯料(), bx + 0.45, 芯y, z, 0.02, g); l.castShadow = false; } }); 归(g, 存, "内存");
  }
  if (盘) { const g = 组(); if (盘.t === "NVMe") 盒(0.07, 0.24, 0.82, BH > 2 ? 银 : 黑, bx + 0.08, 上 - 1.47, 芯z, 0.02, g); else 盒(0.09, 0.72, 1.0, 色(盘.n), bx + 0.06, -H / 2 + 仓 + 0.55, D / 2 - 0.95, 0.03, g); 归(g, 盘, "硬盘"); }

  /* ---------- 散热 ---------- */
  if (冷 && 冷.t === "水冷") {
    const g = 组(), m = 色(冷.n), 亮 = 有灯(冷.n) || 全景, 长 = (冷.rad || 240) / 100, 扇径 = 冷.rad === 280 || 冷.rad === 420 || 冷.rad === 140 ? 1.4 : 1.2, 几 = Math.max(1, Math.round(长 / 扇径)), ry = H / 2 - 0.2, rx = 0.08, rz = Math.min(0.1, D / 2 - 长 / 2 - 0.2);
    盒(扇径, 0.27, 长 + 0.25, m, rx, ry, rz, 0.03, g); for (let i = 0; i < 几; i++) { const f = 扇(扇径 * 0.97, 亮, 白的(冷.n), g); f.rotation.x = Math.PI / 2; f.position.set(rx, ry - 0.26, rz + (i - (几 - 1) / 2) * 扇径); }
    const 泵 = 筒(0.36, 0.42, m, g); 泵.rotation.z = Math.PI / 2; 泵.position.set(bx + 0.33, 芯y, 芯z); const 圈 = new T.Mesh(new T.TorusGeometry(0.3, 0.025, 8, 48), 灯料()); 圈.rotation.y = Math.PI / 2; 圈.position.set(bx + 0.545, 芯y, 芯z); g.add(圈);
    const 面 = 字((冷.br || "").slice(0, 10), 0.44, 0.15, "", "#ffffff", 0.8); 面.rotation.y = Math.PI / 2; 面.position.set(bx + 0.548, 芯y, 芯z); g.add(面);
    for (const k of [0, 1]) { const 线 = new T.CatmullRomCurve3([new T.Vector3(bx + 0.33, 芯y + (k ? 0.1 : -0.1), 芯z + 0.34), new T.Vector3(bx + 0.62 + k * 0.12, 芯y - 0.12 + k * 0.2, 芯z + 0.85 + k * 0.1), new T.Vector3(rx + 0.1 + k * 0.22, 芯y + 0.35, Math.min(rz + 长 / 2 - 0.1, 芯z + 1.5) + k * 0.05), new T.Vector3(rx - 0.15 + k * 0.4, ry - 0.1, rz + 长 / 2 + 0.05)]); const 管 = new T.Mesh(new T.TubeGeometry(线, 40, 0.055, 10), 白的(冷.n) ? 白 : 深); 管.castShadow = true; g.add(管); }
    归(g, 冷, "散热");
  } else if (冷) {
    const g = 组(), 高 = Math.min(W - 0.55, (冷.h || 150) / 100), 塔 = 冷.tw ? 2 : 1, 片 = Math.max(12, Math.round(高 * 22)), 浅 = 白的(冷.n);
    for (let k = 0; k < 塔; k++) { const z = 芯z + (塔 > 1 ? (k ? 0.36 : -0.36) : -0.08), s = new T.InstancedMesh(new T.BoxGeometry(0.014, 1.22, 塔 > 1 ? 0.46 : 0.5), 浅 ? 白 : 银, 片); for (let i = 0; i < 片; i++) s.setMatrixAt(i, 阵.makeTranslation(bx + 0.42 + i * (高 - 0.45) / 片, 芯y, z)); s.castShadow = true; g.add(s); for (const y of [-0.4, -0.15, 0.15, 0.4]) { const p = 筒(0.032, 高 - 0.05, 铜, g, 12); p.rotation.z = Math.PI / 2; p.position.set(bx + 0.1 + 高 / 2, 芯y + y, z); } 盒(0.05, 1.22, 塔 > 1 ? 0.46 : 0.5, 浅 ? 白 : 黑, bx + 0.42 + 高 - 0.45, 芯y, z, 0.02, g); }
    const f = 扇(1.2, 有灯(冷.n), 浅, g); f.position.set(bx + 0.2 + 高 / 2, 芯y, 芯z + (塔 > 1 ? 0 : 0.3)); if (塔 > 1) { const f2 = 扇(1.2, 有灯(冷.n), 浅, g); f2.position.set(bx + 0.2 + 高 / 2, 芯y, 芯z + 0.72); } 归(g, 冷, "散热");
  } else if (芯) {
    const g = 组(), 座 = 筒(0.46, 0.36, 银, g); 座.rotation.z = Math.PI / 2; 座.position.set(bx + 0.3, 芯y, 芯z); const f = 扇(0.92, false, false, g); f.rotation.y = Math.PI / 2; f.position.set(bx + 0.58, 芯y, 芯z); 归(g, 芯, 芯.fan ? "处理器（用送的风扇）" : "处理器（还没选散热）");
  }

  /* ---------- 显卡 ---------- */
  if (卡) {
    const g = 组(), 大 = 卡长 > 3 ? 0.62 : 卡长 > 2.6 ? 0.52 : 0.42, 宽 = Math.min(W - 0.62, 卡长 > 2.6 ? 1.32 : 1.15), y = 上 - 1.72 - (主 && 主.ff === "ITX" ? -0.12 : 0), m = 色(卡.n), z = -D / 2 + 0.1 + 卡长 / 2, x = bx + 0.12 + 宽 / 2;
    盒(宽, 大, 卡长, m, x, y - 大 / 2 + 0.06, z, 0.07, g); 盒(宽 - 0.02, 0.03, 卡长 - 0.02, 白的(卡.n) ? 料(0xdfe3e6, 0.3, 0.6) : 料(0x3a3f45, 0.3, 0.8), x, y + 0.075, z, 0.01, g); 盒(宽 * 0.85, 大 * 0.9, 0.03, 银, x, y - 大 / 2 + 0.06, -D / 2 + 0.07, 0, g);
    /* 各家显卡的记号：颜色和灯条 */
    const 系 = /aorus/i.test(卡.n) ? [0xff6a00, 1] : /astral|strix/i.test(卡.n) ? [0xc8d0d8, 1] : /tuf/i.test(卡.n) ? [0x8b929a, 0] : /prime/i.test(卡.n) ? [0xb8bec5, 0] : /suprim/i.test(卡.n) ? [0xd9b26a, 1] : /gaming trio|gaming x|gaming oc|inspire/i.test(卡.n) && /msi/i.test(卡.br || 卡.n) ? [0xd01722, 1] : /ventus|shadow/i.test(卡.n) ? [0x9aa1a8, 0] : /windforce|eagle/i.test(卡.n) ? [0x4fb3ff, 0] : /red devil/i.test(卡.n) ? [0xd3121f, 1] : /hellhound|reaper/i.test(卡.n) ? [0x3aa0ff, 0] : /nitro/i.test(卡.n) ? [0xc7ccd2, 1] : /pulse|pure/i.test(卡.n) ? [0xd3121f, 0] : /swift|mercury|quicksilver/i.test(卡.n) ? [0xb9bec4, 1] : /amp|trinity|twin edge|solid/i.test(卡.n) ? [0xf0c419, 1] : /phantom|ghost|phoenix|panther/i.test(卡.n) ? [0xa9b0b7, 0] : /igame|vulcan|advanced|ultra w|battle/i.test(卡.n) ? [0xe5358f, 1] : /steel legend|taichi|challenger|phantom gaming/i.test(卡.n) ? [0x9fb6c9, 1] : null;
    if (系) { const 色料 = 料(系[0], 0.35, 0.55), 斜 = 盒(0.014, 大 * 0.75, 0.09, 色料, x + 宽 / 2 + 0.006, y - 大 / 2 + 0.06, z + 卡长 * 0.44, 0, g); 斜.rotation.x = 0.5; const 斜2 = 斜.clone(); 斜2.position.z -= 0.16; g.add(斜2); 盒(宽 * 0.5, 0.012, 0.07, 色料, x + 宽 * 0.16, y + 0.093, z + 卡长 * 0.3, 0, g); 盒(宽 * 0.72, 0.012, 0.07, 色料, x + 宽 * 0.05, y + 0.093, z + 卡长 * 0.36, 0, g); }
    for (let i = 0; i < 6; i++) 盒(0.012, 大 * 0.55, 0.05, 深, x + 宽 / 2 + 0.003, y - 大 / 2 + 0.02, z - 卡长 * 0.47 + i * 0.075, 0, g);      // 尾端散热孔
    const 几 = 卡长 > 2.65 ? 3 : 2, 径 = Math.min(宽 * 0.86, 卡长 / 几 * 0.92); for (let i = 0; i < 几; i++) { const f = 扇(径, 有灯(卡.n), 白的(卡.n), g); f.rotation.x = Math.PI / 2; f.position.set(x, y - 大 + 0.03, z + (i - (几 - 1) / 2) * 卡长 / 几); f.scale.z = 0.3; }
    const 牌 = 字(/^RTX/.test(卡.g) ? "GEFORCE " + 卡.g : /^RX/.test(卡.g) ? "RADEON " + 卡.g : 卡.g || "", Math.min(1.7, 卡长 * 0.52), 0.2, "", 白的(卡.n) ? "#25292d" : "#ffffff", 0.8); 牌.rotation.y = Math.PI / 2; 牌.position.set(x + 宽 / 2 + 0.006, y - 大 / 2 + 0.1, z - 卡长 * 0.02); g.add(牌);
    const l = 盒(0.012, 0.03, 卡长 * 0.8, !系 || 系[1] || 有灯(卡.n) ? 灯料() : 料(系[0], 0.4, 0.4), x + 宽 / 2 + 0.002, y - 大 + 0.16, z, 0, g); l.castShadow = false;
    const 厂 = 字(卡.br || "", 0.7, 0.16, "", 白的(卡.n) ? "#25292d" : "#cfd4d9", 0.75); 厂.rotation.y = Math.PI / 2; 厂.position.set(x + 宽 / 2 + 0.006, y - 大 / 2 + 0.1, z + 卡长 * 0.33); g.add(厂); 归(g, 卡, "显卡");
  }

  /* ---------- 电线 ---------- */
  if (主) {
    const g = 组(), 线料 = 白的(名箱) ? 白 : 料(0x1c1f22, 0.8, 0), 拉 = (点, 粗 = 0.022) => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(点.map(a => new T.Vector3(...a))), 28, 粗, 7), 线料); m.castShadow = true; g.add(m); }, 边 = bz + BD / 2;
    if (BH > 2) for (let i = 0; i < 8; i++) { const y = 上 - 1.05 - i * 0.055; 拉([[bx + 0.1, y, 边 - 0.05], [bx + 0.24, y, 边 + 0.06], [bx + 0.1, y - 0.03, Math.min(D / 2 - 0.55, 边 + 0.32)], [bx - 0.1, y - 0.05, Math.min(D / 2 - 0.5, 边 + 0.42)]]); }
    if (卡) { const y = 上 - 1.66, z = -D / 2 + 0.1 + 卡长 * 0.62; for (let i = 0; i < 6; i++) 拉([[bx + 0.95 + i * 0.045, y, z], [bx + 0.95 + i * 0.045, y + 0.24, z + 0.05], [bx + 0.7, y + 0.14, Math.min(D / 2 - 0.62, z + 0.95)], [bx - 0.05, y - 0.3 - i * 0.03, Math.min(D / 2 - 0.5, 边 + 0.45)]], 0.02); }
  }

  /* ---------- 机箱风扇 ---------- */
  { const g = 组(), 浅 = 白的(名箱), 几 = H > 4.4 ? 3 : 2; if (款 === "双舱" || 款 === "斜角") { for (let i = 0; i < 几; i++) { const f = 扇(1.2, true, 浅, g); f.rotation.y = Math.PI / 2; f.position.set(-W / 2 + 0.2, H / 2 - 0.85 - i * 1.24, D / 2 - 0.8); } const 底几 = Math.min(3, Math.floor((D - 0.3) / 1.24)); for (let i = 0; i < 底几; i++) { const f = 扇(1.2, true, 浅, g); f.rotation.x = Math.PI / 2; f.position.set(0.12, -H / 2 + 0.2 + (仓 ? 仓 : 0), D / 2 - 0.8 - i * 1.24); } } else for (let i = 0; i < 几; i++) { const f = 扇(1.2, 箱灯, 浅, g); f.position.set(0.05, H / 2 - 0.75 - i * 1.24, D / 2 - 0.2); } const 后 = 扇(1.2, 箱灯, 浅, g); 后.position.set(0.15, 芯y + 0.05, -D / 2 + 0.17); if (箱) 归(g, 箱, "机箱自带的风扇（有几把看商品说明）"); }

  /* ---------- 屏幕 ---------- */
  let 右 = W / 2, 屏组 = null; const 左 = -W / 2;
  if (屏) {
    const g = 屏组 = 组(), 宽比 = /带鱼|UW/.test(屏.res) ? [0.234, 0.098] : [0.2214, 0.1245], w = 屏.in * 宽比[0], h = 屏.in * 宽比[1], 地 = -H / 2 - 0.17, x = W / 2 + 0.9 + w / 2; 盒(w + 0.08, h + 0.08, 0.14, 色(屏.n), x, 地 + 1.25 + h / 2, -0.4, 0.05, g);
    const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round(1024 * h / w); const k = c.getContext("2d"), q = k.createLinearGradient(0, 0, 1024, c.height); q.addColorStop(0, "#0b3d2e"); q.addColorStop(0.55, "#197e25"); q.addColorStop(1, "#0a1f38"); k.fillStyle = q; k.fillRect(0, 0, 1024, c.height); k.fillStyle = "rgba(255,255,255,.92)"; k.font = "700 84px -apple-system,Arial"; k.fillText(屏.in + " 寸  " + 屏.res, 60, c.height / 2); k.font = "500 46px -apple-system,Arial"; k.fillText(屏.hz + "Hz" + (屏.pan ? "  " + 屏.pan : ""), 60, c.height / 2 + 76);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const p = new T.Mesh(new T.PlaneGeometry(w - 0.06, h - 0.06), new T.MeshBasicMaterial({ map: t, toneMapped: false })); p.position.set(x, 地 + 1.25 + h / 2, -0.4 + 0.075); g.add(p);
    盒(0.32, 1.6, 0.14, 色(屏.n), x, 地 + 0.8, -0.56, 0.04, g); 盒(2.3, 0.06, 1.7, 色(屏.n), x, 地 + 0.03, -0.45, 0.03, g); 归(g, 屏, "屏幕"); 右 = x + w / 2;
  }

  /* ---------- 地面、灯光、镜头 ---------- */
  const 地 = new T.Mesh(new T.CircleGeometry(16, 64), new T.ShadowMaterial({ opacity: 0.32 })); 地.rotation.x = -Math.PI / 2; 地.position.y = -H / 2 - 0.175; 地.receiveShadow = true; 场.add(地);
  const 日 = new T.DirectionalLight(0xffffff, 1.6); 日.position.set(5, 8, 6); 日.castShadow = true; 日.shadow.mapSize.set(1024, 1024); Object.assign(日.shadow.camera, { left: -8, right: 9, top: 7, bottom: -5, near: 1, far: 26 }); 日.shadow.bias = -0.0006; 日.shadow.normalBias = 0.02; 场.add(日);
  const 光们 = [[W / 2 - 0.3, H / 2 - 0.7, D / 2 - 0.55, 9], [W / 2 - 0.3, -0.2, D / 2 - 0.55, 9], [W / 2 - 0.35, 芯y, -D / 2 + 0.6, 7], [0.1, 上 - 2.75, 0, 6]].map(a => { const l = new T.PointLight(0xffffff, a[3], 5, 1.7); l.position.set(a[0], a[1], a[2]); l.userData.强 = a[3] * (白的(名箱) ? 0.4 : 1); 场.add(l); return l; });
  const 补 = new T.DirectionalLight(0xdfe8ff, 0.7); 补.position.set(7, 1.5, -1); 场.add(补);
  let 带屏 = !!屏 && 放.clientWidth > 700; const 心 = new T.Vector3(), 控 = new OrbitControls(景, 画.domElement); 控.enableDamping = true; 控.dampingFactor = 0.08; 控.enablePan = false; 控.maxPolarAngle = Math.PI * 0.62; 控.autoRotateSpeed = 0.9;
  function 站(方位 = 带屏 ? 0.5 : 0.98) {
    if (屏组) 屏组.visible = 带屏; 心.set(带屏 ? (左 + 右) / 2 : 0, 带屏 ? 0.1 : -0.05, 0); 控.target.copy(心); const 半 = Math.max(H * 0.62, 带屏 ? (右 - 左) * 0.5 : D * 0.62);
    const 比 = 景.aspect, 视 = 景.fov * Math.PI / 360, 远 = 半 / Math.tan(视) / Math.min(1, 比) * 1.12; 景.position.set(心.x + Math.sin(方位) * 远, 心.y + 远 * 0.2, 心.z + Math.cos(方位) * 远); 控.minDistance = 远 * 0.35; 控.maxDistance = 远 * 1.7; 控.update(); }

  let 停 = false, 亮着 = true, 侧开 = false; const 减 = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches; 控.autoRotate = !减;
  function 量() { if (!document.contains(放)) return; const w = 放.clientWidth || 320, h = 放.clientHeight || 420; 画.setSize(w, h, false); 画.domElement.style.width = w + "px"; 画.domElement.style.height = h + "px"; 景.aspect = w / h; 景.updateProjectionMatrix(); }
  量(); 站(); const 看 = window.ResizeObserver ? new ResizeObserver(量) : null; if (看) 看.observe(放);
  // 点零件：没拖动才算点
  let 下 = null; const 线 = new T.Raycaster(); 画.domElement.addEventListener("pointerdown", e => { 下 = e.isPrimary === false ? null : [e.clientX, e.clientY]; });
  画.domElement.addEventListener("pointercancel", () => { 下 = null; });
  画.domElement.addEventListener("pointerup", e => { const 起 = 下; 下 = null; if (!起 || Math.hypot(e.clientX - 起[0], e.clientY - 起[1]) > 6) return; const r = 画.domElement.getBoundingClientRect(); 线.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), 景); const 中 = 线.intersectObjects(可点, true).filter(h => h.object.material !== 玻); const 里 = 中.find(h => h.object.userData.件 && h.object.userData.件[1] !== 箱) || 中[0]; if (里 && 里.object.userData.件) 点到(里.object.userData.件[0], 里.object.userData.件[1]); });
  const 色相 = new T.Color(); let 前 = 0;
  function 走(t) {
    if (停) return; if (!document.contains(画.domElement)) return 收(); requestAnimationFrame(走); if (document.hidden || t - 前 < 15) return; const 差 = Math.min(0.05, (t - 前) / 1000); 前 = t;
    if (!减) { 转的.forEach(f => { f.rotation.z -= 差 * 9; }); } 灯们.forEach(a => { a[0].color.copy(亮着 ? 色相.setHSL((t / 9000 + a[1]) % 1, 1, 0.56) : 色相.setRGB(0.05, 0.055, 0.06)); }); 光们.forEach((l, i) => { l.color.setHSL((t / 9000 + i * 0.17) % 1, 亮着 ? 0.95 : 0, 亮着 ? 0.55 : 0.75); l.intensity = 亮着 ? l.userData.强 : 1.6; }); 控.update(); 画.render(场, 景);
  }
  function 收() { if (停) return; 停 = true; if (看) 看.disconnect(); 控.dispose(); 场.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); 环图.dispose(); 画.dispose(); 画.forceContextLoss(); }
  requestAnimationFrame(走);
  return { 灯: () => (亮着 = !亮着), 侧板: () => { 侧开 = !侧开; 侧玻.visible = !侧开; return 侧开; }, 转: () => (控.autoRotate = !控.autoRotate), 正: () => 站(), 角度: a => 站(a), 有屏: !!屏, 带着屏: () => 带屏, 转着: () => 控.autoRotate, 屏幕: () => { 带屏 = !带屏; 站(); return 带屏; }, 收 };
}
