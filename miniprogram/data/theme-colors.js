/**
 * 主题标签色彩体系（A0 → A1 → A11）
 * - 14 族沿红橙黄绿青蓝紫大跨度排布，高饱和优先
 * - 同族内类（A1/A2…）色相扇形拉开；子标签（A11…）再细分，彼此可辨
 * - RGB/HEX/Soft 屏幕；CMYK 印刷参考
 */
const { THEME_NODES } = require('./theme-taxonomy');

/**
 * 族锚点（A0）
 * branchSpan：整族独占色相宽度；各类目均分互不重叠，子标签只在本类色带内变化
 */
const FAMILY_BASE = {
  // 紫 · 哲学心理（4 类）
  A: { id: 'A', name: '哲学、心理与认知', hue: 270, sat: 80, light: 44, branchSpan: 96, minSlot: 22 },
  // 琥珀金 · 信仰（1 类，带宽给子标签）
  B: { id: 'B', name: '宗教、精神与信仰', hue: 38, sat: 90, light: 46, branchSpan: 56, minSlot: 56 },
  // 青 · 社会政治
  C: { id: 'C', name: '社会、政治与现实', hue: 174, sat: 84, light: 38, branchSpan: 88, minSlot: 20 },
  // 蓝 · 商业（9 类，必须很宽）
  D: { id: 'D', name: '商业、组织与产业', hue: 210, sat: 86, light: 42, branchSpan: 200, minSlot: 22 },
  // 青绿 · 数理（5 类）
  E: { id: 'E', name: '数学与基础科学', hue: 155, sat: 82, light: 38, branchSpan: 110, minSlot: 20 },
  // 玫红 · 艺术（7 类）
  F: { id: 'F', name: '艺术、设计与叙事', hue: 330, sat: 82, light: 46, branchSpan: 160, minSlot: 22 },
  // 橙褐 · 文史
  G: { id: 'G', name: '文学、语言与历史', hue: 22, sat: 76, light: 42, branchSpan: 70, minSlot: 22 },
  // 绿 · 生活
  I: { id: 'I', name: '生活、城市与探索', hue: 135, sat: 78, light: 38, branchSpan: 72, minSlot: 22 },
  // 品红 · 二次元
  K: { id: 'K', name: '动漫、游戏与设定', hue: 300, sat: 90, light: 48, branchSpan: 130, minSlot: 36 },
  // 青灰蓝 · 纪实
  L: { id: 'L', name: '散文、纪实与现实书写', hue: 198, sat: 60, light: 40, branchSpan: 52, minSlot: 52 },
  // 电蓝 · AI
  T: { id: 'T', name: '计算、AI 与数字技术', hue: 205, sat: 92, light: 44, branchSpan: 90, minSlot: 22 },
  // 橙 · 工程
  U: { id: 'U', name: '工程、制造与空间技术', hue: 14, sat: 90, light: 46, branchSpan: 90, minSlot: 22 },
  // 翠绿 · 应用科学
  V: { id: 'V', name: '游戏、医学与应用科学', hue: 148, sat: 80, light: 38, branchSpan: 72, minSlot: 22 },
  // META
  Z: { id: 'Z', name: 'META 元系统', hue: 226, sat: 24, light: 28, branchSpan: 50, minSlot: 16 },
};

const DEFAULT_FAMILY = 'I';

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

function hslToRgb(h, s, l) {
  const hh = ((h % 360) + 360) % 360;
  const ss = clamp(s, 0, 100) / 100;
  const ll = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = ll - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hh < 60) {
    r1 = c;
    g1 = x;
  } else if (hh < 120) {
    r1 = x;
    g1 = c;
  } else if (hh < 180) {
    g1 = c;
    b1 = x;
  } else if (hh < 240) {
    g1 = x;
    b1 = c;
  } else if (hh < 300) {
    r1 = x;
    b1 = c;
  } else {
    r1 = c;
    b1 = x;
  }
  return [
    Math.round((r1 + m) * 255),
    Math.round((g1 + m) * 255),
    Math.round((b1 + m) * 255),
  ];
}

function rgbToHex(rgb) {
  return (
    '#' +
    rgb
      .map((v) => clamp(v, 0, 255).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToCmyk(rgb) {
  const r = rgb[0] / 255;
  const g = rgb[1] / 255;
  const b = rgb[2] / 255;
  const k = 1 - Math.max(r, g, b);
  if (k >= 0.999) return [0, 0, 0, 100];
  return [
    Math.round(((1 - r - k) / (1 - k)) * 100),
    Math.round(((1 - g - k) / (1 - k)) * 100),
    Math.round(((1 - b - k) / (1 - k)) * 100),
    Math.round(k * 100),
  ];
}

/** WCAG 相对亮度 */
function relativeLuminance(rgb) {
  const [r, g, b] = (rgb || [0, 0, 0]).map((v) => {
    const s = clamp(v, 0, 255) / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * 文字色：L > 0.179 亮底用深色，否则白字。
 * （黑白对背景对比度相等的分界，约等于中性灰 R≈188）
 */
function contrastOn(rgb) {
  return relativeLuminance(rgb) > 0.179 ? '#1D1D1F' : '#FFFFFF';
}

function mixRgb(a, b, t) {
  const k = clamp(t, 0, 1);
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
}

function makeColor(code, name, level, h, s, l, familyId) {
  const rgb = hslToRgb(h, s, l);
  // Soft：同色相浅底，饱和仍可见
  const softSat = clamp(22 + s * 0.28, 20, 42);
  const softL = clamp(93 - (level || 0) * 1.5, 88, 95);
  const softRgb = hslToRgb(h, softSat, softL);
  return {
    code,
    name: name || code,
    level,
    family: familyId,
    hue: Math.round(h * 10) / 10,
    sat: Math.round(s * 10) / 10,
    light: Math.round(l * 10) / 10,
    hex: rgbToHex(rgb),
    rgb,
    soft: rgbToHex(softRgb),
    cmyk: rgbToCmyk(rgb),
    on: contrastOn(rgb),
  };
}

const NODE_BY_CODE = {};
(THEME_NODES || []).forEach((n) => {
  NODE_BY_CODE[n.code] = n;
});

const CHILDREN = {};
(THEME_NODES || []).forEach((n) => {
  const p = n.parent || '__root__';
  if (!CHILDREN[p]) CHILDREN[p] = [];
  CHILDREN[p].push(n);
});
Object.keys(CHILDREN).forEach((p) => {
  CHILDREN[p].sort((a, b) => String(a.code).localeCompare(String(b.code), 'en'));
});

function siblingIndex(node) {
  if (!node) return 0;
  const list = CHILDREN[node.parent || '__root__'] || [];
  const idx = list.findIndex((x) => x.code === node.code);
  return idx < 0 ? 0 : idx;
}

function siblingCount(node) {
  if (!node) return 1;
  return Math.max(1, (CHILDREN[node.parent || '__root__'] || []).length);
}

/** 在兄弟间均匀取 -1..1 */
function siblingT(node) {
  const n = siblingCount(node);
  const i = siblingIndex(node);
  return n <= 1 ? 0 : (i / (n - 1)) * 2 - 1;
}

/**
 * 书架可辨色：
 * - 各族色相锚点拉开（红橙黄绿青蓝紫）
 * - 族内各类目均分「独占色带」，互不重叠（A2x 绝不会撞 A3x）
 * - 子标签只在本类色带内微调色相，并用明度/饱和拉开（A27≠A28）
 */
function branchSlot(letter, parentCode) {
  const base = FAMILY_BASE[letter] || FAMILY_BASE[DEFAULT_FAMILY];
  const branches = CHILDREN[letter + '0'] || [];
  const n = Math.max(1, branches.length);
  let idx = branches.findIndex((b) => b.code === parentCode);
  if (idx < 0) idx = 0;
  // 类多时自动加宽，保证每类至少 minSlot 度
  const span = Math.max(base.branchSpan, n * (base.minSlot || 20));
  const slotW = span / n;
  // 色带之间留 32% 空隙，邻类子标签书架上更易分开
  const gap = slotW * 0.32;
  const inner = Math.max(4, slotW - gap);
  const start = base.hue - span / 2 + idx * slotW + gap / 2;
  const center = start + inner / 2;
  return { center, inner, slotW, idx, n, base, span };
}

function resolveHsl(node) {
  const code = String((node && node.code) || '').toUpperCase();
  const letter = code.charAt(0);
  const base = FAMILY_BASE[letter] || FAMILY_BASE[DEFAULT_FAMILY];
  const level = node && typeof node.level === 'number' ? node.level : 0;

  if (level === 0) {
    return {
      h: base.hue,
      s: base.sat,
      l: base.light,
      familyId: base.id,
    };
  }

  if (level === 1) {
    const slot = branchSlot(letter, code);
    const i = slot.idx;
    return {
      h: slot.center,
      s: clamp(base.sat + (i % 2) * 3 - 1, 62, 96),
      l: clamp(base.light + 5 + i * 2.5, 36, 56),
      familyId: base.id,
    };
  }

  // 子标签：锁在父类独占色带内
  const parentCode = (node && node.parent) || letter + '1';
  const slot = branchSlot(letter, parentCode);
  const i = siblingIndex(node);
  const n = Math.max(1, siblingCount(node));

  // 色相：仅在本类 inner 带宽内等距（绝不跨到邻类）
  const h =
    n <= 1
      ? slot.center
      : slot.center - slot.inner / 2 + (i / (n - 1)) * slot.inner;

  // 明度/饱和：按「类序号」错相位，避免 A18 与 A21 用同一套深浅
  const lightStops = [32, 60, 38, 66, 44, 56, 36, 64, 50];
  const satStops = [92, 64, 96, 70, 88, 60, 94, 76, 68];
  const phase = slot.idx * 3;
  const l = lightStops[(i + phase) % lightStops.length];
  const s = clamp(satStops[(i + phase + 1) % satStops.length], 58, 96);

  return { h, s, l, familyId: base.id };
}

function colorFromNode(node) {
  if (!node) return null;
  const { h, s, l, familyId } = resolveHsl(node);
  return makeColor(node.code, node.name, node.level, h, s, l, familyId);
}

const THEME_COLORS = {};
(THEME_NODES || []).forEach((n) => {
  THEME_COLORS[n.code] = colorFromNode(n);
});

const FAMILY_COLORS = {};
Object.keys(FAMILY_BASE).forEach((id) => {
  const root =
    THEME_COLORS[id + '0'] ||
    colorFromNode({ code: id + '0', name: FAMILY_BASE[id].name, level: 0 });
  FAMILY_COLORS[id] = Object.assign({}, root, {
    id,
    name: FAMILY_BASE[id].name,
    roots: [id + '0'],
  });
});

function familyIdFromCode(code) {
  const c = String(code || '').trim().toUpperCase();
  if (!c) return null;
  const letter = c.charAt(0);
  return FAMILY_BASE[letter] ? letter : null;
}

function parseLooseNode(code) {
  const c = String(code || '').trim().toUpperCase();
  if (!c) return null;
  if (NODE_BY_CODE[c]) return NODE_BY_CODE[c];
  const letter = c.charAt(0);
  if (!FAMILY_BASE[letter]) return null;
  const digits = c.slice(1);
  if (!digits || digits === '0') {
    return { code: letter + '0', name: FAMILY_BASE[letter].name, level: 0, parent: null };
  }
  if (digits.length === 1) {
    return { code: c, name: c, level: 1, parent: letter + '0' };
  }
  return { code: c, name: c, level: 2, parent: letter + digits.charAt(0) };
}

function colorOfCode(code) {
  const c = String(code || '').trim().toUpperCase();
  if (THEME_COLORS[c]) return THEME_COLORS[c];
  const node = parseLooseNode(c);
  if (node) return colorFromNode(node);
  return FAMILY_COLORS[DEFAULT_FAMILY];
}

function primaryColorOfTags(codes) {
  const list = Array.isArray(codes) ? codes : [];
  for (let i = 0; i < list.length; i += 1) {
    const c = String(list[i] || '').trim().toUpperCase();
    if (!c) continue;
    if (THEME_COLORS[c] || familyIdFromCode(c)) return colorOfCode(c);
  }
  return FAMILY_COLORS[DEFAULT_FAMILY];
}

function rgbString(color) {
  const c = color || FAMILY_COLORS[DEFAULT_FAMILY];
  return `rgb(${c.rgb[0]}, ${c.rgb[1]}, ${c.rgb[2]})`;
}

function cmykString(color) {
  const c = color || FAMILY_COLORS[DEFAULT_FAMILY];
  return `C${c.cmyk[0]} M${c.cmyk[1]} Y${c.cmyk[2]} K${c.cmyk[3]}`;
}

function cardStyleFromTags(codes, opts) {
  const c = primaryColorOfTags(codes);
  const solid = !!(opts && opts.solid);
  if (solid) {
    /* 已确认：深底 + 标签色晕染；强调色用同色相浅色 soft，不用 RGB 反色 */
    const bgRgb = mixRgb([18, 21, 18], c.rgb, 0.42);
    const on = contrastOn(bgRgb);
    const onLight = on === '#FFFFFF';
    return [
      `--tag-hex:${c.hex}`,
      `--tag-soft:${c.soft}`,
      `--tag-on:${on}`,
      `--tag-muted:${onLight ? 'rgba(255,255,255,0.72)' : 'rgba(29,29,31,0.62)'}`,
      `--tag-accent:${c.soft}`,
      `--tag-panel:${onLight ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.5)'}`,
      `--tag-panel-border:${onLight ? 'rgba(255,255,255,0.18)' : `${c.hex}33`}`,
      `background:linear-gradient(155deg, #121512 0%, #1a221c 36%, ${c.hex} 118%)`,
      `color:${on}`,
      `border:1rpx solid ${c.hex}55`,
    ].join(';');
  }
  /* 收集/列表：浅色 soft 渐变（好看），深色字保证清晰 */
  return [
    `--tag-hex:${c.hex}`,
    `--tag-soft:${c.soft}`,
    `--tag-on:#1D1D1F`,
    `--tag-muted:rgba(29,29,31,0.62)`,
    `--tag-accent:${c.hex}`,
    `--tag-panel:rgba(255,255,255,0.55)`,
    `--tag-panel-border:${c.hex}22`,
    `border-color:${c.hex}33`,
    `background:linear-gradient(165deg, ${c.soft} 0%, #f7faf8 48%)`,
    `color:#1D1D1F`,
  ].join(';');
}

function chipStyleFromCode(code) {
  const c = colorOfCode(code);
  return `background:${c.soft};color:${c.hex};border:1rpx solid ${c.hex}44`;
}

function listAllColors() {
  return (THEME_NODES || []).map((n) => THEME_COLORS[n.code]).filter(Boolean);
}

function listFamilyTree() {
  return Object.keys(FAMILY_BASE).map((id) => {
    const root = THEME_COLORS[id + '0'];
    const l1 = (CHILDREN[id + '0'] || []).map((n) => ({
      color: THEME_COLORS[n.code],
      children: (CHILDREN[n.code] || []).map((leaf) => THEME_COLORS[leaf.code]),
    }));
    return { family: FAMILY_COLORS[id], root, branches: l1 };
  });
}

/** 两色 ΔE 近似（粗判可辨度） */
function deltaERough(a, b) {
  const dr = a.rgb[0] - b.rgb[0];
  const dg = a.rgb[1] - b.rgb[1];
  const db = a.rgb[2] - b.rgb[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

module.exports = {
  FAMILY_BASE,
  FAMILY_COLORS,
  THEME_COLORS,
  DEFAULT_FAMILY: FAMILY_COLORS[DEFAULT_FAMILY],
  familyIdFromCode,
  colorOfCode,
  primaryColorOfTags,
  rgbString,
  cmykString,
  relativeLuminance,
  contrastOn,
  cardStyleFromTags,
  chipStyleFromCode,
  listAllColors,
  listFamilyTree,
  deltaERough,
};
