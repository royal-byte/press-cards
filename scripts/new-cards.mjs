#!/usr/bin/env node
// 开卡脚手架：node new-cards.mjs <目录> [风格] [张数] [--cover=hook|split|poster|stat] [--force]
// 主力风格：editorial（压力/生活） sage（精力/睡眠） mono（社交/人际） plum（关系/边界）
import { mkdir, readdir, writeFile, copyFile, readFile, access } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const tpl = join(here, '..', 'templates');

const args = process.argv.slice(2);
const force = args.includes('--force');
const coverFlag = args.find(a => a.startsWith('--cover='));
const coverType = coverFlag ? coverFlag.slice('--cover='.length) : 'bold';
const pos = args.filter(a => !a.startsWith('-'));

if (!pos.length) {
  console.error('用法：node new-cards.mjs <目录> [风格] [张数] [--cover=bold|hook|split|poster|stat] [--force]');
  console.error('主力风格：editorial（压力/生活） sage（精力/睡眠） mono（社交/人际） plum（关系/边界）');
  console.error('拓展风格：zen ink economist noir terminal');
  process.exit(1);
}
const dir = resolve(pos[0]);
const style = pos[1] || 'editorial';
const count = Number(pos[2] || 7);

const validCovers = ['bold', 'hook', 'split', 'poster', 'stat'];
if (!validCovers.includes(coverType)) {
  console.error(`不支持的封面类型：${coverType}；可选 ${validCovers.join(' ')}`);
  process.exit(1);
}

const styles = [];
for (const d of await readdir(tpl, { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  try { await access(join(tpl, d.name, 'cards.css')); styles.push(d.name); } catch { /* 不是风格目录 */ }
}
styles.sort();
if (!styles.includes(style)) {
  console.error(`没有这套风格：${style}；可选 ${styles.join(' ')}`);
  process.exit(1);
}
if (!Number.isInteger(count) || count < 1 || count > 40) {
  console.error('张数需为 1–40 的整数');
  process.exit(1);
}
await mkdir(dir, { recursive: true });
const existing = (await readdir(dir)).filter(f => /^card\d+\.html$/.test(f));
if (existing.length && !force) {
  console.error(`${dir} 里已有 ${existing.length} 张卡；确认覆盖请加 --force`);
  process.exit(1);
}

await copyFile(join(tpl, style, 'cards.css'), join(dir, 'cards.css'));

const pad = n => String(n).padStart(2, '0');
const total = pad(count);
const read = name => readFile(join(tpl, 'skeletons', name), 'utf8');
const [cover, steps, compare, quote, table, ending] = await Promise.all(
  [`cover-${coverType}.html`, 'steps.html', 'compare.html', 'quote.html', 'table.html', 'ending.html'].map(read));

const stamp = (html, n) => html
  .replace(/(<span class="pg">)[\s\S]*?(<\/span>)/, `$1<b>${pad(n)}</b> / ${total}$2`)
  .replace(/(<h1 class="cardtitle">)[\s\S]*?(<\/h1>)/, `$1第 ${n} 页：这一页回答什么问题$2`);

const middleCycle = [steps, compare, quote, table];
for (let n = 1; n <= count; n++) {
  const skeleton = n === 1 ? cover : n === count ? ending : middleCycle[(n - 2) % middleCycle.length];
  await writeFile(join(dir, `card${n}.html`), stamp(skeleton, n));
}

await writeFile(join(dir, 'caption.md'), `# 发布文案

## 独立发布标题
（与封面同一承诺，直击日常处境）

---

## 正文

第一句给一个具体生活场景或动作矛盾，随后引出值得追问的问题。

（200–400 字，3–5 短段；不逐页复述卡片，关键机制与边界留在卡片内。）

## 来源
编译自 来源 · 作者，日期。

#一起读懂 #心理学 #自我成长
`);

console.log(`已生成 ${count} 张卡骨架：${dir}`);
console.log(`风格：${style} ｜ 封面：${coverType} ｜ 品牌：一起读懂（含 .vocab 英语词卡位）`);
console.log(`渲染：node "${join(here, 'render-cards.mjs')}" "${dir}" --sheet --thumb`);
