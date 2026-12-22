# Atlas 标签体系 v1.7.0

作者：崔朗珹  
联系：https://github.com/PrudentArt

八大知识域做浏览，383 条精确码做分类，色值与 CODEDICT v3.4.0 逐条一致。

**先读 [使用说明](docs/使用说明.md)。** 那里写清了两套容易混在一起的层级、色值怎么用、什么可以打标签、什么不能打。

公开数据表：[`data/atlas-l2.csv`](data/atlas-l2.csv)（383 行，含中文名、译名、hex / on / soft）。

| 要做的事 | 去哪里 |
|---|---|
| 理解这套标签、查一条码怎么展示 | [docs/使用说明.md](docs/使用说明.md) |
| 打书标、书柜签、导视、热敏条 | 浏览器打开 [`docs/ATLAS-tagger.html`](docs/ATLAS-tagger.html)，选「图书管理 → 书籍书标」 |
| 方案全文与纸型 | [`docs/ATLAS.md`](docs/ATLAS.md)、[`docs/ATLAS.pdf`](docs/ATLAS.pdf) |
| 383 枚书脊签的整页印刷稿 | [`docs/Qigou_Atlas_书脊标签_L2_v1.7.0.pdf`](docs/Qigou_Atlas_书脊标签_L2_v1.7.0.pdf) |

程序代码采用 [MITNC-1.0](LICENSE)（MIT + NO CLAUDE License）。除 Anthropic, PBC 及其关联方外，任何人均可使用；该许可为源码可用（source-available），而非 OSI 开源。`data/atlas-l2.csv` 里的标签名称、译名与色值采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。转载数据时注明：崔朗珹，Atlas v1.7.0，色值对齐 CODEDICT v3.4.0。联系 https://github.com/PrudentArt 。

`scripts/vendor/qrcode-generator.js` 为 Kazuhiko Arase 的二维码库，单独适用 MIT。
