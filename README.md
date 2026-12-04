# 炁构 Qigou Atlas 标签体系 v1.7.0

一套标签：八大域导航 + A—Z 学科精确码 + 场景行动 / 治理 + 展业侧面。同一套码可以打成书标、书柜签、导视背面签、热敏条和作品卡。

书籍书标：用浏览器打开 [`docs/ATLAS-tagger.html`](docs/ATLAS-tagger.html)，选择 **图书管理 → 书籍书标**。默认只印学科码和短名；位置、Asset ID、DDC 按需打开，纸型在「排版打印」里选。

方案说明见 [`docs/ATLAS.md`](docs/ATLAS.md)，印刷色卡见 [`docs/ATLAS.pdf`](docs/ATLAS.pdf)。

书脊标签整页印刷稿：[`docs/Qigou_Atlas_书脊标签_L2_v1.7.0.pdf`](docs/Qigou_Atlas_书脊标签_L2_v1.7.0.pdf)。A4 满版，10 列内容相同；每列 383 个二级标签，末页 23 枚。

## 目录

| 路径 | 作用 |
|------|------|
| `docs/ATLAS-tagger.html` | 打标签与排版打印（含书籍书标） |
| `docs/ATLAS.md` / `docs/ATLAS.pdf` | 方案说明与色卡 |
| `docs/Qigou_Atlas_书脊标签_L2_v1.7.0.pdf` | 书脊标签整页印刷稿 |
| `miniprogram/data/atlas.js` | 八大域、四层、场景面（`ATLAS_VERSION = 1.7.0`） |
| `miniprogram/data/theme-taxonomy.js` | A—Z 学科树 |
| `miniprogram/data/theme-colors.js` | 标签色 |
| `miniprogram/data/atlas-print.js` | 纸型与书柜 / 导视编码 |
| `miniprogram/data/expo-industry.js` | 展业 20/82 → 学科码 |
| `miniprogram/utils/theme-tags.js` | 检索、祖先展开、展示名 |
| `scripts/generate-atlas-tagger.js` | 重新生成打标签页 |
| `scripts/generate-atlas-docs.js` | 重新生成说明与 PDF |
| `scripts/atlas-data/` | DDC 对照、英文名 |
| `scripts/vendor/qrcode-generator.js` | 二维码库（Kazuhiko Arase，MIT） |

## 重新生成

```bash
node scripts/generate-atlas-tagger.js
ATLAS_SKIP_CHROME=1 node scripts/generate-atlas-docs.js
```

不设 `ATLAS_SKIP_CHROME` 时，文档脚本会调用本机 Chrome 把色卡印成 PDF。
