/**
 * Qigou Atlas｜可打印标签纸型与定位编码
 * 依据：GEMS 导视规范 · A4 分切常用规格 · 书柜/书标实务
 *
 * 单位：mm。@page size:A4 = 210×297。打印机请勾选「实际大小 / 100% / 无边距适配」。
 */

/** A4 纸面常用分切（整页裁切，无缝隙；适合彩色激光/喷墨卡纸） */
const A4_PAPER_CUTS = [
  {
    id: 'a4-2',
    name: 'A4 · 2 格',
    page: 'A4',
    cols: 1,
    rows: 2,
    cellW: 210,
    cellH: 148.5,
    gapX: 0,
    gapY: 0,
    marginX: 0,
    marginY: 0,
    use: '半页门牌 / 导视确认卡 / 岗位卡',
    density: 'large',
  },
  {
    id: 'a4-4',
    name: 'A4 · 4 格',
    page: 'A4',
    cols: 2,
    rows: 2,
    cellW: 105,
    cellH: 148.5,
    gapX: 0,
    gapY: 0,
    marginX: 0,
    marginY: 0,
    use: '桌牌 / 展位门牌 / 作品卡半页',
    density: 'large',
  },
  {
    id: 'a4-6',
    name: 'A4 · 6 格',
    page: 'A4',
    cols: 2,
    rows: 3,
    cellW: 105,
    cellH: 99,
    gapX: 0,
    gapY: 0,
    marginX: 0,
    marginY: 0,
    use: '中距墙牌画面 / 服务点说明',
    density: 'medium',
  },
  {
    id: 'a4-8',
    name: 'A4 · 8 格',
    page: 'A4',
    cols: 2,
    rows: 4,
    cellW: 105,
    cellH: 74.25,
    gapX: 0,
    gapY: 0,
    marginX: 0,
    marginY: 0,
    use: '书架分区牌 / 会议室门牌',
    density: 'medium',
  },
  {
    id: 'a4-10',
    name: 'A4 · 10 格',
    page: 'A4',
    cols: 2,
    rows: 5,
    cellW: 105,
    cellH: 59.4,
    gapX: 0,
    gapY: 0,
    marginX: 0,
    marginY: 0,
    use: '区柜架层索引 / 近距导视',
    density: 'medium',
  },
];

/**
 * A4 不干胶（撕不烂 / 哑面）实测与市售规格
 * - 84 枚：4 列×21 行，单元约 46×11.1，列间距约 5mm（对标 Downloads「A4分切84」）
 * - 216 枚：9 列×24 行，单元约 22×12（对标「A4分切21 / 216格 20×10」族）
 */
const A4_STICKER_SHEETS = [
  {
    id: 'a4-sticker-84',
    name: 'A4 不干胶 · 84 枚（46×11.1）',
    page: 'A4',
    cols: 4,
    rows: 21,
    cellW: 46,
    cellH: 11.1,
    gapX: 5,
    gapY: 1.35,
    marginX: 3.5,
    marginY: 4.5,
    use: '书脊侧签 / 资产背面耐久签 / 柜架编号',
    density: 'micro',
    material: '撕不烂 · 激光/喷墨',
  },
  {
    id: 'a4-sticker-216',
    name: 'A4 哑面 · 216 格（约 20×10 / 22×12）',
    page: 'A4',
    cols: 9,
    rows: 24,
    cellW: 22,
    cellH: 11.85,
    gapX: 0.4,
    gapY: 0.15,
    marginX: 4.3,
    marginY: 3.2,
    use: '书标色条 / 微码 / 样品盒',
    density: 'nano',
    material: '哑面不干胶',
  },
];

/** 卷筒热敏 / 桌面标签机常见尺寸（单枚；打印时一页多枚纵向排列） */
const THERMAL_LABELS = [
  { id: 'thermal-40x30', name: '热敏 40×30', page: 'roll', cols: 1, rows: 1, cellW: 40, cellH: 30, gapX: 0, gapY: 2, marginX: 0, marginY: 0, use: '收货/样品', density: 'small' },
  { id: 'thermal-50x30', name: '热敏 50×30', page: 'roll', cols: 1, rows: 1, cellW: 50, cellH: 30, gapX: 0, gapY: 2, marginX: 0, marginY: 0, use: '快递/库存', density: 'small' },
  { id: 'thermal-60x40', name: '热敏 60×40', page: 'roll', cols: 1, rows: 1, cellW: 60, cellH: 40, gapX: 0, gapY: 2, marginX: 0, marginY: 0, use: '货架边签', density: 'small' },
  { id: 'thermal-70x50', name: '热敏 70×50', page: 'roll', cols: 1, rows: 1, cellW: 70, cellH: 50, gapX: 0, gapY: 2, marginX: 0, marginY: 0, use: '桌签/工位', density: 'small' },
  { id: 'thermal-100x50', name: '热敏 100×50', page: 'roll', cols: 1, rows: 1, cellW: 100, cellH: 50, gapX: 0, gapY: 2, marginX: 0, marginY: 0, use: '导视快换条', density: 'medium' },
  { id: 'thermal-100x70', name: '热敏 100×70', page: 'roll', cols: 1, rows: 1, cellW: 100, cellH: 70, gapX: 0, gapY: 2, marginX: 0, marginY: 0, use: '门牌条', density: 'medium' },
];

/** 名片卡 / 证卡 / 书脊 */
const CARD_LABELS = [
  { id: 'card-85x54', name: '名片卡 85×54', page: 'card', cols: 2, rows: 5, cellW: 85, cellH: 54, gapX: 10, gapY: 5, marginX: 15, marginY: 8.5, use: '作品卡 / 人证', density: 'medium' },
  { id: 'card-90x54', name: '证卡 90×54', page: 'card', cols: 2, rows: 5, cellW: 90, cellH: 54, gapX: 5, gapY: 5, marginX: 12.5, marginY: 8.5, use: '胸卡 / 展商证', density: 'medium' },
  { id: 'spine-20x100', name: '书脊签 20×100', page: 'A4', cols: 8, rows: 2, cellW: 20, cellH: 100, gapX: 4, gapY: 10, marginX: 13, marginY: 43.5, use: '书脊竖贴', density: 'spine' },
  { id: 'shelf-70x25', name: '书架边签 70×25', page: 'A4', cols: 2, rows: 10, cellW: 70, cellH: 25, gapX: 20, gapY: 3, marginX: 25, marginY: 11, use: '柜架层签', density: 'small' },
];

/** 大版海报（屏上按比例预览；打印请选对应纸张或拼贴） */
const LARGE_FORMAT_SHEETS = [
  { id: 'poster-a3', name: 'A3 大版 297×420', page: 'A3', cols: 1, rows: 1, cellW: 297, cellH: 420, gapX: 0, gapY: 0, marginX: 0, marginY: 0, use: '海报／墙文', density: 'poster' },
  { id: 'poster-a2', name: 'A2 大版 420×594', page: 'A2', cols: 1, rows: 1, cellW: 420, cellH: 594, gapX: 0, gapY: 0, marginX: 0, marginY: 0, use: '海报／墙文', density: 'poster' },
  { id: 'poster-a1', name: 'A1 大版 594×841', page: 'A1', cols: 1, rows: 1, cellW: 594, cellH: 841, gapX: 0, gapY: 0, marginX: 0, marginY: 0, use: '海报／墙文', density: 'poster' },
  { id: 'poster-a0', name: 'A0 大版 841×1189', page: 'A0', cols: 1, rows: 1, cellW: 841, cellH: 1189, gapX: 0, gapY: 0, marginX: 0, marginY: 0, use: '海报／墙文', density: 'poster' },
];

const PRINT_SHEETS = []
  .concat(
    [
      {
        id: 'sign-r01-a4',
        name: '门牌印稿 R01（210×105＝300×150 比例）',
        page: 'A4',
        cols: 1,
        rows: 2,
        cellW: 210,
        cellH: 105,
        gapX: 0,
        gapY: 0,
        marginX: 0,
        marginY: 43.5,
        use: '会议室/房间门牌；一页两块；实物放大至 300×150',
        density: 'sign',
        kind: 'signage',
      },
      {
        id: 'sign-r01-single',
        name: '门牌印稿单块（210×105 居中）',
        page: 'A4',
        cols: 1,
        rows: 1,
        cellW: 210,
        cellH: 105,
        gapX: 0,
        gapY: 0,
        marginX: 0,
        marginY: 96,
        use: '单块打样',
        density: 'sign',
        kind: 'signage',
      },
      {
        id: 'sign-dir-a4',
        name: '方向牌印稿（210×58 ≈ 900×250 比例）',
        page: 'A4',
        cols: 1,
        rows: 4,
        cellW: 210,
        cellH: 58.5,
        gapX: 0,
        gapY: 0,
        marginX: 0,
        marginY: 31.5,
        use: '洗手间/展厅方向；一页四条',
        density: 'sign',
        kind: 'signage',
      },
      {
        id: 'sign-index-a4',
        name: '整页索引／总览',
        page: 'A4',
        cols: 1,
        rows: 1,
        cellW: 210,
        cellH: 297,
        gapX: 0,
        gapY: 0,
        marginX: 0,
        marginY: 0,
        use: '楼层索引',
        density: 'sign',
        kind: 'signage',
      },
    ],
    A4_PAPER_CUTS,
    A4_STICKER_SHEETS,
    THERMAL_LABELS,
    CARD_LABELS,
    LARGE_FORMAT_SHEETS
  );

/** 导视节点类型（ADCES · 全场景引导标识指南） */
const WAYFIND_NODE_TYPES = [
  { id: 'A', name: '到达点 Arrival' },
  { id: 'D', name: '分流点 Decision' },
  { id: 'C', name: '确认点 Confirmation' },
  { id: 'S', name: '服务点 Service' },
  { id: 'E', name: '撤离点 Egress' },
];

/** 导视牌体尺寸档（S1–S4） */
const SIGN_SIZE_CLASSES = [
  { id: 'S1', name: 'S1 近距（A4–A3 画面）', distance: '0.5–2m' },
  { id: 'S2', name: 'S2 中距（A2–A1）', distance: '2–6m' },
  { id: 'S3', name: 'S3 远距（A0–2A0）', distance: '6–20m' },
  { id: 'S4', name: 'S4 超远户外', distance: '20m+' },
];

/**
 * 书柜定位码：区 · 柜 · 架 · 层 · 位
 * 例：A区-03柜-02架-4层-015
 */
function formatShelfLocation(loc) {
  const L = loc || {};
  const zone = String(L.zone || 'A').trim().toUpperCase() || 'A';
  const cabinet = String(L.cabinet || '').replace(/\D/g, '').padStart(2, '0') || '00';
  const bay = String(L.bay || '').replace(/\D/g, '').padStart(2, '0') || '00';
  const shelf = String(L.shelf || '').replace(/\D/g, '') || '0';
  const slot = String(L.slot || '').replace(/\D/g, '').padStart(3, '0') || '';
  let s = `${zone}区-${cabinet}柜-${bay}架-${shelf}层`;
  if (slot && slot !== '000') s += `-${slot}`;
  return s;
}

/**
 * 书架边签突出文案。opts: { zone, row, bay, shelf } 布尔，默认 row+bay
 * 例：A区01排 · 01排4层 · 01排11架4层
 */
function formatShelfEdgeDisplay(loc, opts) {
  const L = loc || {};
  const o = Object.assign({ zone: false, row: true, bay: true, shelf: false }, opts || {});
  const zone = String(L.zone || 'A').trim().toUpperCase() || 'A';
  const row = String(L.cabinet || '').replace(/\D/g, '').padStart(2, '0') || '00';
  const bay = String(L.bay || '').replace(/\D/g, '').padStart(2, '0') || '00';
  const shelf = String(L.shelf || '').replace(/\D/g, '');
  const parts = [];
  if (o.zone) parts.push(zone + '区');
  if (o.row) parts.push(row + '排');
  if (o.bay) parts.push(bay + '架');
  if (o.shelf && shelf) parts.push(shelf + '层');
  return parts.join('') || row + '排';
}

/**
 * 导视点位编码：场馆/区域-楼层-节点类型-序号
 * 例：EXH-A-2F-D-015
 */
function formatWayfindingPoint(p) {
  const x = p || {};
  const venue = String(x.venue || 'VEN').trim().toUpperCase() || 'VEN';
  const area = String(x.area || 'A').trim().toUpperCase() || 'A';
  const floor = String(x.floor || '1F').trim().toUpperCase() || '1F';
  const node = String(x.nodeType || 'D').trim().toUpperCase().charAt(0) || 'D';
  const seq = String(x.seq || '1').replace(/\D/g, '').padStart(3, '0') || '001';
  return `${venue}-${area}-${floor}-${node}-${seq}`;
}

/** 牌体编码：类型-尺寸档-版本 */
function formatSignBody(type, sizeClass, version) {
  const t = String(type || 'DIR').trim().toUpperCase() || 'DIR';
  const s = String(sizeClass || 'S2').trim().toUpperCase() || 'S2';
  const v = String(version || 'V01').trim().toUpperCase().replace(/^V?/, 'V') || 'V01';
  return `${t}-${s}-${v}`;
}

function getPrintSheet(id) {
  return PRINT_SHEETS.find((s) => s.id === id) || null;
}

function sheetCapacity(sheet) {
  if (!sheet) return 0;
  return (sheet.cols || 1) * (sheet.rows || 1);
}

/** 下拉可选项（可另填自定义） */
const VENUE_OPTIONS = [
  { id: 'EXH', name: '展馆 EXH' },
  { id: 'CONF', name: '会议 CONF' },
  { id: 'LIB', name: '图书馆 LIB' },
  { id: 'MUS', name: '博物馆 MUS' },
  { id: 'STU', name: '工作室 STU' },
  { id: 'LAB', name: '实验室 LAB' },
  { id: 'CITY', name: '城市点 CITY' },
  { id: 'HQ', name: '总部 HQ' },
];

const AREA_OPTIONS = [
  { id: 'A', name: 'A 区' },
  { id: 'B', name: 'B 区' },
  { id: 'C', name: 'C 区' },
  { id: 'D', name: 'D 区' },
  { id: 'MAIN', name: '主会场' },
  { id: 'HALL', name: '展厅' },
  { id: 'FOH', name: '前台 FOH' },
  { id: 'BOH', name: '后台 BOH' },
  { id: 'REG', name: '注册区' },
  { id: 'VIP', name: '贵宾区' },
];

const FLOOR_OPTIONS = [
  { id: 'B2', name: 'B2' },
  { id: 'B1', name: 'B1' },
  { id: '1F', name: '1F' },
  { id: '2F', name: '2F' },
  { id: '3F', name: '3F' },
  { id: '4F', name: '4F' },
  { id: '5F', name: '5F' },
  { id: '6F', name: '6F' },
  { id: 'RF', name: 'RF 屋顶' },
];

const ZONE_OPTIONS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'.split('').map((z) => ({
  id: z,
  name: z + ' 区',
}));

const HABIT_OPTIONS = [
  { id: 'herbs', name: '草本 Herbs' },
  { id: 'shrubs', name: '灌木 Shrubs' },
  { id: 'trees', name: '乔木 Trees' },
  { id: 'vines', name: '藤本 Vines' },
  { id: 'aquatic', name: '水生 Aquatic' },
  { id: 'epiphyte', name: '附生 Epiphyte' },
  { id: 'parasite', name: '寄生 Parasite' },
  { id: 'terrestrial', name: '陆生 Terrestrial' },
  { id: 'flying', name: '飞行 Flying' },
  { id: 'swimming', name: '游泳 Swimming' },
  { id: 'crawling', name: '爬行 Crawling' },
  { id: 'burrowing', name: '穴居 Burrowing' },
];

/** 生境／生存环境（可多选） */
const HABITAT_OPTIONS = [
  { id: 'forest', name: '林地' },
  { id: 'grassland', name: '草地' },
  { id: 'wetland', name: '湿地' },
  { id: 'stream', name: '溪流' },
  { id: 'coast', name: '海岸' },
  { id: 'alpine', name: '高山' },
  { id: 'urban', name: '城市' },
  { id: 'farm', name: '农田' },
  { id: 'indoor', name: '室内' },
  { id: 'cultivated', name: '栽培' },
  { id: 'roadside', name: '路旁' },
  { id: 'ruin', name: '荒地' },
];

const MORPH_PARTS = [
  { id: 'roots', name: '根 roots' },
  { id: 'stems', name: '茎 stems' },
  { id: 'leaves', name: '叶 leaves' },
  { id: 'flower', name: '花 flower' },
  { id: 'fruit', name: '果实 fruit' },
  { id: 'seeds', name: '种子 seeds' },
];

const { TAXON_TREE, TAXON_NOTE } = require('./atlas-taxon');

/**
 * 排版模板（Clean：大留白、字号层级；导视是招牌不是微签）
 */
const LAYOUT_TEMPLATES = [
  {
    id: 'sign_dir',
    name: '导视方向牌',
    surface: 'wayfinding',
    priority: 1,
    sheetHint: 'sign-dir-a4',
    physicalMm: '900×250（印稿 210×58）',
    hierarchy: '目的地大字 + 箭头；路径小；点位码角标',
    needsTheme: false,
  },
  {
    id: 'sign_room',
    name: '房间／会议室门牌',
    surface: 'meeting_room',
    priority: 1,
    sheetHint: 'sign-r01-a4',
    physicalMm: '300×150（印稿 210×105）',
    hierarchy: '门牌号最大（103室）；功能名；使用人更小',
    needsTheme: false,
  },
  {
    id: 'sign_service',
    name: '服务点（洗手间等）',
    surface: 'wayfinding',
    priority: 2,
    sheetHint: 'sign-dir-a4',
    physicalMm: '同方向牌',
    hierarchy: '服务名大字；箭头可选',
    needsTheme: false,
  },
  {
    id: 'meeting_tent',
    name: '桌牌／席卡',
    surface: 'meeting_room',
    priority: 3,
    sheetHint: 'card-85x54',
    physicalMm: '85×54',
    hierarchy: '姓名为主；房间号小',
    needsTheme: false,
  },
  {
    id: 'shelf_loc',
    name: '书柜定位签',
    surface: 'library',
    priority: 1,
    sheetHint: 'shelf-70x25',
    physicalMm: '70×25',
    hierarchy: '大字排架（区/架/层可开关）+ DDC + 学科短名；色条配套',
    needsTheme: true,
  },
  {
    id: 'book_label',
    name: '书籍书标',
    surface: 'library',
    priority: 2,
    sheetHint: 'a4-sticker-84',
    physicalMm: '46×11（书脊/封面）',
    hierarchy: '默认仅学科码+名；书柜位置／Asset ID／DDC 可选；白底黑字+色条',
    needsTheme: true,
  },
  {
    id: 'specimen_label',
    name: '标本采集签',
    surface: 'specimen',
    priority: 1,
    sheetHint: 'a4-4',
    physicalMm: 'A4 四分',
    hierarchy: '采集日期／俗名／习性／科种名／坐标海拔 — 表格排版',
    needsTheme: false,
  },
  {
    id: 'poster_text',
    name: '大版文字海报',
    surface: 'poster',
    priority: 1,
    sheetHint: 'poster-a2',
    physicalMm: 'A0–A3',
    hierarchy: '可调字号／颜色／对齐的整幅文字',
    needsTheme: false,
  },
  {
    id: 'generic_chip',
    name: '学科色卡签',
    surface: 'event_theme',
    priority: 1,
    sheetHint: 'a4-sticker-84',
    physicalMm: '46×11 起',
    hierarchy: '码 + 名 + HEX/RGB 色号；色条或代表色满铺',
    needsTheme: true,
  },
];

function layoutsForSurface(surfaceId) {
  const list = LAYOUT_TEMPLATES.filter(
    (l) => l.surface === surfaceId || l.surface === '*'
  ).sort((a, b) => a.priority - b.priority);
  return list.length ? list : LAYOUT_TEMPLATES.filter((l) => l.surface === '*');
}

/** Asset ID：AT-{System}-{Code}-{####}，按标题变更可重排序号 */
function buildAssetId(parts) {
  const p = parts || {};
  const sys = String(p.system || 'GEN')
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 8)
    .toUpperCase() || 'GEN';
  const code = String(p.code || 'Z0')
    .trim()
    .toUpperCase() || 'Z0';
  const seq = String(Math.max(1, Number(p.seq) || 1)).padStart(4, '0');
  return `AT-${sys}-${code}-${seq}`;
}

function titleSortKey(title) {
  return String(title || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');
}

module.exports = {
  A4_PAPER_CUTS,
  A4_STICKER_SHEETS,
  THERMAL_LABELS,
  CARD_LABELS,
  PRINT_SHEETS,
  WAYFIND_NODE_TYPES,
  SIGN_SIZE_CLASSES,
  VENUE_OPTIONS,
  AREA_OPTIONS,
  FLOOR_OPTIONS,
  ZONE_OPTIONS,
  HABIT_OPTIONS,
  HABITAT_OPTIONS,
  MORPH_PARTS,
  TAXON_TREE,
  TAXON_NOTE,
  LARGE_FORMAT_SHEETS,
  LAYOUT_TEMPLATES,
  layoutsForSurface,
  buildAssetId,
  titleSortKey,
  formatShelfLocation,
  formatShelfEdgeDisplay,
  formatWayfindingPoint,
  formatSignBody,
  getPrintSheet,
  sheetCapacity,
};
