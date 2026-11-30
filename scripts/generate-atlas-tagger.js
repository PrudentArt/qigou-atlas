#!/usr/bin/env node
/**
 * 生成 Qigou Atlas 打标签工具 → docs/ATLAS-tagger.html
 * 分步用途引导 · 紧凑 UI · 多目的地导视 · 标本阶元 · 无 doodle 图标
 */
const fs = require('fs');
const path = require('path');

const {
  ATLAS_VERSION,
  ATLAS_BRAND,
  ATLAS_DOMAINS,
  QIGOU_SYSTEMS,
  INTENT_DIMENSIONS,
  SURFACES,
  ACTION_TYPES,
  MATURITY,
  RIGHTS,
  FORBIDDEN_PERSON_TAGS,
} = require('../miniprogram/data/atlas');
const { THEME_NODES, SEARCH_ALIASES } = require('../miniprogram/data/theme-taxonomy');
const { EXPO_MAJORS, EXPO_MINORS } = require('../miniprogram/data/expo-industry');
const { colorOfCode } = require('../miniprogram/data/theme-colors');
const {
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
  LAYOUT_TEMPLATES,
  layoutsForSurface,
} = require('../miniprogram/data/atlas-print');
const { CATALOG_MAJORS, CATALOG_MINORS, CATALOG_LEAVES, catalogOfCode } = require('./atlas-data/atlas-catalog');

const DOCS = path.join(__dirname, '..', 'docs');
const OUT = path.join(DOCS, 'ATLAS-tagger.html');
const QR_LIB = fs.readFileSync(path.join(__dirname, 'vendor/qrcode-generator.js'), 'utf8');

const WORKFLOWS = [
  {
    id: 'lib_mgmt',
    name: '图书管理',
    hint: '书柜签 / 书籍书标',
    surface: 'library',
    system: 'Academy',
    primary: true,
    subtypes: [
      { id: 'shelf', name: '书柜定位签', layout: 'shelf_loc', note: '大字排架（区/排/架/层可开关）+ DDC + 学科；纸型在排版打印里选' },
      { id: 'book', name: '书籍书标', layout: 'book_label', note: '默认只打学科主题；位置／Asset ID／DDC 可选；纸型在排版打印里选' },
    ],
  },
  {
    id: 'wayfinding',
    name: '导视标识牌',
    hint: '多目的地 + 箭头',
    surface: 'wayfinding',
    system: 'Expo',
    primary: true,
  },
  {
    id: 'meeting_room',
    name: '会议室门牌',
    hint: '103室 等',
    surface: 'meeting_room',
    system: 'Expo',
    primary: true,
  },
  {
    id: 'specimen',
    name: '标本采集签',
    hint: '采集号＝地区+年月+Asset ID',
    surface: 'specimen',
    system: 'Academy',
    primary: true,
  },
  {
    id: 'event_theme',
    name: '学科色卡签',
    hint: '码 + 名 + HEX/RGB；可代表色满铺',
    surface: 'event_theme',
    system: 'Atlas',
    primary: true,
  },
];

const DESTINATION_PRESETS = [
  { id: 'restroom', name: '洗手间' },
  { id: 'elevator', name: '电梯' },
  { id: 'main_hall', name: '主会场' },
  { id: 'exhibition', name: '展厅' },
  { id: 'registration', name: '注册台' },
  { id: 'first_aid', name: '急救' },
  { id: 'meeting', name: '会议室' },
  { id: 'exit', name: '出口' },
];

const ARROW_OPTIONS = [
  { id: '→', name: '→' },
  { id: '←', name: '←' },
  { id: '↑', name: '↑' },
  { id: '↓', name: '↓' },
];

const nodes = THEME_NODES.map((n) => ({
  code: n.code,
  name: n.name,
  parent: n.parent || null,
  level: n.level,
  atlasDomain: n.atlasDomain || null,
}));

const colors = {};
THEME_NODES.forEach((n) => {
  const c = colorOfCode(n.code);
  if (!c) return;
  colors[n.code] = {
    hex: c.hex,
    soft: c.soft,
    on: c.on || '#fff',
    rgb: Array.isArray(c.rgb) ? c.rgb : null,
  };
});

const catalogSamples = {};
THEME_NODES.forEach((n) => {
  const cat = catalogOfCode(n.code);
  if (cat) catalogSamples[n.code] = { code: cat.code, name: cat.name, ddc: cat.ddc, keywords: cat.keywords, majorCode: cat.majorCode, minorCode: cat.minorCode };
});

const payload = {
  version: ATLAS_VERSION,
  brand: ATLAS_BRAND,
  domains: ATLAS_DOMAINS.map((d) => ({
    id: d.id,
    name: d.name,
    short: d.short,
    letters: d.letters || [],
  })),
  systems: QIGOU_SYSTEMS,
  intent: INTENT_DIMENSIONS,
  workflows: WORKFLOWS,
  surfaces: Object.values(SURFACES).map((s) => ({
    id: s.id,
    name: s.name,
    fields: s.fields || [],
    labelFormat: s.labelFormat || 'code_name',
    note: s.note || '',
    needsTheme: s.needsTheme !== false,
    kind: s.kind || 'label',
    defaultLayout: s.defaultLayout || (layoutsForSurface(s.id)[0] || {}).id || 'generic_chip',
  })),
  actions: ACTION_TYPES,
  maturity: MATURITY,
  rights: RIGHTS,
  forbidden: FORBIDDEN_PERSON_TAGS,
  nodes,
  colors,
  aliases: SEARCH_ALIASES,
  expoMajors: EXPO_MAJORS.map((m) => ({
    id: m.id,
    no: m.no,
    name: m.name,
    themeTags: m.themeTags || [],
  })),
  expoMinors: EXPO_MINORS.map((m) => ({
    id: m.id,
    no: m.no,
    major: m.major,
    name: m.name,
    themeTags: m.themeTags || [],
  })),
  sheets: PRINT_SHEETS,
  wayfindNodes: WAYFIND_NODE_TYPES,
  signSizes: SIGN_SIZE_CLASSES,
  venueOptions: VENUE_OPTIONS,
  areaOptions: AREA_OPTIONS,
  floorOptions: FLOOR_OPTIONS,
  zoneOptions: ZONE_OPTIONS,
  habitOptions: HABIT_OPTIONS,
  habitatOptions: HABITAT_OPTIONS,
  morphParts: MORPH_PARTS,
  taxonTree: TAXON_TREE,
  taxonNote: TAXON_NOTE,
  layouts: LAYOUT_TEMPLATES,
  catalogMajors: Object.keys(CATALOG_MAJORS).map((code) =>
    Object.assign({ code }, CATALOG_MAJORS[code])
  ),
  catalogMinors: CATALOG_MINORS,
  catalogLeaves: CATALOG_LEAVES,
  catalogSamples,
  destinationPresets: DESTINATION_PRESETS,
  arrowOptions: ARROW_OPTIONS,
};

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const DATA_JSON = JSON.stringify(payload).replace(/</g, '\\u003c');

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>炁构 Qigou Atlas 打标签 · v${esc(ATLAS_VERSION)}</title>
<style>
  :root{
    --ink:#1a1a18;--muted:#6b6560;--line:#e5e0d6;--bg:#f7f5f1;--panel:#fff;
    --soft:#f3f1ec;--font:"PingFang SC","Hiragino Sans GB","Noto Sans SC","Segoe UI",sans-serif;
  }
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;font:12px/1.4 var(--font);color:var(--ink);background:var(--bg)}
  .screen{max-width:1080px;margin:0 auto;padding:8px 10px 28px}
  header h1{margin:0;font-size:1rem;letter-spacing:-.02em}
  header .brand{font-size:.65rem;color:var(--muted);margin-top:1px}
  header .sub{font-size:.7rem;color:var(--muted);margin-top:2px}
  .tabs{display:flex;gap:4px;margin:6px 0 6px}
  .tabs button{border:1px solid var(--line);background:var(--panel);border-radius:5px;padding:3px 9px;font:inherit;cursor:pointer;font-weight:600;font-size:.78rem}
  .tabs button.on{background:var(--ink);color:#fff;border-color:var(--ink)}
  .layout{display:grid;grid-template-columns:1.15fr .85fr;gap:8px}
  @media(max-width:960px){.layout{grid-template-columns:1fr}}
  .panel{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:7px 9px}
  .panel h2{margin:0 0 4px;font-size:.6rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600}
  .step{margin-bottom:7px}
  .step-label{font-size:.65rem;color:var(--muted);margin-bottom:3px;font-weight:600}
  .wf-grid{display:flex;flex-wrap:wrap;gap:4px}
  .wf{border:1px solid var(--line);background:var(--soft);border-radius:5px;padding:3px 7px;cursor:pointer;font-size:.72rem;line-height:1.2}
  .wf b{display:block;font-weight:650}
  .wf span{color:var(--muted);font-size:.62rem}
  .wf.on{background:var(--ink);color:#fff;border-color:var(--ink)}
  .wf.on span{color:rgba(255,255,255,.7)}
  .wf.more{opacity:.75}
  .subtypes{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
  .sub{border:1px solid var(--line);border-radius:5px;padding:2px 8px;cursor:pointer;font-size:.72rem;background:#fff}
  .sub.on{border-color:var(--ink);background:var(--soft);font-weight:650}
  .row{display:flex;flex-wrap:wrap;gap:5px;align-items:flex-end}
  label.field{display:flex;flex-direction:column;gap:1px;font-size:.62rem;color:var(--muted);flex:1;min-width:78px}
  label.field.hero{font-weight:650;color:var(--ink);font-size:.68rem}
  select,input[type=text],input[type=date],textarea{
    width:100%;border:1px solid var(--line);border-radius:4px;padding:3px 6px;font:inherit;background:#fff;font-size:.74rem}
  textarea{min-height:48px;font-family:ui-monospace,Menlo,monospace;font-size:.68rem}
  .note{font-size:.65rem;color:var(--muted);margin:3px 0 0;line-height:1.35}
  .note.info{background:var(--soft);padding:4px 6px;border-radius:4px;border-left:2px solid var(--ink)}
  .chips{display:flex;flex-wrap:wrap;gap:3px}
  .chip{display:inline-flex;align-items:center;gap:2px;border:1px solid;border-radius:3px;padding:1px 5px;font-size:.65rem;font-weight:600;cursor:pointer}
  .chip.ghost{background:var(--soft);border-color:var(--line);color:var(--muted);font-weight:500}
  .chip.ghost.on{background:var(--ink);border-color:var(--ink);color:#fff}
  .chip .chip-ddc{font-weight:500;opacity:.85;font-size:.6rem;margin-left:2px}
  .domains,.roots{display:flex;flex-wrap:wrap;gap:3px;margin:4px 0}
  .tab{border:1px solid var(--line);background:var(--soft);border-radius:4px;padding:2px 6px;font-size:.65rem;cursor:pointer}
  .tab.on{background:var(--ink);color:#fff;border-color:var(--ink)}
  .list{max-height:160px;overflow:auto;border:1px solid var(--line);border-radius:4px;background:#fff}
  .item{padding:3px 6px;border-bottom:1px solid var(--line);cursor:pointer;font-size:.72rem}
  .item:hover{background:var(--soft)}.item.on{background:var(--soft);border-left:2px solid var(--ink)}
  .item .path{color:var(--muted);font-size:.6rem}
  .preview{border-radius:5px;padding:7px;border:1px solid var(--line);margin-bottom:6px;background:#fff}
  .preview .title{font-weight:700;margin-bottom:3px;font-size:.85rem;line-height:1.3}
  .preview .mock{
    margin-top:5px;padding:7px 9px;border:1px solid #111;background:#fff;color:#000;
    border-radius:3px;min-height:40px;display:flex;flex-direction:column;justify-content:center;
    position:relative;overflow:hidden;
  }
  .preview .mock .sw{position:absolute;left:0;top:0;bottom:0;width:4px}
  .preview .mock .m-huge{font-size:1.25rem;font-weight:900;letter-spacing:-.02em;line-height:1.1}
  .preview .mock .m-sub{font-size:.72rem;margin-top:3px;line-height:1.3;font-weight:600}
  .preview .mock .m-tiny{font-size:.62rem;margin-top:2px;color:#333;line-height:1.25}
  .preview .mock.inv{background:#000;color:#fff;border-color:#000}
  .preview .mock .dest{display:flex;justify-content:space-between;align-items:center;font-size:.92rem;font-weight:800;line-height:1.25;gap:6px}
  .preview .mock .dest + .dest{margin-top:3px}
  .label-life{margin-top:7px;padding:7px;border:1px dashed var(--line);border-radius:5px;background:var(--soft)}
  .label-life-cap{font-size:.65rem;font-weight:650;color:var(--muted);margin-bottom:5px}
  .label-life-stage{display:flex;align-items:center;justify-content:center;min-height:36px;padding:6px;background:#eceae6;border-radius:3px}
  .label-life-stage .cell{box-shadow:0 1px 3px rgba(0,0,0,.1)}
  .print-split{display:grid;grid-template-columns:1fr;gap:7px;align-items:start}
  .print-top{display:grid;grid-template-columns:minmax(260px,1.2fr) 220px;gap:7px;align-items:start}
  @media(max-width:900px){.print-top{grid-template-columns:1fr}}
  .print-one{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:7px}
  .print-one h3{margin:0 0 4px;font-size:.65rem;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
  .print-one-stage{
    display:flex;align-items:flex-start;justify-content:center;
    min-height:72px;padding:8px;background:#eceae6;border-radius:3px;overflow:auto;
  }
  .print-one-stage .cell{flex-shrink:0;box-shadow:0 1px 3px rgba(0,0,0,.1)}
  .sheet-pick{display:flex;flex-direction:column;gap:3px;max-height:240px;overflow:auto}
  .sheet-pick button{
    text-align:left;border:1px solid var(--line);background:#fff;border-radius:4px;
    padding:4px 6px;font:inherit;font-size:.65rem;cursor:pointer;line-height:1.25
  }
  .sheet-pick button.on{border-color:var(--ink);background:var(--soft);font-weight:650}
  .sheet-pick button span{display:block;color:var(--muted);font-size:.6rem;font-weight:500}
  .actions{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
  button.btn{border:0;border-radius:5px;padding:4px 10px;font:inherit;font-weight:650;cursor:pointer;background:var(--ink);color:#fff;font-size:.74rem}
  button.btn.secondary{background:#fff;color:var(--ink);border:1px solid var(--line)}
  button.btn.sm{padding:2px 6px;font-size:.65rem;font-weight:600}
  .warn{color:#8a5a00;font-size:.62rem;margin-top:4px}
  .toast{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);background:var(--ink);color:#fff;padding:6px 10px;border-radius:5px;font-size:.72rem;opacity:0;transition:opacity .2s;z-index:40}
  .toast.show{opacity:1}
  .hidden{display:none!important}
  .inline-check{display:inline-flex;align-items:center;gap:3px;font-size:.65rem;color:var(--muted)}
  .inline-check input{width:auto;margin:0}
  .asset-row{display:flex;flex-wrap:wrap;gap:5px;align-items:flex-end}
  .asset-row .field{flex:2;min-width:140px}
  .morph-grid{display:flex;flex-wrap:wrap;gap:3px;margin-top:3px}
  .morph-item{padding:2px 6px;border:1px solid var(--line);border-radius:4px;cursor:pointer;font-size:.65rem;color:var(--muted)}
  .morph-item.on{border-color:var(--ink);background:var(--soft);color:var(--ink);font-weight:650}
  .spec-grid{display:grid;grid-template-columns:1fr 1fr;gap:5px}
  @media(max-width:640px){.spec-grid{grid-template-columns:1fr}}
  .theme-section{margin-top:6px}
  .theme-section.collapsed .theme-body{display:none}
  .theme-toggle{display:flex;align-items:center;justify-content:space-between;cursor:pointer;user-select:none}
  .theme-toggle span{font-size:.65rem;color:var(--muted)}
  details.dev-export{margin-top:6px;border:1px solid var(--line);border-radius:5px;padding:4px 6px;background:var(--soft)}
  details.dev-export summary{cursor:pointer;font-size:.65rem;font-weight:650;color:var(--muted)}
  details.dev-export .copy-help{font-size:.62rem;color:var(--muted);margin:4px 0;line-height:1.4}
  .dest-list{display:flex;flex-direction:column;gap:3px;margin-top:4px}
  .dest-row{display:grid;grid-template-columns:1.2fr 48px 1fr 24px;gap:3px;align-items:center}
  .print-bar{display:flex;flex-wrap:wrap;gap:5px;align-items:flex-end;margin-bottom:6px}
  .sheet-wrap{overflow:auto;background:#eceae6;padding:7px;border-radius:5px;border:1px solid var(--line)}
  .sheet{background:#fff;position:relative;margin:0 auto;box-shadow:0 1px 4px rgba(26,26,24,.08);display:grid;align-content:start}
  .hint-print{font-size:.65rem;color:var(--muted);margin:3px 0;line-height:1.35}
  .cell{
    border:.1mm solid rgba(0,0,0,.12);overflow:hidden;display:flex;flex-direction:column;
    justify-content:center;padding:2.5mm 3mm;position:relative;background:#fff;
  }
  /* 有左侧色条时：文字与彩条留白（避免贴边） */
  .cell:has(> .sw){padding-left:5mm}
  .cell > .cell-fit{
    display:flex;flex-direction:column;justify-content:inherit;gap:inherit;
    width:100%;min-height:0;box-sizing:border-box;
    /* 高度随内容，便于测溢出后整体缩小 */
  }
  .cell .sw{position:absolute;left:0;top:0;bottom:0;width:2.2mm;z-index:1}
  /* 代表色满铺：左侧白条 + 白框，便于裁切与辨认 */
  .cell.solid{
    border:.4mm solid #fff!important;
    box-sizing:border-box;
  }
  .cell.solid .sw{
    background:#fff!important;
    width:2.2mm;
    z-index:2;
  }
  .cell.solid:not(.is-tall){padding-left:3.2mm}
  .density-spine .cell.solid .sw,
  .cell.solid.is-tall .sw{
    width:100%!important;height:2mm;left:0;right:0;top:0;bottom:auto;
  }
  .cell.solid.is-tall,
  .density-spine .cell.solid{padding-top:3mm}
  .cell .c-code{font-weight:800;line-height:1.2;color:#000;letter-spacing:0}
  .cell .c-name{
    font-weight:600;line-height:1.35;margin-top:.6mm;color:#000;
    letter-spacing:0;word-break:break-word;overflow-wrap:anywhere;
    overflow:visible;display:block;white-space:normal;
  }
  .cell .c-meta{font-size:2.2mm;color:#222;margin-top:.5mm;line-height:1.35}
  .cell .c-brand{font-size:1.8mm;color:#444;margin-top:auto;line-height:1.3}
  .cell .c-huge{font-weight:800;line-height:1.05;color:#000}
  .cell .c-func{font-weight:500;color:#111;margin-top:1mm;line-height:1.3}
  .cell .c-occ{font-size:3.2mm;color:#222;margin-top:.8mm;line-height:1.3}
  .cell .c-corner{position:absolute;right:2mm;bottom:1.5mm;font-size:1.8mm;color:#333;font-family:ui-monospace,monospace}
  .cell .c-loc{font-size:5mm;font-weight:800;line-height:1.05;color:#000}
  .cell .c-tiny{font-size:1.8mm;color:#333;line-height:1.3}
  .cell .morph-row{display:flex;gap:1mm;margin-top:.8mm;flex-wrap:wrap;font-size:2mm;color:#333}
  .cell .tag-mini{display:inline-flex;align-items:center;gap:.8mm;margin-top:1mm;font-size:2.2mm;font-weight:700;color:#000;line-height:1.3}
  .cell .tag-mini .dot{width:2.2mm;height:2.2mm;border-radius:.3mm;flex-shrink:0;border:.2mm solid #000}
  .density-sign .cell{padding:6mm 8mm;background:#fff;border:0}
  .cell.layout-sign_room .sign-inner{display:flex;flex-direction:column;justify-content:center;height:100%}
  .cell.layout-sign_room .c-huge{font-size:24mm;font-weight:800;letter-spacing:-.03em}
  .cell.layout-sign_room .c-func{font-size:5mm;margin-top:2mm}
  .cell.layout-sign_room .c-occ{font-size:4mm;margin-top:1.5mm}
  .cell.layout-sign_dir,.cell.layout-sign_service{display:flex;flex-direction:column;justify-content:center;gap:1.5mm}
  .cell .dest-line{display:flex;align-items:center;justify-content:space-between;gap:4mm;width:100%}
  .cell .dest-line .c-dest{font-weight:800;line-height:1.05;color:#1a1a18}
  .cell .dest-line .c-arrow{font-weight:300;line-height:1;flex-shrink:0}
  .cell.dest-n1 .dest-line .c-dest{font-size:16mm}.cell.dest-n1 .dest-line .c-arrow{font-size:20mm}
  .cell.dest-n2 .dest-line .c-dest{font-size:11mm}.cell.dest-n2 .dest-line .c-arrow{font-size:14mm}
  .cell.dest-n3 .dest-line .c-dest{font-size:8mm}.cell.dest-n3 .dest-line .c-arrow{font-size:11mm}
  .cell.dest-n4 .dest-line .c-dest{font-size:6.5mm}.cell.dest-n4 .dest-line .c-arrow{font-size:9mm}
  .cell .c-path{font-size:2.6mm;color:#666;margin-top:.3mm}
  .cell.layout-meeting_tent .c-huge{font-size:8mm;text-align:center}
  .cell.layout-meeting_tent .c-small{font-size:3.5mm;text-align:center;margin-top:2mm;color:#666}
  .cell.layout-shelf_loc{
    padding:1.6mm 2.8mm 1.6mm 5.2mm;justify-content:flex-start;gap:.8mm;
    overflow:hidden;
  }
  .cell.layout-shelf_loc > .cell-fit{gap:.75mm}
  .cell.layout-shelf_loc.inv{background:#000!important;color:#fff!important}
  .cell.layout-shelf_loc.inv .c-loc,.cell.layout-shelf_loc.inv .c-name,.cell.layout-shelf_loc.inv .tag-mini,
  .cell.layout-shelf_loc.inv .c-ddc{color:#fff!important}
  .cell.layout-shelf_loc.solid .c-loc,
  .cell.layout-shelf_loc.solid .c-ddc,
  .cell.layout-shelf_loc.solid .tag-mini,
  .cell.layout-shelf_loc.solid .tag-mini span{color:inherit}
  .cell.layout-shelf_loc .c-loc{
    font-size:6.5mm;font-weight:900;letter-spacing:-.04em;line-height:1.15;color:inherit;
    flex-shrink:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
    margin:0;
  }
  .cell.layout-shelf_loc .c-ddc{
    font-size:2.2mm;font-weight:700;margin:0;padding-top:.15mm;
    letter-spacing:.01em;color:inherit;opacity:.9;flex-shrink:0;line-height:1.35;
  }
  .cell.layout-shelf_loc .c-name{font-size:2mm;font-weight:600;margin:0;opacity:.95;color:inherit;flex-shrink:0;line-height:1.35}
  .cell.layout-shelf_loc .tag-mini{margin:0;padding-top:.1mm;flex-shrink:0;color:inherit;line-height:1.35}
  .cell.layout-shelf_loc .c-zone{display:none}
  .cell.layout-shelf_loc .barcode{margin-top:auto;padding-top:1mm;max-width:100%;flex-shrink:0}
  .cell.layout-book_label{
    padding:.5mm .7mm;justify-content:center;align-items:center;gap:0;
    overflow:hidden;text-align:center;
  }
  .cell.layout-book_label > .cell-fit{
    flex-direction:row;align-items:center;justify-content:center;gap:.55mm;
    text-align:center;
  }
  .cell.layout-book_label .book-main{
    display:flex;flex-direction:column;align-items:center;justify-content:center;
    gap:.15mm;min-width:0;flex:1 1 auto;text-align:center;
  }
  .cell.layout-book_label .c-code{
    font-size:2.6mm;font-weight:800;letter-spacing:-.02em;
    line-height:1.1;flex-shrink:0;text-align:center;width:100%;
  }
  /* 完整显示：可换行，禁止 ellipsis / line-clamp 裁切 */
  .cell.layout-book_label .c-name{
    display:block!important;-webkit-box-orient:unset!important;-webkit-line-clamp:unset!important;
    font-size:1.7mm;font-weight:600;
    line-height:1.25!important;margin:0;padding:0;
    white-space:normal!important;overflow:visible!important;text-overflow:clip!important;
    word-break:break-word;overflow-wrap:anywhere;
    flex-shrink:1;max-height:none!important;text-align:center;width:100%;
  }
  .cell.layout-book_label .c-tiny{
    font-size:1.2mm;margin:0;line-height:1.2;
    white-space:normal;overflow:visible;text-overflow:clip;flex-shrink:0;text-align:center;
  }
  .cell .qrcode{
    flex:0 0 auto;width:7mm;height:7mm;padding:.25mm;box-sizing:border-box;
    background:#fff;border-radius:.2mm;overflow:hidden;line-height:0;
  }
  .cell .qrcode svg{display:block;width:100%;height:100%}
  .density-micro .cell.layout-book_label .c-code{font-size:2.3mm;line-height:1.1}
  .density-micro .cell.layout-book_label .c-name{font-size:1.55mm;line-height:1.22!important}
  .density-micro .cell .qrcode{width:6.2mm;height:6.2mm}
  .density-nano .cell.layout-book_label .c-code{font-size:2mm;line-height:1.1}
  .density-nano .cell.layout-book_label .c-name{font-size:1.35mm;line-height:1.2!important}
  .density-nano .cell .qrcode{width:5.4mm;height:5.4mm;padding:.15mm}
  .density-spine .cell.layout-book_label,
  .cell.is-tall.layout-book_label{
    writing-mode:horizontal-tb;padding:2.2mm 1.1mm 1.6mm;
    justify-content:center;align-items:center;text-align:center;
  }
  .cell.is-tall.valign-top,
  .density-spine .cell.layout-book_label.valign-top{justify-content:flex-start;padding-top:2.8mm}
  .density-spine .cell.layout-book_label > .cell-fit,
  .cell.is-tall.layout-book_label > .cell-fit{
    flex-direction:column!important;align-items:center;justify-content:center;
    gap:1.4mm;width:100%;writing-mode:horizontal-tb;
  }
  .cell.is-tall.valign-top > .cell-fit,
  .density-spine .cell.layout-book_label.valign-top > .cell-fit{justify-content:flex-start}
  /* 色条改顶边，适配竖贴细长条 */
  .density-spine .cell .sw,
  .cell.is-tall .sw{
    left:0;right:0;top:0;bottom:auto;width:100%!important;height:2mm;
  }
  .density-spine .cell.layout-book_label .book-main,
  .cell.is-tall.layout-book_label .book-main{
    writing-mode:vertical-rl;text-orientation:mixed;
    display:flex;flex-direction:column;align-items:center;justify-content:flex-start;
    gap:1.2mm;max-height:78%;min-height:0;width:auto;flex:0 1 auto;
  }
  .density-spine .cell.layout-book_label .c-code,
  .cell.is-tall.layout-book_label .c-code{
    font-size:4.6mm;letter-spacing:.12em;line-height:1.15;width:auto;
  }
  .density-spine .cell.layout-book_label .c-name,
  .cell.is-tall.layout-book_label .c-name{
    font-size:3.4mm;font-weight:650;letter-spacing:.06em;
    line-height:1.35!important;width:auto;max-width:none;
    white-space:normal!important;overflow:visible!important;
  }
  .density-spine .cell.layout-book_label .c-tiny,
  .cell.is-tall.layout-book_label .c-tiny{
    font-size:2.1mm;letter-spacing:.04em;line-height:1.3;opacity:.88;width:auto;
  }
  .density-spine .cell .qrcode,
  .cell.is-tall .qrcode{
    width:12mm;height:12mm;padding:.3mm;flex:0 0 auto;
    writing-mode:horizontal-tb;
  }
  /* 窄条条码：旋转竖放，沿长边延伸 */
  .barcode.vert{
    writing-mode:horizontal-tb;width:9mm;height:42mm;
    display:flex;align-items:center;justify-content:center;
    margin:0;overflow:visible;
  }
  .barcode.vert .bc-rot{
    width:40mm;height:8mm;
    transform:rotate(90deg);transform-origin:center center;
    display:flex;flex-direction:column;gap:.3mm;
  }
  .barcode.vert .bc-bars{width:100%;height:6.5mm;min-height:5mm}
  .barcode.vert .bc-text{font-size:1.3mm;text-align:center;max-width:100%}
  .cell .barcode{
    margin-top:1.2mm;width:100%;max-width:100%;flex-shrink:0;min-height:0;
    display:flex;flex-direction:column;align-items:stretch;gap:.4mm;
  }
  .cell .barcode .bc-bars{
    height:10mm;min-height:8mm;width:100%;display:block;overflow:hidden;flex-shrink:0;
  }
  .cell .barcode .bc-bars svg{width:100%;height:100%;display:block}
  .cell .barcode .bc-text{
    font-family:ui-monospace,Menlo,Consolas,monospace;
    font-size:1.6mm;line-height:1.2;font-weight:600;letter-spacing:0;
    text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
    max-width:100%;transform:none!important;flex-shrink:0;
  }
  .cell.layout-specimen_label .barcode .bc-bars{height:12mm;min-height:10mm;max-width:100%}
  .cell.layout-shelf_loc .barcode .bc-bars{height:9mm;min-height:7mm}
  .cell.layout-generic_chip{
    padding:1mm 1.2mm;align-items:center;text-align:center;
  }
  .cell.layout-generic_chip > .cell-fit{
    flex-direction:row;align-items:center;justify-content:center;gap:.7mm;text-align:center;
  }
  .cell.layout-generic_chip .chip-main{
    display:flex;flex-direction:column;align-items:center;justify-content:center;
    gap:.2mm;min-width:0;flex:1;text-align:center;
  }
  .cell.layout-generic_chip .c-name{
    display:block!important;-webkit-line-clamp:unset!important;
    white-space:normal!important;overflow:visible!important;text-overflow:clip!important;
    word-break:break-word;overflow-wrap:anywhere;text-align:center;
  }
  .cell.wash{/* 浅色铺底由 inline bg 控制 */}
  #fillField.dimmed,#styleField.dimmed,#barcodeField.dimmed{opacity:.45}
  .cell.layout-specimen_label .spec-head{font-size:4.2mm;font-weight:800;margin-bottom:.6mm;line-height:1.15}
  .cell.layout-specimen_label .spec-lat-head{
    font-style:italic;font-weight:600;font-size:3.2mm;line-height:1.25;margin-bottom:1.2mm;
  }
  .cell.layout-specimen_label .spec-head.c-latin{font-style:italic;font-weight:700}
  .cell.layout-specimen_label table.spec-print{width:100%;border-collapse:collapse;font-size:2.2mm;line-height:1.28}
  .cell.layout-specimen_label table.spec-print th{
    text-align:left;font-weight:500;width:28%;padding:.35mm .5mm;vertical-align:top;
    opacity:.78;color:inherit;
  }
  .cell.layout-specimen_label table.spec-print td{padding:.35mm .5mm;font-weight:650;vertical-align:top;color:inherit}
  .cell.layout-specimen_label.solid table.spec-print th,
  .cell.layout-specimen_label.inv table.spec-print th{opacity:.75}
  .cell.layout-specimen_label .c-latin{
    font-style:italic;font-weight:600;font-size:3.6mm;line-height:1.3;
    white-space:normal;overflow-wrap:anywhere;word-break:break-word;
  }
  .cell.layout-course_cover .c-huge{font-size:9mm;font-weight:800}
  .cell.layout-generic_chip .c-code{font-size:3.2mm;font-weight:800;letter-spacing:.04em}
  .cell.layout-generic_chip .c-name{font-size:2.6mm;font-weight:700;line-height:1.2}
  .cell.layout-generic_chip .c-meta{font-size:1.8mm;font-family:ui-monospace,Menlo,monospace;opacity:.9}
  .density-micro .c-code{font-size:2.8mm;line-height:1.25}
  .density-micro .c-name{font-size:2.1mm;line-height:1.3;white-space:normal;overflow:visible}
  .density-micro .c-meta,.density-micro .c-brand{display:none}
  .density-nano .c-code{font-size:2.4mm;line-height:1.25}
  .density-nano .c-name{font-size:1.8mm;line-height:1.25;white-space:normal;overflow:visible}
  .density-nano .c-meta,.density-nano .c-brand{display:none}
  .density-small .c-code{font-size:3.6mm;line-height:1.25}
  .density-small .c-name{font-size:2.6mm;line-height:1.35}
  .density-medium .c-code{font-size:5.5mm;line-height:1.2}
  .density-medium .c-name{font-size:3.2mm;line-height:1.35}
  .density-large .c-code{font-size:10mm;line-height:1.15}
  .density-large .c-name{font-size:4.5mm;line-height:1.35}
  #printRoot{position:relative}
  @media print{
    html,body{
      margin:0!important;padding:0!important;background:#fff!important;
      width:auto!important;height:auto!important;overflow:visible!important;
      -webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;
    }
    .screen-ui,.toast,#modeTag,#modeTabs,header,.tabs,
    .print-chrome,.print-one,.print-top,#sheetPick,.hint-print{display:none!important}
    #modePrint{display:block!important;margin:0;padding:0;max-width:none!important}
    #modePrint .panel{display:none!important}
    .print-split{display:block!important;margin:0!important;padding:0!important;border:0!important;gap:0!important}
    .sheet-wrap{
      overflow:visible!important;background:#fff!important;padding:0!important;
      border:0!important;border-radius:0!important;margin:0!important;min-height:0!important;
    }
    #printRoot,.sheet{
      box-shadow:none!important;margin:0 auto!important;transform:none!important;
      max-width:none!important;max-height:none!important;overflow:hidden!important;
      break-inside:avoid!important;
    }
    .sheet{page-break-after:always}
    .sheet:last-child{page-break-after:auto}
    .cell{border:0!important;break-inside:avoid!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    @page{margin:0}
  }
</style>
</head>
<body>
<div class="screen screen-ui">
  <header>
    <h1>炁构 Qigou Atlas · 打标签</h1>
    <div class="brand">${esc(ATLAS_BRAND.zh)} · ${esc(ATLAS_BRAND.product)} v${esc(ATLAS_VERSION)}</div>
    <div class="sub">① 打标签定内容 → ② 排版打印定版式／纸型／枚数。标本采集号＝地区+年月+Asset ID；可加条形码。</div>
  </header>
  <div class="tabs" id="modeTabs">
    <button type="button" class="on" data-mode="tag">① 打标签</button>
    <button type="button" data-mode="print">② 排版打印</button>
  </div>
</div>

<div id="modeTag" class="screen">
  <div class="layout">
    <section class="panel screen-ui">
      <div class="step">
        <div class="step-label">① 你要做什么？</div>
        <div class="wf-grid" id="wfPrimary"></div>
        <div class="wf-grid" id="wfMore" style="margin-top:4px"></div>
        <button type="button" class="btn secondary sm" id="toggleMore" style="margin-top:4px">更多用途…</button>
      </div>
      <div class="step hidden" id="subtypeStep">
        <div class="step-label">② 选子类型</div>
        <div class="subtypes" id="subtypeGrid"></div>
        <p class="note" id="subtypeNote"></p>
      </div>
      <p class="note" id="surfaceNote"></p>

      <div class="asset-row" style="margin-top:6px">
        <label class="field">标题 Title<input id="assetTitle" type="text" placeholder="可选标题"/></label>
      </div>

      <div id="roomBlock" class="hidden" style="margin-top:8px">
        <h2>会议室 / 房间</h2>
        <div class="row">
          <label class="field hero">门牌号<input id="roomNumber" type="text" placeholder="103" value="103"/></label>
          <label class="field">功能名<input id="roomFunction" value="会议室"/></label>
          <label class="field">使用人<input id="occupant" type="text"/></label>
        </div>
      </div>

      <div id="locBlock" class="hidden" style="margin-top:8px">
        <h2>书柜定位（打印字段可开关）</h2>
        <div class="chips" id="shelfOptChips" style="margin-bottom:6px"></div>
        <div class="row">
          <label class="field">区<select id="locZoneSel"></select></label>
          <input id="locZoneCustom" type="text" class="hidden" placeholder="自定义区"/>
          <label class="field hero">排<input id="locCabinet" value="01" placeholder="01"/></label>
          <label class="field">架<input id="locBay" value="11" placeholder="11"/></label>
          <label class="field">层<input id="locShelf" value="4"/></label>
          <label class="field">位<input id="locSlot" placeholder="015"/></label>
        </div>
        <p class="note" id="locOut"></p>
      </div>

      <div id="bookOptBlock" class="hidden" style="margin-top:8px">
        <h2>书标打印内容</h2>
        <div class="chips" id="bookOptChips" style="margin-bottom:6px"></div>
        <p class="note">默认只打学科主题。需要再勾选：书柜位置、Asset ID、DDC。</p>
        <div class="row hidden" id="bookAssetRow" style="margin-top:4px">
          <label class="field">Asset ID（可选）<input id="bookAssetId" type="text" placeholder="勾选后显示在书标上"/></label>
        </div>
      </div>

      <div id="posterBlock" class="hidden" style="margin-top:8px">
        <!-- 大版文字内容仅在排版打印中编辑 -->
      </div>

      <div id="wfBlock" class="hidden" style="margin-top:8px">
        <h2>导视 · 多目的地</h2>
        <div class="row">
          <label class="field">场馆<select id="wfVenueSel"></select></label>
          <input id="wfVenueCustom" type="text" class="hidden"/>
          <label class="field">区域<select id="wfAreaSel"></select></label>
          <input id="wfAreaCustom" type="text" class="hidden"/>
          <label class="field">楼层<select id="wfFloorSel"></select></label>
          <input id="wfFloorCustom" type="text" class="hidden"/>
        </div>
        <div class="row" style="margin-top:4px">
          <label class="field">节点<select id="wfNode"></select></label>
          <label class="field">序号<input id="wfSeq" value="015"/></label>
          <label class="field">牌体档<select id="wfSize"></select></label>
        </div>
        <div class="step-label" style="margin-top:8px">目的地列表（可多项）</div>
        <div class="dest-list" id="destList"></div>
        <div class="row" style="margin-top:4px">
          <button type="button" class="btn secondary sm" id="addDest">＋ 添加目的地</button>
          <select id="addDestPreset" style="max-width:140px"></select>
        </div>
        <p class="note" id="wfOut"></p>
      </div>

      <div id="specBlock" class="hidden" style="margin-top:8px">
        <h2>标本采集签</h2>
        <div class="row" style="margin-bottom:6px">
          <label class="field">Asset ID<input id="specAssetId" type="text" readonly placeholder="系统资产 ID"/></label>
          <label class="field hero">采集地区
            <select id="collectRegion">
              <option value="BJ">BJ 北京</option>
              <option value="SH">SH 上海</option>
              <option value="GZ">GZ 广州</option>
              <option value="SZ">SZ 深圳</option>
              <option value="CD">CD 成都</option>
              <option value="HZ">HZ 杭州</option>
              <option value="NJ">NJ 南京</option>
              <option value="WH">WH 武汉</option>
              <option value="XA">XA 西安</option>
              <option value="KM">KM 昆明</option>
              <option value="SY">SY 沈阳</option>
              <option value="CQ">CQ 重庆</option>
              <option value="TJ">TJ 天津</option>
              <option value="XN">XN 西宁</option>
              <option value="LS">LS 拉萨</option>
              <option value="UR">UR 乌鲁木齐</option>
              <option value="HK">HK 香港</option>
              <option value="TW">TW 台湾</option>
              <option value="__custom__">自定义…</option>
            </select>
          </label>
          <input id="collectRegionCustom" type="text" class="hidden" placeholder="如 BJ / YN" maxlength="6"/>
          <label class="field hero">采集日期<input id="collectDate" type="date"/></label>
        </div>
        <div class="row" style="margin-bottom:6px;align-items:flex-end">
          <label class="field hero">采集号<input id="collectorNo" type="text" placeholder="BJ-201501-AT-…"/></label>
          <label class="inline-check" style="padding-bottom:6px"><input type="checkbox" id="lockCollectorNo"/> 锁定采集号</label>
        </div>
        <p class="note">采集号 ≠ Asset ID。格式：<b>地区-年月-AssetID</b>（例 BJ-201501-AT-ACADEMY-V21-0001）。年月取自采集日期；地区可改。</p>
        <div class="spec-grid">
          <label class="field">俗名／通用名 Common Name<input id="commonName"/></label>
          <label class="field">种中文名 Chinese Species<input id="chineseSpecies"/></label>
          <label class="field">种拉丁名 Latin Species<input id="latinSpecies" placeholder="Pinus massoniana"/></label>
          <label class="field">经纬度 Coordinates<input id="coordinates" placeholder="N31.2 E121.5"/></label>
          <label class="field">海拔 Altitude<input id="altitude" placeholder="120m"/></label>
          <label class="field">科号 Family No.<input id="familyNumber"/></label>
          <label class="field">科中文名 Chinese Family<input id="chineseFamily"/></label>
        </div>
        <h2 style="margin-top:8px">习性（可多选）</h2>
        <div class="chips" id="habitChips"></div>
        <h2 style="margin-top:8px">生境／生存环境（可多选）</h2>
        <div class="chips" id="habitatChips"></div>
        <div class="row" style="margin-top:4px">
          <label class="field">自定义生境<input id="habitatCustom" type="text" placeholder="回车添加"/></label>
        </div>
        <h2 style="margin-top:8px">科学分类（可选项）</h2>
        <div class="row">
          <label class="field">界 Kingdom<select id="taxonKingdom"><option value="">—</option></select></label>
          <label class="field">门 Phylum<select id="taxonPhylum"><option value="">—</option></select></label>
          <label class="field">纲 Class<select id="taxonClass"><option value="">—</option></select></label>
          <label class="field">目 Order<select id="taxonOrder"><option value="">—</option></select></label>
          <label class="field">科 Family<select id="taxonFamily"><option value="">—</option></select></label>
          <label class="field">属 Genus<select id="taxonGenus"><option value="">—</option></select></label>
        </div>
        <p class="note" id="taxonNote"></p>
        <div class="spec-grid" style="margin-top:6px">
          <label class="field">采集人 Collector<input id="collector"/></label>
          <label class="field">鉴定人 Identified<input id="identifier"/></label>
          <label class="field">鉴定日期 Date<input id="identifyDate" type="date"/></label>
          <label class="field">地域 Locality<input id="locality"/></label>
        </div>
        <label class="field" style="margin-top:4px">笔记 Notes<textarea id="specNotes" rows="2"></textarea></label>
        <div id="morphBlock" class="hidden" style="margin-top:8px">
          <h2>形态部位 Morph（仅植物界）根/茎/叶/花/果实/种子</h2>
          <div class="morph-grid" id="morphGrid"></div>
        </div>
      </div>

      <div id="expoBlock" class="hidden" style="margin-top:8px">
        <h2>展业侧面 → 学科</h2>
        <div class="row">
          <label class="field">大类<select id="expoMajor"><option value="">不选</option></select></label>
          <label class="field">小类<select id="expoMinor"><option value="">不选</option></select></label>
        </div>
        <p class="note" id="expoHint"></p>
      </div>

      <div id="themeSection" class="theme-section">
        <div class="theme-toggle" id="themeToggle">
          <h2 style="margin:0">学科主题（A—Z）</h2>
          <span id="themeToggleHint">展开</span>
        </div>
        <p class="note info hidden" id="noThemeNote">本场景以招牌／采集为主，学科码可选</p>
        <div class="theme-body" id="themeBody">
          <label class="field" style="margin-top:6px">搜索<input id="q" type="text" placeholder="农业 / V21 / AI…" autocomplete="off"/></label>
          <div class="domains" id="domains"></div>
          <div class="roots" id="roots"></div>
          <div class="row" style="margin:4px 0;gap:4px;flex-wrap:wrap">
            <button type="button" class="btn secondary sm" id="selAllVisible">全选当前列表</button>
            <button type="button" class="btn secondary sm" id="selAllFamily">全选当前字母族</button>
            <button type="button" class="btn secondary sm" id="selAllDomain">全选当前知识域</button>
            <button type="button" class="btn sm" id="selAllAtlas">全选 A—Z 全部</button>
            <button type="button" class="btn secondary sm" id="clearThemes">清空已选</button>
          </div>
          <p class="note">可选心智／组织／社会／艺术／生活／科学／技术／元系统下全部标签；不限个数。排版里可「一次全打」，或设每签 1–30 份。</p>
          <div class="list" id="list"></div>
        </div>
      </div>

      <details class="dev-export" style="margin-top:8px">
        <summary>高级 · Asset ID / 所属系统</summary>
        <p class="note">系统一般随用途自动带入，不必手选。</p>
        <div class="row" style="margin-top:4px">
          <label class="field">所属系统<select id="system"><option value="">—</option></select></label>
          <label class="field">Asset ID<input id="assetId" type="text"/></label>
        </div>
        <div class="row" style="margin-top:4px;align-items:center">
          <label class="inline-check"><input type="checkbox" id="lockAssetId"/> 锁定 ID</label>
          <button type="button" class="btn secondary sm" id="regenSeq">按标题重排编号</button>
        </div>
      </details>
    </section>

    <section class="panel">
      <h2 class="screen-ui">当前标签包</h2>
      <div class="preview" id="preview">
        <div class="title" id="previewTitle">未命名</div>
        <div class="mock" id="previewMock"></div>
        <div class="chips" id="themeChips" style="margin-top:8px"></div>
        <div class="note" id="previewMeta"></div>
        <div class="note" id="previewCatalog"></div>
      </div>
      <div class="screen-ui">
        <h2>已选学科 <span id="themeCount" style="font-weight:500;color:var(--muted)"></span></h2>
        <div class="chips" id="selectedThemes"></div>
        <div id="actionBlock" class="hidden" style="margin-top:8px">
          <h2>场景行动</h2>
          <div class="chips" id="actionChips"></div>
        </div>
        <div id="govBlock" class="hidden" style="margin-top:8px">
          <h2>治理</h2>
          <div class="row">
            <label class="field" id="maturityWrap">成熟度<select id="maturity"><option value="">—</option></select></label>
            <label class="field" id="rightsWrap">权利<select id="rights"><option value="">—</option></select></label>
          </div>
        </div>
        <div class="actions">
          <button class="btn" id="toPrint">去排版打印 →</button>
          <button class="btn secondary" id="clearAll">清空</button>
        </div>
        <details class="dev-export">
          <summary>开发者导出（日常打印不用）</summary>
          <p class="copy-help"><b>themeTags</b>：形如 <code>["I43","I32","I1"]</code>，平权学科码列表（无主辅），贴进小程序／云函数。<br/>
          <b>Atlas JSON</b>：完整资产包（系统、定位、门牌、标本、展业、ddcByTheme 等）。<br/>
          只是打印贴纸／招牌时，不必点这两项。</p>
          <div class="actions">
            <button class="btn secondary sm" id="copyTags">复制 themeTags（小程序）</button>
            <button class="btn secondary sm" id="copyJson">复制完整 Atlas JSON</button>
            <button class="btn secondary sm" id="copyLabels">复制展示文案</button>
          </div>
          <textarea id="exportOut" readonly style="margin-top:6px"></textarea>
        </details>
        <p class="warn">禁区：${esc(FORBIDDEN_PERSON_TAGS.join('、'))}</p>
      </div>
    </section>
  </div>
</div>

<div id="modePrint" class="screen hidden">
  <div class="panel screen-ui">
    <h2>排版打印</h2>
    <p class="note" style="margin-top:0">打标签定内容；这里只定版式、纸张尺寸、一页枚数、填充与样式。</p>
    <div class="print-bar">
      <label class="field">版式<select id="layoutId"></select></label>
      <label class="field" id="sheetField">纸型 · 标签大小<select id="sheetId"></select></label>
      <label class="field" id="fillField">填充（内容）
        <select id="fillMode">
          <option value="repeat">当前内容铺满整页</option>
          <option value="selected">已选学科各一枚（可多页）</option>
          <option value="domain">当前知识域各一枚</option>
          <option value="family">当前字母族各一枚</option>
          <option value="all">A—Z 全部学科各一枚</option>
        </select>
      </label>
      <label class="field" id="copiesField">每签份数 / 页数
        <select id="printCopies">
          ${Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}"${i === 0 ? ' selected' : ''}>${i + 1}${i === 0 ? '（默认）' : ''}</option>`).join('')}
        </select>
      </label>
      <label class="field" id="styleField">样式（颜色）
        <select id="printStyle">
          <option value="color">白底 + 左侧色条</option>
          <option value="solid">代表色满铺（白框 + 左侧白条）</option>
          <option value="wash">浅色铺底</option>
          <option value="invert">黑底白字 + 色条</option>
          <option value="mono">纯黑白</option>
        </select>
      </label>
      <label class="field" id="valignField">细长条对齐
        <select id="vAlign">
          <option value="center" selected>居中</option>
          <option value="top">上对齐</option>
        </select>
      </label>
      <label class="inline-check" id="barcodeField" style="align-self:flex-end;padding-bottom:4px">
        <input type="checkbox" id="printBarcode"/> 二维码／条码
      </label>
      <button class="btn" id="doPrint">打印</button>
      <button class="btn secondary" id="backTag">← 返回</button>
    </div>
    <div id="posterPrintBlock" class="hidden" style="margin-top:8px">
      <h2>大版文字内容</h2>
      <label class="field hero">主文<textarea id="posterText" rows="3" placeholder="一行标题或段落…"></textarea></label>
      <label class="field" style="margin-top:4px">副文<textarea id="posterSub" rows="2" placeholder="可选说明"></textarea></label>
      <div class="row" style="margin-top:6px">
        <label class="field">字号 mm<input id="posterFontMm" type="text" value="28"/></label>
        <label class="field">副文字号<input id="posterSubMm" type="text" value="8"/></label>
        <label class="field">对齐
          <select id="posterAlign">
            <option value="left">左</option>
            <option value="center" selected>中</option>
            <option value="right">右</option>
          </select>
        </label>
        <label class="field">文字色<input id="posterFg" type="text" value="#000000"/></label>
        <label class="field">背景色<input id="posterBg" type="text" value="#ffffff"/></label>
        <label class="field">强调色条<input id="posterAccent" type="text" value="#000000"/></label>
        <label class="field">边距 mm<input id="posterPad" type="text" value="20"/></label>
      </div>
    </div>
    <p class="hint-print" id="sheetHint"></p>
    <p class="hint-print" id="fitHint"></p>
    <p class="hint-print"><b>打印：</b>选对应纸张 · 100% · 无边距 · 关页眉页脚 · 开背景图形。</p>
  </div>
  <div class="print-split" id="printSplit">
    <div class="print-top print-chrome">
      <div class="print-one">
        <h3>① 单枚样子（与纸型单元同比例）</h3>
        <div class="label-life-stage print-one-stage" id="printOneStage"></div>
        <p class="note" id="printOneMeta" style="margin-top:6px"></p>
      </div>
      <div class="print-one">
        <h3>② 纸型 · 一页几枚</h3>
        <div class="sheet-pick" id="sheetPick"></div>
      </div>
    </div>
    <div>
      <h3 class="print-chrome" style="margin:0 0 6px;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)">③ 整页预览（打印即此页）</h3>
      <div class="sheet-wrap" id="printRoot"><div class="sheet" id="printSheet"></div></div>
    </div>
  </div>
</div>

<div class="toast" id="toast">已复制</div>

<script>
${QR_LIB}
const DATA = ${DATA_JSON};
const byCode = {};
DATA.nodes.forEach((n)=>{ byCode[n.code]=n; });
const children = {};
DATA.nodes.forEach((n)=>{ if(!n.parent) return; (children[n.parent]=children[n.parent]||[]).push(n); });

const state = {
  mode:'tag',
  workflowId:'wayfinding',
  subtypeId:'',
  showMore:false,
  surfaceId:'wayfinding',
  systemId:'Expo',
  domainId: DATA.domains[0]?DATA.domains[0].id:'',
  rootCode:'',
  keyword:'',
  primary:'',
  secondary:[],
  actions:{},
  maturity:'',
  rights:'',
  expoMajor:'',
  expoMinor:'',
  layoutId:'sign_dir',
  sheetId:'sign-dir-a4',
  fillMode:'repeat',
  printCopies:1,
  vAlign:'center',
  printStyle:'color',
  lockAssetId:false,
  lockCollectorNo:false,
  printBarcode:true,
  morph:{},
  habits:{},
  habitats:{},
  themeExpanded:false,
  destinations:[{ name:'洗手间', arrow:'→', path:'' }],
  taxon:{ kingdom:'', phylum:'', classId:'', order:'', family:'', genus:'' },
  shelfOpts:{ zone:true, row:true, bay:false, shelf:true, ddc:true },
  bookOpts:{ location:false, assetId:false, ddc:false },
};

function $(id){ return document.getElementById(id); }
function workflow(){ return DATA.workflows.find(w=>w.id===state.workflowId)||DATA.workflows[0]; }
function surface(){ return DATA.surfaces.find(s=>s.id===state.surfaceId)||DATA.surfaces[0]; }
function needsTheme(){ return surface().needsTheme !== false; }
function hasField(f){ return (surface().fields||[]).indexOf(f)>=0; }
function isBookLabel(){ return state.layoutId==='book_label' || state.subtypeId==='book'; }
function wantsBookLoc(){ return isBookLabel() && state.bookOpts && state.bookOpts.location; }
function wantsBookAsset(){ return isBookLabel() && state.bookOpts && state.bookOpts.assetId; }
function wantsBookDdc(){ return isBookLabel() && state.bookOpts && state.bookOpts.ddc; }
/** 书柜定位块：书柜签始终显示；书标仅在勾选「书柜位置」时显示 */
function showLocBlock(){
  if(!hasField('location')) return false;
  if(isBookLabel()) return wantsBookLoc();
  return true;
}
function sheetsForLayout(layoutId){
  const all=DATA.sheets||[];
  if(layoutId==='book_label'){
    const prefer=all.filter(s=>{
      if(/poster/.test(s.id) || s.density==='poster' || s.density==='sign') return false;
      return /sticker|spine|thermal|shelf/.test(s.id) || ['micro','nano','spine','small'].indexOf(s.density)>=0;
    });
    return prefer.length? prefer : all;
  }
  if(layoutId==='shelf_loc'){
    /* 边签：只要柜架尺度；排除书标贴纸与 A0–A3 大版（否则字与条码比例全乱） */
    const prefer=all.filter(s=>{
      if(/sticker-84|sticker-216|spine|micro|nano|poster/.test(s.id)) return false;
      if(s.density==='poster' || s.density==='sign') return false;
      const h=Number(s.cellH)||0;
      const w=Number(s.cellW)||0;
      if(h && (h<18 || h>140)) return false;
      if(w && w>220) return false;
      return /shelf|a4-|card|thermal/.test(s.id) || (h>=18 && h<=140);
    });
    return prefer.length? prefer : all.filter(s=>{
      const h=Number(s.cellH)||0;
      return h>=18 && h<=140 && !/poster/.test(s.id);
    });
  }
  if(layoutId==='specimen_label'){
    const prefer=all.filter(s=>{
      if(/poster/.test(s.id) || s.density==='poster') return false;
      return /^a4-[0-9]+$/.test(s.id) || /card|thermal/.test(s.id);
    });
    return prefer.length? prefer : all;
  }
  if(layoutId==='poster_text'){
    const prefer=all.filter(s=>/poster|sign/.test(s.id) || s.density==='poster');
    return prefer.length? prefer : all;
  }
  if(layoutId==='sign_dir' || layoutId==='sign_service' || layoutId==='sign_room'){
    const prefer=all.filter(s=>/sign/.test(s.id));
    return prefer.length? prefer : all;
  }
  return all;
}
function barcodeValue(p, code){
  if(hasField('specimen') && p.specimen && p.specimen.collectorNo) return p.specimen.collectorNo;
  if(p.assetId) return p.assetId;
  if(code) return code;
  return '';
}
/** 简易 Code128B → SVG（可打印）；fill 与标签文字同色 */
function code128Svg(text, fill){
  const raw=String(text||'').replace(/[^\\x20-\\x7E]/g,'').slice(0,48);
  if(!raw) return '';
  const ink=String(fill||'#000').replace(/[^#A-Fa-f0-9]/g,'') || '#000';
  const START_B=104, STOP=106;
  const patterns=[
    '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
    '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
    '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
    '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
    '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
    '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
    '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
    '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
    '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
    '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
    '114131','311141','411131','211412','211214','211232','2331112'
  ];
  let sum=START_B;
  const codes=[START_B];
  for(let i=0;i<raw.length;i++){
    const v=raw.charCodeAt(i)-32;
    codes.push(v); sum+=v*(i+1);
  }
  codes.push(sum%103); codes.push(STOP);
  let x=0; const bars=[];
  codes.forEach((c,idx)=>{
    const pat=patterns[c]||patterns[0];
    let w=true;
    for(let i=0;i<pat.length;i++){
      const n=Number(pat.charAt(i));
      if(w) bars.push('<rect x="'+x+'" y="0" width="'+n+'" height="40"/>');
      x+=n; w=!w;
    }
  });
  const vb=Math.max(x, 1);
  /* 仅条纹可横向拉伸；人读文字放 SVG 外，避免 preserveAspectRatio=none 变形 */
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+vb+' 40" preserveAspectRatio="none" aria-hidden="true">'
    +'<g fill="'+ink+'">'+bars.join('')+'</g>'
    +'</svg>';
}
function barcodeHtml(value, fill, opts){
  if(!state.printBarcode || !value) return '';
  const raw=String(value||'').replace(/[^\\x20-\\x7E]/g,'').slice(0,48);
  if(!raw) return '';
  const ink=String(fill||'#000').replace(/[^#A-Fa-f0-9]/g,'') || '#000';
  const hideText=!!(opts && opts.hideText);
  const vert=!!(opts && opts.vertical);
  const bars='<div class="bc-bars">'+code128Svg(raw, ink)+'</div>'
    +(hideText?'':'<div class="bc-text" style="color:'+ink+'">'+escCell(raw)+'</div>');
  if(vert){
    return '<div class="barcode vert'+(hideText?' no-text':'')+'"><div class="bc-rot">'+bars+'</div></div>';
  }
  return '<div class="barcode'+(hideText?' no-text':'')+'">'+bars+'</div>';
}
/** 二维码 SVG；白底黑点保证满铺色上也可扫 */
function qrHtml(value, opts){
  if(!state.printBarcode || !value) return '';
  if(typeof qrcode!=='function') return '';
  const raw=String(value||'').trim().slice(0,80);
  if(!raw) return '';
  let q=null;
  try{
    q=qrcode(0,'L');
    q.addData(raw);
    q.make();
  }catch(e1){
    try{
      q=qrcode(0,'M');
      q.addData(raw);
      q.make();
    }catch(e2){ return ''; }
  }
  const n=q.getModuleCount();
  const rects=[];
  for(let r=0;r<n;r++) for(let c=0;c<n;c++){
    if(q.isDark(r,c)) rects.push('<rect x="'+c+'" y="'+r+'" width="1" height="1"/>');
  }
  const sizeMm=(opts&&opts.sizeMm)||7;
  return '<div class="qrcode" style="width:'+sizeMm+'mm;height:'+sizeMm+'mm">'
    +'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+n+' '+n+'" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">'
    +'<rect width="'+n+'" height="'+n+'" fill="#fff"/>'
    +'<g fill="#000">'+rects.join('')+'</g></svg></div>';
}
/** 书标/色卡用二维码；标本/架签用条码；细长条条码竖排 */
function scanCodeHtml(value, fill, opts){
  const v=String(value||'').trim();
  if(!state.printBarcode || !v) return '';
  const tall=!!(opts && opts.tall);
  const preferQr=!(opts&&opts.forceBarcode);
  if(preferQr && typeof qrcode==='function'){
    const q=qrHtml(v, Object.assign({}, opts||{}, { sizeMm: tall?12:(opts&&opts.sizeMm)||7 }));
    if(q) return q;
  }
  return barcodeHtml(v, fill, Object.assign({ hideText:true, vertical:tall }, opts||{}));
}
function isTallMetrics(fit, sheet){
  if(sheet && sheet.density==='spine') return true;
  if(!fit) return false;
  const w=fit.cellW||1, h=fit.cellH||1;
  return h/w >= 2.2;
}
function ensureCellFit(cell){
  let body=cell.querySelector(':scope > .cell-fit');
  if(body) return body;
  body=document.createElement('div');
  body.className='cell-fit';
  const nodes=[];
  while(cell.firstChild) nodes.push(cell.removeChild(cell.firstChild));
  nodes.forEach(n=>{
    if(n.nodeType===1 && n.classList && n.classList.contains('sw')) cell.appendChild(n);
    else body.appendChild(n);
  });
  cell.appendChild(body);
  return body;
}
/** 内容完整显示：先缩小字号，再整体等比缩放；细长条可居中/顶对齐 */
function fitCellContent(cell){
  if(!cell) return;
  const body=ensureCellFit(cell);
  body.style.transform='';
  body.style.position='';
  body.style.left='';
  body.style.top='';
  body.style.width='100%';
  body.style.height='auto';
  body.style.maxHeight='none';
  body.style.margin='0';
  body.style.transformOrigin='';
  body.querySelectorAll('.c-name,.c-tiny,.c-meta,.bc-text').forEach(el=>{
    el.style.setProperty('-webkit-line-clamp','unset');
    el.style.display='block';
    el.style.overflow='visible';
    el.style.textOverflow='clip';
    el.style.whiteSpace='normal';
    el.style.wordBreak='break-word';
    el.style.overflowWrap='anywhere';
  });
  const availW0=Math.max(4, cell.clientWidth-2);
  const availH0=Math.max(4, cell.clientHeight-2);
  if(availW0<4 || availH0<4) return;
  const layout=((cell.className||'').match(/layout-([\\w]+)/)||[])[1]||'';
  const tall=cell.classList.contains('is-tall') || (availH0/availW0>=2.2);
  const hasSw=!!cell.querySelector(':scope > .sw');
  /* 绝对定位缩放时也要给彩条留空，避免文字贴色条 */
  const padL=(!tall && hasSw) ? Math.max(10, Math.round(availW0*0.06)) : 0;
  const padT=(tall && hasSw) ? Math.max(8, Math.round(availH0*0.03)) : 0;
  const availW=Math.max(4, availW0-padL);
  const availH=Math.max(4, availH0-padT);
  const cellHmm=availH*25.4/96;
  const cellWmm=availW*25.4/96;
  const qr=body.querySelector('.qrcode');
  if(qr){
    let qmm=tall
      ? Math.min(cellWmm*0.72, 14)
      : Math.min(cellWmm*0.42, cellHmm*0.78, layout==='book_label'?7.2:9);
    qmm=Math.max(tall?8:4.2, Math.round(qmm*10)/10);
    qr.style.width=qmm+'mm';
    qr.style.height=qmm+'mm';
  }
  const vertBc=body.querySelector('.barcode.vert');
  if(vertBc){
    const barLen=Math.min(cellHmm*0.45, 48);
    const barW=Math.min(cellWmm*0.55, 10);
    vertBc.style.height=barLen+'mm';
    vertBc.style.width=barW+'mm';
    const rot=vertBc.querySelector('.bc-rot');
    if(rot){
      rot.style.width=barLen+'mm';
      rot.style.height=barW+'mm';
    }
    vertBc.querySelectorAll('.bc-bars').forEach(b=>{
      b.style.height=Math.max(4, barW*0.75)+'mm';
      b.style.minHeight=Math.max(3.5, barW*0.7)+'mm';
    });
  }
  let barMm=10;
  if(layout==='book_label' || layout==='generic_chip') barMm=5;
  else if(layout==='shelf_loc') barMm=9;
  else if(layout==='specimen_label') barMm=12;
  barMm=Math.max(3.2, Math.min(cellHmm*0.22, barMm));
  barMm=Math.round(barMm*10)/10;
  body.querySelectorAll('.barcode:not(.vert) .bc-bars').forEach(b=>{
    b.style.height=barMm+'mm';
    b.style.minHeight=barMm+'mm';
  });
  /* 细长竖条：优先用竖排占高度，少缩字号 */
  const minFs=tall?7:4.5;
  for(let i=0;i<(tall?14:22);i++){
    const needW=Math.max(body.scrollWidth, body.offsetWidth);
    const needH=Math.max(body.scrollHeight, body.offsetHeight);
    if(needW<=availW+1 && needH<=availH+1) break;
    body.querySelectorAll('.c-code,.c-name,.c-tiny,.c-meta,.bc-text,.spec-head,.c-latin,.c-loc,.c-ddc').forEach(el=>{
      const fs=parseFloat(window.getComputedStyle(el).fontSize)||10;
      if(fs>minFs) el.style.fontSize=(fs*0.92)+'px';
    });
    if(qr){
      const w=parseFloat(qr.style.width)||7;
      const floor=tall?7:4;
      if(w>floor){ const nw=Math.round(w*0.94*10)/10; qr.style.width=nw+'mm'; qr.style.height=nw+'mm'; }
    }
    body.querySelectorAll('.barcode:not(.vert) .bc-bars').forEach(b=>{
      const h=parseFloat(b.style.height)||6;
      if(h>2.8){ const nh=Math.round(h*0.9*10)/10; b.style.height=nh+'mm'; b.style.minHeight=nh+'mm'; }
    });
  }
  const needW=Math.max(body.scrollWidth, body.offsetWidth, 1);
  const needH=Math.max(body.scrollHeight, body.offsetHeight, 1);
  let scale=Math.min(availW/needW, availH/needH);
  if(!isFinite(scale) || scale<=0) scale=1;
  /* 竖条允许略放大填满长边 */
  const maxScale=tall?2.2:4;
  scale=Math.max(0.25, Math.min(maxScale, Math.round(scale*1000)/1000));
  const vTop=cell.classList.contains('valign-top') || state.vAlign==='top';
  body.style.position='absolute';
  body.style.width=needW+'px';
  if(vTop && tall){
    body.style.left='50%';
    body.style.top=(2+padT*0.25)+'mm';
    body.style.transformOrigin='top center';
    body.style.transform='translateX(-50%)'+(Math.abs(scale-1)>0.008?(' scale('+scale+')'):'');
  } else if(hasSw && !tall){
    /* 左对齐色条内侧，不居中压到彩条上 */
    body.style.left=padL+'px';
    body.style.top='50%';
    body.style.transformOrigin='left center';
    body.style.transform='translateY(-50%)'+(Math.abs(scale-1)>0.008?(' scale('+scale+')'):'');
  } else {
    body.style.left='50%';
    body.style.top='50%';
    body.style.transformOrigin='center center';
    body.style.transform='translate(-50%,-50%)'+(Math.abs(scale-1)>0.008?(' scale('+scale+')'):'');
  }
}
function fitAllCells(root){
  if(!root) return;
  root.querySelectorAll('.cell').forEach(fitCellContent);
}
function colorOf(code){ return DATA.colors[code]||{hex:'#1a1a18',soft:'#f5f3ef',on:'#fff',rgb:null}; }
function rgbText(c){
  if(c && Array.isArray(c.rgb) && c.rgb.length>=3) return c.rgb.join(' ');
  const hex=(c&&c.hex)||'#000000';
  const m=String(hex).replace('#','');
  if(m.length!==6) return '';
  const n=parseInt(m,16);
  return ((n>>16)&255)+' '+((n>>8)&255)+' '+(n&255);
}
function layoutNeedsFill(layoutId){
  /* 学科色卡 / 书标 / 架签：可按已选、字母族、全部多页打印 */
  return ['book_label','generic_chip','shelf_loc'].indexOf(layoutId)>=0;
}
function layoutNeedsBarcode(layoutId){
  return ['specimen_label','book_label','shelf_loc','generic_chip'].indexOf(layoutId)>=0;
}
function labelOf(code){ const n=byCode[code]; return n? n.code+' '+n.name : code; }
function shortOf(code){ const n=byCode[code]; return n? n.name : code; }
function formatLabel(code){
  const n=byCode[code]||{code,name:code};
  const fmt=surface().labelFormat||'code_name';
  if(fmt==='short_name') return n.name;
  if(fmt==='hashtag') return '#'+String(n.name).replace(/\\s+/g,'');
  return n.code+' '+n.name;
}
function themeLimit(){
  /* 打标签不限个数；0＝不限制 */
  return 0;
}
function toast(msg){
  const el=$('toast'); el.textContent=msg; el.classList.add('show');
  clearTimeout(toast._t); toast._t=setTimeout(()=>el.classList.remove('show'),1400);
}
function selVal(selId, customId){
  const sel=$(selId); if(!sel) return '';
  if(sel.value==='__custom__') return ($(customId)&&$(customId).value||'').trim();
  return sel.value||'';
}
function roomDisplay(){
  const raw=($('roomNumber').value||'').trim();
  if(!raw) return '';
  return /室$/.test(raw)? raw : raw+'室';
}
function roomDisplayOrHint(){
  return roomDisplay() || '请填门牌号（如 103）';
}
function locZone(){ return (selVal('locZoneSel','locZoneCustom')||'A').trim().toUpperCase(); }
function shelfLocObj(){
  return { zone:locZone(), cabinet:$('locCabinet').value, bay:$('locBay').value, shelf:$('locShelf').value, slot:$('locSlot').value };
}
function shelfLoc(){
  const L=shelfLocObj();
  const zone=String(L.zone||'A').trim().toUpperCase()||'A';
  const cabinet=String(L.cabinet||'').replace(/\\D/g,'').padStart(2,'0')||'00';
  const bay=String(L.bay||'').replace(/\\D/g,'').padStart(2,'0')||'00';
  const shelf=String(L.shelf||'').replace(/\\D/g,'')||'0';
  const slotRaw=String(L.slot||'').replace(/\\D/g,'');
  let s=zone+'区-'+cabinet+'柜-'+bay+'架-'+shelf+'层';
  if(slotRaw) s+='-'+slotRaw.padStart(3,'0');
  return s;
}
/** 边签突出：按 shelfOpts 组装 */
function shelfEdgeDisplay(){
  const L=shelfLocObj();
  const o=state.shelfOpts||{};
  const zone=String(L.zone||'A').trim().toUpperCase()||'A';
  const row=String(L.cabinet||'').replace(/\\D/g,'').padStart(2,'0')||'00';
  const bay=String(L.bay||'').replace(/\\D/g,'').padStart(2,'0')||'00';
  const shelf=String(L.shelf||'').replace(/\\D/g,'');
  const parts=[];
  if(o.zone) parts.push(zone+'区');
  if(o.row!==false) parts.push(row+'排');
  if(o.bay) parts.push(bay+'架');
  if(o.shelf && shelf) parts.push(shelf+'层');
  return parts.join('') || (row+'排');
}
function shelfDdc(){
  if(!(state.shelfOpts&&state.shelfOpts.ddc)) return '';
  const text=ddcSummary(themeCodes());
  return text? ('DDC '+text) : '';
}
/** 已选学科（平权，无主辅） */
function themeCodes(){
  return [state.primary].concat(state.secondary).filter(Boolean);
}
/** 单码 DDC */
function ddcOf(code){
  const cat=catalogOfCode(code);
  return (cat&&cat.ddc)||'';
}
/** 多码 DDC 汇总（去重、随选择增减） */
function ddcSummary(codes){
  const seen={}; const out=[];
  (codes||[]).forEach(code=>{
    const d=ddcOf(code);
    if(!d||seen[d]) return;
    seen[d]=true; out.push(d);
  });
  return out.join(' · ');
}
/** 每码一行：I43 646；392 */
function ddcPerTheme(codes){
  return (codes||[]).map(code=>{
    const d=ddcOf(code);
    return d? (code+' '+d) : code;
  }).filter(Boolean);
}
function wfPointObj(){
  return {
    venue: selVal('wfVenueSel','wfVenueCustom')||'EXH',
    area: selVal('wfAreaSel','wfAreaCustom')||'A',
    floor: selVal('wfFloorSel','wfFloorCustom')||'2F',
    nodeType: ($('wfNode').value||'D').charAt(0),
    seq: $('wfSeq').value,
  };
}
function wfPoint(){
  const x=wfPointObj();
  const venue=String(x.venue||'VEN').trim().toUpperCase()||'VEN';
  const area=String(x.area||'A').trim().toUpperCase()||'A';
  const floor=String(x.floor||'1F').trim().toUpperCase()||'1F';
  const node=String(x.nodeType||'D').trim().toUpperCase().charAt(0)||'D';
  const seq=String(x.seq||'1').replace(/\\D/g,'').padStart(3,'0');
  return venue+'-'+area+'-'+floor+'-'+node+'-'+seq;
}
function signBody(){
  const size=$('wfSize').value||'S2';
  const node=($('wfNode').value||'D').charAt(0).toUpperCase();
  const type= node==='S'? 'SVC' : 'DIR';
  return type+'-'+size+'-V01';
}
function titleSortKey(title){ return String(title||'').trim().toLowerCase().replace(/\\s+/g,''); }
function hashSeq(title){
  const k=titleSortKey(title)||'untitled';
  let h=0; for(let i=0;i<k.length;i++) h=((h<<5)-h)+k.charCodeAt(i)|0;
  return Math.max(1, Math.abs(h)%9999);
}
function seqStorageKey(sys,code){
  return 'atlas-seq-'+String(sys||'GEN').replace(/[^A-Za-z0-9]/g,'').slice(0,8).toUpperCase()+'-'+String(code||'Z0').toUpperCase();
}
function readSeq(sys,code){
  try{ const v=localStorage.getItem(seqStorageKey(sys,code)); return v? Math.max(1,parseInt(v,10)||1):1; }catch(e){ return 1; }
}
function writeSeq(sys,code,seq){
  try{ localStorage.setItem(seqStorageKey(sys,code), String(Math.max(1,seq|0))); }catch(e){}
}
function ensureSeq(sys,code){
  try{ const k=seqStorageKey(sys,code); if(localStorage.getItem(k)==null) localStorage.setItem(k,'1'); }catch(e){}
}
function buildAssetId(parts){
  const p=parts||{};
  const sys=String(p.system||'GEN').replace(/[^A-Za-z0-9]/g,'').slice(0,8).toUpperCase()||'GEN';
  const code=String(p.code||'Z0').trim().toUpperCase()||'Z0';
  const seq=String(Math.max(1,Number(p.seq)||1)).padStart(4,'0');
  return 'AT-'+sys+'-'+code+'-'+seq;
}
/** 采集年月 YYYYMM：优先采集日期，否则今天 */
function collectYearMonth(){
  const raw=($('collectDate')&&$('collectDate').value)||'';
  const m=String(raw).match(/^(\\d{4})-(\\d{2})/);
  if(m) return m[1]+m[2];
  const d=new Date();
  return String(d.getFullYear())+String(d.getMonth()+1).padStart(2,'0');
}
/** 采集地区码：BJ / SH / … */
function collectRegionCode(){
  const sel=$('collectRegion');
  if(!sel) return 'BJ';
  if(sel.value==='__custom__'){
    const c=(($('collectRegionCustom')&&$('collectRegionCustom').value)||'XX').trim().toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
    return c||'XX';
  }
  return (sel.value||'BJ').trim().toUpperCase()||'BJ';
}
/**
 * 标本采集号 ≠ Asset ID
 * 格式：{地区}-{年月YYYYMM}-{AssetID}
 * 例：BJ-201501-AT-ACADEMY-V21-0001
 */
function buildCollectorNo(assetId){
  const asset=String(assetId||($('assetId')&&$('assetId').value)||'').trim();
  if(!asset) return '';
  return collectRegionCode()+'-'+collectYearMonth()+'-'+asset;
}
function autoAssetId(){
  if(state.lockAssetId||$('lockAssetId').checked) return;
  const sys=$('system').value||state.systemId||'GEN';
  const code=state.primary||'Z0';
  ensureSeq(sys,code);
  $('assetId').value=buildAssetId({system:sys,code:code,seq:readSeq(sys,code)});
  syncSpecimenIds();
}
function syncSpecimenIds(){
  const id=($('assetId').value||'').trim();
  if($('specAssetId')) $('specAssetId').value=id;
  if($('collectorNo') && !state.lockCollectorNo && !($('lockCollectorNo')&&$('lockCollectorNo').checked)){
    $('collectorNo').value=buildCollectorNo(id);
  }
}
function syncCollectorFromAsset(){ syncSpecimenIds(); }
function regenSeqFromTitle(){
  const sys=$('system').value||state.systemId||'GEN';
  const code=state.primary||'Z0';
  const seq=hashSeq($('assetTitle').value);
  writeSeq(sys,code,seq);
  state.lockAssetId=false; $('lockAssetId').checked=false;
  $('assetId').value=buildAssetId({system:sys,code:code,seq:seq});
  syncSpecimenIds();
  toast('已按标题重排：'+seq);
  renderExport();
}
function catalogOfCode(code){
  const c=String(code||'').trim().toUpperCase();
  if(!c) return null;
  if(DATA.catalogSamples[c]) return DATA.catalogSamples[c];
  const node=byCode[c];
  const majorCode=c.length>=2? c.charAt(0)+'0':c;
  const major=DATA.catalogMajors.find(m=>m.code===majorCode);
  const l1=c.length>=2&&c.charAt(1)!=='0'? c.slice(0,2):'';
  const leaf=(DATA.catalogLeaves&&DATA.catalogLeaves[c])||null;
  const minorMeta=DATA.catalogMinors[c]||DATA.catalogMinors[l1]||null;
  if(!major&&!node&&!leaf) return null;
  return {
    code:c, name:(node&&node.name)||(major&&major.name)||c, majorCode,
    majorName:(major&&major.name)||majorCode, minorCode:l1||'',
    scope:(major&&major.scope)||'', exclude:(major&&major.exclude)||'',
    cross:(major&&major.cross)||'',
    ddc:(leaf&&leaf.ddc)||(minorMeta&&minorMeta.ddc)||(major&&major.ddc)||'',
    keywords:(leaf&&leaf.keywords)||(minorMeta&&minorMeta.keywords)||(major&&major.keywords)||[],
  };
}
function layoutsForSurfaceId(sid){
  const list=DATA.layouts.filter(l=>l.surface===sid||l.surface==='*').sort((a,b)=>a.priority-b.priority);
  return list.length? list: DATA.layouts.filter(l=>l.surface==='*');
}
function habitLabel(id){
  const h=(DATA.habitOptions||[]).find(x=>x.id===id);
  return h? h.name : id||'';
}
function habitatLabel(id){
  const h=(DATA.habitatOptions||[]).find(x=>x.id===id);
  return h? h.name : id||'';
}
function selectedHabitLabels(){
  return Object.keys(state.habits||{}).filter(k=>state.habits[k]).map(habitLabel).filter(Boolean);
}
function selectedHabitatLabels(){
  const preset=Object.keys(state.habitats||{}).filter(k=>state.habitats[k]).map(habitatLabel);
  const custom=(($('habitatCustom')&&$('habitatCustom').dataset.extras)||'').split('|').filter(Boolean);
  return preset.concat(custom).filter(Boolean);
}
function isPlantKingdom(){
  return state.taxon && state.taxon.kingdom==='Plantae';
}
function specimenPack(){
  const morph=isPlantKingdom()? Object.keys(state.morph).filter(k=>state.morph[k]) : [];
  const kingdom=DATA.taxonTree.find(k=>k.id===state.taxon.kingdom);
  const path=findTaxonPath();
  syncSpecimenIds();
  const habits=selectedHabitLabels();
  const habitats=selectedHabitatLabels();
  const assetId=($('assetId').value||'').trim();
  const collectorNo=($('collectorNo').value||buildCollectorNo(assetId)).trim();
  const phylumOpt=$('taxonPhylum')&&$('taxonPhylum').selectedOptions[0];
  const classOpt=$('taxonClass')&&$('taxonClass').selectedOptions[0];
  const orderOpt=$('taxonOrder')&&$('taxonOrder').selectedOptions[0];
  const familyOpt=$('taxonFamily')&&$('taxonFamily').selectedOptions[0];
  const genusOpt=$('taxonGenus')&&$('taxonGenus').selectedOptions[0];
  const morphLabels=morph.map(id=>{
    const m=(DATA.morphParts||[]).find(x=>x.id===id); return m?m.name:id;
  });
  return {
    collectorNo: collectorNo,
    assetId: assetId,
    collectRegion: collectRegionCode(),
    collectYearMonth: collectYearMonth(),
    collector: $('collector').value.trim(),
    collectDate: $('collectDate').value,
    coordinates: $('coordinates').value.trim(),
    commonName: $('commonName').value.trim(),
    altitude: $('altitude').value.trim(),
    habit: habits[0]||'',
    habits: habits,
    habitLabel: habits.join('、'),
    habitat: habitats.join('、'),
    habitats: habitats,
    familyNumber: $('familyNumber').value.trim(),
    chineseFamily: $('chineseFamily').value.trim(),
    chineseSpecies: $('chineseSpecies').value.trim(),
    latinSpecies: $('latinSpecies').value.trim(),
    kingdom: state.taxon.kingdom,
    kingdomZh: kingdom? kingdom.zh : '',
    kingdomLa: kingdom? kingdom.la : '',
    phylum: phylumOpt && phylumOpt.value ? phylumOpt.textContent : (path.phylum? (path.phylum.zh+' '+path.phylum.la):''),
    className: classOpt && classOpt.value ? classOpt.textContent : (path.class? (path.class.zh+' '+path.class.la):''),
    order: orderOpt && orderOpt.value ? orderOpt.textContent : (path.order? (path.order.zh+' '+path.order.la):''),
    family: familyOpt && familyOpt.value ? familyOpt.textContent : (path.family? (path.family.zh+' '+path.family.la):''),
    genus: genusOpt && genusOpt.value ? genusOpt.textContent : '',
    identifier: $('identifier').value.trim(),
    identifyDate: $('identifyDate').value,
    locality: $('locality').value.trim(),
    notes: $('specNotes').value.trim(),
    morphParts: morph,
    morphLabel: morphLabels.join(' · '),
  };
}
function pack(){
  const useLoc = showLocBlock();
  const loc = useLoc ? shelfLoc() : '';
  const wf = hasField('wayfinding') ? wfPoint() : '';
  const sp = hasField('specimen') ? specimenPack() : null;
  const dests = hasField('wayfinding') ? state.destinations.filter(d=>d.name) : [];
  const assetIdRaw = ($('assetId').value||'').trim();
  const bookAsset = ($('bookAssetId')&&$('bookAssetId').value||'').trim();
  const assetId = isBookLabel()
    ? (wantsBookAsset() ? (bookAsset || assetIdRaw) : '')
    : assetIdRaw;
  return {
    assetId: assetId,
    title: $('assetTitle').value.trim(),
    system: $('system').value||state.systemId,
    workflow: state.workflowId,
    subtype: state.subtypeId,
    surface: state.surfaceId,
    layoutId: state.layoutId,
    primaryCode: state.primary,
    secondaryCodes: state.secondary.slice(),
    themeTags: themeCodes(),
    actionTypes: Object.keys(state.actions).filter(k=>state.actions[k]),
    maturity: hasField('maturity')?state.maturity:'',
    rights: hasField('rights')?state.rights:'',
    expoMajor: hasField('expoMajor')?state.expoMajor:'',
    expoMinor: hasField('expoMinor')?state.expoMinor:'',
    roomNumber: hasField('room')? $('roomNumber').value.trim():'',
    roomFunction: hasField('room')? ($('roomFunction').value.trim()||'会议室'):'',
    occupant: hasField('room')? $('occupant').value.trim():'',
    location: loc,
    locationParts: useLoc? shelfLocObj():null,
    locationEdge: useLoc? shelfEdgeDisplay():'',
    bookOpts: isBookLabel()? Object.assign({}, state.bookOpts) : null,
    wayfinding: wf,
    wayfindingParts: hasField('wayfinding')? wfPointObj():null,
    wayfindingDestinations: dests,
    wayfindingDest: dests[0]? dests[0].name : '',
    wayfindingArrow: dests[0]? dests[0].arrow : '→',
    wayfindingPath: dests[0]? (dests[0].path||'') : '',
    signBody: hasField('wayfinding')?signBody():'',
    specimen: sp,
    catalog: state.primary? catalogOfCode(state.primary): null,
    catalogs: themeCodes().map(c=>catalogOfCode(c)).filter(Boolean),
    ddcByTheme: themeCodes().map(c=>({ code:c, name:shortOf(c), ddc:ddcOf(c) })),
    ddcSummary: ddcSummary(themeCodes()),
    atlasDomain: state.primary ? (byCode[state.primary]&&byCode[state.primary].atlasDomain)||'' : '',
    labels: themeCodes().map(formatLabel),
    brand: DATA.brand.product,
    version: DATA.version,
  };
}
function setThemesFromCodes(codes, replace){
  const list=[]; const seen={};
  (codes||[]).forEach(c=>{
    const code=String(c||'').trim().toUpperCase();
    if(!code||seen[code]||!byCode[code]) return;
    seen[code]=true; list.push(code);
  });
  if(!replace && state.primary){
    [state.primary].concat(state.secondary).forEach(c=>{ if(!seen[c]){ seen[c]=true; list.push(c);} });
  }
  state.primary=list[0]||'';
  state.secondary=list.slice(1);
  autoAssetId();
  render();
}
function toggleTheme(code){
  const c=String(code||'').toUpperCase();
  if(!c||!byCode[c]) return;
  const all=[state.primary].concat(state.secondary).filter(Boolean);
  const i=all.indexOf(c);
  if(i>=0) all.splice(i,1);
  else all.push(c);
  state.primary=all[0]||''; state.secondary=all.slice(1);
  autoAssetId();
  render();
}
function listThemeRows(){
  let rows=[];
  if(state.keyword.trim()) rows=search(state.keyword);
  else {
    const root=state.rootCode; const l1=children[root]||[];
    rows=[]; if(byCode[root]) rows.push(byCode[root]);
    l1.forEach(g=>{ rows.push(g); (children[g.code]||[]).forEach(leaf=>rows.push(leaf)); });
  }
  return rows;
}
function selectAllVisibleThemes(){
  const rows=listThemeRows();
  if(!rows.length){ toast('当前列表为空'); return; }
  setThemesFromCodes(rows.map(n=>n.code), true);
  toast('已选 '+themeCodes().length+' 个');
}
function selectAllFamilyThemes(){
  const letter=(state.primary||state.rootCode||'A').charAt(0);
  const rows=DATA.nodes.filter(n=>n.code.charAt(0)===letter);
  setThemesFromCodes(rows.map(n=>n.code), true);
  toast('已选 '+letter+' 族 '+themeCodes().length+' 个');
}
/** 当前知识域（心智／组织／…／元系统）下全部标签 */
function selectAllDomainThemes(){
  const codes=codesForDomain(state.domainId);
  if(!codes.length){ toast('当前知识域无标签'); return; }
  setThemesFromCodes(codes, true);
  const d=DATA.domains.find(x=>x.id===state.domainId);
  toast('已选 '+(d?d.short:'域')+' '+themeCodes().length+' 个');
}
/** A—Z 八大域全部标签（含根码与子码） */
function selectAllAtlasThemes(){
  const codes=allAtlasThemeCodes();
  setThemesFromCodes(codes, true);
  toast('已选 A—Z 全部 '+themeCodes().length+' 个');
}
function allAtlasThemeCodes(){
  return DATA.nodes.map(n=>n.code);
}
function codesForDomain(domainId){
  if(domainId==='__all__') return allAtlasThemeCodes();
  const d=DATA.domains.find(x=>x.id===domainId);
  const letters=(d&&d.letters)||[];
  if(!letters.length) return [];
  return DATA.nodes.filter(n=>letters.indexOf(n.code.charAt(0))>=0).map(n=>n.code);
}
function printCopiesN(){
  const n=Number(state.printCopies)||1;
  return Math.max(1, Math.min(30, n|0));
}
/** 每签重复 N 份（连续重复，方便裁切） */
function expandPrintCopies(codes){
  const n=printCopiesN();
  if(n<=1) return codes.slice();
  const out=[];
  (codes||[]).forEach(c=>{ for(let i=0;i<n;i++) out.push(c); });
  return out;
}
function pathOf(code){
  const parts=[]; let cur=code,g=0;
  while(cur&&byCode[cur]&&g<8){ parts.unshift(byCode[cur].name); cur=byCode[cur].parent; g++; }
  return parts.join(' › ');
}
function search(q){
  const raw=String(q||'').trim().toLowerCase(); if(!raw) return [];
  const hit={};
  Object.keys(DATA.aliases||{}).forEach(k=>{
    if(k.toLowerCase().indexOf(raw)>=0 || raw.indexOf(k.toLowerCase())>=0)
      (DATA.aliases[k]||[]).forEach(c=>hit[c]=true);
  });
  DATA.nodes.forEach(n=>{
    if(n.code.toLowerCase().indexOf(raw)>=0 || n.name.toLowerCase().indexOf(raw)>=0) hit[n.code]=true;
  });
  return Object.keys(hit).map(c=>byCode[c]).filter(Boolean)
    .sort((a,b)=>a.level-b.level||a.code.localeCompare(b.code)).slice(0,80);
}
function rootsForDomain(domainId){
  if(domainId==='__all__'){
    return DATA.nodes.filter(n=>n.level===0).sort((a,b)=>a.code.localeCompare(b.code));
  }
  const d=DATA.domains.find(x=>x.id===domainId);
  const letters=(d&&d.letters)||[];
  return DATA.nodes.filter(n=>n.level===0 && letters.indexOf(n.code.charAt(0))>=0);
}
function bindSelectCustom(selId, customId){
  const sel=$(selId), custom=$(customId);
  if(!sel||!custom) return;
  const sync=()=>{
    const isCustom=sel.value==='__custom__';
    custom.classList.toggle('hidden', !isCustom);
    if(!isCustom) custom.value='';
  };
  sel.onchange=()=>{ sync(); renderLocWf(); renderExport(); };
  sync();
}
function fillOptionSelect(selId, options, defaultVal){
  const sel=$(selId);
  sel.innerHTML=options.map(o=>'<option value="'+o.id+'">'+o.name+'</option>').join('')
    +'<option value="__custom__">自定义…</option>';
  if(defaultVal) sel.value=defaultVal;
}
function applyWorkflow(id){
  const w=DATA.workflows.find(x=>x.id===id);
  if(!w) return;
  state.workflowId=w.id;
  state.surfaceId=w.surface;
  state.systemId=w.system||'';
  $('system').value=state.systemId;
  if(w.subtypes&&w.subtypes.length){
    state.subtypeId=state.subtypeId && w.subtypes.find(s=>s.id===state.subtypeId)? state.subtypeId : w.subtypes[0].id;
    const st=w.subtypes.find(s=>s.id===state.subtypeId)||w.subtypes[0];
    state.layoutId=st.layout;
  } else {
    state.subtypeId='';
    const s=surface();
    state.layoutId=s.defaultLayout||'generic_chip';
  }
  /* 招牌/书柜/书标整页重复当前签，避免「字母族」铺一堆乱码感学科签 */
  if(['sign_room','sign_dir','sign_service','shelf_loc','book_label','specimen_label','meeting_tent','poster_text'].indexOf(state.layoutId)>=0){
    state.fillMode='repeat';
    if($('fillMode')) $('fillMode').value='repeat';
  }
  if(isBookLabel()){
    state.bookOpts=state.bookOpts||{ location:false, assetId:false, ddc:false };
  }
  if(w.surface==='meeting_room' && !$('roomNumber').value.trim()){
    $('roomNumber').value='103';
  }
  if(w.surface==='specimen'){
    state.layoutId='specimen_label';
    state.sheetId='a4-4';
    state.fillMode='repeat';
    if($('fillMode')) $('fillMode').value='repeat';
    autoAssetId();
  }
  state.themeExpanded=needsTheme();
  syncLayoutSheet();
  renderLayoutSelect();
  autoAssetId();
  render();
}
function renderWorkflows(){
  const prim=DATA.workflows.filter(w=>w.primary);
  const more=DATA.workflows.filter(w=>!w.primary);
  const mk=(w)=>'<button type="button" class="wf'+(w.id===state.workflowId?' on':'')+'" data-id="'+w.id+'"><b>'+w.name+'</b><span>'+w.hint+'</span></button>';
  $('wfPrimary').innerHTML=prim.map(mk).join('');
  $('wfMore').innerHTML=more.map(w=>'<button type="button" class="wf more'+(w.id===state.workflowId?' on':'')+'" data-id="'+w.id+'"><b>'+w.name+'</b><span>'+w.hint+'</span></button>').join('');
  $('wfMore').classList.toggle('hidden', !state.showMore);
  $('toggleMore').textContent=state.showMore?'收起更多':'更多用途…';
  document.querySelectorAll('#wfPrimary .wf, #wfMore .wf').forEach(el=>{
    el.onclick=()=>applyWorkflow(el.getAttribute('data-id'));
  });
  const w=workflow();
  const hasSub=w.subtypes&&w.subtypes.length;
  $('subtypeStep').classList.toggle('hidden', !hasSub);
  if(hasSub){
    $('subtypeGrid').innerHTML=w.subtypes.map(s=>
      '<button type="button" class="sub'+(s.id===state.subtypeId?' on':'')+'" data-id="'+s.id+'">'+s.name+'</button>'
    ).join('');
    const st=w.subtypes.find(s=>s.id===state.subtypeId)||w.subtypes[0];
    $('subtypeNote').textContent=st.note||'';
    $('subtypeGrid').querySelectorAll('.sub').forEach(el=>{
      el.onclick=()=>{
        state.subtypeId=el.getAttribute('data-id');
        const s=w.subtypes.find(x=>x.id===state.subtypeId);
        if(s){
          state.layoutId=s.layout;
          if(s.id==='book') state.bookOpts={ location:false, assetId:false, ddc:false };
          if(['sign_room','sign_dir','sign_service','shelf_loc','book_label','specimen_label','meeting_tent','poster_text'].indexOf(state.layoutId)>=0){
            state.fillMode='repeat';
            if($('fillMode')) $('fillMode').value='repeat';
          }
          syncLayoutSheet(); renderLayoutSelect(); renderSheetSelect();
        }
        render();
      };
    });
  }
}
function renderThemeSection(){
  const nt=needsTheme();
  const sec=$('themeSection');
  sec.classList.toggle('collapsed', !nt && !state.themeExpanded);
  $('noThemeNote').classList.toggle('hidden', nt);
  $('themeToggleHint').textContent = (!nt && !state.themeExpanded)? '展开（可选）' : '收起';
  $('themeBody').classList.toggle('hidden', !nt && !state.themeExpanded);
}
function renderList(){
  const box=$('list');
  const rows=listThemeRows();
  const selected={}; themeCodes().forEach(c=>selected[c]=true);
  box.innerHTML = rows.map(n=>{
    const on=selected[n.code]?' on':'';
    const indent=n.level===2?'padding-left:18px;':n.level===1?'padding-left:10px;':'';
    return '<div class="item'+on+'" data-code="'+n.code+'" style="'+indent+'"><div>'+n.code+' '+n.name+'</div><div class="path">'+pathOf(n.code)+'</div></div>';
  }).join('') || '<div class="item"><div class="path">无匹配</div></div>';
  box.querySelectorAll('.item[data-code]').forEach(el=> el.onclick=()=>toggleTheme(el.getAttribute('data-code')));
}
function renderChips(){
  const codes=themeCodes();
  if($('themeCount')) $('themeCount').textContent=codes.length? ('· '+codes.length+' 个'):'';
  const maxShow=24;
  const shown=codes.length>maxShow? codes.slice(0, maxShow) : codes;
  const more=codes.length>maxShow? ('<span class="note">…另有 '+(codes.length-maxShow)+' 个，打印可用「已选／全部」</span>') : '';
  $('selectedThemes').innerHTML = (shown.map((code)=>{
    const c=colorOf(code);
    const d=ddcOf(code);
    return '<span class="chip" data-code="'+code+'" style="background:'+c.soft+';color:'+c.hex+';border-color:'+c.hex+'">'
      +formatLabel(code)+(d?(' <span class="chip-ddc">DDC '+d+'</span>'):'')+' ×</span>';
  }).join('') + more) || '<span class="note">'+(needsTheme()?'尚未选择学科主题':'学科码可选')+'</span>';
  $('themeChips').innerHTML = shown.map(code=>{
    const c=colorOf(code);
    const d=ddcOf(code);
    return '<span class="chip" style="background:'+c.soft+';color:'+c.hex+';border-color:'+c.hex+'">'
      +formatLabel(code)+(d?(' · '+d):'')+'</span>';
  }).join('') + (codes.length>maxShow? '<span class="note">+'+(codes.length-maxShow)+'</span>':'');
  $('selectedThemes').querySelectorAll('.chip[data-code]').forEach(el=> el.onclick=()=>toggleTheme(el.getAttribute('data-code')));
}
function renderDestList(){
  const box=$('destList');
  if(!box) return;
  box.innerHTML=state.destinations.map((d,i)=>
    '<div class="dest-row" data-i="'+i+'">'
    +'<input type="text" data-k="name" value="'+escAttr(d.name)+'" placeholder="目的地"/>'
    +'<select data-k="arrow">'+DATA.arrowOptions.map(a=>'<option value="'+a.id+'"'+(a.id===d.arrow?' selected':'')+'>'+a.name+'</option>').join('')+'</select>'
    +'<input type="text" data-k="path" value="'+escAttr(d.path||'')+'" placeholder="路径提示（可选）"/>'
    +'<button type="button" class="btn secondary sm" data-rm="1">×</button>'
    +'</div>'
  ).join('');
  box.querySelectorAll('.dest-row').forEach(row=>{
    const i=Number(row.getAttribute('data-i'));
    row.querySelectorAll('[data-k]').forEach(inp=>{
      inp.oninput=inp.onchange=()=>{
        state.destinations[i][inp.getAttribute('data-k')]=inp.value;
        renderLocWf(); renderExport(); if(state.mode==='print') renderPrint();
      };
    });
    const rm=row.querySelector('[data-rm]');
    if(rm) rm.onclick=()=>{
      if(state.destinations.length<=1){ state.destinations[0]={name:'',arrow:'→',path:''}; }
      else state.destinations.splice(i,1);
      renderDestList(); renderLocWf(); renderExport(); if(state.mode==='print') renderPrint();
    };
  });
}
function escAttr(s){ return String(s||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'); }
function renderLocWf(){
  const showLoc=showLocBlock();
  const showBook=isBookLabel();
  const showWf=hasField('wayfinding');
  const showRoom=hasField('room');
  const showSpec=hasField('specimen');
  $('locBlock').classList.toggle('hidden', !showLoc);
  if($('bookOptBlock')) $('bookOptBlock').classList.toggle('hidden', !showBook);
  $('wfBlock').classList.toggle('hidden', !showWf);
  $('roomBlock').classList.toggle('hidden', !showRoom);
  $('specBlock').classList.toggle('hidden', !showSpec);
  if($('posterBlock')) $('posterBlock').classList.add('hidden');
  if(showBook) renderBookOptChips();
  if(showSpec){
    syncSpecimenIds();
    renderHabitChips();
    renderHabitatChips();
    renderMorph();
  }
  if(showLoc){
    renderShelfOptChips();
    $('locOut').textContent='边签：'+shelfEdgeDisplay()+(shelfDdc()?(' · '+shelfDdc()):'')+' · 全码 '+shelfLoc();
  }
  if(showWf){
    const names=state.destinations.filter(d=>d.name).map(d=>d.name+' '+d.arrow).join(' · ');
    $('wfOut').innerHTML='点位 <b>'+wfPoint()+'</b> · 牌体 '+signBody()+' · '+(names||'尚未填目的地');
  }
}
function renderHabitChips(){
  const box=$('habitChips'); if(!box) return;
  box.innerHTML=(DATA.habitOptions||[]).map(h=>{
    const on=state.habits[h.id]?' on':'';
    return '<span class="chip ghost'+on+'" data-id="'+h.id+'">'+h.name+(state.habits[h.id]?' ✓':'')+'</span>';
  }).join('');
  box.querySelectorAll('.chip').forEach(el=>{
    el.onclick=()=>{
      const id=el.getAttribute('data-id');
      state.habits[id]=!state.habits[id];
      renderHabitChips(); renderExport(); if(state.mode==='print') renderPrint();
    };
  });
}
function renderHabitatChips(){
  const box=$('habitatChips'); if(!box) return;
  const extras=((($('habitatCustom')||{}).dataset||{}).extras||'').split('|').filter(Boolean);
  box.innerHTML=(DATA.habitatOptions||[]).map(h=>{
    const on=state.habitats[h.id]?' on':'';
    return '<span class="chip ghost'+on+'" data-id="'+h.id+'">'+h.name+(state.habitats[h.id]?' ✓':'')+'</span>';
  }).join('')
  +extras.map(t=>'<span class="chip ghost on" data-custom="'+escAttr(t)+'">'+escAttr(t)+' ✓</span>').join('');
  box.querySelectorAll('.chip[data-id]').forEach(el=>{
    el.onclick=()=>{
      const id=el.getAttribute('data-id');
      state.habitats[id]=!state.habitats[id];
      renderHabitatChips(); renderExport(); if(state.mode==='print') renderPrint();
    };
  });
  box.querySelectorAll('.chip[data-custom]').forEach(el=>{
    el.onclick=()=>{
      const t=el.getAttribute('data-custom');
      const cur=(($('habitatCustom').dataset.extras)||'').split('|').filter(Boolean).filter(x=>x!==t);
      $('habitatCustom').dataset.extras=cur.join('|');
      renderHabitatChips(); renderExport(); if(state.mode==='print') renderPrint();
    };
  });
}
function renderBookOptChips(){
  const box=$('bookOptChips'); if(!box) return;
  const defs=[
    {k:'theme',label:'学科主题',fixed:true},
    {k:'location',label:'书柜位置'},
    {k:'assetId',label:'Asset ID'},
    {k:'ddc',label:'DDC'},
  ];
  box.innerHTML=defs.map(d=>{
    const on=d.fixed || (state.bookOpts&&state.bookOpts[d.k]) ? ' on':'';
    const mark=d.fixed?' ✓':(state.bookOpts[d.k]?' ✓':'');
    return '<span class="chip ghost'+on+'" data-k="'+d.k+'"'+(d.fixed?' data-fixed="1"':'')+'>'+d.label+mark+'</span>';
  }).join('');
  if($('bookAssetRow')) $('bookAssetRow').classList.toggle('hidden', !wantsBookAsset());
  if(wantsBookAsset() && $('bookAssetId') && !$('bookAssetId').value && $('assetId').value){
    $('bookAssetId').value=$('assetId').value;
  }
  box.querySelectorAll('.chip').forEach(el=>{
    el.onclick=()=>{
      if(el.getAttribute('data-fixed')) return;
      const k=el.getAttribute('data-k');
      state.bookOpts[k]=!state.bookOpts[k];
      renderLocWf(); renderExport(); if(state.mode==='print') renderPrint();
    };
  });
}
function renderShelfOptChips(){
  const box=$('shelfOptChips'); if(!box) return;
  const defs=[
    {k:'zone',label:'区'},
    {k:'row',label:'排'},
    {k:'bay',label:'架'},
    {k:'shelf',label:'层'},
    {k:'ddc',label:'DDC'},
  ];
  box.innerHTML=defs.map(d=>{
    const on=state.shelfOpts[d.k]?' on':'';
    return '<span class="chip ghost'+on+'" data-k="'+d.k+'">'+d.label+(state.shelfOpts[d.k]?' ✓':'')+'</span>';
  }).join('');
  box.querySelectorAll('.chip').forEach(el=>{
    el.onclick=()=>{
      const k=el.getAttribute('data-k');
      state.shelfOpts[k]=!state.shelfOpts[k];
      renderLocWf(); renderExport(); if(state.mode==='print') renderPrint();
    };
  });
}
function renderMorph(){
  const block=$('morphBlock');
  const show=isPlantKingdom();
  if(block) block.classList.toggle('hidden', !show);
  if(!show){ state.morph={}; return; }
  if(!$('morphGrid')) return;
  $('morphGrid').innerHTML=DATA.morphParts.map(m=>{
    const on=state.morph[m.id]?' on':'';
    return '<div class="morph-item'+on+'" data-id="'+m.id+'"><span>'+m.name+'</span></div>';
  }).join('');
  $('morphGrid').querySelectorAll('.morph-item').forEach(el=>{
    el.onclick=()=>{ const id=el.getAttribute('data-id'); state.morph[id]=!state.morph[id]; renderMorph(); renderExport(); if(state.mode==='print') renderPrint(); };
  });
}
function findTaxonPath(){
  const k=DATA.taxonTree.find(x=>x.id===state.taxon.kingdom);
  if(!k) return {};
  const p=(k.phyla||[]).find(x=>x.id===state.taxon.phylum);
  if(!p) return { kingdom:k };
  const c=(p.classes||[]).find(x=>x.id===state.taxon.classId);
  if(!c) return { kingdom:k, phylum:p };
  const o=(c.orders||[]).find(x=>x.id===state.taxon.order);
  if(!o) return { kingdom:k, phylum:p, class:c };
  const f=(o.families||[]).find(x=>x.id===state.taxon.family);
  return { kingdom:k, phylum:p, class:c, order:o, family:f };
}
function fillTaxonSelects(){
  const kingSel=$('taxonKingdom');
  if(!kingSel.dataset.ready){
    kingSel.innerHTML='<option value="">—</option>'+DATA.taxonTree.map(k=>'<option value="'+k.id+'">'+k.zh+' '+k.la+'</option>').join('');
    kingSel.dataset.ready='1';
  }
  kingSel.value=state.taxon.kingdom||'';
  const path=findTaxonPath();
  const phyla=path.kingdom? (path.kingdom.phyla||[]):[];
  $('taxonPhylum').innerHTML='<option value="">—</option>'+phyla.map(p=>'<option value="'+p.id+'">'+p.zh+' '+p.la+'</option>').join('');
  $('taxonPhylum').value=state.taxon.phylum||'';
  const classes=path.phylum? (path.phylum.classes||[]):[];
  $('taxonClass').innerHTML='<option value="">—</option>'+classes.map(c=>'<option value="'+c.id+'">'+c.zh+' '+c.la+'</option>').join('');
  $('taxonClass').value=state.taxon.classId||'';
  const orders=path.class? (path.class.orders||[]):[];
  $('taxonOrder').innerHTML='<option value="">—</option>'+orders.map(o=>'<option value="'+o.id+'">'+o.zh+' '+o.la+'</option>').join('');
  $('taxonOrder').value=state.taxon.order||'';
  const families=path.order? (path.order.families||[]):[];
  $('taxonFamily').innerHTML='<option value="">—</option>'+families.map(f=>'<option value="'+f.id+'">'+f.zh+' '+f.la+'</option>').join('');
  $('taxonFamily').value=state.taxon.family||'';
  const fam=path.family || families.find(f=>f.id===state.taxon.family);
  const genera=(fam&&fam.genera)||[];
  if($('taxonGenus')){
    $('taxonGenus').innerHTML='<option value="">— / 手填拉丁种名</option>'+genera.map(g=>'<option value="'+g.id+'">'+g.zh+' '+g.la+'</option>').join('');
    $('taxonGenus').value=state.taxon.genus||'';
  }
  if($('taxonNote')) $('taxonNote').textContent=DATA.taxonNote||'';
}
function onTaxonChange(level){
  if(level==='kingdom'){ state.taxon.phylum=''; state.taxon.classId=''; state.taxon.order=''; state.taxon.family=''; state.taxon.genus=''; }
  if(level==='phylum'){ state.taxon.classId=''; state.taxon.order=''; state.taxon.family=''; state.taxon.genus=''; }
  if(level==='class'){ state.taxon.order=''; state.taxon.family=''; state.taxon.genus=''; }
  if(level==='order'){ state.taxon.family=''; state.taxon.genus=''; }
  if(level==='family'){ state.taxon.genus=''; }
  fillTaxonSelects();
  const path=findTaxonPath();
  if(path.family){
    $('chineseFamily').value=path.family.zh||'';
    $('familyNumber').value=path.family.familyNumber||path.family.la||'';
  }
  if(level==='genus' || state.taxon.genus){
    const fam=path.family;
    const g=((fam&&fam.genera)||[]).find(x=>x.id===state.taxon.genus);
    if(g && !$('latinSpecies').value.trim()){
      $('latinSpecies').value=g.la+' sp.';
    }
  }
  renderMorph();
  renderExport();
  if(state.mode==='print') renderPrint();
}
function renderExpo(){
  const show=hasField('expoMajor')||hasField('expoMinor');
  $('expoBlock').classList.toggle('hidden', !show);
  if(!show) return;
  const majorSel=$('expoMajor');
  if(!majorSel.dataset.ready){
    majorSel.innerHTML='<option value="">不选</option>'+DATA.expoMajors.map(m=>'<option value="'+m.id+'">'+m.no+'. '+m.name+'</option>').join('');
    majorSel.dataset.ready='1';
  }
  majorSel.value=state.expoMajor||'';
  const minors=DATA.expoMinors.filter(m=>m.major===state.expoMajor);
  $('expoMinor').innerHTML='<option value="">不选（用大类映射）</option>'+minors.map(m=>'<option value="'+m.id+'">'+m.no+'. '+m.name+'</option>').join('');
  $('expoMinor').value=state.expoMinor||'';
  let tags=[];
  if(state.expoMinor){ const m=DATA.expoMinors.find(x=>x.id===state.expoMinor); tags=(m&&m.themeTags)||[]; }
  else if(state.expoMajor){ const m=DATA.expoMajors.find(x=>x.id===state.expoMajor); tags=(m&&m.themeTags)||[]; }
  $('expoHint').textContent=tags.length?'将映射为：'+tags.map(labelOf).join('、'):'选大类/小类后写入学科主题';
}
function renderActionsGov(){
  const showAct=hasField('actionTypes'), showMat=hasField('maturity'), showRights=hasField('rights');
  $('actionBlock').classList.toggle('hidden', !showAct);
  $('govBlock').classList.toggle('hidden', !showMat && !showRights);
  $('maturityWrap').classList.toggle('hidden', !showMat);
  $('rightsWrap').classList.toggle('hidden', !showRights);
  if(showAct){
    $('actionChips').innerHTML=DATA.actions.map(a=>{
      const on=state.actions[a.id]?' on':'';
      return '<span class="chip ghost'+on+'" data-id="'+a.id+'">'+a.name+'</span>';
    }).join('');
    $('actionChips').querySelectorAll('.chip').forEach(el=> el.onclick=()=>{ state.actions[el.getAttribute('data-id')]=!state.actions[el.getAttribute('data-id')]; render(); });
  }
  if(showMat && !$('maturity').dataset.ready){
    $('maturity').innerHTML='<option value="">—</option>'+DATA.maturity.map(m=>'<option value="'+m.id+'">'+m.name+'</option>').join('');
    $('maturity').dataset.ready='1';
  }
  if(showRights && !$('rights').dataset.ready){
    $('rights').innerHTML='<option value="">—</option>'+DATA.rights.map(m=>'<option value="'+m.id+'">'+m.name+'</option>').join('');
    $('rights').dataset.ready='1';
  }
  $('maturity').value=state.maturity||'';
  $('rights').value=state.rights||'';
}
function renderExport(){
  const p=pack();
  $('exportOut').value=JSON.stringify(p,null,2);
  const destTitle=(p.wayfindingDestinations||[]).map(d=>d.name).filter(Boolean).join(' / ');
  const w=workflow();
  let title='未命名';
  if(p.title) title=p.title;
  else if(hasField('room')) title=roomDisplay() || '会议室门牌（待填号）';
  else if(hasField('wayfinding') && destTitle) title=destTitle;
  else if(hasField('location') && !isBookLabel()) title=shelfEdgeDisplay();
  else if(isBookLabel() && state.primary) title=labelOf(state.primary);
  else if(p.specimen && (p.specimen.chineseSpecies||p.specimen.latinSpecies||p.specimen.commonName||p.specimen.collectorNo))
    title=p.specimen.chineseSpecies||p.specimen.latinSpecies||p.specimen.commonName||p.specimen.collectorNo;
  else if(state.primary) title=labelOf(state.primary);
  else if(p.assetId) title=p.assetId;
  else title=w.name||'未命名';
  $('previewTitle').textContent=title;

  const bits=['用途：'+(w.name||surface().name)];
  if(p.subtype){ const st=(w.subtypes||[]).find(s=>s.id===p.subtype); if(st) bits.push(st.name); }
  if(hasField('room') && p.roomNumber) bits.push(roomDisplay());
  if(destTitle) bits.push(destTitle);
  if(showLocBlock()) bits.push(shelfEdgeDisplay());
  if(isBookLabel()){
    bits.push('书标：学科'+(wantsBookLoc()?'+位置':'')+(wantsBookAsset()?'+ID':'')+(wantsBookDdc()?'+DDC':''));
  }
  if(p.wayfinding) bits.push(p.wayfinding);
  if(p.specimen&&p.specimen.collectDate) bits.push('采 '+p.specimen.collectDate);
  if(p.specimen&&p.specimen.collectorNo) bits.push(p.specimen.collectorNo);
  $('previewMeta').textContent=bits.join(' · ');
  const codes=themeCodes();
  const ddcLines=ddcPerTheme(codes);
  $('previewCatalog').textContent=ddcLines.length
    ? ('DDC（随已选增减） '+ddcLines.join(' · '))
    : '';
  const prev=$('preview');
  if(state.primary){
    const primaryColor=colorOf(state.primary);
    prev.style.borderColor=primaryColor.hex;
    prev.style.background='#fff';
  } else {
    prev.style.borderColor='var(--line)';
    prev.style.background='#fff';
  }
  renderPreviewMock(p);
}
function renderPreviewMock(p){
  const mock=$('previewMock');
  if(!mock) return;
  const layout=state.layoutId||surface().defaultLayout||'';
  const c=state.primary? colorOf(state.primary): null;
  const bar=c? '<div class="sw" style="background:'+c.hex+'"></div>' : '';
  let html='';
  if(layout==='sign_room' || (hasField('room') && !hasField('wayfinding'))){
    html=bar+'<div class="m-huge">'+(roomDisplay()||'103室')+'</div>'
      +'<div class="m-sub">'+(p.roomFunction||'会议室')+'</div>'
      +(p.occupant?'<div class="m-tiny">'+escAttr(p.occupant)+'</div>':'')
      +(!roomDisplay()?'<div class="m-tiny">左侧填写门牌号后这里会变成真实号</div>':'');
  } else if(layout==='sign_dir' || layout==='sign_service' || hasField('wayfinding')){
    const dests=(p.wayfindingDestinations||[]).filter(d=>d.name);
    html=(dests.length? dests: [{name:'洗手间',arrow:'→'}]).slice(0,4).map(d=>
      '<div class="dest"><span>'+escAttr(d.name)+'</span><span>'+escAttr(d.arrow||'→')+'</span></div>'
      +(d.path?'<div class="m-tiny">'+escAttr(d.path)+'</div>':'')
    ).join('');
  } else if(layout==='shelf_loc' || (showLocBlock() && layout!=='book_label')){
    const nameBit=state.primary? labelOf(state.primary): '选学科后显示小标签';
    const ddc=shelfDdc();
    html=bar+'<div class="m-huge">'+escAttr(shelfEdgeDisplay())+'</div>'
      +(ddc?'<div class="m-sub">'+escAttr(ddc)+'</div>':'')
      +'<div class="m-sub">'+escAttr(nameBit)+'</div>'
      +'<div class="m-tiny">打印字段：区/排/架/层可开关 · '+escAttr(shelfLoc())+'</div>'
      +(state.printBarcode?'<div class="m-tiny">条形码：开（排版打印页可关）</div>':'');
  } else if(layout==='poster_text'){
    const main=($('posterText')&&$('posterText').value.trim())||'大版文字预览';
    html='<div class="m-huge" style="font-size:1.2rem;white-space:pre-wrap">'+escAttr(main)+'</div>'
      +'<div class="m-tiny">在排版打印页编辑正文 · 纸型选 A0–A3</div>';
  } else if(layout==='book_label'){
    const codes=themeCodes();
    const n=byCode[state.primary]||{code:'—',name:'请选学科'};
    const ddcText=wantsBookDdc()? ddcSummary(codes) : '';
    const aid=wantsBookAsset()? (p.assetId||'Asset ID') : '';
    html=bar+'<div class="m-huge" style="font-size:1.25rem">'+escAttr(n.code)+'</div>'
      +'<div class="m-sub">'+escAttr(n.name)+'</div>'
      +(codes.length>1?'<div class="m-tiny">已选 '+codes.length+' 个学科（平权）</div>':'')
      +(ddcText?'<div class="m-tiny">DDC '+escAttr(ddcText)+'</div>':'')
      +(wantsBookLoc()?'<div class="m-tiny">'+escAttr(shelfEdgeDisplay())+'</div>':'')
      +(aid?'<div class="m-tiny">'+escAttr(aid)+'</div>':'');
  } else if(layout==='specimen_label' || hasField('specimen')){
    const sp=p.specimen||{};
    const head=sp.chineseSpecies||sp.latinSpecies||sp.commonName||'标本签';
    html='<div class="m-huge" style="font-size:1.05rem">'+escAttr(head)+'</div>'
      +(sp.chineseSpecies && sp.latinSpecies?'<div class="m-sub" style="font-style:italic">'+escAttr(sp.latinSpecies)+'</div>':'')
      +'<div class="m-sub">采集号 '+(sp.collectorNo||'—')+' · 采 '+(sp.collectDate? fmtDate(sp.collectDate):'—')+'</div>'
      +(state.printBarcode?'<div class="m-tiny">条形码：开（采集号）</div>':'');
  } else if(state.primary){
    const n=byCode[state.primary];
    html=bar+'<div class="m-huge" style="font-size:1.25rem">'+escAttr(n.code)+'</div>'
      +'<div class="m-sub">'+escAttr(n.name)+'</div>';
  } else {
    html='<div class="m-sub">按左侧用途填写后，这里预览打印层级</div>';
  }
  mock.className='mock'+(state.printStyle==='invert'?' inv':'');
  mock.innerHTML=html;
}
function renderDomains(){
  const tabs=[{ id:'__all__', short:'全部' }].concat(DATA.domains);
  $('domains').innerHTML=tabs.map(d=>{
    const on=d.id===state.domainId?' on':'';
    return '<button type="button" class="tab'+on+'" data-id="'+d.id+'">'+d.short+'</button>';
  }).join('');
  $('domains').querySelectorAll('.tab').forEach(el=> el.onclick=()=>{
    state.domainId=el.getAttribute('data-id');
    const roots=rootsForDomain(state.domainId);
    state.rootCode=roots[0]?roots[0].code:''; state.keyword=''; $('q').value=''; render();
  });
}
function render(){
  const s=surface();
  let note=s.note||('字段：'+(s.fields||[]).join('、'));
  if(isBookLabel()) note='书籍书标：默认只打学科主题；可勾选书柜位置／Asset ID／DDC。纸型与一页枚数在「排版打印」里选。';
  else if(state.layoutId==='shelf_loc') note='书柜定位签：大字排架为主；区／排／架／层／DDC 可开关。纸型与一页枚数在「排版打印」里选。';
  $('surfaceNote').textContent=note;
  renderWorkflows();
  renderThemeSection();
  renderDomains();
  const roots=rootsForDomain(state.domainId);
  if(!state.rootCode && roots[0]) state.rootCode=roots[0].code;
  $('roots').innerHTML=roots.map(r=>{
    const on=r.code===state.rootCode?' on':'';
    return '<button type="button" class="tab'+on+'" data-code="'+r.code+'">'+r.code+' '+r.name+'</button>';
  }).join('');
  $('roots').querySelectorAll('.tab').forEach(el=> el.onclick=()=>{ state.rootCode=el.getAttribute('data-code'); state.keyword=''; $('q').value=''; renderList(); });
  if(hasField('wayfinding')) renderDestList();
  if(hasField('specimen')) fillTaxonSelects();
  renderLocWf(); renderExpo(); renderActionsGov(); renderList(); renderChips(); renderExport();
  if(state.mode==='print') renderPrint();
}
function applyExpo(){
  let tags=[];
  if(state.expoMinor){ const m=DATA.expoMinors.find(x=>x.id===state.expoMinor); tags=(m&&m.themeTags)||[]; }
  else if(state.expoMajor){ const m=DATA.expoMajors.find(x=>x.id===state.expoMajor); tags=(m&&m.themeTags)||[]; }
  if(tags.length) setThemesFromCodes(tags,true); else render();
}
function copyText(text,msg){
  if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(text).then(()=>toast(msg||'已复制')).catch(()=>fallbackCopy(text,msg));
  else fallbackCopy(text,msg);
}
function fallbackCopy(text,msg){
  const ta=document.createElement('textarea'); ta.value=text; document.body.appendChild(ta); ta.select();
  try{ document.execCommand('copy'); toast(msg||'已复制'); }catch(e){ toast('复制失败'); }
  document.body.removeChild(ta);
}
function codesForPrintBase(){
  const themes=themeCodes();
  /* 先按填充模式：已选 / 知识域 / 字母族 / 全部 — 可多页打印 */
  if(state.fillMode==='all'){
    return allAtlasThemeCodes();
  }
  if(state.fillMode==='domain'){
    return codesForDomain(state.domainId);
  }
  if(state.fillMode==='family'){
    const letter=(themes[0]||state.rootCode||'A').charAt(0);
    return DATA.nodes.filter(n=>n.code.charAt(0)===letter).map(n=>n.code);
  }
  if(state.fillMode==='selected'){
    return themes.length? themes.slice() : [''];
  }
  /* repeat：当前内容铺满；招牌/标本等只取主码 */
  const layout=state.layoutId||'';
  const isLocLayout=['sign_room','sign_dir','sign_service','meeting_tent','specimen_label','poster_text'].indexOf(layout)>=0;
  if(isLocLayout || !needsTheme()){
    return [themes[0]||''];
  }
  return themes.length? [themes[0]] : [''];
}
function codesForPrint(){
  const sheet=DATA.sheets.find(s=>s.id===state.sheetId)||DATA.sheets[0];
  const cap=(sheet.cols||1)*(sheet.rows||1);
  const base=codesForPrintBase();
  if(!base.length) return Array(cap).fill('');
  /* 单页预览仍返回一页容量；多页由 renderPrint 分页 */
  const out=[];
  for(let i=0;i<cap;i++) out.push(base[i % base.length]);
  return out;
}
function escCell(s){
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function actionLabel(p){
  const ids=p.actionTypes||[];
  if(!ids.length) return shortOf(p.primaryCode)||'';
  return ids.map(id=>{ const a=DATA.actions.find(x=>x.id===id); return a?a.name:id; }).join(' · ');
}
function fmtDate(iso){
  if(!iso) return '';
  const m=String(iso).match(/^(\\d{4})-(\\d{2})-(\\d{2})/);
  return m? (m[1]+'/'+m[2]+'/'+m[3]) : iso;
}
function renderCell(layoutId, code, p, styleMode, cellOpts){
  const n=byCode[code]||{code,name:code||''};
  const c=colorOf(code||'Z0');
  const mono=styleMode==='mono';
  const invert=styleMode==='invert';
  const wash=styleMode==='wash';
  const solid=styleMode==='solid';
  const tall=!!(cellOpts&&cellOpts.tall);
  const vAlign=(cellOpts&&cellOpts.vAlign)||state.vAlign||'center';
  const hex=mono?'#000':(c.hex||'#000');
  /* 打印：白底+色条 / 代表色满铺 / 浅色铺底 / 黑底 / 纯黑白 */
  const bg=solid?(c.hex||'#000'):(invert?'#000':(wash?(c.soft||'#f5f5f7'):'#fff'));
  const fg=solid?(c.on||'#fff'):(invert?'#fff':'#000');
  const showBar=!mono && !wash && code && layoutId!=='sign_dir' && layoutId!=='sign_service' && layoutId!=='sign_room' && layoutId!=='specimen_label' && layoutId!=='poster_text';
  const cat=catalogOfCode(code)||p.catalog;
  let inner='';
  let extraClass='';
  if(tall) extraClass+=' is-tall';
  if(vAlign==='top') extraClass+=' valign-top';
  if(layoutId==='sign_room'){
    const room=roomDisplay() || '103室';
    inner='<div class="sign-inner">'
      +'<div class="c-huge" style="color:'+fg+'">'+escCell(room)+'</div>'
      +'<div class="c-func" style="color:'+fg+'">'+escCell(p.roomFunction||'会议室')+'</div>'
      +(p.occupant?'<div class="c-occ" style="color:'+fg+'">'+escCell(p.occupant)+'</div>':'')
      +(!p.roomNumber?'<div class="c-occ" style="color:'+fg+'">（示例，请填写门牌号）</div>':'')
      +'</div>'
      +(p.wayfinding?'<div class="c-corner">'+escCell(p.wayfinding)+'</div>':'');
  } else if(layoutId==='sign_dir' || layoutId==='sign_service'){
    const dests=(p.wayfindingDestinations&&p.wayfindingDestinations.length)
      ? p.wayfindingDestinations.filter(d=>d.name)
      : [{ name:p.wayfindingDest||p.title||'目的地', arrow:p.wayfindingArrow||'→', path:p.wayfindingPath||'' }];
    const nClass='dest-n'+Math.min(4, Math.max(1, dests.length));
    inner=dests.map(d=>
      '<div class="dest-line"><div class="c-dest">'+escCell(d.name)+'</div><div class="c-arrow">'+escCell(d.arrow||'→')+'</div></div>'
      +(d.path?'<div class="c-path">'+escCell(d.path)+'</div>':'')
    ).join('')
      +(p.wayfinding?'<div class="c-corner">'+escCell(p.wayfinding)+'</div>':'');
    return '<div class="cell layout-'+layoutId+' '+nClass+'" style="background:#fff;color:#000">'+inner+'</div>';
  } else if(layoutId==='meeting_tent'){
    inner='<div class="c-huge" style="color:'+fg+'">'+escCell(p.occupant||p.title||'姓名')+'</div>'
      +'<div class="c-small" style="color:'+fg+'">'+escCell(p.roomNumber? roomDisplay() : '')+'</div>';
  } else if(layoutId==='shelf_loc'){
    const edge=shelfEdgeDisplay();
    const cellDdc=ddcOf(code);
    const ddcText=cellDdc? ('DDC '+cellDdc) : (shelfDdc()||'');
    const nameBit=(n.code||n.name)? ((n.code? n.code+' ':'')+(n.name||'')) : '';
    extraClass=(invert?' inv':'')+(solid?' solid':'')+(wash?' wash':'')+(tall?' is-tall':'')+(vAlign==='top'?' valign-top':'');
    /* 排架大字优先；颜色跟样式走（满铺时勿被白底盖掉） */
    inner='<div class="c-loc" style="color:'+fg+'">'+escCell(edge||'—')+'</div>'
      +(ddcText?'<div class="c-ddc" style="color:'+fg+'">'+escCell(ddcText)+'</div>':'')
      +(nameBit
        ? ('<div class="tag-mini" style="color:'+fg+'">'
          +(!mono && !solid?'<span class="dot" style="background:'+hex+'"></span>':'')
          +'<span style="color:'+fg+'">'+escCell(nameBit)+'</span></div>')
        : '')
      +barcodeHtml(p.assetId||edge, fg, { hideText:true, forceBarcode:true });
  } else if(layoutId==='poster_text'){
    const fg=($('posterFg')&&$('posterFg').value)||'#000';
    const bg=($('posterBg')&&$('posterBg').value)||'#fff';
    const accent=($('posterAccent')&&$('posterAccent').value)||'#000';
    const align=($('posterAlign')&&$('posterAlign').value)||'center';
    const pad=($('posterPad')&&$('posterPad').value)||'20';
    const fs=($('posterFontMm')&&$('posterFontMm').value)||'28';
    const ss=($('posterSubMm')&&$('posterSubMm').value)||'8';
    const main=($('posterText')&&$('posterText').value.trim())||p.title||'大版文字';
    const sub=($('posterSub')&&$('posterSub').value.trim())||'';
    return '<div class="cell layout-poster_text" style="background:'+bg+';color:'+fg+';padding:'+pad+'mm;text-align:'+align+';justify-content:center">'
      +'<div class="sw" style="background:'+accent+';width:4mm"></div>'
      +'<div style="font-size:'+fs+'mm;font-weight:800;line-height:1.15;white-space:pre-wrap;letter-spacing:-.02em">'+escCell(main)+'</div>'
      +(sub?'<div style="font-size:'+ss+'mm;margin-top:4mm;line-height:1.4;font-weight:500;opacity:.9;white-space:pre-wrap">'+escCell(sub)+'</div>':'')
      +'</div>';
  } else if(layoutId==='book_label'){
    const showLoc=!!(p.bookOpts&&p.bookOpts.location);
    const showAid=!!(p.bookOpts&&p.bookOpts.assetId) && p.assetId;
    const showDdc=!!(p.bookOpts&&p.bookOpts.ddc);
    const cellDdc=showDdc? (ddcOf(code)||(cat&&cat.ddc)||'') : '';
    const scanVal=barcodeValue(p, code) || code || '';
    /* 细长书脊：竖排文字 + 大号字 + 二维码（失败则竖条码） */
    const bookQr=scanCodeHtml(scanVal, fg, { sizeMm: tall?12:6.5, tall:tall });
    inner='<div class="book-main">'
      +'<div class="c-code" style="color:'+fg+'">'+escCell(n.code||'')+'</div>'
      +'<div class="c-name" style="color:'+fg+'">'+escCell(n.name||'')+'</div>'
      +(cellDdc?'<div class="c-tiny" style="color:'+fg+'">DDC '+escCell(cellDdc)+'</div>':'')
      +(showLoc?'<div class="c-tiny" style="color:'+fg+'">'+escCell(p.locationEdge||shelfEdgeDisplay())+'</div>':'')
      +(showAid?'<div class="c-tiny" style="color:'+fg+'">'+escCell(p.assetId)+'</div>':'')
      +'</div>'
      +bookQr;
  } else if(layoutId==='manual_card'){
    const mj=cat? cat.majorCode+' / '+(cat.minorCode||'—'): (n.code||'');
    inner='<div class="c-code" style="color:'+fg+'">'+escCell(mj)+'</div>'
      +'<div class="c-name" style="color:'+fg+'">'+escCell(cat?cat.name:n.name)+'</div>'
      +'<div class="c-meta" style="color:'+fg+'">范围 '+escCell((cat&&cat.scope)||'')+'</div>'
      +'<div class="c-meta" style="color:'+fg+'">DDC '+escCell((cat&&cat.ddc)||'')+'</div>'
      +(p.location?'<div class="c-meta" style="color:'+fg+'">'+escCell(p.location)+'</div>':'');
  } else if(layoutId==='specimen_label'){
    const sp=p.specimen||{};
    const speciesZh=sp.chineseSpecies||'';
    const speciesLa=sp.latinSpecies||'';
    const speciesHead=speciesZh||speciesLa||sp.commonName||'标本签';
    const thFg=fg;
    const rows=[
      ['采集号 No', sp.collectorNo],
      ['采集人 Collector', sp.collector],
      ['采集日期 Date', fmtDate(sp.collectDate)],
      ['地区/年月 Region', [sp.collectRegion, sp.collectYearMonth].filter(Boolean).join(' · ')],
      ['经纬度 Coordinates', sp.coordinates],
      ['通用名 Common Name', sp.commonName],
      ['海拔 Altitude', sp.altitude],
      ['习性 Habit', sp.habitLabel||(sp.habits||[]).join('、')||habitLabel(sp.habit)],
      ['科号 Family No.', sp.familyNumber],
      ['科中文名 Chinese Family', sp.chineseFamily],
      ['种中文名 Chinese Species', speciesZh],
      ['种拉丁名 Latin Species', speciesLa],
      ['界 Kingdom', [sp.kingdomZh, sp.kingdomLa||sp.kingdom].filter(Boolean).join(' ')],
      ['门 Phylum', sp.phylum],
      ['纲 Class', sp.className],
      ['目 Order', sp.order],
      ['科 Family', sp.family],
      ['属 Genus', sp.genus],
      ['种 Species', speciesLa||speciesZh||''],
      ['鉴定人 Identified', sp.identifier],
      ['鉴定日期 Date', fmtDate(sp.identifyDate)],
      ['生境 Habitat', sp.habitat||(sp.habitats||[]).join('、')],
      ['地域 Locality', sp.locality],
      ['笔记 Notes', sp.notes],
    ];
    (DATA.morphParts||[]).forEach(m=>{
      if((sp.morphParts||[]).indexOf(m.id)>=0) rows.push([m.name, '✓']);
    });
    const printRows=rows.filter(r=>r[1]);
    const bc=barcodeHtml(sp.collectorNo||'', fg, { hideText: !!sp.collectorNo, forceBarcode:true });
    const headClass=(!speciesZh && speciesLa) ? ' spec-head c-latin' : 'spec-head';
    extraClass=(invert?' inv':'')+(solid?' solid':'')+(wash?' wash':'')+(tall?' is-tall':'')+(vAlign==='top'?' valign-top':'');
    inner='<div class="'+headClass+'" style="color:'+fg+'">'+escCell(speciesHead)+'</div>'
      +(speciesZh && speciesLa ? '<div class="c-latin spec-lat-head" style="color:'+fg+'">'+escCell(speciesLa)+'</div>' : '')
      +'<table class="spec-print" style="color:'+fg+'"><tbody>'
      +printRows.map(r=>'<tr><th style="color:'+thFg+'">'+escCell(r[0])+'</th><td style="color:'+fg+'">'+escCell(r[1])+'</td></tr>').join('')
      +'</tbody></table>'
      +bc;
  } else if(layoutId==='course_cover'){
    inner='<div class="c-huge" style="color:'+fg+'">'+escCell(p.title||n.name)+'</div>'
      +'<div class="c-meta" style="color:'+fg+'">'+escCell(p.assetId)+'</div>'
      +(code?'<div class="c-code" style="color:'+fg+'">'+escCell(n.code+' '+n.name)+'</div>':'');
  } else if(layoutId==='generic_chip'){
    const hexStr=String((mono?'#000000':(c.hex||'#000000'))).toUpperCase();
    const rgbStr=mono?'0 0 0':rgbText(c);
    const scanVal=barcodeValue(p, code) || code || '';
    inner='<div class="chip-main">'
      +'<div class="c-code" style="color:'+fg+'">'+escCell(n.code||'—')+'</div>'
      +'<div class="c-name" style="color:'+fg+'">'+escCell(n.name||'')+'</div>'
      +'<div class="c-meta" style="color:'+fg+'">'+escCell(hexStr)+(rgbStr?' · RGB '+escCell(rgbStr):'')+'</div>'
      +'</div>'
      +scanCodeHtml(scanVal, fg, { sizeMm:7 });
  } else {
    const meta=[];
    if(p.locationEdge||p.location) meta.push(p.locationEdge||p.location);
    if(p.wayfinding) meta.push(p.wayfinding);
    if(p.assetId) meta.push(p.assetId);
    const nameText=n.name||'';
    inner='<div class="c-code" style="color:'+fg+'">'+escCell(n.code||'—')+'</div>'
      +(nameText?'<div class="c-name" style="color:'+fg+'">'+escCell(nameText)+'</div>':'')
      +(meta.length?'<div class="c-meta" style="color:'+fg+'">'+escCell(meta.join(' · '))+'</div>':'')
      +(showBar ? '<div class="tag-mini"><span class="dot" style="background:'+hex+'"></span><span style="color:'+fg+'">学科色</span></div>' : '')
      +'<div class="c-brand" style="color:'+fg+'">Qigou Atlas</div>';
  }
  if(solid && extraClass.indexOf('solid')<0) extraClass+=' solid';
  if(wash && extraClass.indexOf('wash')<0) extraClass+=' wash';
  if(invert && extraClass.indexOf('inv')<0) extraClass+=' inv';
  const barColor=solid?'#fff':hex;
  return '<div class="cell layout-'+layoutId+extraClass+'" style="background:'+bg+';color:'+fg+'">'
    +(showBar?'<div class="sw" style="background:'+barColor+'"></div>':'')
    +inner+'</div>';
}
function fitSheetMetrics(sheet) {
  const pageSizes = { A4:[210,297], A3:[297,420], A2:[420,594], A1:[594,841], A0:[841,1189] };
  const pageKey = sheet.page || 'A4';
  let pageW = 210, pageH = 297;
  if (pageSizes[pageKey]) { pageW = pageSizes[pageKey][0]; pageH = pageSizes[pageKey][1]; }
  else if (sheet.page === 'roll') {
    const cols = sheet.cols || 1, rows = sheet.rows || 1;
    let gx = Number(sheet.gapX) || 0, gy = Number(sheet.gapY) || 0;
    let cellW = Number(sheet.cellW) || 100, cellH = Number(sheet.cellH) || 50;
    return { pageW: cellW, pageH: (cellH + gy) * Math.max(rows, 1), mx: 0, my: 0, gx, gy, cellW, cellH, cols, rows, pageKey:'roll' };
  }
  const cols = sheet.cols || 1, rows = sheet.rows || 1;
  let mx = Number(sheet.marginX) || 0, my = Number(sheet.marginY) || 0;
  let gx = Number(sheet.gapX) || 0, gy = Number(sheet.gapY) || 0;
  let cellW = Number(sheet.cellW) || pageW / cols;
  let cellH = Number(sheet.cellH) || pageH / rows;
  /* 大版：单元格即纸面，不强行压到 A4 */
  if (['A0','A1','A2','A3'].indexOf(pageKey)>=0) {
    return { pageW, pageH, mx: 0, my: 0, gx: 0, gy: 0, cellW: pageW, cellH: pageH, cols: 1, rows: 1, scale: 1, pageKey };
  }
  const needW = cols * cellW + Math.max(0, cols - 1) * gx + 2 * mx;
  const needH = rows * cellH + Math.max(0, rows - 1) * gy + 2 * my;
  const scale = Math.min(1, pageW / needW, pageH / needH);
  if (scale < 0.999) {
    cellW = Math.round(cellW * scale * 1000) / 1000;
    cellH = Math.round(cellH * scale * 1000) / 1000;
    gx = Math.round(gx * scale * 1000) / 1000;
    gy = Math.round(gy * scale * 1000) / 1000;
    mx = Math.round(mx * scale * 1000) / 1000;
    my = Math.round(my * scale * 1000) / 1000;
  }
  const usedW = cols * cellW + Math.max(0, cols - 1) * gx;
  const usedH = rows * cellH + Math.max(0, rows - 1) * gy;
  mx = Math.max(0, Math.round(((pageW - usedW) / 2) * 1000) / 1000);
  my = Math.max(0, Math.round(((pageH - usedH) / 2) * 1000) / 1000);
  return { pageW, pageH, mx, my, gx, gy, cellW, cellH, cols, rows, scale, pageKey };
}
function applySheetLayout(el, fit, density){
  el.className='sheet density-'+density;
  el.style.width=fit.pageW+'mm';
  el.style.height=fit.pageH+'mm';
  el.style.padding= fit.my+'mm '+fit.mx+'mm';
  el.style.boxSizing='border-box';
  el.style.display='grid';
  el.style.gridTemplateColumns='repeat('+fit.cols+', '+fit.cellW+'mm)';
  el.style.gridTemplateRows='repeat('+fit.rows+', '+fit.cellH+'mm)';
  el.style.columnGap=fit.gx+'mm';
  el.style.rowGap=fit.gy+'mm';
  el.style.overflow='hidden';
  el.style.marginBottom='8px';
}
function renderPrint(){
  if($('sheetId') && $('sheetId').value) state.sheetId=$('sheetId').value;
  if($('printCopies') && $('printCopies').value) state.printCopies=Number($('printCopies').value)||1;
  const sheet=DATA.sheets.find(s=>s.id===state.sheetId)||DATA.sheets[0];
  const layout=DATA.layouts.find(l=>l.id===state.layoutId)||DATA.layouts[0];
  const fit=fitSheetMetrics(sheet);
  const perPage=fit.cols*fit.rows;
  const base=codesForPrintBase();
  const copies=printCopiesN();
  const multi = ['selected','family','domain','all'].indexOf(state.fillMode)>=0;
  let pages=[];
  let total=0;
  if(multi){
    const list=expandPrintCopies(base.filter(Boolean));
    const src=list.length? list : [''];
    total=src.filter(Boolean).length;
    for(let i=0;i<src.length;i+=perPage){
      const chunk=src.slice(i, i+perPage);
      while(chunk.length<perPage) chunk.push('');
      pages.push(chunk);
    }
  } else {
    /* 铺满：同一内容打 N 页（1–30） */
    const seed=base[0]||'';
    total=perPage*copies;
    for(let p=0;p<copies;p++) pages.push(Array(perPage).fill(seed));
  }
  if(!pages.length) pages=[Array(perPage).fill('')];
  const copyNote=copies>1? (' · 每签 '+copies+(multi?' 份':' 页')) : '';
  $('sheetHint').textContent=(layout?layout.name:'')+' · '+sheet.name+' · 单元 '+fit.cellW+'×'+fit.cellH+' mm · 一页 '+perPage+' 枚 · 共 '+(total||perPage)+' 枚 / '+pages.length+' 页'+copyNote+(fit.pageKey?(' · 纸面 '+fit.pageKey):'');
  if($('fitHint')){
    $('fitHint').textContent = pages.length>1
      ? ('将打印 '+pages.length+' 页（共 '+(total||0)+' 枚'+(copies>1?(multi?'，每签 '+copies+' 份':'，同内容 '+copies+' 页'):'')+'）；请用实际大小 100% · 无边距')
      : (fit.pageKey && fit.pageKey!=='A4' && fit.pageKey!=='roll'
        ? ('大版预览 '+fit.pageW+'×'+fit.pageH+' mm：打印时选「'+fit.pageKey+'」纸张；缩放 100%。')
        : ('打印将输出 '+perPage+' 枚/页 · 请用实际大小 100% · 无边距'));
  }
  let pageStyle=$('dynPageStyle');
  if(!pageStyle){ pageStyle=document.createElement('style'); pageStyle.id='dynPageStyle'; document.head.appendChild(pageStyle); }
  const pageSize = (fit.pageKey && fit.pageKey!=='roll') ? fit.pageKey : 'A4';
  pageStyle.textContent=[
    '@media print{',
    '@page{size:'+pageSize+' portrait;margin:0}',
    'html,body,#printRoot,.sheet-wrap{width:'+fit.pageW+'mm!important}',
    '.sheet{width:'+fit.pageW+'mm!important;height:'+fit.pageH+'mm!important;transform:none!important;margin:0!important}',
    '}',
  ].join('');
  const root=$('printRoot');
  const density=sheet.density||'medium';
  const p=pack();
  const styleMode = (density==='sign' || density==='poster')
    ? (state.printStyle==='invert' ? 'invert' : (density==='poster'?'color': 'mono'))
    : (state.printStyle||'color');
  const lid=state.layoutId||'generic_chip';
  const tall=isTallMetrics(fit, sheet);
  const cellOpts={ tall:tall, vAlign:state.vAlign||'center' };
  const screenScale = fit.pageW>220 ? Math.min(1, 720/fit.pageW) : 1;
  root.innerHTML='';
  pages.forEach((codes, pi)=>{
    const el=document.createElement('div');
    if(pi===0) el.id='printSheet';
    el.setAttribute('data-sheet', sheet.id);
    el.setAttribute('data-page', String(pi+1));
    applySheetLayout(el, fit, density);
    el.style.transformOrigin='top left';
    el.style.transform= screenScale<1 ? ('scale('+screenScale+')') : '';
    el.innerHTML=codes.map(code=>renderCell(lid, code, p, styleMode, cellOpts)).join('');
    root.appendChild(el);
  });
  if(root){
    root.style.minHeight= screenScale<1 ? ((fit.pageH*screenScale)*Math.min(pages.length,3)+24)+'px' : '';
  }
  renderPrintOne(p, styleMode, fit, sheet, cellOpts);
  renderSheetPick();
  requestAnimationFrame(()=>{
    fitAllCells(root);
    const one=$('printOneStage');
    if(one){
      const cell=one.querySelector('.cell');
      if(cell) fitCellContent(cell);
    }
  });
}
function renderPrintOne(p, styleMode, fit, sheet, cellOpts){
  const stage=$('printOneStage');
  const meta=$('printOneMeta');
  if(!stage || !fit) return;
  const lid=state.layoutId||'generic_chip';
  const opts=cellOpts||{ tall:isTallMetrics(fit, sheet), vAlign:state.vAlign||'center' };
  const cellHtml=renderCell(lid, state.primary||'', p||pack(), styleMode||state.printStyle||'color', opts);
  stage.innerHTML='<div class="one-scale-wrap">'+cellHtml+'</div>';
  const wrap=stage.querySelector('.one-scale-wrap');
  const el=stage.querySelector('.cell');
  if(el && wrap){
    el.style.width=fit.cellW+'mm';
    el.style.height=fit.cellH+'mm';
    el.style.maxWidth='none';
    el.style.boxSizing='border-box';
    fitCellContent(el);
    /* 按真实 mm 比例缩放进预览框，避免窄栏把宽标签挤成竖条 */
    const applyScale=()=>{
      fitCellContent(el);
      const boxW=Math.max(160, stage.clientWidth-24);
      const boxH=Math.max(80, 320);
      const natW=fit.cellW * (96/25.4);
      const natH=fit.cellH * (96/25.4);
      const s=Math.min(1, boxW/natW, boxH/natH);
      wrap.style.width=natW+'px';
      wrap.style.height=natH+'px';
      wrap.style.position='relative';
      el.style.position='absolute';
      el.style.left='0';
      el.style.top='0';
      el.style.transformOrigin='top left';
      el.style.transform='scale('+s+')';
      wrap.style.width=(natW*s)+'px';
      wrap.style.height=(natH*s)+'px';
    };
    applyScale();
    requestAnimationFrame(applyScale);
  }
  if(meta && sheet){
    const n=fit.cols*fit.rows;
    meta.textContent='单元 '+fit.cellW+'×'+fit.cellH+' mm · 与整页格子相同 · '+sheet.name+' · 一页 '+n+' 枚';
  }
}
function renderSheetPick(){
  const box=$('sheetPick');
  if(!box) return;
  const list=sheetsForLayout(state.layoutId);
  box.innerHTML=list.map(s=>{
    const n=(s.cols||1)*(s.rows||1);
    const on=s.id===state.sheetId?' on':'';
    return '<button type="button" class="'+on.trim()+'" data-id="'+s.id+'"><b>'+escAttr(s.name)+'</b><span>'
      +(s.cellW||'?')+'×'+(s.cellH||'?')+' mm · 一页 '+n+' 枚 · '+(s.page||'A4')
      +'</span></button>';
  }).join('');
  box.querySelectorAll('button').forEach(btn=>{
    btn.onclick=()=>{
      state.sheetId=btn.getAttribute('data-id');
      if($('sheetId')) $('sheetId').value=state.sheetId;
      renderPrint();
      renderExport();
    };
  });
}
function renderSheetSelect(){
  const list=sheetsForLayout(state.layoutId);
  if(!$('sheetId')) return;
  const ids=list.map(s=>s.id);
  if(ids.indexOf(state.sheetId)<0 && list[0]) state.sheetId=list[0].id;
  $('sheetId').innerHTML=list.map(s=>{
    const n=(s.cols||1)*(s.rows||1);
    return '<option value="'+s.id+'">'+s.name+' · '+n+'枚</option>';
  }).join('');
  $('sheetId').value=state.sheetId;
}
function syncLayoutSheet(){
  const layouts=layoutsForSurfaceId(state.surfaceId);
  const s=surface();
  const def=layouts.find(l=>l.id===state.layoutId)||layouts.find(l=>l.id===s.defaultLayout)||layouts[0];
  if(def) state.layoutId=def.id;
  const lay=DATA.layouts.find(l=>l.id===state.layoutId);
  const list=sheetsForLayout(state.layoutId);
  /* 当前纸型不合法（如边签误选 A1）时回到推荐纸型 */
  if(list.length && list.every(x=>x.id!==state.sheetId)){
    state.sheetId=(lay&&lay.sheetHint && list.find(x=>x.id===lay.sheetHint))
      ? lay.sheetHint
      : list[0].id;
  } else if(lay&&lay.sheetHint && !state.sheetId){
    state.sheetId=lay.sheetHint;
  }
}
function renderLayoutSelect(){
  let layouts=layoutsForSurfaceId(state.surfaceId).slice();
  const poster=DATA.layouts.find(l=>l.id==='poster_text');
  if(poster && !layouts.find(l=>l.id==='poster_text')) layouts=layouts.concat([poster]);
  $('layoutId').innerHTML=layouts.map(l=>'<option value="'+l.id+'">'+l.name+'</option>').join('');
  if(!layouts.find(l=>l.id===state.layoutId) && layouts[0]) state.layoutId=layouts[0].id;
  $('layoutId').value=state.layoutId;
  renderSheetSelect();
  renderPrintControls();
}
function renderPrintControls(){
  const lid=state.layoutId||'';
  const needFill=layoutNeedsFill(lid) || (themeCodes().length>1 && lid==='book_label');
  const needBarcode=layoutNeedsBarcode(lid);
  if($('fillField')) $('fillField').classList.toggle('hidden', lid==='poster_text' || lid==='sign_dir' || lid==='sign_room' || lid==='sign_service' || lid==='meeting_tent');
  if($('copiesField')){
    const hideCopies=lid==='poster_text' || lid==='sign_dir' || lid==='sign_room' || lid==='sign_service' || lid==='meeting_tent';
    $('copiesField').classList.toggle('hidden', hideCopies);
    if($('printCopies')) $('printCopies').value=String(printCopiesN());
  }
  if($('valignField')){
    const sheet=DATA.sheets.find(s=>s.id===state.sheetId)||{};
    const tallGuess=sheet.density==='spine' || ((sheet.cellH||0)/(sheet.cellW||1)>=2.2);
    $('valignField').classList.toggle('hidden', !tallGuess && lid!=='book_label');
    if($('vAlign')) $('vAlign').value=state.vAlign||'center';
  }
  if($('barcodeField')) $('barcodeField').classList.toggle('hidden', !needBarcode);
  if($('posterPrintBlock')) $('posterPrintBlock').classList.toggle('hidden', lid!=='poster_text');
  /* 标本默认铺满、样式偏纯净 */
  if(lid==='specimen_label' && $('fillMode')){
    state.fillMode='repeat';
    $('fillMode').value='repeat';
  }
  if($('printBarcode')) $('printBarcode').checked=!!state.printBarcode;
}
function setMode(mode){
  state.mode=mode;
  $('modeTag').classList.toggle('hidden', mode!=='tag');
  $('modePrint').classList.toggle('hidden', mode!=='print');
  document.querySelectorAll('#modeTabs button').forEach(b=> b.classList.toggle('on', b.getAttribute('data-mode')===mode));
  if(mode==='print'){ syncLayoutSheet(); renderLayoutSelect(); renderPrint(); }
}
function boot(){
  $('system').innerHTML='<option value="">—</option>'+DATA.systems.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('');
  $('system').value=state.systemId;
  $('wfNode').innerHTML=DATA.wayfindNodes.map(n=>'<option value="'+n.id+'">'+n.name+'</option>').join('');
  $('wfSize').innerHTML=DATA.signSizes.map(n=>'<option value="'+n.id+'">'+n.name+'</option>').join('');
  $('addDestPreset').innerHTML=DATA.destinationPresets.map(d=>'<option value="'+d.name+'">'+d.name+'</option>').join('')+'<option value="">自定义空行</option>';
  $('sheetId').innerHTML=DATA.sheets.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('');
  fillOptionSelect('locZoneSel', DATA.zoneOptions, 'A');
  fillOptionSelect('wfVenueSel', DATA.venueOptions, 'EXH');
  fillOptionSelect('wfAreaSel', DATA.areaOptions, 'A');
  fillOptionSelect('wfFloorSel', DATA.floorOptions, '2F');
  bindSelectCustom('locZoneSel','locZoneCustom');
  bindSelectCustom('wfVenueSel','wfVenueCustom');
  bindSelectCustom('wfAreaSel','wfAreaCustom');
  bindSelectCustom('wfFloorSel','wfFloorCustom');
  const today=new Date();
  const iso=today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0');
  if($('collectDate')) $('collectDate').value=iso;
  renderMorph();
  syncLayoutSheet();
  renderLayoutSelect();
  renderSheetSelect();

  $('toggleMore').onclick=()=>{ state.showMore=!state.showMore; renderWorkflows(); };
  $('themeToggle').onclick=()=>{
    if(needsTheme()) return;
    state.themeExpanded=!state.themeExpanded;
    renderThemeSection();
  };
  $('system').onchange=()=>{ state.systemId=$('system').value; autoAssetId(); renderExport(); };
  $('lockAssetId').onchange=e=>{ state.lockAssetId=e.target.checked; };
  $('regenSeq').onclick=regenSeqFromTitle;
  $('assetTitle').oninput=()=>{ autoAssetId(); renderExport(); };
  $('assetId').oninput=()=>{ syncSpecimenIds(); renderExport(); if(state.mode==='print') renderPrint(); };
  if($('bookAssetId')) $('bookAssetId').oninput=()=>{
    if($('assetId')) $('assetId').value=$('bookAssetId').value;
    syncSpecimenIds();
    renderExport(); if(state.mode==='print') renderPrint();
  };
  if($('collectRegion')){
    $('collectRegion').onchange=()=>{
      const custom=$('collectRegionCustom');
      if(custom) custom.classList.toggle('hidden', $('collectRegion').value!=='__custom__');
      syncSpecimenIds(); renderExport(); if(state.mode==='print') renderPrint();
    };
  }
  if($('collectRegionCustom')) $('collectRegionCustom').oninput=()=>{ syncSpecimenIds(); renderExport(); if(state.mode==='print') renderPrint(); };
  if($('lockCollectorNo')) $('lockCollectorNo').onchange=e=>{
    state.lockCollectorNo=e.target.checked;
    if(!state.lockCollectorNo) syncSpecimenIds();
    renderExport();
  };
  if($('collectorNo')) $('collectorNo').oninput=()=>{
    state.lockCollectorNo=true;
    if($('lockCollectorNo')) $('lockCollectorNo').checked=true;
    renderExport(); if(state.mode==='print') renderPrint();
  };
  if($('habitatCustom')){
    $('habitatCustom').onkeydown=(e)=>{
      if(e.key!=='Enter') return;
      e.preventDefault();
      const t=$('habitatCustom').value.trim();
      if(!t) return;
      const cur=(($('habitatCustom').dataset.extras)||'').split('|').filter(Boolean);
      if(cur.indexOf(t)<0) cur.push(t);
      $('habitatCustom').dataset.extras=cur.join('|');
      $('habitatCustom').value='';
      renderHabitatChips(); renderExport(); if(state.mode==='print') renderPrint();
    };
  }
  if($('printBarcode')) $('printBarcode').onchange=()=>{
    state.printBarcode=$('printBarcode').checked;
    renderPrint(); renderExport();
  };
  ['locZoneSel','locCabinet','locBay','locShelf','locSlot','locZoneCustom'].forEach(id=>{
    const el=$(id); if(el) el.oninput=el.onchange=()=>{ renderLocWf(); renderExport(); };
  });
  ['wfVenueSel','wfAreaSel','wfFloorSel','wfVenueCustom','wfAreaCustom','wfFloorCustom','wfSeq'].forEach(id=>{
    const el=$(id); if(el) el.oninput=el.onchange=()=>{ renderLocWf(); renderExport(); if(state.mode==='print') renderPrint(); };
  });
  $('wfNode').onchange=$('wfSize').onchange=()=>{ renderLocWf(); renderExport(); };
  $('addDest').onclick=()=>{
    const preset=$('addDestPreset').value;
    state.destinations.push({ name:preset||'', arrow:'→', path:'' });
    renderDestList(); renderLocWf(); renderExport();
  };
  ['roomNumber','roomFunction','occupant'].forEach(id=>{ $(id).oninput=()=>{ renderExport(); if(state.mode==='print') renderPrint(); }; });
  ['collector','collectDate','coordinates','commonName','altitude',
   'familyNumber','chineseFamily','chineseSpecies','latinSpecies',
   'identifier','identifyDate','locality','specNotes'].forEach(id=>{
    const el=$(id); if(el) el.oninput=el.onchange=()=>{
      if(id==='collectDate') syncSpecimenIds();
      renderExport(); if(state.mode==='print') renderPrint();
    };
  });
  $('taxonKingdom').onchange=()=>{ state.taxon.kingdom=$('taxonKingdom').value; onTaxonChange('kingdom'); };
  $('taxonPhylum').onchange=()=>{ state.taxon.phylum=$('taxonPhylum').value; onTaxonChange('phylum'); };
  $('taxonClass').onchange=()=>{ state.taxon.classId=$('taxonClass').value; onTaxonChange('class'); };
  $('taxonOrder').onchange=()=>{ state.taxon.order=$('taxonOrder').value; onTaxonChange('order'); };
  $('taxonFamily').onchange=()=>{ state.taxon.family=$('taxonFamily').value; onTaxonChange('family'); };
  if($('taxonGenus')) $('taxonGenus').onchange=()=>{ state.taxon.genus=$('taxonGenus').value; onTaxonChange('genus'); };
  ['posterText','posterSub','posterFontMm','posterSubMm','posterAlign','posterFg','posterBg','posterAccent','posterPad'].forEach(id=>{
    const el=$(id); if(el) el.oninput=el.onchange=()=>{ renderExport(); if(state.mode==='print') renderPrint(); };
  });
  $('q').oninput=e=>{ state.keyword=e.target.value||''; renderList(); };
  if($('selAllVisible')) $('selAllVisible').onclick=()=>selectAllVisibleThemes();
  if($('selAllFamily')) $('selAllFamily').onclick=()=>selectAllFamilyThemes();
  if($('selAllDomain')) $('selAllDomain').onclick=()=>selectAllDomainThemes();
  if($('selAllAtlas')) $('selAllAtlas').onclick=()=>{
    selectAllAtlasThemes();
    if($('fillMode')){
      state.fillMode='selected';
      $('fillMode').value='selected';
    }
  };
  if($('clearThemes')) $('clearThemes').onclick=()=>{
    state.primary=''; state.secondary=[];
    autoAssetId(); render();
    toast('已清空学科');
  };
  $('expoMajor').onchange=e=>{ state.expoMajor=e.target.value||''; state.expoMinor=''; applyExpo(); };
  $('expoMinor').onchange=e=>{ state.expoMinor=e.target.value||''; applyExpo(); };
  $('maturity').onchange=e=>{ state.maturity=e.target.value||''; renderExport(); };
  $('rights').onchange=e=>{ state.rights=e.target.value||''; renderExport(); };
  $('copyJson').onclick=()=>copyText(JSON.stringify(pack(),null,2),'已复制 Atlas JSON');
  $('copyTags').onclick=()=>copyText(JSON.stringify(pack().themeTags),'已复制 themeTags');
  $('copyLabels').onclick=()=>copyText(pack().labels.join('\\n'),'已复制展示文案');
  $('toPrint').onclick=()=>setMode('print');
  $('backTag').onclick=()=>setMode('tag');
  $('clearAll').onclick=()=>{
    state.primary=''; state.secondary=[]; state.actions={}; state.maturity=''; state.rights='';
    state.expoMajor=''; state.expoMinor=''; state.morph={}; state.habits={}; state.habitats={};
    state.destinations=[{name:'洗手间',arrow:'→',path:''}];
    state.taxon={ kingdom:'', phylum:'', classId:'', order:'', family:'', genus:'' };
    state.shelfOpts={ zone:true, row:true, bay:false, shelf:true, ddc:true };
    state.bookOpts={ location:false, assetId:false, ddc:false };
    state.printBarcode=true;
    state.lockCollectorNo=false;
    if($('lockCollectorNo')) $('lockCollectorNo').checked=false;
    if($('habitatCustom')){ $('habitatCustom').value=''; $('habitatCustom').dataset.extras=''; }
    render();
  };
  $('layoutId').onchange=()=>{
    state.layoutId=$('layoutId').value;
    const lay=DATA.layouts.find(l=>l.id===state.layoutId);
    if(lay&&lay.sheetHint){ state.sheetId=lay.sheetHint; }
    if(state.layoutId==='poster_text') state.surfaceId='poster';
    renderSheetSelect();
    renderPrintControls();
    if($('sheetId')) $('sheetId').value=state.sheetId;
    renderPrint();
    renderExport();
  };
  $('sheetId').onchange=()=>{ state.sheetId=$('sheetId').value; renderPrint(); renderExport(); };
  $('fillMode').onchange=()=>{ state.fillMode=$('fillMode').value; renderPrint(); };
  if($('printCopies')) $('printCopies').onchange=()=>{
    state.printCopies=Number($('printCopies').value)||1;
    renderPrint();
  };
  if($('vAlign')) $('vAlign').onchange=()=>{
    state.vAlign=$('vAlign').value||'center';
    renderPrint();
  };
  $('printStyle').onchange=()=>{ state.printStyle=$('printStyle').value; renderPrint(); };
  $('doPrint').onclick=()=>{
    setMode('print');
    if($('sheetId') && $('sheetId').value) state.sheetId=$('sheetId').value;
    renderPrint();
    const root=$('printRoot');
    if(root){
      root.style.minHeight='';
      root.querySelectorAll('.sheet').forEach(el=>{ el.style.transform=''; });
    }
    document.body.classList.add('printing');
    setTimeout(()=>{
      fitAllCells(root);
      window.print();
      setTimeout(()=>{
        document.body.classList.remove('printing');
        renderPrint(); /* 恢复屏上缩放 */
      }, 300);
    }, 50);
  };
  document.querySelectorAll('#modeTabs button').forEach(b=> b.onclick=()=>setMode(b.getAttribute('data-mode')));

  const roots=rootsForDomain(state.domainId);
  state.rootCode=roots[0]?roots[0].code:'';
  autoAssetId();
  render();
}
boot();
</script>
</body>
</html>
`;

fs.mkdirSync(DOCS, { recursive: true });
fs.writeFileSync(OUT, html, 'utf8');
console.log('wrote', OUT, fs.statSync(OUT).size, 'bytes');
