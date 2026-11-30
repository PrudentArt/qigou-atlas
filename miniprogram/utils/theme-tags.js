/**
 * 主题标签：检索、祖先展开、兴趣匹配、场所亲和
 * Atlas 最终方案见 data/atlas.js
 */
const {
  DOMAINS,
  THEME_NODES,
  VENUE_THEME_AFFINITY,
  SEARCH_ALIASES,
  ACTIVITY_TYPE_THEME_DEFAULTS,
  LEGACY_THEME_PREF_MAP,
} = require('../data/theme-taxonomy');
const atlas = require('../data/atlas');
const expo = require('../data/expo-industry');

const BY_CODE = {};
THEME_NODES.forEach((n) => {
  BY_CODE[n.code] = n;
});

const CHILDREN = {};
THEME_NODES.forEach((n) => {
  if (!n.parent) return;
  if (!CHILDREN[n.parent]) CHILDREN[n.parent] = [];
  CHILDREN[n.parent].push(n);
});

function getNode(code) {
  return BY_CODE[code] || null;
}

function getDomains() {
  return DOMAINS.slice();
}

function listRoots(domainId) {
  return THEME_NODES.filter((n) => {
    if (n.level !== 0) return false;
    if (!domainId) return true;
    return n.atlasDomain === domainId || n.domain === domainId;
  });
}

function listChildren(code) {
  return (CHILDREN[code] || []).slice();
}

/** 含自身与全部祖先 */
function expandAncestors(codes) {
  const out = {};
  (codes || []).forEach((code) => {
    let cur = code;
    let guard = 0;
    while (cur && BY_CODE[cur] && guard < 8) {
      out[cur] = true;
      cur = BY_CODE[cur].parent;
      guard += 1;
    }
  });
  return Object.keys(out);
}

function labelOf(code) {
  const n = BY_CODE[code];
  return n ? `${n.code} ${n.name}` : code;
}

function shortLabel(code) {
  const n = BY_CODE[code];
  return n ? n.name : code;
}

/**
 * 全文检索（code / 名称 / 同义词），便于搜索「会展」「图书馆」等
 * @returns {{code,name,domain,level,path}[]}
 */
function searchThemes(keyword, opts) {
  const q = String(keyword || '')
    .trim()
    .toLowerCase();
  const domain = opts && opts.domain;
  const limit = (opts && opts.limit) || 40;
  if (!q) {
    const roots = listRoots(domain);
    return roots.slice(0, limit).map((n) => enrich(n));
  }
  const boosted = {};
  Object.keys(SEARCH_ALIASES || {}).forEach((key) => {
    if (q.indexOf(String(key).toLowerCase()) >= 0 || String(key).toLowerCase().indexOf(q) >= 0) {
      (SEARCH_ALIASES[key] || []).forEach((code) => {
        boosted[code] = true;
      });
    }
  });
  const hits = [];
  const seen = {};
  const pushHit = (n) => {
    if (!n || seen[n.code]) return;
  if (domain && n.domain !== domain && n.atlasDomain !== domain) return;
    seen[n.code] = true;
    hits.push(enrich(n));
  };
  Object.keys(boosted).forEach((code) => {
    if (hits.length >= limit) return;
    pushHit(BY_CODE[code]);
  });
  for (let i = 0; i < THEME_NODES.length; i += 1) {
    if (hits.length >= limit) break;
    const n = THEME_NODES[i];
    if (domain && n.domain !== domain) continue;
    const hay = `${n.code} ${n.name}`.toLowerCase();
    if (hay.indexOf(q) >= 0) pushHit(n);
  }
  return hits;
}

function enrich(n) {
  const path = [];
  let cur = n;
  let guard = 0;
  while (cur && guard < 8) {
    path.unshift(cur.name);
    cur = cur.parent ? BY_CODE[cur.parent] : null;
    guard += 1;
  }
  return {
    code: n.code,
    name: n.name,
    domain: n.domain,
    level: n.level,
    parent: n.parent,
    path: path.join(' · '),
    label: `${n.code} ${n.name}`,
  };
}

/** 活动主题 × 用户兴趣：0–1，含祖先部分匹配 */
function scoreThemeOverlap(activityTags, interestTags) {
  const a = expandAncestors(normalizeCodes(activityTags));
  const b = expandAncestors(normalizeCodes(interestTags));
  if (!a.length || !b.length) return 0;
  const setB = {};
  b.forEach((c) => {
    setB[c] = true;
  });
  let hit = 0;
  a.forEach((c) => {
    if (setB[c]) hit += 1;
  });
  // Jaccard-ish on expanded sets, bias toward precision
  const union = {};
  a.forEach((c) => {
    union[c] = true;
  });
  b.forEach((c) => {
    union[c] = true;
  });
  const j = hit / Math.max(1, Object.keys(union).length);
  const cover = hit / Math.max(1, a.length);
  return Math.round(Math.min(1, j * 0.45 + cover * 0.55) * 1000) / 1000;
}

function normalizeCodes(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  const seen = {};
  list.forEach((c) => {
    const code = String(c || '').trim();
    if (!code || seen[code]) return;
    if (!BY_CODE[code]) return;
    seen[code] = true;
    out.push(code);
  });
  return out;
}

/** 旧中文 themePrefs → codes */
function migrateLegacyThemePrefs(prefs) {
  const out = [];
  const seen = {};
  (prefs || []).forEach((p) => {
    if (BY_CODE[p]) {
      if (!seen[p]) {
        seen[p] = true;
        out.push(p);
      }
      return;
    }
    const mapped = LEGACY_THEME_PREF_MAP[p] || [];
    mapped.forEach((c) => {
      if (!seen[c] && BY_CODE[c]) {
        seen[c] = true;
        out.push(c);
      }
    });
  });
  return out;
}

function defaultsForActivityType(typeId) {
  return (ACTIVITY_TYPE_THEME_DEFAULTS[typeId] || []).filter((c) => BY_CODE[c]);
}

function affinityForPlaces(placeNames) {
  const out = [];
  const seen = {};
  const addCodes = (codes) => {
    (codes || []).forEach((c) => {
      if (!seen[c] && BY_CODE[c]) {
        seen[c] = true;
        out.push(c);
      }
    });
  };
  (placeNames || []).forEach((name) => {
    const key = String(name || '').trim();
    if (!key) return;
    if (VENUE_THEME_AFFINITY[key]) {
      addCodes(VENUE_THEME_AFFINITY[key]);
      return;
    }
    // 模糊：地点名/标签含「图书馆」「博物馆」等
    Object.keys(VENUE_THEME_AFFINITY).forEach((venue) => {
      if (key.indexOf(venue) >= 0 || venue.indexOf(key) >= 0) {
        addCodes(VENUE_THEME_AFFINITY[venue]);
      }
    });
  });
  return out;
}

/** 场所偏好与活动主题的契合分 0–1 */
function scoreVenueThemeFit(placePrefs, themeTags) {
  const affinity = expandAncestors(affinityForPlaces(placePrefs));
  if (!affinity.length || !(themeTags || []).length) return 0.5; // 中性
  return scoreThemeOverlap(themeTags, affinity);
}

/** 参与者兴趣 × 活动主题：多人平均 0–1 */
function scoreParticipantThemeFit(participants, themeTags) {
  const tags = normalizeCodes(themeTags);
  if (!tags.length || !(participants || []).length) return 0.5;
  let sum = 0;
  let n = 0;
  (participants || []).forEach((p) => {
    const interest = resolveInterestTags(p);
    if (!interest.length) return;
    sum += scoreThemeOverlap(tags, interest);
    n += 1;
  });
  if (!n) return 0.5;
  return Math.round((sum / n) * 1000) / 1000;
}

/** 从地点对象抽出可匹配的场所关键词 */
function placeAffinityKeys(place) {
  if (!place) return [];
  const keys = [];
  [place.spaceType, place.type, place.category, place.name].forEach((x) => {
    if (x) keys.push(String(x));
  });
  [].concat(place.tags || [], place.facilities || [], place.features || []).forEach((t) => {
    if (t) keys.push(String(t));
  });
  return keys;
}

function resolveActivityThemeTags(activity) {
  if (!activity) return [];
  const tags = normalizeCodes(activity.themeTags);
  if (tags.length) return tags;
  return defaultsForActivityType(activity.type);
}

function resolveInterestTags(source) {
  if (!source) return [];
  if (source.interestTags && source.interestTags.length) {
    return normalizeCodes(source.interestTags);
  }
  return migrateLegacyThemePrefs(source.themePrefs);
}

function formatTags(codes, max) {
  const list = normalizeCodes(codes).map(shortLabel);
  const m = max || 4;
  if (list.length <= m) return list.join(' · ');
  return `${list.slice(0, m).join(' · ')} +${list.length - m}`;
}

/**
 * 从标题/主题文案推荐标签（跨学科检索）
 * @returns {string[]} codes
 */
function recommendTagsFromText(text, opts) {
  const limit = (opts && opts.limit) || 6;
  const base = opts && opts.baseTags ? normalizeCodes(opts.baseTags) : [];
  const raw = String(text || '').trim();
  if (!raw) return base.slice(0, limit);
  const hits = searchThemes(raw, { limit: 24 });
  const out = [];
  const seen = {};
  base.forEach((c) => {
    if (!seen[c]) {
      seen[c] = true;
      out.push(c);
    }
  });
  hits.forEach((h) => {
    if (out.length >= limit) return;
    // 优先叶级或二级，避免只推根节点
    if (h.level < 1) return;
    if (!seen[h.code]) {
      seen[h.code] = true;
      out.push(h.code);
    }
  });
  // 若仍不足，补根命中
  if (out.length < Math.min(3, limit)) {
    hits.forEach((h) => {
      if (out.length >= limit) return;
      if (!seen[h.code]) {
        seen[h.code] = true;
        out.push(h.code);
      }
    });
  }
  return out;
}

module.exports = {
  getNode,
  getDomains,
  listRoots,
  listChildren,
  expandAncestors,
  labelOf,
  shortLabel,
  searchThemes,
  scoreThemeOverlap,
  normalizeCodes,
  migrateLegacyThemePrefs,
  defaultsForActivityType,
  affinityForPlaces,
  scoreVenueThemeFit,
  scoreParticipantThemeFit,
  placeAffinityKeys,
  resolveActivityThemeTags,
  resolveInterestTags,
  formatTags,
  recommendTagsFromText,
  BY_CODE,
  THEME_NODES,
  DOMAINS,
  VENUE_THEME_AFFINITY,
  SEARCH_ALIASES,
  // Atlas 最终方案
  atlas,
  ATLAS_DOMAINS: atlas.ATLAS_DOMAINS,
  ATLAS_LAYERS: atlas.ATLAS_LAYERS,
  SURFACES: atlas.SURFACES,
  ACTION_TYPES: atlas.ACTION_TYPES,
  normalizeAtlasTags: atlas.normalizeAtlasTags,
  atlasFromThemeTags: atlas.atlasFromThemeTags,
  themeTagsFromAtlas: atlas.themeTagsFromAtlas,
  formatLabelForSurface: atlas.formatLabelForSurface,
  ATLAS_VERSION: atlas.ATLAS_VERSION,
  ATLAS_BRAND: atlas.ATLAS_BRAND,
  QIGOU_SYSTEMS: atlas.QIGOU_SYSTEMS,
  // 展业面
  expo,
  listExpoMajors: expo.listExpoMajors,
  listExpoMinors: expo.listExpoMinors,
  themeTagsFromExpo: expo.themeTagsFromExpo,
  applyExpoToThemeTags: expo.applyExpoToThemeTags,
  // 打印 / 定位
  atlasPrint: require('../data/atlas-print'),
  PRINT_SHEETS: require('../data/atlas-print').PRINT_SHEETS,
  formatShelfLocation: require('../data/atlas-print').formatShelfLocation,
  formatWayfindingPoint: require('../data/atlas-print').formatWayfindingPoint,
  formatSignBody: require('../data/atlas-print').formatSignBody,
};
