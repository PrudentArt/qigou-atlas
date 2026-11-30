/**
 * Qigou Atlas｜手绘风 SVG 标识（打印友好、可内联）
 * 风格参考：sketch/doodle — 不规则描边、暖纸感，非装饰插画抢戏
 */
function svgWrap(inner, opts) {
  const o = opts || {};
  const w = o.w || 64;
  const h = o.h || 64;
  const stroke = o.stroke || '#2a2a28';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" stroke="${stroke}" stroke-width="${o.sw || 2.2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
    inner +
    `</svg>`
  );
}

/** 八大域 */
const DOMAIN_ICONS = {
  'AT-HUM': () =>
    svgWrap(
      `<path d="M32 8c-7 2-12 10-11 18 1 6 5 10 11 14 6-4 10-8 11-14 1-8-4-16-11-18z"/><path d="M22 40c3 8 7 14 10 16 3-2 7-8 10-16"/><path d="M28 28h8M32 24v8"/>`
    ),
  'AT-SOC': () =>
    svgWrap(
      `<circle cx="22" cy="22" r="7"/><circle cx="42" cy="22" r="7"/><path d="M12 48c2-10 8-14 20-14s18 4 20 14"/><path d="M20 30c2 4 6 6 12 6"/>`
    ),
  'AT-ORG': () =>
    svgWrap(
      `<rect x="10" y="14" width="44" height="36" rx="3"/><path d="M10 26h44M22 14v36M34 14v36M46 14v36"/>`
    ),
  'AT-ART': () =>
    svgWrap(
      `<path d="M12 46c8-22 14-30 20-34 6 4 12 12 20 34"/><path d="M20 40c6-2 12-2 18 0"/><circle cx="40" cy="22" r="3"/>`
    ),
  'AT-LIFE': () =>
    svgWrap(
      `<path d="M32 10c10 0 18 10 18 22 0 14-18 24-18 24S14 46 14 32C14 20 22 10 32 10z"/><path d="M32 22v20M24 34h16"/>`
    ),
  'AT-SCI': () =>
    svgWrap(
      `<ellipse cx="32" cy="32" rx="20" ry="8"/><ellipse cx="32" cy="32" rx="8" ry="20" transform="rotate(30 32 32)"/><ellipse cx="32" cy="32" rx="8" ry="20" transform="rotate(-30 32 32)"/><circle cx="32" cy="32" r="3"/>`
    ),
  'AT-TEC': () =>
    svgWrap(
      `<rect x="14" y="16" width="36" height="28" rx="3"/><path d="M22 48h20M32 44v4"/><path d="M22 28h6M30 28h12"/>`
    ),
  'AT-META': () =>
    svgWrap(
      `<path d="M12 40L32 12l20 28H12z"/><path d="M22 40l10-14 10 14"/><circle cx="32" cy="34" r="2.5"/>`
    ),
};

/** 字母族简标 */
const FAMILY_ICONS = {
  A: () => svgWrap(`<path d="M18 48L32 12l14 36"/><path d="M24 34h16"/>`, { sw: 2.4 }),
  B: () => svgWrap(`<path d="M20 12h14c8 0 12 4 12 10s-4 8-10 9c8 1 12 5 12 11s-5 10-14 10H20V12z"/>`),
  C: () => svgWrap(`<path d="M46 20c-4-8-12-12-20-10-10 2-16 12-14 22 2 10 12 16 22 14 6-1 10-4 12-8"/>`),
  D: () => svgWrap(`<path d="M18 12h16c12 0 20 10 20 20s-8 20-20 20H18V12z"/>`),
  E: () => svgWrap(`<path d="M46 14H18v36h28M18 32h22"/>`),
  F: () => svgWrap(`<path d="M46 14H18v36M18 32h20"/>`),
  G: () => svgWrap(`<path d="M46 22c-2-8-10-14-20-12-12 2-18 12-16 22 2 12 14 18 24 14"/><path d="M34 34h14v10"/>`),
  I: () => svgWrap(`<path d="M32 14v36M24 14h16M24 50h16"/>`),
  K: () => svgWrap(`<path d="M20 12v40M44 12L22 32l22 20"/>`),
  L: () => svgWrap(`<path d="M20 12v36h28"/>`),
  T: () => svgWrap(`<path d="M14 16h36M32 16v34"/>`),
  U: () => svgWrap(`<path d="M16 14v24c0 12 8 18 16 18s16-6 16-18V14"/>`),
  V: () => svgWrap(`<path d="M14 14l18 36 18-36"/>`),
  Z: () => svgWrap(`<path d="M16 16h32L16 48h32"/>`),
};

/** 导视节点 ADCES */
const WAYFIND_ICONS = {
  A: () =>
    svgWrap(
      `<path d="M12 40l20-28 20 28H12z"/><path d="M32 24v14"/><path d="M26 48h12"/>`,
      { stroke: '#0e5fad' }
    ),
  D: () =>
    svgWrap(
      `<path d="M32 10v20"/><path d="M18 40l14-10 14 10"/><path d="M14 50h36"/><path d="M22 30H10M42 30h12"/>`,
      { stroke: '#0e5fad' }
    ),
  C: () =>
    svgWrap(
      `<circle cx="32" cy="28" r="14"/><path d="M24 28l6 6 12-14"/><path d="M20 50h24"/>`,
      { stroke: '#1a7a4c' }
    ),
  S: () =>
    svgWrap(
      `<rect x="14" y="18" width="36" height="28" rx="4"/><path d="M22 30h20M22 38h12"/><circle cx="44" cy="18" r="4"/>`,
      { stroke: '#b45309' }
    ),
  E: () =>
    svgWrap(
      `<path d="M14 18h24v28H14z"/><path d="M38 32h14"/><path d="M46 24l8 8-8 8"/>`,
      { stroke: '#b91c1c' }
    ),
};

/** 植物形态（标本签） */
const MORPH_ICONS = {
  roots: () => svgWrap(`<path d="M32 12v16"/><path d="M32 28c-8 8-12 18-10 24M32 28c8 8 12 18 10 24M32 28c0 10-4 18-2 24"/>`),
  stems: () => svgWrap(`<path d="M32 10v44"/><path d="M32 22l-10 6M32 34l10 6"/>`),
  leaves: () => svgWrap(`<path d="M32 48C18 40 12 24 20 14c10 2 18 12 20 28-8 2-14 4-8 6z"/><path d="M24 22c4 6 8 12 10 20"/>`),
  flower: () =>
    svgWrap(
      `<circle cx="32" cy="28" r="5"/><path d="M32 14c4 6 4 10 0 14-4-4-4-8 0-14zM46 28c-6 4-10 4-14 0 4-4 8-4 14 0zM32 42c-4-6-4-10 0-14 4 4 4 8 0 14zM18 28c6-4 10-4 14 0-4 4-8 4-14 0z"/>`
    ),
  fruit: () => svgWrap(`<ellipse cx="32" cy="34" rx="14" ry="16"/><path d="M32 18c0-6 4-10 8-10"/>`),
  seeds: () =>
    svgWrap(
      `<ellipse cx="22" cy="30" rx="6" ry="10" transform="rotate(-20 22 30)"/><ellipse cx="40" cy="34" rx="6" ry="10" transform="rotate(25 40 34)"/><ellipse cx="32" cy="22" rx="5" ry="8"/>`
    ),
};

/** 场景排版用小标 */
const LAYOUT_ICONS = {
  meeting: () =>
    svgWrap(
      `<rect x="10" y="16" width="44" height="30" rx="3"/><path d="M18 46h28M24 28h16M24 34h10"/>`
    ),
  book: () => svgWrap(`<path d="M14 12h16c8 0 12 4 12 4v36s-4-4-12-4H14V12zM34 16s4-4 12-4h4v36h-4c-8 0-12 4-12 4V16z"/>`),
  shelf: () => svgWrap(`<path d="M10 18h44M10 32h44M10 46h44M14 18v28M50 18v28"/>`),
  specimen: () =>
    svgWrap(
      `<rect x="12" y="10" width="40" height="44" rx="2"/><path d="M32 18v28M24 30c4 4 8 8 8 16"/>`
    ),
  sticky: () => svgWrap(`<path d="M14 12h36v40H14z"/><path d="M14 20h36"/><path d="M22 28h20M22 34h16M22 40h12"/>`),
  cover: () => svgWrap(`<rect x="16" y="8" width="32" height="48" rx="2"/><path d="M22 18h20M22 28h16"/>`),
  expo: () => svgWrap(`<path d="M8 46h48L44 18H20L8 46z"/><path d="M24 30h16"/>`),
  wayfind: () => svgWrap(`<path d="M32 10v28"/><path d="M20 24l12-12 12 12"/><path d="M16 50h32"/>`),
  note: () => svgWrap(`<path d="M16 12h28l8 8v32H16V12z"/><path d="M44 12v8h8"/>`),
};

function iconForDomain(id) {
  const fn = DOMAIN_ICONS[id];
  return fn ? fn() : DOMAIN_ICONS['AT-META']();
}

function iconForFamily(letter) {
  const L = String(letter || 'Z').charAt(0).toUpperCase();
  const fn = FAMILY_ICONS[L];
  return fn ? fn() : FAMILY_ICONS.Z();
}

function iconForWayfind(node) {
  const n = String(node || 'D').charAt(0).toUpperCase();
  return (WAYFIND_ICONS[n] || WAYFIND_ICONS.D)();
}

function iconForMorph(id) {
  return (MORPH_ICONS[id] || MORPH_ICONS.leaves)();
}

function iconForLayout(id) {
  return (LAYOUT_ICONS[id] || LAYOUT_ICONS.note)();
}

function iconForCode(code) {
  const c = String(code || '').toUpperCase();
  if (c.startsWith('AT-')) return iconForDomain(c);
  return iconForFamily(c.charAt(0));
}

module.exports = {
  DOMAIN_ICONS,
  FAMILY_ICONS,
  WAYFIND_ICONS,
  MORPH_ICONS,
  LAYOUT_ICONS,
  iconForDomain,
  iconForFamily,
  iconForWayfind,
  iconForMorph,
  iconForLayout,
  iconForCode,
  svgWrap,
};
