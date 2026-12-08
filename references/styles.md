# 「一起读懂」视觉风格库（4 套主力 + 5 套拓展）

所有风格共用同一套 HTML 类名契约与 CSS 变量体系，**换风格 = 整份替换 `cards.css`，HTML 零改动**。

## 选风格原则（告别千篇一律）

动工前按文章主题自动匹配对应主力风格，不再默认锁死同一套：

| 账号主力方向 | 推荐风格 | 视觉气质与版式特点 |
| :--- | :--- | :--- |
| 现代生活 · 压力与消费心理 | **`editorial`**（暖纸编辑） | 暖米纸底 + 炭黑 + 砖红；经典杂志双细线顶栏、直角浅杏纸卡、衬线大字点缀 |
| 精力 · 睡眠与注意力内耗 | **`sage`**（鼠尾草慢读） | 柔雾绿纸底 + 深松墨绿 + 暖陶土；柔和圆角卡片 + 胶囊眉题，松弛护眼 |
| 社交与人际心理 | **`mono`**（钴蓝孔版） | 净白纸 + 钴蓝主墨 + 赭红强调；粗顶杠与利落直角网格，现代孔版画报感 |
| 关系边界与自我保护 | **`plum`**（暮霭边界） | 暖象牙灰 + 深梅墨 + 焦糖琥珀；宋体系标题 + 清醒细线框，温柔而有力量 |

其余 5 套拓展风格按需选用：`zen`（宣纸新中式，适合哲学/慢生活）、`ink`（极简黑白，适合冷静长评）、`economist`（红顶杂志，适合强数据盘点）、`noir`（暗夜金，适合深夜独白/年度盘点）、`terminal`（终端绿，适合科技/极客跨界）。

修改本文件后运行 `node "<skill目录>/templates/_build.mjs"` 自动同步生成全部 `templates/<风格>/cards.css`。

---

## 共用基础布局、手机可读性与高颜值组件（自动前置/后置合并）

1080×1440 画布在手机端约 360px 宽显示（1/3 缩放），36px 正文 ≈ 12px。所有字号下限与共用组件均在此统一维护，依赖各主题声明的 CSS 变量 Token。

<!-- shared-css -->
```css
/* ---- 通用基础与版面骨架 ---- */
* { margin:0; padding:0; box-sizing:border-box; }
html, body { width:1080px; height:1440px; background:var(--bg); }
body { font-family:var(--sans); color:var(--ink); overflow:hidden; -webkit-font-smoothing:antialiased; }

.card {
  position:relative; width:1080px; height:1440px;
  padding:66px 74px 48px;
  display:flex; flex-direction:column;
  background:var(--bg-image, var(--bg));
}
.card > * { flex-shrink:0; }

/* 顶栏与分隔线 */
.topbar {
  display:flex; justify-content:space-between; align-items:center;
  font-size:28px; letter-spacing:3px; color:var(--muted);
}
.topbar .brand { font-weight:800; color:var(--brand-color, var(--ink)); letter-spacing:4px; }
.topbar .num { font-family:var(--serif); font-size:26px; color:var(--muted); }
.rule { height:var(--rule-h, 3px); background:var(--rule-bg, var(--ink)); margin-top:16px; }

/* 眉题与标题 */
.kicker {
  font-size:26px; letter-spacing:6px; color:var(--accent); font-weight:800;
  margin-top:44px; align-self:flex-start;
}
h1.cardtitle {
  font-family:var(--title-font, var(--sans));
  font-size:56px; line-height:1.32; font-weight:800;
  color:var(--title-color, var(--ink));
  margin-top:22px; letter-spacing:1.5px;
}
.h1cover {
  font-family:var(--title-font, var(--sans));
  font-size:82px; line-height:1.24; font-weight:800;
  color:var(--title-color, var(--ink));
  margin-top:32px; letter-spacing:1px;
}
.entitle {
  font-family:var(--serif); font-style:italic; font-size:32px;
  color:var(--muted); margin-top:22px; line-height:1.45;
}

/* 正文导语与高亮 */
.lede { font-size:36px; line-height:1.62; color:var(--ink-soft); margin-top:32px; }
.lede b { color:var(--ink); font-weight:800; }
.lede .hl {
  background:linear-gradient(transparent 58%, var(--hl-bg, var(--accent-soft)) 58%);
  font-weight:800; color:var(--ink); padding:0 4px;
}

/* 大数字锚点 */
.bigstat {
  margin-top:36px; display:flex; align-items:baseline; gap:28px;
  padding:28px 32px; background:var(--surface); border:1.5px solid var(--line);
  border-radius:var(--radius, 0px);
}
.bigstat.push { margin-top:auto; margin-bottom:36px; }
.bigstat .n {
  font-family:var(--serif); font-size:152px; line-height:0.88; font-weight:bold;
  color:var(--accent); letter-spacing:-5px; flex-shrink:0;
}
.bigstat .cap { font-size:36px; color:var(--ink-soft); line-height:1.5; }
.bigstat .cap b { color:var(--ink); font-weight:800; }

/* 表格 */
table { width:100%; border-collapse:collapse; margin-top:32px; }
th {
  text-align:left; font-size:30px; letter-spacing:2px; color:var(--muted);
  font-weight:800; padding:0 6px 14px; border-bottom:3px solid var(--table-head-line, var(--ink));
}
th.r { text-align:right; }
td {
  font-size:36px; line-height:1.45; padding:18px 6px;
  border-bottom:1.5px solid var(--line); vertical-align:top; color:var(--ink);
}
td.k { font-weight:800; width:44%; }
td.k .sub, td .sub {
  display:block; font-size:32px; color:var(--muted);
  font-weight:normal; margin-top:6px; line-height:1.48;
}
td.r {
  text-align:right; font-family:var(--serif); font-weight:800; font-size:36px;
  color:var(--accent); white-space:normal; overflow-wrap:anywhere;
}

/* 拉引金句（Pull-Quote） */
.quote {
  position:relative; margin-top:40px;
  padding:32px 34px 32px 38px;
  background:var(--surface);
  border-left:7px solid var(--accent);
  border-radius:0 var(--radius, 0px) var(--radius, 0px) 0;
}
.quote .q {
  font-family:var(--quote-font, var(--sans));
  font-size:38px; line-height:1.52; font-weight:800; color:var(--ink);
}
.quote .q .hl2 { color:var(--accent-2, var(--accent)); }
.quote .who { font-size:32px; color:var(--muted); margin-top:14px; line-height:1.45; }

/* 小节标题与注脚 */
.subtitle2 {
  font-family:var(--title-font, var(--sans));
  font-size:36px; font-weight:800; margin-top:34px; letter-spacing:1px; color:var(--ink);
}
.subtitle2::before {
  content:""; display:inline-block; width:12px; height:28px;
  background:var(--accent); margin-right:14px; vertical-align:-4px;
  border-radius:var(--radius-sm, 0px);
}
.note { font-size:32px; color:var(--muted); line-height:1.55; margin-top:32px; }

/* 总结框与来源卡 */
.takeaway {
  border:2px solid var(--takeaway-border, var(--ink));
  background:var(--takeaway-bg, var(--surface));
  color:var(--takeaway-ink, var(--ink));
  padding:32px 34px; margin-top:40px;
  border-radius:var(--radius, 0px);
}
.takeaway .t {
  font-size:26px; letter-spacing:5px; color:var(--takeaway-title, var(--accent)); font-weight:800;
}
.takeaway .x { font-size:36px; line-height:1.55; margin-top:12px; color:var(--takeaway-ink, var(--ink)); }
.takeaway .x b { color:var(--takeaway-b, var(--accent)); font-weight:800; }

.sourcecard {
  border:1.5px solid var(--line); background:var(--surface);
  padding:26px 30px; margin-top:34px; border-radius:var(--radius, 0px);
}
.sourcecard .row { display:flex; font-size:32px; line-height:1.55; }
.sourcecard .lab { color:var(--muted); width:170px; flex-shrink:0; letter-spacing:2px; font-weight:700; }
.sourcecard .val { color:var(--ink); min-width:0; overflow-wrap:anywhere; }
.sourcecard .val .en { font-family:var(--serif); font-style:italic; }

/* ---- 新增高频组件 1：随文英语词卡 (.vocab) + 兼容旧版 (.expr) ---- */
.vocab {
  position:relative; overflow:hidden;
  margin-top:38px; padding:30px 32px 30px 38px;
  background:var(--accent-soft);
  border:1.5px solid var(--accent-border, var(--line));
  border-radius:var(--radius, 0px);
}
.vocab::before {
  content:""; position:absolute; left:0; top:0; bottom:0; width:7px;
  background:var(--accent);
}
.vocab .vhead { display:flex; align-items:center; justify-content:space-between; gap:16px; margin-bottom:10px; }
.vocab .vtag {
  display:inline-block; font-size:24px; font-weight:800; letter-spacing:3px;
  color:var(--accent); text-transform:uppercase;
}
.vocab .term {
  font-family:var(--serif); font-style:italic; font-weight:bold;
  font-size:40px; line-height:1.3; color:var(--ink);
}
.vocab .def { font-size:32px; line-height:1.52; color:var(--ink-soft); margin-top:10px; }
.vocab .def b { color:var(--ink); font-weight:800; }
.vocab .tip {
  font-size:32px; line-height:1.48; color:var(--muted);
  margin-top:12px; padding-top:12px; border-top:1px dashed var(--line);
}

.expr {
  margin-top:28px; border-top:1.5px solid var(--line); padding-top:18px;
  font-size:32px; line-height:1.5; color:var(--ink-soft);
}
.expr .tag { font-weight:800; color:var(--accent); }
.expr .en { font-family:var(--serif); font-style:italic; font-weight:bold; color:var(--ink); }

/* ---- 新增高频组件 2：机制链 / 步骤流 (.steps) ---- */
.steps { margin-top:36px; display:flex; flex-direction:column; gap:22px; }
.step {
  display:flex; align-items:flex-start; gap:22px;
  padding:26px 28px; background:var(--surface);
  border:1.5px solid var(--line); border-radius:var(--radius, 0px);
}
.step .num {
  width:52px; height:52px; border-radius:50%;
  background:var(--accent); color:var(--on-accent, #FFFFFF);
  font-family:var(--sans); font-size:28px; font-weight:800; line-height:1;
  display:flex; align-items:center; justify-content:center;
  flex-shrink:0; margin-top:4px;
}
.step .body { flex:1; min-width:0; }
.step .stitle { font-size:36px; line-height:1.38; font-weight:800; color:var(--ink); }
.step .sdesc { font-size:32px; line-height:1.5; color:var(--ink-soft); margin-top:6px; }

/* ---- 新增高频组件 3：误区 vs 机制双栏对照 (.compare) ---- */
.compare {
  margin-top:38px; display:grid; grid-template-columns:1fr 1fr; gap:24px;
}
.cmp-col {
  padding:34px 30px; border-radius:var(--radius, 0px);
  border:1.5px solid var(--line); display:flex; flex-direction:column; gap:18px;
}
.cmp-col.myth { background:var(--surface); }
.cmp-col.fact {
  background:var(--accent-soft);
  border-color:var(--accent-border, var(--accent));
  border-top:6px solid var(--accent);
}
.cmp-col .clabel {
  font-size:26px; letter-spacing:4px; font-weight:800; color:var(--muted);
}
.cmp-col.fact .clabel { color:var(--accent); }
.cmp-col .chead { font-size:36px; line-height:1.38; font-weight:800; color:var(--ink); }
.cmp-col .cbody { font-size:32px; line-height:1.52; color:var(--ink-soft); }

/* ---- 互动提问卡 (.ask) ---- */
.ask {
  margin-top:38px; padding:28px 30px;
  background:var(--surface);
  border-left:7px solid var(--accent-2, var(--accent));
  border-radius:0 var(--radius, 0px) var(--radius, 0px) 0;
  font-size:36px; line-height:1.54; font-weight:800; color:var(--ink);
}
.ask .tag {
  display:block; font-size:26px; letter-spacing:5px; font-weight:800;
  color:var(--accent-2, var(--accent)); margin-bottom:10px;
}

/* ---- 4 种高颜值封面构图组件 ---- */
/* 封面 1：概念钩子型 (.hookcard) */
.hookcard {
  position:relative; overflow:hidden;
  margin-top:auto; margin-bottom:44px;
  padding:38px 40px 38px 44px; background:var(--surface);
  border:2px solid var(--line);
  border-radius:var(--radius, 0px);
  box-shadow:var(--shadow, none);
}
.hookcard::before {
  content:""; position:absolute; left:0; top:0; bottom:0; width:9px;
  background:var(--accent);
}
.hookcard .en-pill {
  display:inline-block; padding:8px 20px; margin-bottom:20px;
  background:var(--accent-soft); color:var(--accent);
  font-family:var(--serif); font-style:italic; font-weight:bold; font-size:32px;
  border-radius:var(--pill-radius, 4px);
}
.hookcard .htext { font-size:40px; line-height:1.45; font-weight:800; color:var(--ink); }
.hookcard .hsub { font-size:32px; line-height:1.52; color:var(--ink-soft); margin-top:14px; }

/* 封面 2：误区反差型 (.splitcard) */
.splitcard {
  margin-top:auto; margin-bottom:44px;
  display:flex; flex-direction:column; gap:20px;
}
.splitcard .sbox {
  position:relative; overflow:hidden;
  padding:32px 36px; border-radius:var(--radius, 0px); border:1.5px solid var(--line);
}
.splitcard .sbox.before { background:var(--surface); }
.splitcard .sbox.after {
  background:var(--accent-soft); border-color:var(--accent-border, var(--accent));
  padding-left:42px;
}
.splitcard .sbox.after::before {
  content:""; position:absolute; left:0; top:0; bottom:0; width:9px;
  background:var(--accent);
}
.splitcard .stag { font-size:26px; letter-spacing:4px; font-weight:800; color:var(--muted); margin-bottom:10px; }
.splitcard .sbox.after .stag { color:var(--accent); }
.splitcard .sval { font-size:40px; line-height:1.42; font-weight:800; color:var(--ink); }

/* 封面 3：上下色块海报型 (.card.cover-poster + .posterband) */
.posterband {
  margin-top:auto; margin-bottom:44px;
  padding:46px 46px;
  background:var(--poster-bg, var(--accent));
  color:var(--poster-ink, #FFFFFF);
  border-radius:var(--radius, 0px);
}
.posterband .ptag {
  display:inline-block; font-family:var(--serif); font-style:italic;
  font-size:32px; font-weight:bold; color:var(--poster-accent, #FFD9C2);
  margin-bottom:16px; letter-spacing:1px;
}
.posterband .ptext { font-size:42px; line-height:1.42; font-weight:800; color:var(--poster-ink, #FFFFFF); }
.posterband .psub { font-size:32px; line-height:1.52; color:var(--poster-sub, rgba(255,255,255,.86)); margin-top:16px; }

/* 封面 4：原创「口袋书脊」满版封面 (.card.cover-bold) —— 「一起读懂」专属品牌标识 */
.card.cover-bold {
  padding:0; flex-direction:row; overflow:hidden;
  background:var(--bold-bg, var(--poster-bg, #1849B8));
  background-image:radial-gradient(120% 80% at 95% 5%, rgba(255,255,255,0.10) 0%, transparent 58%);
}
.spine {
  width:92px; flex-shrink:0;
  background:var(--bold-pop, #F3D99B);
  color:var(--bold-pop-ink, #171B24);
  display:flex; flex-direction:column; justify-content:space-between; align-items:center;
  padding:56px 0 46px;
  border-right:1.5px solid rgba(0,0,0,0.08);
}
.spine .brand {
  writing-mode:vertical-rl; text-orientation:upright;
  font-size:32px; font-weight:900; letter-spacing:14px;
  color:var(--bold-pop-ink, #171B24);
}
.spine .spine-line {
  width:2px; flex:1; max-height:420px; margin:34px 0;
  background:currentColor; opacity:0.22;
}
.spine .spine-tag {
  writing-mode:vertical-rl;
  font-family:var(--serif); font-style:italic; font-weight:bold;
  font-size:24px; letter-spacing:3px; opacity:0.78;
}
.book-face {
  position:relative; flex:1; min-width:0;
  padding:58px 68px 46px 66px;
  display:flex; flex-direction:column;
  overflow:hidden;
}
.book-watermark {
  position:absolute; right:20px; top:120px;
  font-family:var(--serif); font-style:italic; font-weight:bold;
  font-size:210px; line-height:0.88; letter-spacing:-6px;
  color:var(--bold-ink, #FFFFFF); opacity:0.075;
  pointer-events:none; user-select:none; white-space:nowrap;
}
.book-top {
  position:relative; z-index:1;
  display:flex; justify-content:space-between; align-items:center;
  padding-bottom:20px;
  border-bottom:1.5px solid rgba(255,255,255,0.26);
  color:var(--bold-ink, #FFFFFF);
}
.book-cat {
  font-size:26px; font-weight:800; letter-spacing:5px;
  display:inline-flex; align-items:center; gap:12px;
}
.book-cat::before {
  content:""; display:inline-block; width:12px; height:12px;
  background:var(--bold-pop, #F3D99B); transform:rotate(45deg);
}
.book-subbrand {
  font-family:var(--serif); font-style:italic; font-size:24px;
  letter-spacing:2px; opacity:0.78;
}
.book-hero {
  position:relative; z-index:1;
  margin-top:68px;
}
.card.cover-bold .h1cover {
  color:var(--bold-ink, #FFFFFF);
  font-size:80px; line-height:1.25; font-weight:800;
  margin-top:0; letter-spacing:1.5px;
}
.book-card {
  position:relative; z-index:1;
  margin-top:auto; margin-bottom:46px;
  background:var(--bg, #FAF8F4);
  color:var(--ink, #1A1A1A);
  padding:36px 38px 34px;
  border-radius:var(--radius, 6px);
  box-shadow:0 22px 48px rgba(0, 0, 0, 0.24);
  overflow:hidden;
}
.book-card::before {
  content:""; position:absolute; top:0; left:0; right:0; height:8px;
  background:var(--bold-pop, #F3D99B);
}
.book-card .bhook {
  font-size:38px; line-height:1.48; font-weight:800; color:var(--ink, #1A1A1A);
}
.book-card .bword {
  margin-top:22px; padding-top:20px;
  border-top:1.5px dashed var(--line, #DCD5C7);
  display:flex; flex-direction:column; gap:6px;
}
.book-card .bword-label {
  font-size:22px; font-weight:800; letter-spacing:4px; color:var(--muted, #70685D);
}
.book-card .bword-en {
  font-family:var(--serif); font-style:italic; font-weight:bold;
  font-size:36px; line-height:1.3; color:var(--accent, #1E46B3);
}
.card.cover-bold .footer {
  position:relative; z-index:1;
  margin-top:0; border-top:1.5px solid rgba(255,255,255,0.24);
  padding-top:22px;
  color:rgba(255,255,255,0.86); font-size:28px;
}
.card.cover-bold .footer .pg { color:rgba(255,255,255,0.88); }
.card.cover-bold .footer .pg b { color:var(--bold-pop, #F3D99B); }

/* 封面锚点沉底：防止与 .footer 均分垂直空间导致悬空 */
.hookcard + .footer,
.splitcard + .footer,
.posterband + .footer,
.bigstat.push + .footer { margin-top:0; }

/* 页脚 */
.footer {
  margin-top:auto; border-top:1.5px solid var(--line); padding-top:20px;
  display:flex; justify-content:space-between; align-items:baseline;
  font-size:28px; line-height:1.45; color:var(--muted); letter-spacing:0.5px;
}
.footer .pg {
  font-family:var(--serif); font-size:28px; color:var(--ink);
  letter-spacing:2px; white-space:nowrap; margin-left:16px;
}
.footer .pg b { color:var(--accent); }
```

---

## 1. editorial 暖纸编辑（主力 · 现代生活/压力与消费心理）

暖米纸底 + 炭黑 + 砖红 + 浅杏纸卡。经典杂志双细线顶栏与直角微阴影，稳重、有温度、耐读。

<!-- theme: editorial -->
```css
:root {
  --bg: #F7F3EB;
  --bg-image: radial-gradient(120% 70% at 100% 0%, #FDFBF6 0%, #F7F3EB 65%);
  --surface: #FFFDF8;
  --ink: #1C1917;
  --ink-soft: #3D3833;
  --muted: #70685D;
  --accent: #B83B2A;
  --accent-2: #B83B2A;
  --accent-soft: #F9EDE9;
  --accent-border: #E5C2B8;
  --hl-bg: #F3D5C5;
  --line: #DFD7C8;
  --on-accent: #FFFFFF;
  --radius: 4px;
  --radius-sm: 2px;
  --pill-radius: 4px;
  --shadow: 0 4px 18px rgba(28, 25, 23, 0.05);
  --serif: Georgia, "Times New Roman", serif;
  --sans: "Microsoft YaHei", "PingFang SC", sans-serif;
  --poster-bg: #231F1D;
  --poster-ink: #FAF6EF;
  --poster-accent: #E88B7A;
  --poster-sub: #DDD5C7;
  --bold-bg: #A93829;
  --bold-pop: #F3DEC0;
  --bold-ink: #FFFDF8;
  --bold-pop-ink: #231B17;
}
.rule { height:6px; background:transparent; border-top:3px solid #1C1917; border-bottom:1px solid #C8BEB0; }
.kicker { letter-spacing:8px; }
```

---

## 2. sage 鼠尾草慢读（主力 · 精力、睡眠与注意力内耗）

淡雾绿纸底 + 深松墨绿 + 暖陶土点缀。柔和圆角容器 + 胶囊眉题，护眼松弛、极契合睡前慢读与自我松绑。

<!-- theme: sage -->
```css
:root {
  --bg: #F2F6F2;
  --bg-image: radial-gradient(110% 80% at 0% 0%, #F9FBF8 0%, #EEF3EE 70%);
  --surface: #FAFCFA;
  --ink: #1E332A;
  --ink-soft: #364F44;
  --muted: #5A7266;
  --accent: #265947;
  --accent-2: #C2673E;
  --accent-soft: #E5F0EA;
  --accent-border: #BED6C9;
  --hl-bg: #D5E8DD;
  --line: #CFDCD4;
  --on-accent: #FFFFFF;
  --radius: 18px;
  --radius-sm: 6px;
  --pill-radius: 999px;
  --shadow: 0 6px 22px rgba(30, 51, 42, 0.06);
  --serif: Georgia, "Times New Roman", serif;
  --sans: "Microsoft YaHei", "PingFang SC", sans-serif;
  --poster-bg: #224437;
  --poster-ink: #F5FAF6;
  --poster-accent: #F0B693;
  --poster-sub: #D4E4DA;
  --brand-color: #265947;
  --rule-h: 2px;
  --rule-bg: #C5D6CC;
  --table-head-line: #265947;
  --takeaway-border: #265947;
  --bold-bg: #1F4A3B;
  --bold-pop: #E7C39D;
  --bold-ink: #F7FBF8;
  --bold-pop-ink: #172B23;
}
.kicker {
  background: #E2EFE8; color: #224E3E;
  padding: 8px 22px; border-radius: 999px; letter-spacing: 4px;
}
.quote { border-radius: 18px; border: 1.5px solid #D1DFD6; border-left: 7px solid #C2673E; }
.ask { border-radius: 18px; border: 1.5px solid #D1DFD6; border-left: 7px solid #C2673E; }
```

---

## 3. mono 钴蓝孔版（主力 · 社交与人际心理）

净白纸 + 严格双墨（钴蓝主墨 + 赭红强调墨）。粗顶杠与利落直角网格，当代编辑画报张力十足。

<!-- theme: mono -->
```css
:root {
  --bg: #FAFAF7;
  --surface: #FFFFFF;
  --ink: #242930;
  --ink-soft: #3B414A;
  --muted: #666B72;
  --accent: #1E46B3;
  --accent-2: #C85A32;
  --accent-soft: #EEF2FC;
  --accent-border: #C2D1F2;
  --hl-bg: #FCE2D6;
  --line: #DCDEE4;
  --on-accent: #FFFFFF;
  --radius: 2px;
  --radius-sm: 2px;
  --pill-radius: 2px;
  --shadow: 0 4px 14px rgba(30, 70, 179, 0.05);
  --serif: Georgia, "Times New Roman", serif;
  --sans: "Microsoft YaHei", "PingFang SC", sans-serif;
  --title-color: #1E46B3;
  --brand-color: #1E46B3;
  --rule-h: 5px;
  --rule-bg: #1E46B3;
  --table-head-line: #1E46B3;
  --takeaway-border: #1E46B3;
  --takeaway-title: #C85A32;
  --poster-bg: #1E46B3;
  --poster-ink: #FFFFFF;
  --poster-accent: #FFD2BE;
  --poster-sub: #DCE6FF;
  --bold-bg: #1A42A8;
  --bold-pop: #F7D36A;
  --bold-ink: #FFFFFF;
  --bold-pop-ink: #14203D;
}
.kicker { color: #C85A32; letter-spacing: 8px; }
```

---

## 4. plum 暮霭边界（主力 · 关系边界与自我保护）

暖象牙淡紫灰底 + 深梅墨 + 焦糖琥珀。标题混排宋体系衬线，克制、清醒、有坚定边界感。

<!-- theme: plum -->
```css
:root {
  --bg: #F6F2F5;
  --bg-image: radial-gradient(110% 80% at 100% 0%, #FCF9FB 0%, #F4EEF3 70%);
  --surface: #FDFBFC;
  --ink: #2A1D29;
  --ink-soft: #473846;
  --muted: #705F6E;
  --accent: #5C2E57;
  --accent-2: #B66832;
  --accent-soft: #F2E9F1;
  --accent-border: #D9C3D7;
  --hl-bg: #F4DEC9;
  --line: #DED2DC;
  --on-accent: #FFFFFF;
  --radius: 10px;
  --radius-sm: 4px;
  --pill-radius: 6px;
  --shadow: 0 5px 20px rgba(42, 29, 41, 0.06);
  --serif: Georgia, "Times New Roman", serif;
  --sans: "Microsoft YaHei", "PingFang SC", sans-serif;
  --title-font: Georgia, "SimSun", "Noto Serif SC", serif;
  --quote-font: Georgia, "SimSun", "Noto Serif SC", serif;
  --brand-color: #5C2E57;
  --rule-h: 2px;
  --rule-bg: #5C2E57;
  --table-head-line: #5C2E57;
  --takeaway-border: #5C2E57;
  --takeaway-title: #B66832;
  --poster-bg: #3D213B;
  --poster-ink: #FAF5F9;
  --poster-accent: #F0BA8E;
  --poster-sub: #E4D6E2;
  --bold-bg: #452343;
  --bold-pop: #EDC294;
  --bold-ink: #FCF8FB;
  --bold-pop-ink: #261425;
}
.kicker {
  border-bottom: 2px solid #B66832; padding-bottom: 6px;
  color: #5C2E57; letter-spacing: 6px;
}
```

---

## 5. zen 新中式留白（拓展 · 哲学/慢生活/人文故事）

宣纸底 + 墨字 + 朱砂红，宋体系标题，留白宽裕。

<!-- theme: zen -->
```css
:root {
  --bg: #F5F1E8;
  --surface: #FBF8F1;
  --ink: #2E2A26;
  --ink-soft: #4A443C;
  --muted: #7C7362;
  --accent: #8C3130;
  --accent-2: #8C3130;
  --accent-soft: #F4E8E5;
  --accent-border: #DEC4BF;
  --hl-bg: #EFE0D8;
  --line: #DDD4C3;
  --on-accent: #FFFFFF;
  --radius: 4px;
  --serif: Georgia, "Times New Roman", serif;
  --sans: "Microsoft YaHei", "PingFang SC", sans-serif;
  --title-font: Georgia, "SimSun", "Noto Serif SC", serif;
  --quote-font: Georgia, "SimSun", "Noto Serif SC", serif;
  --rule-h: 1px;
  --rule-bg: #CBBFA8;
  --table-head-line: #8C3130;
  --takeaway-border: #8C3130;
  --poster-bg: #2E2A26;
  --poster-ink: #F5F1E8;
  --poster-accent: #E28B87;
  --poster-sub: #D6CFC1;
}
.card { padding:64px 80px 44px; }
.kicker { letter-spacing:10px; }
```

---

## 6. ink 极简黑白（拓展 · 冷静长评/深度访谈）

纯黑白，无彩色，仅靠字重、线框与黑白反差构建节奏。

<!-- theme: ink -->
```css
:root {
  --bg: #FFFFFF;
  --surface: #F7F7F7;
  --ink: #111111;
  --ink-soft: #333333;
  --muted: #666666;
  --accent: #111111;
  --accent-2: #111111;
  --accent-soft: #F1F1F1;
  --accent-border: #CCCCCC;
  --hl-bg: #E6E6E6;
  --line: #DCDCDC;
  --on-accent: #FFFFFF;
  --radius: 0px;
  --serif: Georgia, "Times New Roman", serif;
  --sans: "Microsoft YaHei", "PingFang SC", sans-serif;
  --rule-h: 2px;
  --rule-bg: #111111;
  --poster-bg: #111111;
  --poster-ink: #FFFFFF;
  --poster-accent: #CCCCCC;
  --poster-sub: #D8D8D8;
}
.takeaway { border:none; border-top:4px solid #111111; border-bottom:4px solid #111111; background:transparent; padding:26px 8px; }
```

---

## 7. economist 红顶杂志（拓展 · 数据盘点/现象综述）

纯白底 + 醒目红色粗顶杠 + 黑底反白结论框，新闻杂志质感。

<!-- theme: economist -->
```css
:root {
  --bg: #FFFFFF;
  --surface: #F8F8F8;
  --ink: #121212;
  --ink-soft: #383838;
  --muted: #6E6E6E;
  --accent: #E3120B;
  --accent-2: #E3120B;
  --accent-soft: #FDF0EF;
  --accent-border: #F2C3C0;
  --hl-bg: #FAD4D2;
  --line: #E0E0E0;
  --on-accent: #FFFFFF;
  --radius: 0px;
  --serif: Georgia, "Times New Roman", serif;
  --sans: "Microsoft YaHei", "PingFang SC", sans-serif;
  --rule-h: 10px;
  --rule-bg: #E3120B;
  --takeaway-bg: #121212;
  --takeaway-ink: #FFFFFF;
  --takeaway-border: #121212;
  --takeaway-title: #FF5A54;
  --takeaway-b: #FF5A54;
  --poster-bg: #121212;
  --poster-ink: #FFFFFF;
  --poster-accent: #FF5A54;
  --poster-sub: #DCDCDC;
}
.kicker { background:#E3120B; color:#FFFFFF; padding:6px 18px; letter-spacing:5px; }
```

---

## 8. noir 暗夜金（拓展 · 深夜独白/年度盘点）

深炭夜色底 + 香槟金，克制深沉。

<!-- theme: noir -->
```css
:root {
  --bg: #111115;
  --bg-image: radial-gradient(120% 85% at 50% 0%, #1B1B22 0%, #111115 65%);
  --surface: #1A1A21;
  --ink: #F2EDE2;
  --ink-soft: #D3CCC0;
  --muted: #9D968A;
  --accent: #D4AE58;
  --accent-2: #D4AE58;
  --accent-soft: #221F19;
  --accent-border: #4A3E24;
  --hl-bg: #3D321B;
  --line: #2E2E36;
  --on-accent: #111115;
  --radius: 8px;
  --serif: Georgia, "Times New Roman", serif;
  --sans: "Microsoft YaHei", "PingFang SC", sans-serif;
  --brand-color: #D4AE58;
  --rule-h: 2px;
  --rule-bg: linear-gradient(90deg, #D4AE58, #3A3428);
  --table-head-line: #D4AE58;
  --takeaway-border: #D4AE58;
  --poster-bg: #231F18;
  --poster-ink: #F5EFE3;
  --poster-accent: #E2BE6B;
  --poster-sub: #D6CEBF;
}
```

---

## 9. terminal 终端绿（拓展 · 科技/AI/极客跨界）

黑底 + 荧光绿 + 等宽数字，极客与效率工具感。

<!-- theme: terminal -->
```css
:root {
  --bg: #0B0F0C;
  --surface: #121A14;
  --ink: #E8F2E8;
  --ink-soft: #C0D4C2;
  --muted: #82A186;
  --accent: #4AF6A3;
  --accent-2: #4AF6A3;
  --accent-soft: #12241A;
  --accent-border: #25543B;
  --hl-bg: #1A3D29;
  --line: #213024;
  --on-accent: #0B0F0C;
  --radius: 4px;
  --serif: Consolas, "Courier New", monospace;
  --sans: "Microsoft YaHei", "PingFang SC", sans-serif;
  --brand-color: #4AF6A3;
  --rule-h: 2px;
  --rule-bg: #25402B;
  --table-head-line: #4AF6A3;
  --takeaway-border: #4AF6A3;
  --poster-bg: #12281C;
  --poster-ink: #E8F2E8;
  --poster-accent: #4AF6A3;
  --poster-sub: #BED6C2;
}
.topbar, .footer { font-family:Consolas, "Courier New", monospace; }
.kicker { background:#4AF6A3; color:#0B0F0C; padding:6px 18px; font-family:Consolas, monospace; }
```
