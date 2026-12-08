// 把 references/styles.md 的共用基础 CSS + 全部主题 Token 块同步构建为 templates/<风格>/cards.css。
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const stylesPath = join(root, '..', 'references', 'styles.md');
const md = await readFile(stylesPath, 'utf8');

const sharedMatch = md.match(/<!--\s*shared-css\s*-->\s*```css\r?\n([\s\S]*?)```/);
if (!sharedMatch) throw new Error('Missing <!-- shared-css --> block in references/styles.md');
const shared = sharedMatch[1].trimEnd() + '\n';

const themes = [...md.matchAll(/<!--\s*theme:\s*([a-z0-9_-]+)\s*-->\s*```css\r?\n([\s\S]*?)```/g)];
if (!themes.length) throw new Error('No <!-- theme: xxx --> blocks found in references/styles.md');

for (const [, name, css] of themes) {
  const dir = join(root, name);
  await mkdir(dir, { recursive: true });
  const header = `/* press-cards 模板：${name}（共用组件与手机可读性基础 + 主题 Token）\n   来源 references/styles.md，换风格直接整份替换本文件。 */\n\n`;
  const body = shared + `\n/* ---- 主题覆盖：${name} ---- */\n` + css.trimEnd() + '\n';
  await writeFile(join(dir, 'cards.css'), header + body);
  console.log(`templates/${name}/cards.css`);
}
console.log(`Built ${themes.length} themes.`);
