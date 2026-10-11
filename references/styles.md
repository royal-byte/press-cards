# 贴图风格库（七套预设）

所有风格共用 SKILL.md 里的 HTML 类名契约，**换风格 = 整份替换 cards.css，HTML 不动**。用户要新风格时，按这里的 token 结构现写：`bg 底 / ink 正文 / accent 强调 / muted 灰字 / hairline 细线 / serif 数字英文 / sans 中文`。

每块风格 CSS 整份复制到 cards.css，再追加下面的手机可读性覆盖。中文栈默认微软雅黑；标注“宋体系标题”的风格会覆盖标题字体。

## 手机可读性共用覆盖（追加到所选风格 CSS 末尾）

1080px 原图在约 360px 宽显示时，36px 正文约等于 12px。正文不靠缩字解决溢出；先删重复信息、减少模块或拆卡。以下规则提高正文/辅助字号，缩减表格冗余间距并允许长数据换行。辅助字继承当前风格的文字色，避免过浅灰字。CSS 尺寸通过不等于手机阅读验收通过。

```css
.card > * { flex-shrink:0; }
.card .topbar { font-size:28px; letter-spacing:2px; }
.card .lede { font-size:36px; line-height:1.55; }
.card .bigstat .cap { font-size:36px; line-height:1.5; }
.card th { font-size:30px; letter-spacing:2px; }
.card th, .card .sourcecard .lab, .card .footer { color:inherit; }
.card td { font-size:36px; line-height:1.45; padding:16px 4px; }
.card td.r { font-size:36px; white-space:normal; overflow-wrap:anywhere; }
.card td .sub, .card .quote .who, .card .note {
  font-size:32px; line-height:1.5; color:inherit; opacity:0.85;
}
.card .quote .q { font-size:38px; line-height:1.5; }
.card .takeaway .x { font-size:36px; line-height:1.55; }
.card .sourcecard .row { font-size:32px; line-height:1.55; }
.card .sourcecard .val { min-width:0; overflow-wrap:anywhere; }
.card .footer { font-size:28px; line-height:1.45; letter-spacing:0; }
.card .footer .pg { font-size:28px; white-space:nowrap; margin-left:16px; }
```

---

## 1. editorial 纸白编辑（默认款，已量产验证）

暖米白纸面 + 黑标题 + 编辑红，衬线大数字。兼容一切严肃财经/时政内容。

```css
* { margin:0; padding:0; box-sizing:border-box; }
html,body { width:1080px; height:1440px; background:#F8F6F1; }
body { font-family:"Microsoft YaHei","PingFang SC",sans-serif; color:#1A1A1A; overflow:hidden; }
.card { position:relative; width:1080px; height:1440px; padding:64px 76px 56px; display:flex; flex-direction:column; }
.topbar { display:flex; justify-content:space-between; align-items:baseline; font-size:22px; letter-spacing:4px; color:#9A927E; }
.topbar .brand { font-weight:bold; color:#1A1A1A; }
.topbar .num { font-family:Georgia,serif; font-size:24px; }
.rule { height:3px; background:#1A1A1A; margin-top:18px; }
.kicker { font-size:24px; letter-spacing:8px; color:#C13B2A; font-weight:bold; margin-top:48px; }
h1.cardtitle { font-size:58px; line-height:1.32; font-weight:800; margin-top:20px; letter-spacing:2px; }
.h1cover { font-size:92px; line-height:1.28; font-weight:800; margin-top:30px; letter-spacing:2px; }
.entitle { font-family:Georgia,serif; font-style:italic; font-size:30px; color:#6E6754; margin-top:24px; line-height:1.5; }
.lede { font-size:29px; line-height:1.8; color:#3A3A3A; margin-top:28px; }
.lede b { color:#1A1A1A; }
.lede .hl { background:linear-gradient(transparent 62%, #F2D8C8 62%); font-weight:bold; color:#1A1A1A; }
.bigstat { margin-top:44px; display:flex; align-items:baseline; gap:24px; }
.bigstat .n { font-family:Georgia,serif; font-size:170px; line-height:0.9; font-weight:bold; color:#C13B2A; letter-spacing:-6px; }
.bigstat .cap { font-size:28px; color:#3A3A3A; line-height:1.65; padding-bottom:8px; }
.bigstat .cap b { color:#1A1A1A; }
table { width:100%; border-collapse:collapse; margin-top:40px; }
th { text-align:left; font-size:23px; letter-spacing:4px; color:#9A927E; font-weight:bold; padding:0 4px 14px; border-bottom:3px solid #1A1A1A; }
th.r { text-align:right; }
td { font-size:29px; padding:24px 4px; border-bottom:1px solid #DCD5C7; vertical-align:top; line-height:1.55; }
td.k { font-weight:bold; width:44%; }
td.k .sub, td .sub { display:block; font-size:23px; color:#9A927E; font-weight:normal; margin-top:8px; line-height:1.5; }
td.r { text-align:right; font-family:Georgia,serif; font-weight:bold; font-size:34px; color:#C13B2A; white-space:nowrap; }
.quote { border-left:6px solid #C13B2A; padding:8px 4px 8px 32px; margin-top:44px; }
.quote .q { font-size:33px; line-height:1.8; font-weight:bold; }
.quote .q .hl2 { color:#C13B2A; }
.quote .who { font-size:24px; color:#9A927E; margin-top:16px; letter-spacing:1px; }
.subtitle2 { font-size:32px; font-weight:800; margin-top:46px; letter-spacing:1px; }
.subtitle2::before { content:""; display:inline-block; width:14px; height:14px; background:#C13B2A; margin-right:14px; }
.note { font-size:24px; color:#877F6B; line-height:1.75; margin-top:32px; }
.takeaway { border:2px solid #1A1A1A; background:#FFFDF6; padding:32px 34px; margin-top:44px; }
.takeaway .t { font-size:24px; letter-spacing:6px; color:#C13B2A; font-weight:bold; }
.takeaway .x { font-size:29px; line-height:1.8; margin-top:14px; }
.takeaway .x b { color:#C13B2A; }
.sourcecard { border:1px solid #1A1A1A; background:#FFFDF6; padding:28px 32px; margin-top:46px; }
.sourcecard .row { display:flex; font-size:25px; line-height:1.95; }
.sourcecard .lab { color:#9A927E; width:170px; flex-shrink:0; letter-spacing:3px; }
.sourcecard .val { color:#1A1A1A; }
.sourcecard .val .en { font-family:Georgia,serif; font-style:italic; }
.footer { margin-top:auto; border-top:1px solid #DCD5C7; padding-top:22px; display:flex; justify-content:space-between; align-items:baseline; font-size:21px; color:#9A927E; letter-spacing:1px; }
.footer .pg { font-family:Georgia,serif; font-size:24px; color:#1A1A1A; letter-spacing:3px; }
.footer .pg b { color:#C13B2A; }
```

---

## 2. noir 暗夜金

深炭底 + 香槟金，克制奢华。适合：市场暴跌/暴涨的大事件、年度盘点、重磅专访。

```css
* { margin:0; padding:0; box-sizing:border-box; }
html,body { width:1080px; height:1440px; background:#101014; }
body { font-family:"Microsoft YaHei","PingFang SC",sans-serif; color:#ECE7DB; overflow:hidden; }
.card { position:relative; width:1080px; height:1440px; padding:64px 76px 56px; display:flex; flex-direction:column;
        background:radial-gradient(120% 90% at 50% 0%, #17171D 0%, #101014 60%); }
.topbar { display:flex; justify-content:space-between; align-items:baseline; font-size:22px; letter-spacing:4px; color:#77716A; }
.topbar .brand { font-weight:bold; color:#C9A24B; }
.topbar .num { font-family:Georgia,serif; font-size:24px; }
.rule { height:2px; background:linear-gradient(90deg,#C9A24B,#3A3428); margin-top:18px; }
.kicker { font-size:24px; letter-spacing:8px; color:#C9A24B; font-weight:bold; margin-top:48px; }
h1.cardtitle { font-size:58px; line-height:1.32; font-weight:800; margin-top:20px; letter-spacing:2px; color:#F4EFE3; }
.h1cover { font-size:92px; line-height:1.28; font-weight:800; margin-top:30px; letter-spacing:2px; color:#F4EFE3; }
.entitle { font-family:Georgia,serif; font-style:italic; font-size:30px; color:#8B8578; margin-top:24px; line-height:1.5; }
.lede { font-size:29px; line-height:1.8; color:#C9C3B4; margin-top:28px; }
.lede b { color:#F4EFE3; }
.lede .hl { color:#C9A24B; font-weight:bold; }
.bigstat { margin-top:44px; display:flex; align-items:baseline; gap:24px; }
.bigstat .n { font-family:Georgia,serif; font-size:170px; line-height:0.9; font-weight:bold; color:#C9A24B; letter-spacing:-6px; }
.bigstat .cap { font-size:28px; color:#C9C3B4; line-height:1.65; padding-bottom:8px; }
.bigstat .cap b { color:#F4EFE3; }
table { width:100%; border-collapse:collapse; margin-top:40px; }
th { text-align:left; font-size:23px; letter-spacing:4px; color:#77716A; font-weight:bold; padding:0 4px 14px; border-bottom:2px solid #C9A24B; }
th.r { text-align:right; }
td { font-size:29px; padding:24px 4px; border-bottom:1px solid #2A2A30; vertical-align:top; line-height:1.55; }
td.k { font-weight:bold; width:44%; color:#F4EFE3; }
td.k .sub, td .sub { display:block; font-size:23px; color:#77716A; font-weight:normal; margin-top:8px; line-height:1.5; }
td.r { text-align:right; font-family:Georgia,serif; font-weight:bold; font-size:34px; color:#C9A24B; white-space:nowrap; }
.quote { border-left:6px solid #C9A24B; padding:8px 4px 8px 32px; margin-top:44px; }
.quote .q { font-size:33px; line-height:1.8; font-weight:bold; color:#F4EFE3; }
.quote .q .hl2 { color:#C9A24B; }
.quote .who { font-size:24px; color:#77716A; margin-top:16px; letter-spacing:1px; }
.subtitle2 { font-size:32px; font-weight:800; margin-top:46px; letter-spacing:1px; color:#F4EFE3; }
.subtitle2::before { content:""; display:inline-block; width:14px; height:14px; background:#C9A24B; margin-right:14px; }
.note { font-size:24px; color:#77716A; line-height:1.75; margin-top:32px; }
.takeaway { border:1px solid #C9A24B; background:#16161B; padding:32px 34px; margin-top:44px; }
.takeaway .t { font-size:24px; letter-spacing:6px; color:#C9A24B; font-weight:bold; }
.takeaway .x { font-size:29px; line-height:1.8; margin-top:14px; color:#ECE7DB; }
.takeaway .x b { color:#C9A24B; }
.sourcecard { border:1px solid #3A3428; background:#141419; padding:28px 32px; margin-top:46px; }
.sourcecard .row { display:flex; font-size:25px; line-height:1.95; }
.sourcecard .lab { color:#77716A; width:170px; flex-shrink:0; letter-spacing:3px; }
.sourcecard .val { color:#ECE7DB; }
.sourcecard .val .en { font-family:Georgia,serif; font-style:italic; }
.footer { margin-top:auto; border-top:1px solid #2A2A30; padding-top:22px; display:flex; justify-content:space-between; align-items:baseline; font-size:21px; color:#77716A; letter-spacing:1px; }
.footer .pg { font-family:Georgia,serif; font-size:24px; color:#C9A24B; letter-spacing:3px; }
.footer .pg b { color:#F4EFE3; }
```

---

## 3. economist 红顶杂志

白底 + 标志性红色顶杠，纯无衬线，信息密度感强。适合：周度综述、数据盘点。

```css
* { margin:0; padding:0; box-sizing:border-box; }
html,body { width:1080px; height:1440px; background:#FFFFFF; }
body { font-family:"Microsoft YaHei","PingFang SC",sans-serif; color:#121212; overflow:hidden; }
.card { position:relative; width:1080px; height:1440px; padding:64px 76px 56px; display:flex; flex-direction:column; }
.topbar { display:flex; justify-content:space-between; align-items:baseline; font-size:22px; letter-spacing:4px; color:#8A8A8A; }
.topbar .brand { font-weight:bold; color:#121212; }
.topbar .num { font-family:Georgia,serif; font-size:24px; }
.rule { height:10px; background:#E3120B; margin-top:16px; }
.kicker { font-size:24px; letter-spacing:6px; color:#FFFFFF; background:#E3120B; display:inline-block; padding:8px 18px; font-weight:bold; margin-top:44px; align-self:flex-start; }
h1.cardtitle { font-size:58px; line-height:1.32; font-weight:900; margin-top:22px; letter-spacing:1px; }
.h1cover { font-size:92px; line-height:1.26; font-weight:900; margin-top:30px; letter-spacing:1px; }
.entitle { font-family:Georgia,serif; font-size:30px; color:#8A8A8A; margin-top:24px; line-height:1.5; }
.lede { font-size:29px; line-height:1.8; color:#3C3C3C; margin-top:28px; }
.lede b { color:#E3120B; }
.lede .hl { border-bottom:6px solid #E3120B; font-weight:bold; color:#121212; }
.bigstat { margin-top:44px; display:flex; align-items:baseline; gap:24px; }
.bigstat .n { font-family:Georgia,serif; font-size:170px; line-height:0.9; font-weight:bold; color:#E3120B; letter-spacing:-6px; }
.bigstat .cap { font-size:28px; color:#3C3C3C; line-height:1.65; padding-bottom:8px; }
.bigstat .cap b { color:#121212; }
table { width:100%; border-collapse:collapse; margin-top:40px; }
th { text-align:left; font-size:23px; letter-spacing:4px; color:#8A8A8A; font-weight:bold; padding:0 4px 14px; border-bottom:3px solid #121212; }
th.r { text-align:right; }
td { font-size:29px; padding:24px 4px; border-bottom:1px solid #E3E3E3; vertical-align:top; line-height:1.55; }
td.k { font-weight:bold; width:44%; }
td.k .sub, td .sub { display:block; font-size:23px; color:#8A8A8A; font-weight:normal; margin-top:8px; line-height:1.5; }
td.r { text-align:right; font-family:Georgia,serif; font-weight:bold; font-size:34px; color:#E3120B; white-space:nowrap; }
.quote { border-left:8px solid #E3120B; padding:8px 4px 8px 32px; margin-top:44px; }
.quote .q { font-size:33px; line-height:1.8; font-weight:bold; }
.quote .q .hl2 { color:#E3120B; }
.quote .who { font-size:24px; color:#8A8A8A; margin-top:16px; letter-spacing:1px; }
.subtitle2 { font-size:32px; font-weight:900; margin-top:46px; letter-spacing:1px; }
.subtitle2::before { content:""; display:inline-block; width:16px; height:16px; background:#E3120B; margin-right:14px; }
.note { font-size:24px; color:#8A8A8A; line-height:1.75; margin-top:32px; }
.takeaway { background:#121212; color:#FFFFFF; padding:32px 34px; margin-top:44px; }
.takeaway .t { font-size:24px; letter-spacing:6px; color:#E3120B; font-weight:bold; }
.takeaway .x { font-size:29px; line-height:1.8; margin-top:14px; }
.takeaway .x b { color:#E3120B; }
.sourcecard { border:1px solid #121212; padding:28px 32px; margin-top:46px; }
.sourcecard .row { display:flex; font-size:25px; line-height:1.95; }
.sourcecard .lab { color:#8A8A8A; width:170px; flex-shrink:0; letter-spacing:3px; }
.sourcecard .val { color:#121212; }
.sourcecard .val .en { font-family:Georgia,serif; }
.footer { margin-top:auto; border-top:2px solid #121212; padding-top:22px; display:flex; justify-content:space-between; align-items:baseline; font-size:21px; color:#8A8A8A; letter-spacing:1px; }
.footer .pg { font-family:Georgia,serif; font-size:24px; color:#121212; letter-spacing:3px; }
.footer .pg b { color:#E3120B; }
```

---

## 4. ink 极简黑白

纯黑白，只用字重和字号造层级，无彩色。适合：人物长文、观点评论、冷静克制的选题。

```css
* { margin:0; padding:0; box-sizing:border-box; }
html,body { width:1080px; height:1440px; background:#FFFFFF; }
body { font-family:"Microsoft YaHei","PingFang SC",sans-serif; color:#111111; overflow:hidden; }
.card { position:relative; width:1080px; height:1440px; padding:64px 76px 56px; display:flex; flex-direction:column; }
.topbar { display:flex; justify-content:space-between; align-items:baseline; font-size:22px; letter-spacing:4px; color:#9A9A9A; }
.topbar .brand { font-weight:bold; color:#111111; }
.topbar .num { font-family:Georgia,serif; font-size:24px; }
.rule { height:1px; background:#111111; margin-top:18px; }
.kicker { font-size:24px; letter-spacing:10px; color:#111111; font-weight:bold; margin-top:48px; }
h1.cardtitle { font-size:58px; line-height:1.34; font-weight:800; margin-top:22px; letter-spacing:2px; }
.h1cover { font-size:96px; line-height:1.26; font-weight:800; margin-top:30px; letter-spacing:2px; }
.entitle { font-family:Georgia,serif; font-style:italic; font-size:30px; color:#9A9A9A; margin-top:24px; line-height:1.5; }
.lede { font-size:29px; line-height:1.85; color:#333333; margin-top:30px; }
.lede b { color:#111111; border-bottom:3px solid #111111; }
.lede .hl { font-weight:bold; color:#111111; background:#EFEFEF; padding:0 6px; }
.bigstat { margin-top:48px; display:flex; align-items:baseline; gap:24px; }
.bigstat .n { font-family:Georgia,serif; font-size:180px; line-height:0.9; font-weight:bold; color:#111111; letter-spacing:-6px; }
.bigstat .cap { font-size:28px; color:#333333; line-height:1.65; padding-bottom:8px; }
.bigstat .cap b { color:#111111; }
table { width:100%; border-collapse:collapse; margin-top:42px; }
th { text-align:left; font-size:23px; letter-spacing:5px; color:#9A9A9A; font-weight:bold; padding:0 4px 14px; border-bottom:2px solid #111111; }
th.r { text-align:right; }
td { font-size:29px; padding:25px 4px; border-bottom:1px solid #DDDDDD; vertical-align:top; line-height:1.55; }
td.k { font-weight:bold; width:44%; }
td.k .sub, td .sub { display:block; font-size:23px; color:#9A9A9A; font-weight:normal; margin-top:8px; line-height:1.5; }
td.r { text-align:right; font-family:Georgia,serif; font-weight:bold; font-size:34px; color:#111111; white-space:nowrap; }
.quote { border-left:5px solid #111111; padding:8px 4px 8px 32px; margin-top:46px; }
.quote .q { font-size:34px; line-height:1.8; font-weight:bold; }
.quote .q .hl2 { background:#EFEFEF; padding:0 6px; }
.quote .who { font-size:24px; color:#9A9A9A; margin-top:16px; letter-spacing:1px; }
.subtitle2 { font-size:32px; font-weight:800; margin-top:46px; letter-spacing:2px; }
.subtitle2::before { content:"——"; margin-right:14px; }
.note { font-size:24px; color:#8A8A8A; line-height:1.75; margin-top:32px; }
.takeaway { border-top:4px solid #111111; border-bottom:4px solid #111111; padding:30px 6px; margin-top:46px; }
.takeaway .t { font-size:24px; letter-spacing:8px; color:#111111; font-weight:bold; }
.takeaway .x { font-size:29px; line-height:1.8; margin-top:14px; }
.takeaway .x b { border-bottom:3px solid #111111; }
.sourcecard { border:1px solid #111111; padding:28px 32px; margin-top:46px; }
.sourcecard .row { display:flex; font-size:25px; line-height:1.95; }
.sourcecard .lab { color:#9A9A9A; width:170px; flex-shrink:0; letter-spacing:3px; }
.sourcecard .val { color:#111111; }
.sourcecard .val .en { font-family:Georgia,serif; font-style:italic; }
.footer { margin-top:auto; border-top:1px solid #DDDDDD; padding-top:22px; display:flex; justify-content:space-between; align-items:baseline; font-size:21px; color:#9A9A9A; letter-spacing:1px; }
.footer .pg { font-family:Georgia,serif; font-size:24px; color:#111111; letter-spacing:3px; }
```

---

## 5. zen 新中式留白

宣纸底 + 墨字 + 朱砂一点，标题用宋体系，留白大。适合：人物、历史、政策解读、慢题材。

```css
* { margin:0; padding:0; box-sizing:border-box; }
html,body { width:1080px; height:1440px; background:#F5F1E8; }
body { font-family:"Microsoft YaHei","PingFang SC",sans-serif; color:#2E2A26; overflow:hidden; }
.card { position:relative; width:1080px; height:1440px; padding:72px 84px 60px; display:flex; flex-direction:column; }
.topbar { display:flex; justify-content:space-between; align-items:baseline; font-size:22px; letter-spacing:6px; color:#A2987F; }
.topbar .brand { font-weight:bold; color:#2E2A26; }
.topbar .num { font-family:Georgia,serif; font-size:24px; }
.rule { height:1px; background:#D8CFBE; margin-top:18px; }
.kicker { font-size:24px; letter-spacing:12px; color:#8C3130; font-weight:bold; margin-top:52px; }
h1.cardtitle { font-family:Georgia,"SimSun","Noto Serif SC",serif; font-size:60px; line-height:1.42; font-weight:bold; margin-top:26px; letter-spacing:3px; }
.h1cover { font-family:Georgia,"SimSun","Noto Serif SC",serif; font-size:96px; line-height:1.32; font-weight:bold; margin-top:34px; letter-spacing:4px; }
.entitle { font-family:Georgia,serif; font-style:italic; font-size:29px; color:#A2987F; margin-top:26px; line-height:1.5; }
.lede { font-size:28px; line-height:1.95; color:#4A443C; margin-top:32px; }
.lede b { color:#8C3130; }
.lede .hl { color:#8C3130; font-weight:bold; }
.bigstat { margin-top:48px; display:flex; align-items:baseline; gap:24px; }
.bigstat .n { font-family:Georgia,serif; font-size:170px; line-height:0.9; font-weight:bold; color:#8C3130; letter-spacing:-6px; }
.bigstat .cap { font-size:28px; color:#4A443C; line-height:1.7; padding-bottom:8px; }
.bigstat .cap b { color:#2E2A26; }
table { width:100%; border-collapse:collapse; margin-top:44px; }
th { text-align:left; font-size:23px; letter-spacing:6px; color:#A2987F; font-weight:bold; padding:0 4px 16px; border-bottom:1px solid #8C3130; }
th.r { text-align:right; }
td { font-size:29px; padding:26px 4px; border-bottom:1px solid #E4DCCB; vertical-align:top; line-height:1.6; }
td.k { font-weight:bold; width:44%; }
td.k .sub, td .sub { display:block; font-size:23px; color:#A2987F; font-weight:normal; margin-top:8px; line-height:1.5; }
td.r { text-align:right; font-family:Georgia,serif; font-weight:bold; font-size:34px; color:#8C3130; white-space:nowrap; }
.quote { border-left:4px solid #8C3130; padding:10px 4px 10px 34px; margin-top:48px; }
.quote .q { font-family:Georgia,"SimSun","Noto Serif SC",serif; font-size:34px; line-height:1.9; font-weight:bold; }
.quote .q .hl2 { color:#8C3130; }
.quote .who { font-size:24px; color:#A2987F; margin-top:16px; letter-spacing:2px; }
.subtitle2 { font-family:Georgia,"SimSun","Noto Serif SC",serif; font-size:33px; font-weight:bold; margin-top:48px; letter-spacing:2px; }
.subtitle2::before { content:"◆"; font-size:18px; color:#8C3130; margin-right:16px; vertical-align:3px; }
.note { font-size:24px; color:#A2987F; line-height:1.8; margin-top:34px; }
.takeaway { border:1px solid #8C3130; background:#FBF8F1; padding:32px 36px; margin-top:46px; }
.takeaway .t { font-size:24px; letter-spacing:8px; color:#8C3130; font-weight:bold; }
.takeaway .x { font-size:28px; line-height:1.85; margin-top:14px; }
.takeaway .x b { color:#8C3130; }
.sourcecard { border:1px solid #D8CFBE; background:#FBF8F1; padding:28px 32px; margin-top:46px; }
.sourcecard .row { display:flex; font-size:25px; line-height:1.95; }
.sourcecard .lab { color:#A2987F; width:170px; flex-shrink:0; letter-spacing:3px; }
.sourcecard .val { color:#2E2A26; }
.sourcecard .val .en { font-family:Georgia,serif; font-style:italic; }
.footer { margin-top:auto; border-top:1px solid #E4DCCB; padding-top:22px; display:flex; justify-content:space-between; align-items:baseline; font-size:21px; color:#A2987F; letter-spacing:2px; }
.footer .pg { font-family:Georgia,serif; font-size:24px; color:#8C3130; letter-spacing:3px; }
```

---

## 6. terminal 终端绿

彭博终端味：黑底、荧光绿数据、等宽数字。适合：行情复盘、硬数据、极客感选题。

```css
* { margin:0; padding:0; box-sizing:border-box; }
html,body { width:1080px; height:1440px; background:#0B0F0C; }
body { font-family:"Microsoft YaHei","PingFang SC",sans-serif; color:#B8CDBA; overflow:hidden; }
.card { position:relative; width:1080px; height:1440px; padding:64px 76px 56px; display:flex; flex-direction:column; }
.topbar { display:flex; justify-content:space-between; align-items:baseline; font-size:22px; letter-spacing:3px; color:#5F7A62;
          font-family:Consolas,"Courier New",monospace; }
.topbar .brand { font-weight:bold; color:#4AF6A3; }
.topbar .num { font-family:Consolas,monospace; font-size:24px; }
.rule { height:2px; background:#1E2A20; margin-top:18px; }
.kicker { font-size:23px; letter-spacing:6px; color:#0B0F0C; background:#4AF6A3; display:inline-block; padding:8px 18px;
          font-weight:bold; margin-top:44px; align-self:flex-start; font-family:Consolas,monospace; }
h1.cardtitle { font-size:58px; line-height:1.32; font-weight:800; margin-top:22px; letter-spacing:1px; color:#E8F2E8; }
.h1cover { font-size:92px; line-height:1.26; font-weight:800; margin-top:30px; letter-spacing:1px; color:#E8F2E8; }
.entitle { font-family:Consolas,monospace; font-size:28px; color:#5F7A62; margin-top:24px; line-height:1.5; }
.lede { font-size:29px; line-height:1.8; color:#9DB3A0; margin-top:28px; }
.lede b { color:#E8F2E8; }
.lede .hl { color:#4AF6A3; font-weight:bold; }
.bigstat { margin-top:44px; display:flex; align-items:baseline; gap:24px; }
.bigstat .n { font-family:Consolas,monospace; font-size:160px; line-height:0.9; font-weight:bold; color:#4AF6A3; letter-spacing:-4px; }
.bigstat .cap { font-size:28px; color:#9DB3A0; line-height:1.65; padding-bottom:8px; }
.bigstat .cap b { color:#E8F2E8; }
table { width:100%; border-collapse:collapse; margin-top:40px; }
th { text-align:left; font-size:22px; letter-spacing:3px; color:#5F7A62; font-weight:bold; padding:0 4px 14px;
     border-bottom:2px solid #4AF6A3; font-family:Consolas,monospace; }
th.r { text-align:right; }
td { font-size:29px; padding:24px 4px; border-bottom:1px solid #1E2A20; vertical-align:top; line-height:1.55; }
td.k { font-weight:bold; width:44%; color:#E8F2E8; }
td.k .sub, td .sub { display:block; font-size:23px; color:#5F7A62; font-weight:normal; margin-top:8px; line-height:1.5; }
td.r { text-align:right; font-family:Consolas,monospace; font-weight:bold; font-size:34px; color:#4AF6A3; white-space:nowrap; }
.quote { border-left:6px solid #4AF6A3; padding:8px 4px 8px 32px; margin-top:44px; }
.quote .q { font-size:33px; line-height:1.8; font-weight:bold; color:#E8F2E8; }
.quote .q .hl2 { color:#4AF6A3; }
.quote .who { font-size:24px; color:#5F7A62; margin-top:16px; letter-spacing:1px; }
.subtitle2 { font-size:32px; font-weight:800; margin-top:46px; letter-spacing:1px; color:#E8F2E8; }
.subtitle2::before { content:"> "; font-family:Consolas,monospace; color:#4AF6A3; margin-right:8px; }
.note { font-size:24px; color:#5F7A62; line-height:1.75; margin-top:32px; }
.takeaway { border:1px solid #4AF6A3; background:#0F1511; padding:32px 34px; margin-top:44px; }
.takeaway .t { font-size:24px; letter-spacing:6px; color:#4AF6A3; font-weight:bold; font-family:Consolas,monospace; }
.takeaway .x { font-size:29px; line-height:1.8; margin-top:14px; color:#B8CDBA; }
.takeaway .x b { color:#4AF6A3; }
.sourcecard { border:1px solid #1E2A20; background:#0F1511; padding:28px 32px; margin-top:46px; }
.sourcecard .row { display:flex; font-size:25px; line-height:1.95; }
.sourcecard .lab { color:#5F7A62; width:170px; flex-shrink:0; letter-spacing:3px; }
.sourcecard .val { color:#B8CDBA; }
.sourcecard .val .en { font-family:Consolas,monospace; }
.footer { margin-top:auto; border-top:1px solid #1E2A20; padding-top:22px; display:flex; justify-content:space-between; align-items:baseline;
          font-size:21px; color:#5F7A62; letter-spacing:1px; font-family:Consolas,monospace; }
.footer .pg { font-family:Consolas,monospace; font-size:24px; color:#4AF6A3; letter-spacing:3px; }
```

---

## 7. mono 双墨孔版（参考 mono-color 配色）

孔版印刷编辑风：中性白纸 `#FAFAF7` + 严格双墨——**钴蓝 `#2148B8` 主墨盘**（标题/结构/大数字，占约 75%）+ **赭红 `#C65F38` 强调墨盘**（高亮/结论标注，占约 25%），正文碳灰 `#30343A`。两墨各有分工、不做装饰性散布；纸面为净白当代底，不做旧化。间距比其余六套收紧一档，但不强制写满。适用：当代编辑感、信息密集的编译卡，也适合想换换“纸白+红”口味时的默认替代。

```css
* { margin:0; padding:0; box-sizing:border-box; }
html,body { width:1080px; height:1440px; background:#FAFAF7; }
body { font-family:"Microsoft YaHei","PingFang SC",sans-serif; color:#30343A; overflow:hidden; }
.card { position:relative; width:1080px; height:1440px; padding:60px 72px 52px; display:flex; flex-direction:column; }
.topbar { display:flex; justify-content:space-between; align-items:baseline; font-size:22px; letter-spacing:4px; color:#8A8A82; }
.topbar .brand { font-weight:bold; color:#30343A; }
.topbar .num { font-family:Georgia,serif; font-size:24px; }
.rule { height:4px; background:#2148B8; margin-top:16px; }
.kicker { font-size:24px; letter-spacing:8px; color:#2148B8; font-weight:bold; margin-top:40px; }
h1.cardtitle { font-size:58px; line-height:1.3; font-weight:800; margin-top:18px; letter-spacing:2px; color:#2148B8; }
.h1cover { font-size:92px; line-height:1.26; font-weight:800; margin-top:26px; letter-spacing:2px; color:#2148B8; }
.entitle { font-family:Georgia,serif; font-style:italic; font-size:30px; color:#77776E; margin-top:20px; line-height:1.5; }
.lede { font-size:29px; line-height:1.75; color:#3C4046; margin-top:24px; }
.lede b { color:#2148B8; }
.lede .hl { color:#C65F38; font-weight:bold; }
.bigstat { margin-top:38px; display:flex; align-items:baseline; gap:24px; }
.bigstat .n { font-family:Georgia,serif; font-size:170px; line-height:0.9; font-weight:bold; color:#2148B8; letter-spacing:-6px; }
.bigstat .cap { font-size:28px; color:#3C4046; line-height:1.6; padding-bottom:8px; }
.bigstat .cap b { color:#30343A; }
table { width:100%; border-collapse:collapse; margin-top:34px; }
th { text-align:left; font-size:23px; letter-spacing:4px; color:#2148B8; font-weight:bold; padding:0 4px 12px; border-bottom:3px solid #2148B8; }
th.r { text-align:right; }
td { font-size:29px; padding:20px 4px; border-bottom:1px solid #E2E0D6; vertical-align:top; line-height:1.5; }
td.k { font-weight:bold; width:44%; }
td.k .sub, td .sub { display:block; font-size:23px; color:#8A8A82; font-weight:normal; margin-top:6px; line-height:1.45; }
td.r { text-align:right; font-family:Georgia,serif; font-weight:bold; font-size:34px; color:#2148B8; white-space:nowrap; }
.quote { border-left:6px solid #2148B8; padding:8px 4px 8px 30px; margin-top:38px; }
.quote .q { font-size:33px; line-height:1.75; font-weight:bold; }
.quote .q .hl2 { color:#C65F38; }
.quote .who { font-size:24px; color:#8A8A82; margin-top:14px; letter-spacing:1px; }
.subtitle2 { font-size:32px; font-weight:800; margin-top:38px; letter-spacing:1px; }
.subtitle2::before { content:""; display:inline-block; width:14px; height:14px; background:#C65F38; margin-right:14px; }
.note { font-size:24px; color:#8A8A82; line-height:1.7; margin-top:26px; }
.takeaway { border:2px solid #2148B8; background:#FFFFFF; padding:28px 32px; margin-top:38px; }
.takeaway .t { font-size:24px; letter-spacing:6px; color:#C65F38; font-weight:bold; }
.takeaway .x { font-size:29px; line-height:1.75; margin-top:12px; }
.takeaway .x b { color:#2148B8; }
.sourcecard { border:1px solid #30343A; background:#FFFFFF; padding:26px 30px; margin-top:38px; }
.sourcecard .row { display:flex; font-size:25px; line-height:1.9; }
.sourcecard .lab { color:#8A8A82; width:170px; flex-shrink:0; letter-spacing:3px; }
.sourcecard .val { color:#30343A; }
.sourcecard .val .en { font-family:Georgia,serif; font-style:italic; }
.footer { margin-top:auto; border-top:1px solid #E2E0D6; padding-top:20px; display:flex; justify-content:space-between; align-items:baseline; font-size:21px; color:#8A8A82; letter-spacing:1px; }
.footer .pg { font-family:Georgia,serif; font-size:24px; color:#2148B8; letter-spacing:3px; }
.footer .pg b { color:#C65F38; }
```
