/**
 * Qigou Atlas｜知识分类与语义（最终方案 v1.7.0）
 * 依据：炁构Qigou_完整项目书_v2.1.0 §41；品牌与命名（Qigou Atlas）；
 *       四层标签结构 · 八大知识域 · 意图计算 · GEMS 导视规范
 *
 * 一条资产标签包：
 *   Asset ID · Title · System
 * + primaryCode（主学科 A—Z）
 * + secondaryCodes（跨域，≤4）
 * + actionTypes（场景行动）
 * + governance（权利／成熟度／敏感度）
 * + expoIndustry?（展业面，可选）
 * + location?（书柜区柜架层）· wayfinding?（点位编码）
 *
 * 八大 AT-* 仅用于浏览导航；精确分类仍用 A11 等专业码。
 * 打印纸型见 atlas-print.js。
 */

const ATLAS_VERSION = '1.7.0';

/** 品牌（品牌与命名） */
const ATLAS_BRAND = {
  zh: '炁构 Qigou｜创造与行动系统',
  en: 'Qigou Creative Action System',
  system: 'Qigou-OS',
  product: 'Qigou Atlas',
  tagline: '创意教育 × 城市探索 × 虚拟展演引擎',
};

/** 所属系统（§41.4 System） */
const QIGOU_SYSTEMS = [
  { id: 'Academy', name: 'Academy 课程与认证' },
  { id: 'Studio', name: 'Studio 工作室' },
  { id: 'City', name: 'City 城市探索' },
  { id: 'Expo', name: 'Expo 展演' },
  { id: 'Guild', name: 'Guild 社群' },
  { id: 'Tools', name: 'Tools 工具' },
  { id: 'Platform', name: 'Platform 平台' },
  { id: 'Editions', name: 'Editions 出版' },
  { id: 'Programs', name: 'Programs 跨线项目' },
  { id: 'Labs', name: 'Labs 实验' },
  { id: 'Campaign', name: 'Campaign 众筹' },
  { id: 'Atlas', name: 'Atlas 知识分类' },
];

/** 意图计算维度（§41.3）— 推荐不问「你是谁」 */
const INTENT_DIMENSIONS = [
  { id: 'goal', name: '目标结果' },
  { id: 'theme', name: '主题与知识域' },
  { id: 'scene', name: '使用场景' },
  { id: 'time_resource', name: '时间和资源' },
  { id: 'evidence', name: '需要的证据或输出' },
  { id: 'risk', name: '风险与边界' },
];

/** 八大用户可见知识域 */
const ATLAS_DOMAINS = [
  { id: 'AT-HUM', name: '心智、哲学与精神', short: '心智', en: 'Mind, Philosophy & Spirit', letters: ['A', 'B'] },
  { id: 'AT-SOC', name: '社会、历史与文明', short: '社会', en: 'Society, History & Civilization', letters: ['C', 'G', 'L'] },
  { id: 'AT-ORG', name: '组织、商业与产业', short: '组织', en: 'Organization, Business & Industry', letters: ['D'] },
  { id: 'AT-ART', name: '艺术、设计与叙事', short: '艺术', en: 'Art, Design & Narrative', letters: ['F', 'K'] },
  { id: 'AT-LIFE', name: '生活、城市与探索', short: '生活', en: 'Life, City & Exploration', letters: ['I'] },
  { id: 'AT-SCI', name: '自然、生命与健康科学', short: '科学', en: 'Nature, Life & Health Sciences', letters: ['E', 'V'] },
  { id: 'AT-TEC', name: '计算、工程与互动技术', short: '技术', en: 'Computing, Engineering & Interactive Tech', letters: ['T', 'U'] },
  { id: 'AT-META', name: '方法论、档案与 Qigou 元系统', short: '元系统', en: 'Methods, Archives & Qigou Meta', letters: ['Z'] },
];

/** A—Z 字母族 → 八大域 */
const LETTER_TO_ATLAS = {
  A: 'AT-HUM',
  B: 'AT-HUM',
  C: 'AT-SOC',
  D: 'AT-ORG',
  E: 'AT-SCI',
  F: 'AT-ART',
  G: 'AT-SOC',
  I: 'AT-LIFE',
  K: 'AT-ART',
  L: 'AT-SOC',
  T: 'AT-TEC',
  U: 'AT-TEC',
  V: 'AT-SCI',
  Z: 'AT-META',
};

/** 四层结构定义 */
const ATLAS_LAYERS = [
  {
    id: 'L1_PRIMARY',
    name: '主学科分类',
    rule: '一项资产有且仅有一个 primaryCode（A—Z 精确码，如 A11）',
  },
  {
    id: 'L2_CROSS',
    name: '跨领域关系',
    rule: '最多 4 个 secondaryCodes；用于跨学科、相关推荐',
  },
  {
    id: 'L3_ACTION',
    name: '场景与行动',
    rule: '描述正在做什么，不描述「你是谁」',
  },
  {
    id: 'L4_GOV',
    name: '治理与生命周期',
    rule: '权利、敏感度、成熟度、状态、版本',
  },
];

/** 场景与行动（第三层） */
const ACTION_TYPES = [
  { id: 'learn', name: '学习' },
  { id: 'observe', name: '观察' },
  { id: 'record', name: '记录' },
  { id: 'make', name: '制作' },
  { id: 'curate', name: '策展' },
  { id: 'collaborate', name: '协作' },
  { id: 'host', name: '主办／主持' },
  { id: 'exhibit', name: '展出' },
  { id: 'trade', name: '招商／贸易' },
  { id: 'wayfind', name: '导视／寻路' },
  { id: 'archive', name: '归档' },
  { id: 'review', name: '复盘' },
  { id: 'publish', name: '发布／出版' },
  { id: 'meet', name: '会议／会商' },
];

/** 成熟度（项目书用语） */
const MATURITY = [
  { id: 'formed', name: '已形成' },
  { id: 'producing', name: '正在制作' },
  { id: 'validate', name: '计划验证' },
  { id: 'research', name: '研究储备' },
  { id: 'paused', name: '暂缓／归档' },
];

/** 权利状态 */
const RIGHTS = [
  { id: 'original', name: '原创' },
  { id: 'licensed', name: '授权' },
  { id: 'third_party', name: '第三方引用' },
  { id: 'restricted', name: '限制公开' },
  { id: 'private', name: '不可公开' },
];

/**
 * 场景面（Surface）：合并重复项；needsTheme=false 表示招牌/导视不必挂学科码
 * 旧 id 见 SURFACE_ALIASES
 */
const SURFACES = {
  library: {
    id: 'library',
    name: '馆藏／书柜／书标',
    primary: 'theme',
    needsTheme: true,
    kind: 'label',
    fields: ['primaryCode', 'secondaryCodes', 'location'],
    labelFormat: 'code_name',
    defaultLayout: 'shelf_loc',
    note: '书柜签可打 DDC；书籍书标默认可只打学科，位置／Asset ID 可选；纸型在排版打印中选择',
  },
  wayfinding: {
    id: 'wayfinding',
    name: '导视标识牌',
    primary: 'signage',
    needsTheme: false,
    kind: 'signage',
    fields: ['wayfinding'],
    labelFormat: 'short_name',
    defaultLayout: 'sign_dir',
    note: '目的地＋箭头；不含会议室门牌字段',
  },
  meeting_room: {
    id: 'meeting_room',
    name: '会议室／房间门牌',
    primary: 'signage',
    needsTheme: false,
    kind: 'signage',
    fields: ['room'],
    labelFormat: 'short_name',
    defaultLayout: 'sign_room',
    note: '突出 103室；使用人可选；不含导视目的地',
  },
  specimen: {
    id: 'specimen',
    name: '标本／博物采集签',
    primary: 'theme',
    needsTheme: false,
    kind: 'label',
    fields: ['specimen'],
    labelFormat: 'code_name',
    defaultLayout: 'specimen_label',
    note: '采集号＝地区+年月+Asset ID（与 Asset ID 不同）；习性／生境可多选；形态部位仅植物界',
  },
  event_theme: {
    id: 'event_theme',
    name: '学科色卡签',
    primary: 'theme',
    needsTheme: true,
    kind: 'label',
    fields: ['primaryCode', 'secondaryCodes'],
    labelFormat: 'code_name',
    defaultLayout: 'generic_chip',
    note: '打印学科代表色对照签：码、中文名、HEX/RGB；样式可选色条或代表色满铺',
  },
  poster: {
    id: 'poster',
    name: '大版文字（A0–A3）',
    primary: 'signage',
    needsTheme: false,
    kind: 'poster',
    fields: ['poster'],
    labelFormat: 'short_name',
    defaultLayout: 'poster_text',
    note: '仅在排版打印中选版式使用',
  },
};

/** 旧场景 id → 新 id（兼容） */
const SURFACE_ALIASES = {
  book: 'library',
  bookshelf: 'library',
  spine_label: 'library',
  shelf_edge: 'library',
  sticky_note: 'event_theme',
  exhibition_scope: 'event_theme',
  exhibition_manual: 'event_theme',
  mice: 'event_theme',
  article_hashtag: 'event_theme',
  media_hashtag: 'event_theme',
  archive: 'event_theme',
  knowledge_base: 'event_theme',
  exhibition: 'event_theme',
  hashtag: 'event_theme',
  city_poi: 'event_theme',
  work_card: 'event_theme',
  course_cover: 'poster',
  thermal: 'event_theme',
};

function resolveSurfaceId(id) {
  const raw = String(id || '').trim();
  if (SURFACES[raw]) return raw;
  return SURFACE_ALIASES[raw] || raw;
}

/** 禁区（项目书）：不给人贴这些标签 */
const FORBIDDEN_PERSON_TAGS = [
  '人格诊断',
  '疾病标签',
  '信仰立场',
  '政治立场',
  '身份污名',
];

function atlasDomainOfCode(code) {
  const letter = String(code || '')
    .trim()
    .charAt(0)
    .toUpperCase();
  return LETTER_TO_ATLAS[letter] || 'AT-META';
}

function getAtlasDomain(id) {
  return ATLAS_DOMAINS.find((d) => d.id === id) || null;
}

function getSurface(id) {
  const resolved = resolveSurfaceId(id);
  return SURFACES[resolved] || null;
}

/**
 * 规范化资产标签包（§41.4 最低字段兼容）
 */
function normalizeAtlasTags(input) {
  const src = input || {};
  const primaryCode = String(
    src.primaryCode || (src.themeTags && src.themeTags[0]) || ''
  )
    .trim()
    .toUpperCase();
  const secondaryCodes = []
    .concat(src.secondaryCodes || [], (src.themeTags || []).slice(1))
    .map((c) => String(c || '').trim().toUpperCase())
    .filter((c) => c && c !== primaryCode)
    .slice(0, 4);
  const actionTypes = (src.actionTypes || [])
    .map((a) => String(a || '').trim())
    .filter(Boolean)
    .slice(0, 6);
  return {
    assetId: src.assetId || '',
    title: src.title || '',
    system: src.system || '',
    primaryCode,
    secondaryCodes,
    actionTypes,
    atlasDomain: src.atlasDomain || atlasDomainOfCode(primaryCode),
    maturity: src.maturity || '',
    rights: src.rights || '',
    links: src.links || '',
    expoMajor: src.expoMajor || '',
    expoMinor: src.expoMinor || '',
    location: src.location || '',
    wayfinding: src.wayfinding || '',
    signBody: src.signBody || '',
  };
}

/** themeTags 数组 ↔ Atlas 包（小程序兼容） */
function themeTagsFromAtlas(pack) {
  const p = normalizeAtlasTags(pack);
  return [p.primaryCode].concat(p.secondaryCodes).filter(Boolean);
}

function atlasFromThemeTags(themeTags, extra) {
  const list = Array.isArray(themeTags) ? themeTags : [];
  return normalizeAtlasTags(
    Object.assign({}, extra || {}, {
      primaryCode: list[0] || '',
      secondaryCodes: list.slice(1),
    })
  );
}

/**
 * 按场景格式化展示文案
 * @param {{code:string,name:string}} node
 */
function formatLabelForSurface(surfaceId, node) {
  const surface = getSurface(surfaceId) || SURFACES.event_theme;
  const code = (node && node.code) || '';
  const name = (node && node.name) || code;
  switch (surface.labelFormat) {
    case 'short_name':
      return name;
    case 'hashtag':
      return `#${String(name).replace(/\s+/g, '')}`;
    case 'expo_then_theme':
      return `${code} ${name}`;
    case 'code_name':
    default:
      return `${code} ${name}`;
  }
}

module.exports = {
  ATLAS_VERSION,
  ATLAS_BRAND,
  QIGOU_SYSTEMS,
  INTENT_DIMENSIONS,
  ATLAS_DOMAINS,
  LETTER_TO_ATLAS,
  ATLAS_LAYERS,
  ACTION_TYPES,
  MATURITY,
  RIGHTS,
  SURFACES,
  SURFACE_ALIASES,
  FORBIDDEN_PERSON_TAGS,
  atlasDomainOfCode,
  getAtlasDomain,
  getSurface,
  resolveSurfaceId,
  normalizeAtlasTags,
  themeTagsFromAtlas,
  atlasFromThemeTags,
  formatLabelForSurface,
};
