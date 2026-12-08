# press-cards

**中文** | [English](README.en.md)

> 把一篇外刊或文章做成微信、公众号、小红书系列导读卡片（1080×1440 PNG）。一个给 coding agent 用的编辑级流水线：核实原文 → 提取主线 → 排版渲染 → 视觉验收。

## 这是什么

不是"摘要生成器"，而是一条带编辑纪律的卡片流水线。首要目标：让读者感到"有人认真读过，替我梳理了重点"——不是摘要旁边附常识或英语。

- **先核实再动手**：截图 / 链接 / PDF 三种输入取全文，先列事实清单（原题、来源、作者、日期、核心数字与引语的原文出处），区分**原文事实 / 作者观点 / 编者补充**，不混写
- **主线先行**：按文章类型（事件 / 评论 / 方法论 / 人物 / 时政）重建论证骨架，每张卡推进一个问题；先有连贯文案再定页数，不为凑张数删环节、不为撑页数编事实
- **编辑陪伴感**：替读者挑重点、接转折、收结论；不用虚假亲密和空话收尾
- **四种内容模式**：中文导读（默认）/ 精选词汇与表达 / 精选中英对照 / 完整双语精读（明确要求时）
- **七套风格**：`editorial` 纸白编辑 / `noir` 暗夜金 / `economist` 红顶杂志 / `ink` 极简黑白 / `zen` 新中式 / `terminal` 终端绿 / `mono` 双墨孔版——共用同一套 HTML 类名契约，换风格 = 换 CSS，不改结构
- **渲染带溢出预检**：Node 22 + Edge 无头截图，每张输出 JSON verdict（`PASS` / `FAIL` / `ERROR`），排版超界先报像素再修稿；全部 PASS 才退出码 0
- **视觉验收强制**：独立审查看图（子代理或自查声明），内容验收先于美观，手机 360px 宽复检可读性

## 流程图

```mermaid
flowchart TB
    IN["输入：文章（截图 / 链接 / PDF）"] --> V["取全文并核实<br/>事实清单：原题 / 来源 / 作者 / 日期 / 数字与引语出处"]

    V --> MODE{"内容模式"}
    MODE --> M1["中文导读（默认）"]
    MODE --> M2["精选词汇与表达"]
    MODE --> M3["精选中英对照"]
    MODE --> M4["完整双语精读（仅明确要求时）"]
    M1 & M2 & M3 & M4 --> OUTLINE["内容判读 + 逐页提纲<br/>按文章类型重建主线：事件 / 评论 / 方法 / 人物 / 时政"]

    OUTLINE --> STYLE{"设计判读 → 选风格（七套）<br/>editorial / noir / economist / ink / zen / terminal / mono"}
    STYLE --> HTML["排版：HTML + cards.css<br/>类名契约通用 · 正文 ≥36px · 密度纪律"]

    HTML --> RENDER{"渲染 + 溢出预检<br/>Node 22 + Edge 无头截图"}
    RENDER -- "FAIL（超界）" --> FIX["精简 / 拆卡 / 收间距<br/>（不缩字号）"] --> RENDER
    RENDER -- "全 PASS" --> JUDGE{"视觉验收（必做）<br/>事实一致性 · 内容主线 · 手机 360px 可读性"}

    JUDGE -- "fail" --> FIX2["只改失败卡 → 只重渲 → 只复验"] --> JUDGE
    JUDGE -- "全 pass" --> OUT["交付：文件夹 + 每卡一句话说明<br/>+ 单卡重渲命令"]
```

## 安装

### 前置依赖

- Node 22+ 与 Microsoft Edge（渲染器自动检测常见 Edge 路径，自定义安装用 `PRESS_CARDS_EDGE` 指定完整路径）
- **无 npm 依赖、无 Python**；取原文用的网页读取 / 读图工具按 agent 当前环境自带

### 步骤

方式一：skills 安装器（公开仓库）：

```bash
npx skills add royal-byte/press-cards
```

方式二：git clone：

```bash
# 放进 agent 的 skills 目录（ZCode / Claude Code 等通用写法）
git clone https://github.com/royal-byte/press-cards.git ~/.agents/skills/press-cards
# Claude Code 单独用的话，clone 到 ~/.claude/skills/press-cards
```

装好后跑一次自检确认渲染链路可用：

```bash
node ~/.agents/skills/press-cards/scripts/selftest.mjs
```

## 使用

装进 skills 目录后，对 agent 说需求即可，例如：

- "把这篇文章 https://… 做成卡片系列，economist 风格，中文导读"
- "这期换成 noir 风格重排，保留精选词汇模式"

直接可用的渲染命令（用户自己改字后重渲也用它们）：

```bash
node "<skill目录>/scripts/new-cards.mjs" "./cards-<slug>" editorial 10   # 脚手架：CSS + 骨架 + caption 占位
node "<skill目录>/scripts/render-cards.mjs" "<cards目录>"        # 渲染全部（含 lint）
node "<skill目录>/scripts/render-cards.mjs" "<cards目录>" 3 5    # 只重渲第 3、5 张
node "<skill目录>/scripts/render-cards.mjs" "<cards目录>" --changed --sheet --thumb  # 只渲改动 + 拼版 + 360px 缩略图
node "<skill目录>/scripts/selftest.mjs"                          # 渲染器自检
```

- 模板在 `templates/`：七套 `cards.css` 已合并手机可读性覆盖，`templates/skeletons/` 是封面/表格/引文/收尾骨架
- 渲染器每张输出一行 JSON（`file / verdict / issues / image`，有问题时多 `lint` 数组），任意失败退出码 1；溢出会指出是哪一块超了多少像素
- lint 覆盖直引号、间隔点、页码重复/错位、眉题编号、字号下限、小注折行、末行孤字；默认只报告，加 `--strict` 才当门禁
- 浏览器使用独立临时 profile 并在结束时清理，不占用用户正在用的浏览器；受限沙箱里加 `PRESS_CARDS_FLAGS="--no-sandbox --single-process"`

## 设计纪律（SKILL.md 详解）

- 事实 / 观点 / 编者推断三分，编辑提炼的金句标"编者概括"，不加人物署名冒充原话
- 正文不小于 36px，超出先精简 / 拆卡，不用缩字挤满；每卡高度按画布预算写文案时就留余量
- 反模板味：眉题用栏目词不带编号、页码只在页脚一处、每行"·"最多 1 个、禁营销腔大词
- 换算须列原数 / 公式 / 假设；无法核实的补充省略或标"待核实"，不为凑版面硬补

深入文档：[references/styles.md](references/styles.md)（七套风格 token 与手机可读性覆盖）、[references/bilingual.md](references/bilingual.md)（双语模式的密度预算与对应纪律）

## License

[MIT](LICENSE)
