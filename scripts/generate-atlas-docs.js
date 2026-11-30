#!/usr/bin/env node
/**
 * 生成唯一文档产物：
 * - docs/ATLAS.md（方案 + 色表摘要）
 * - docs/ATLAS.pdf（含中文标签的色卡 + 方案，Chrome 打印）
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const {
  ATLAS_VERSION,
  ATLAS_BRAND,
  ATLAS_DOMAINS,
  ATLAS_LAYERS,
  ACTION_TYPES,
  MATURITY,
  RIGHTS,
  SURFACES,
  FORBIDDEN_PERSON_TAGS,
  QIGOU_SYSTEMS,
  INTENT_DIMENSIONS,
} = require('../miniprogram/data/atlas');
const { EXPO_MAJORS, EXPO_MINORS } = require('../miniprogram/data/expo-industry');
const { THEME_NODES } = require('../miniprogram/data/theme-taxonomy');
const { listFamilyTree, FAMILY_COLORS, cmykString, rgbString } = require('../miniprogram/data/theme-colors');
const { PRINT_SHEETS } = require('../miniprogram/data/atlas-print');
const {
  listCatalogMajors,
  CATALOG_MINORS,
  CATALOG_LEAVES,
  catalogOfCode,
} = require('./atlas-data/atlas-catalog');
const { enOfCode } = require('./atlas-data/theme-en');

const NODE_NAME = {};
THEME_NODES.forEach((n) => {
  NODE_NAME[n.code] = n.name;
});

function tagLabel(code) {
  const name = NODE_NAME[code];
  return name ? `${code} ${name}` : code;
}

const DOCS = path.join(__dirname, '..', 'docs');
const MD = path.join(DOCS, 'ATLAS.md');
const HTML = path.join(DOCS, '_atlas-print-tmp.html');
const PDF = path.join(DOCS, 'ATLAS.pdf');

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cmykTxt(c) {
  return `C${c.cmyk[0]} M${c.cmyk[1]} Y${c.cmyk[2]} K${c.cmyk[3]}`;
}

function buildMd(tree) {
  const lines = [];
  lines.push(`# Qigou Atlas｜标签与色彩最终方案 v${ATLAS_VERSION}`);
  lines.push('');
  lines.push(`> ${ATLAS_BRAND.zh}`);
  lines.push('> 依据：完整项目书 v2.1.0 §41 · 品牌与命名 · 四层标签结构 · 八大知识域 · 意图计算 · GEMS 导视规范');
  lines.push('> 代码：`atlas.js` · `atlas-print.js` · `expo-industry.js` · `theme-taxonomy.js` · `theme-colors.js`');
  lines.push('> 印刷色卡：`ATLAS.pdf` · 打标签/打印：`ATLAS-tagger.html`');
  lines.push('');
  lines.push('## 权威文件（只认这套）');
  lines.push('');
  lines.push('| 文件 | 作用 |');
  lines.push('|------|------|');
  lines.push('| **`docs/ATLAS.md`** | 最终方案说明（本文） |');
  lines.push('| **`docs/ATLAS.pdf`** | 印刷/分享用（含中文色卡） |');
  lines.push('| **`docs/ATLAS-tagger.html`** | 全场景打标签 + A4/不干胶/热敏排版打印 |');
  lines.push('| `miniprogram/data/atlas.js` | 八大域、四层、场景面、系统与意图 |');
  lines.push('| `miniprogram/data/atlas-print.js` | 打印纸型与定位/导视编码 |');
  lines.push('| `miniprogram/data/theme-taxonomy.js` | A—Z 学科树（图书馆式） |');
  lines.push('| `miniprogram/data/expo-industry.js` | 展业侧面 20/82 → 学科 themeTags |');
  lines.push('| `miniprogram/data/theme-colors.js` | 色彩 |');
  lines.push('| `scripts/atlas-data/atlas-catalog.js` | 大类/小类/精确码 DDC 对照（构建脚本） |');
  lines.push('');
  lines.push('## 一句话');
  lines.push('');
  lines.push(
    '**一套 Atlas：** 八大域导航 + A—Z 学科精确码 + 场景行动/治理 + 展业侧面映射；同一标签包可打印成书标、书柜签、导视背面签、热敏条与作品卡。不另立 X 族，主题用「农业」不用「农业展」。'
  );
  lines.push('');
  lines.push('## 编号规则');
  lines.push('');
  lines.push('| 用途 | 规则 | 例 |');
  lines.push('|------|------|-----|');
  lines.push('| 知识/主题 A—Z | `A0→A1→A11`，同父顺延 | `V21 农业科学` |');
  lines.push('| 八大域浏览 | `AT-*`，不替代精确码 | `AT-SCI` ⊇ E V |');
  lines.push('| 展业侧面 | 报告 id 不进树；映射学科码 | `6-FA/FA-26` → `V25 畜牧业` |');
  lines.push('| 书柜定位 | `区-柜-架-层(-位)` | `A区-03柜-02架-4层-015` |');
  lines.push('| 导视点位 | `场馆-区域-楼层-节点-序号` | `EXH-A-2F-D-015` |');
  lines.push('| 导视牌体 | `类型-尺寸档-版本` | `DIR-S2-V03` |');
  lines.push('');
  lines.push('## 四层结构（§41.2）');
  lines.push('');
  lines.push('| 层 | 内容 | 规则 |');
  lines.push('|----|------|------|');
  ATLAS_LAYERS.forEach((l, i) => {
    lines.push(`| L${i + 1} | ${l.name} | ${l.rule} |`);
  });
  lines.push('');
  lines.push(`**禁区：** ${FORBIDDEN_PERSON_TAGS.join('、')}`);
  lines.push('');
  lines.push('## 意图计算（§41.3）');
  lines.push('');
  lines.push('推荐不问「你是谁」，而问「你现在要完成什么」。维度：');
  lines.push('');
  INTENT_DIMENSIONS.forEach((d, i) => {
    lines.push(`${i + 1}. ${d.name}`);
  });
  lines.push('');
  lines.push('## 资产最低字段（§41.4）');
  lines.push('');
  lines.push('| 字段 | 说明 |');
  lines.push('|------|------|');
  lines.push('| Asset ID | 统一资产代码 |');
  lines.push('| Title | 资产标题 |');
  lines.push('| System | ' + QIGOU_SYSTEMS.map((s) => s.id).join(' / ') + ' |');
  lines.push('| Primary Domain / primaryCode | 八大域 + A—Z 主码 |');
  lines.push('| Secondary Tags | 辅码 ≤4 |');
  lines.push('| Action Type | 场景行动 |');
  lines.push('| Maturity / Rights | 成熟度、权利 |');
  lines.push('| Links | 关联课程、POI、Route、Mission、Work、Expo、Edition |');
  lines.push('| location / wayfinding | 书柜定位、导视点位（可选） |');
  lines.push('| expoMajor / expoMinor | 展业侧面（可选） |');
  lines.push('');
  lines.push('## 八大域 ↔ A—Z');
  lines.push('');
  lines.push('| 域 | 名称 | 字母族 |');
  lines.push('|----|------|--------|');
  ATLAS_DOMAINS.forEach((d) => {
    lines.push(`| ${d.id} | ${d.name} | ${(d.letters || []).join(' ')} |`);
  });
  lines.push('');
  lines.push('## 场景面');
  lines.push('');
  lines.push('| 场景 | Surface | kind | needsTheme | 字段要点 | 展示 |');
  lines.push('|------|---------|------|------------|----------|------|');
  Object.values(SURFACES).forEach((s) => {
    lines.push(
      `| ${s.name} | \`${s.id}\` | ${s.kind || 'label'} | ${s.needsTheme !== false ? '是' : '否'} | ${(s.fields || []).join(', ')} | ${s.labelFormat} |`
    );
  });
  lines.push('');
  lines.push('## 可打印纸型（标准尺寸）');
  lines.push('');
  lines.push('浏览器打开 `ATLAS-tagger.html` →「排版打印」。打印勾选：**实际大小 100%**、**无边距/最小边距**、**背景图形**。');
  lines.push('');
  lines.push('| 纸型 ID | 名称 | 单元 mm | 列×行 | 用途 |');
  lines.push('|--------|------|---------|-------|------|');
  PRINT_SHEETS.forEach((s) => {
    lines.push(
      `| \`${s.id}\` | ${s.name} | ${s.cellW}×${s.cellH} | ${s.cols}×${s.rows} | ${s.use || ''} |`
    );
  });
  lines.push('');
  lines.push('常用 A4 内切：2 格 210×148.5 · 4 格 105×148.5 · 6 格 105×99 · 8 格 105×74.2 · 10 格 105×58；不干胶 84 枚约 46×11.1；哑面 216 格约 20×10。');
  lines.push('');
  lines.push('## 杜威 DDC 对照');
  lines.push('');
  lines.push(
    'DDC 为图书馆对照，**不替代 A—Z 主码**。书柜签开启「DDC」后随**当前主码**切换。优先级：精确码 L2（如 E43）→ 小类 L1（如 E4）→ 大类 L0（如 E0）。'
  );
  lines.push('');
  lines.push('### 大类（L0）');
  lines.push('');
  lines.push('| 码 | 名称 | 包含范围 | 排除/交叉 | DDC | 关键词 |');
  lines.push('|----|------|----------|-----------|-----|--------|');
  listCatalogMajors().forEach((m) => {
    lines.push(
      `| ${m.code} | ${m.name} | ${m.scope || ''} | 排除：${m.exclude || ''}；交叉：${m.cross || ''} | ${m.ddc || ''} | ${(m.keywords || []).join('、')} |`
    );
  });
  lines.push('');
  lines.push('### 小类（L1）');
  lines.push('');
  lines.push('| 码 | 名称 | DDC | 关键词 |');
  lines.push('|----|------|-----|--------|');
  Object.keys(CATALOG_MINORS)
    .sort()
    .forEach((code) => {
      const m = CATALOG_MINORS[code];
      const name = NODE_NAME[code] || code;
      lines.push(`| ${code} | ${name} | ${m.ddc || ''} | ${(m.keywords || []).join('、')} |`);
    });
  lines.push('');
  lines.push(`### 精确码（L2 · 共 ${Object.keys(CATALOG_LEAVES).length} 条）`);
  lines.push('');
  lines.push('每个主题标签一条 DDC；换标签则书柜签 DDC 跟随变化。例：`E43 遗传学 / 进化论` → `576.5；576.8`。');
  lines.push('');
  lines.push('| 码 | 名称 | DDC |');
  lines.push('|----|------|-----|');
  Object.keys(CATALOG_LEAVES)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .forEach((code) => {
      const leaf = CATALOG_LEAVES[code];
      const name = NODE_NAME[code] || code;
      lines.push(`| ${code} | ${name} | ${leaf.ddc || ''} |`);
    });
  lines.push('');
  lines.push('数据源：`scripts/atlas-data/atlas-catalog.js`（`CATALOG_MAJORS` / `CATALOG_MINORS` / `CATALOG_LEAVES`）。');
  lines.push('');
  lines.push('## 打印版式优先级');
  lines.push('');
  lines.push('| 场景 | 优先版式 | 纸型 | 信息层级 |');
  lines.push('|------|----------|------|----------|');
  lines.push('| 导视 | sign_dir / sign_service | sign-dir-a4 | **多目的地**竖排：目的地 + 箭头；路径小；点位码角标 |');
  lines.push('| 会议室 | sign_room | sign-r01-a4 | 门牌号最大（103室）→ 功能名 → 使用人 |');
  lines.push('| 书柜 | shelf_loc | shelf-70x25 | 排架大字（区/架/层可开关）+ **随主码变化的 DDC** + 学科短名 |');
  lines.push('| 书标 | book_label | a4-sticker-84 | 学科码 + 短名 |');
  lines.push('| 标本 | specimen_label | a4-4 | 采集日期／俗名／习性／科种名／坐标海拔；界门纲目科属 |');
  lines.push('| 大版文字 | poster_text | poster-a0…a3 | 可调字号／颜色／对齐 |');
  lines.push('| 便签 | sticky | thermal-60x40 | 行动一句 |');
  lines.push('');
  lines.push('打标签工具（`docs/ATLAS-tagger.html`）按**用途分步**：图书管理 → 书柜签／书籍书标；导视可加多条目的地；所属系统藏在高级区自动带入。');
  lines.push('');
  lines.push('**开发者导出（日常打印不用）：** `themeTags` 为学科码数组，贴小程序活动字段；Atlas JSON 为完整资产包（定位／门牌／标本等）。');
  lines.push('');
  lines.push('## 展业面（20 大类）');
  lines.push('');
  lines.push('| 大类 | 名称 | 推荐 themeTags |');
  lines.push('|------|------|----------------|');
  EXPO_MAJORS.forEach((m) => {
    lines.push(`| ${m.id} | ${m.name} | ${(m.themeTags || []).map(tagLabel).join('、')} |`);
  });
  lines.push('');
  lines.push('### 小类映射示例');
  lines.push('');
  lines.push('| 小类 | 展业名 | 学科 themeTags |');
  lines.push('|------|--------|----------------|');
  ['FA-26', 'FA-29', 'IS-40', 'MT-59', 'TT-73', 'BM-01', 'EP-21', 'TW-76'].forEach((id) => {
    const m = EXPO_MINORS.find((x) => x.id === id);
    if (!m) return;
    lines.push(`| ${m.id} | ${m.name} | ${(m.themeTags || []).map(tagLabel).join('、')} |`);
  });
  lines.push('');
  lines.push(`全部 ${EXPO_MINORS.length} 个小类见 \`expo-industry.js\`。着色与兴趣只认 A—Z，不挂 D4。`);
  lines.push('');
  lines.push('## 色彩（族锚点）');
  lines.push('');
  lines.push('主色 = 第一个 themeTags 精确色。色卡字段：码 + 中文名 + 英文名 + HEX/RGB/CMYK + DDC + 关键词 + 排除。全量见 `ATLAS.pdf`。');
  lines.push('');
  lines.push('| 码 | 中文 | 英文 | HEX | DDC | 关键词 | 排除 |');
  lines.push('|----|------|------|-----|-----|--------|------|');
  Object.keys(FAMILY_COLORS).forEach((id) => {
    const c = FAMILY_COLORS[id];
    const code = c.code || id + '0';
    const cat = catalogOfCode(code) || {};
    const en = enOfCode(code) || '';
    const kw = (cat.keywords || []).join('、');
    lines.push(
      `| **${code}** | ${c.name} | ${en} | \`${c.hex}\` | ${cat.ddc || ''} | ${kw} | ${cat.exclude || ''} |`
    );
  });
  lines.push('');
  lines.push('## 行动 / 治理');
  lines.push('');
  lines.push('- Action：' + ACTION_TYPES.map((a) => a.name).join('、'));
  lines.push('- Maturity：' + MATURITY.map((m) => m.name).join('、'));
  lines.push('- Rights：' + RIGHTS.map((r) => r.name).join('、'));
  lines.push('');
  lines.push('## 小程序与工具');
  lines.push('');
  lines.push("- 存储：`themeTags: ['A11','T23']`（首码＝主码）；可选 `expoMajor`/`expoMinor`/`location`");
  lines.push('- API：`normalizeAtlasTags` · `themeTagsFromExpo` · `colorOfCode` · `formatShelfLocation`');
  lines.push('- 再生：`node scripts/generate-atlas-docs.js`（含 PDF）· `node scripts/generate-atlas-tagger.js`');
  lines.push('');
  return lines.join('\n');
}

function swatch(c) {
  const cat = catalogOfCode(c.code) || {};
  const en = enOfCode(c.code) || '';
  const ddc = cat.ddc || '';
  const kw = (cat.keywords || []).join('、');
  const exclude = cat.exclude || '';
  const titleLine = ddc
    ? `<div class="title" style="color:${c.hex}"><b>${esc(c.code)}</b> ${esc(c.name)} <span class="ddc-inline">${esc(ddc)}</span></div>`
    : `<div class="title" style="color:${c.hex}"><b>${esc(c.code)}</b> ${esc(c.name)}</div>`;
  return `<div class="swatch">
  <div class="chip" style="background:${c.hex}"></div>
  <div class="meta">
    ${titleLine}
    ${en ? `<div class="en">${esc(en)}</div>` : ''}
    <div class="row"><span>HEX</span><b>${esc(c.hex)}</b></div>
    <div class="row"><span>RGB</span><b>${c.rgb.join(' ')}</b></div>
    <div class="row"><span>CMYK</span><b>${c.cmyk.join(' ')}</b></div>
    ${ddc ? `<div class="row"><span>DDC</span><b>${esc(ddc)}</b></div>` : ''}
    ${kw ? `<div class="kw"><span>关键词</span>${esc(kw)}</div>` : ''}
    ${exclude ? `<div class="ex"><span>排除</span>${esc(exclude)}</div>` : ''}
    <div class="pill" style="background:${c.soft};color:${c.hex};border-color:${c.hex}">${esc(c.code)} ${esc(c.name)}</div>
  </div>
</div>`;
}

function buildHtml(tree) {
  const domainRows = ATLAS_DOMAINS.map(
    (d) =>
      `<tr><td><b>${esc(d.id)}</b></td><td>${esc(d.name)}</td><td>${esc((d.letters || []).join(' '))}</td></tr>`
  ).join('');

  const surfaceRows = Object.values(SURFACES)
    .map(
      (s) =>
        `<tr><td>${esc(s.name)}</td><td><code>${esc(s.id)}</code></td><td>${esc(s.kind || 'label')}</td><td>${s.needsTheme !== false ? '是' : '否'}</td><td>${esc(
          s.primary
        )}</td><td>${esc(s.labelFormat)}</td></tr>`
    )
    .join('');

  const expoRows = EXPO_MAJORS.map(
    (m) =>
      `<tr><td>${esc(m.id)}</td><td>${esc(m.name)}</td><td>${esc(
        (m.themeTags || []).map(tagLabel).join('、')
      )}</td></tr>`
  ).join('');

  const expoMinorSample = [
    'FA-26',
    'FA-29',
    'IS-40',
    'MT-59',
    'TT-73',
    'BM-01',
    'EP-21',
    'TW-76',
  ]
    .map((id) => EXPO_MINORS.find((x) => x.id === id))
    .filter(Boolean)
    .map(
      (m) =>
        `<tr><td>${esc(m.id)}</td><td>${esc(m.name)}</td><td>${esc(
          (m.themeTags || []).map(tagLabel).join('、')
        )}</td></tr>`
    )
    .join('');

  const ddcMajorRows = listCatalogMajors()
    .map(
      (m) =>
        `<tr><td><b>${esc(m.code)}</b></td><td>${esc(m.name)}</td><td>${esc(m.ddc || '')}</td></tr>`
    )
    .join('');

  const ddcMinorRows = Object.keys(CATALOG_MINORS)
    .sort()
    .map((code) => {
      const m = CATALOG_MINORS[code];
      return `<tr><td><b>${esc(code)}</b></td><td>${esc(NODE_NAME[code] || code)}</td><td>${esc(m.ddc || '')}</td></tr>`;
    })
    .join('');

  const ddcLeafRows = Object.keys(CATALOG_LEAVES)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((code) => {
      const leaf = CATALOG_LEAVES[code];
      return `<tr><td><b>${esc(code)}</b></td><td>${esc(NODE_NAME[code] || code)}</td><td>${esc(leaf.ddc || '')}</td></tr>`;
    })
    .join('');

  const colorSections = tree
    .map((fam) => {
      const root = fam.root;
      const branches = fam.branches
        .map((br) => {
          const kids = br.children.map((l) => swatch(l)).join('');
          return `<div class="branch">${swatch(br.color)}<div class="kids">${kids}</div></div>`;
        })
        .join('');
      return `<section class="family" style="border-top:4px solid ${root.hex}">
  <h2 style="color:${root.hex}">${esc(root.code)} ${esc(root.name)}</h2>
  ${swatch(root)}
  ${branches}
</section>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"/>
<title>Qigou Atlas 标签与色彩 v${esc(ATLAS_VERSION)}</title>
<style>
  @page { size: A4; margin: 10mm; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 12px; font-family: "PingFang SC","Songti SC","Helvetica Neue",sans-serif; color: #1d1d1f; font-size: 9.5pt; }
  h1 { font-size: 16pt; margin: 0 0 4px; }
  h2 { font-size: 12pt; margin: 16px 0 8px; }
  .sub { color: #6e6e73; font-size: 8.5pt; }
  table { width: 100%; border-collapse: collapse; margin: 6px 0 12px; font-size: 8pt; }
  th, td { border: 1px solid #d2d2d7; padding: 4px 6px; text-align: left; }
  th { background: #f5f5f7; }
  .swatch {
    display: grid; grid-template-columns: 36px 1fr; gap: 10px;
    border: 1px solid #e5e5ea; border-radius: 8px; padding: 8px; margin: 6px 0;
    break-inside: avoid;
  }
  .chip { border-radius: 6px; min-height: 72px; }
  .title { font-size: 10.5pt; font-weight: 700; margin-bottom: 2px; line-height: 1.25; }
  .title b { font-size: 12pt; margin-right: 6px; }
  .ddc-inline { font-weight: 600; color: #3a3a3c; font-size: 8.5pt; margin-left: 4px; }
  .en { font-size: 8pt; color: #6e6e73; margin-bottom: 4px; }
  .row { display: flex; justify-content: space-between; font-size: 7.5pt; }
  .row span { color: #8e8e93; }
  .kw, .ex { font-size: 7pt; margin-top: 3px; line-height: 1.35; color: #3a3a3c; }
  .kw span, .ex span { color: #8e8e93; margin-right: 4px; }
  .ex { color: #8a4b08; }
  .pill {
    display: inline-block; margin-top: 5px; padding: 3px 9px; border-radius: 999px;
    border: 1px solid; font-size: 8pt; font-weight: 600;
  }
  .kids {
    display: grid; grid-template-columns: 1fr 1fr; gap: 6px;
    margin-left: 8px; padding-left: 10px; border-left: 3px solid #eee;
  }
  .kids .swatch .chip { min-height: 56px; }
  .kids .title { font-size: 9.5pt; }
  .kids .title b { font-size: 11pt; }
  .family { margin-bottom: 12px; page-break-inside: avoid; }
  .branch { margin: 8px 0; }
  footer { margin-top: 14px; font-size: 8pt; color: #8e8e93; border-top: 1px solid #e5e5ea; padding-top: 8px; }
  @media print { .noprint { display: none !important; } body { padding: 0; } }
</style>
</head>
<body>
  <header>
    <h1>炁构 Qigou Atlas｜标签与色彩</h1>
    <div class="sub">v${esc(ATLAS_VERSION)} · ${esc(ATLAS_BRAND.tagline)} · 码 + 中/英 · HEX/RGB/CMYK · DDC · 关键词 · 排除</div>
  </header>

  <h2>方案摘要</h2>
  <p>一套 Atlas：八大域导航 + A—Z 学科精确码 + 场景面 + 展业侧面映射。书柜定位 / 导视点位 / A4 分切与不干胶见 ATLAS-tagger.html。主色取第一个 themeTags 精确色。</p>
  <table>
    <thead><tr><th>域</th><th>名称</th><th>字母族</th></tr></thead>
    <tbody>${domainRows}</tbody>
  </table>
  <table>
    <thead><tr><th>场景</th><th>Surface</th><th>kind</th><th>needsTheme</th><th>主面</th><th>展示</th></tr></thead>
    <tbody>${surfaceRows}</tbody>
  </table>
  <table>
    <thead><tr><th>展业大类</th><th>名称</th><th>学科 themeTags</th></tr></thead>
    <tbody>${expoRows}</tbody>
  </table>
  <table>
    <thead><tr><th>小类示例</th><th>展业名</th><th>学科 themeTags</th></tr></thead>
    <tbody>${expoMinorSample}</tbody>
  </table>

  <h2>杜威 DDC 对照</h2>
  <p>不替代 A—Z 主码。书柜签 DDC 随当前主码切换。优先级：L2 精确码 → L1 小类 → L0 大类。例：E43 遗传学／进化论 → 576.5；576.8。</p>
  <h3>大类 L0</h3>
  <table>
    <thead><tr><th>码</th><th>名称</th><th>DDC</th></tr></thead>
    <tbody>${ddcMajorRows}</tbody>
  </table>
  <h3>小类 L1</h3>
  <table>
    <thead><tr><th>码</th><th>名称</th><th>DDC</th></tr></thead>
    <tbody>${ddcMinorRows}</tbody>
  </table>
  <h3>精确码 L2（${Object.keys(CATALOG_LEAVES).length} 条）</h3>
  <table>
    <thead><tr><th>码</th><th>名称</th><th>DDC</th></tr></thead>
    <tbody>${ddcLeafRows}</tbody>
  </table>

  <h2>全量色卡（中/英 · 色号 · DDC · 关键词 · 排除）</h2>
  <p class="sub">例：A1 哲学与美学原理 · Principles of Philosophy &amp; Aesthetics · DDC 110–190；701 · 排除：形式逻辑→G33</p>
  ${colorSections}

  <footer>禁区：${esc(FORBIDDEN_PERSON_TAGS.join('、'))} · DDC/关键词：atlas-catalog.js · 英文：theme-en.js · 色卡：theme-colors.js</footer>
</body>
</html>`;
}

function main() {
  const tree = listFamilyTree();
  fs.mkdirSync(DOCS, { recursive: true });
  fs.writeFileSync(MD, buildMd(tree), 'utf8');
  fs.writeFileSync(HTML, buildHtml(tree), 'utf8');
  console.log('wrote', MD);

  try {
    require('./generate-atlas-tagger');
  } catch (e) {
    console.warn('tagger skipped:', e && e.message);
  }

  if (process.env.ATLAS_SKIP_CHROME === '1') {
    console.log('skip chrome; html kept at', HTML);
    return;
  }

  const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (!fs.existsSync(chrome)) {
    console.error('Chrome missing; open HTML manually:', HTML);
    return;
  }
  execFileSync(
    chrome,
    ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${PDF}`, `file://${HTML}`],
    { stdio: 'inherit', timeout: 120000 }
  );
  console.log('wrote', PDF, fs.statSync(PDF).size, 'bytes');
  // 临时 HTML 不保留，避免 docs 膨胀
  try {
    fs.unlinkSync(HTML);
  } catch (e) {
    /* ignore */
  }
}

main();
