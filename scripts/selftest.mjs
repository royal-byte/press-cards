#!/usr/bin/env node
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { runCards, validatePng } from './ovcheck.mjs';

const dir = await mkdtemp(join(tmpdir(), 'press-cards-test-'));
try {
  const html = content => `<!doctype html><meta charset="utf-8"><style>
    *{margin:0;box-sizing:border-box}.card{width:1080px;height:1440px;display:flex;flex-direction:column;font-family:"Microsoft YaHei",sans-serif}
    .card>*{flex-shrink:0}</style><div class="card"><h1>中文排版自检</h1>${content}<footer style="margin-top:auto">来源 / 01</footer></div>`;
  await writeFile(join(dir, 'card1.html'), html('<p style="font-size:36px">一张正常卡片</p>'));
  await writeFile(join(dir, 'card2.html'), html('<div style="height:2000px">溢出</div>'));
  const results = await runCards(dir, [], { render: true });
  assert.deepEqual(results.map(r => r.verdict), ['PASS', 'FAIL']);
  for (const r of results) validatePng(await readFile(r.image));
  assert.throws(() => validatePng(Buffer.from('not a PNG')), /Invalid PNG/);
  const wrongSize = Buffer.from(await readFile(results[0].image));
  wrongSize.writeUInt32BE(360, 16);
  assert.throws(() => validatePng(wrongSize), /dimensions/);
  await assert.rejects(runCards(dir, ['../1']), /positive integers/);
  await assert.rejects(runCards(dir, ['9']), /ENOENT/);
  const styleFile = join(dirname(fileURLToPath(import.meta.url)), '..', 'references', 'styles.md');
  const blocks = [...(await readFile(styleFile, 'utf8')).matchAll(/```css\r?\n([\s\S]*?)```/g)].map(m => m[1]);
  assert.equal(blocks.length, 8, 'Shared readability CSS plus seven themes');
  for (let i = 1; i < blocks.length; i++) {
    await writeFile(join(dir, `card${i + 3}.html`), `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
      <style>${blocks[i]}\n${blocks[0]}</style><div class="card">
      <div class="topbar"><span class="brand">排版测试</span></div><div class="rule"></div>
      <div class="kicker">数据与判断</div><h1 class="cardtitle">数字背后的条件</h1>
      <div class="lede">这是一张排版测试卡。比较两个数字之前，需要确认时间范围、统计单位和计算口径一致。</div>
      <table><tr><th>检查项</th><th class="r">示例</th></tr><tr><td>时间范围</td><td class="r">同一年度</td></tr>
      <tr><td>统计单位</td><td class="r">美元</td></tr></table>
      <div class="note">测试内容，不引用真实新闻或研究数据。</div>
      <div class="footer"><span>内部样式自检</span><span class="pg">01 / 07</span></div></div></html>`);
  }
  const styles = await runCards(dir, ['4', '5', '6', '7', '8', '9', '10'], { render: true });
  assert.ok(styles.every(r => r.verdict === 'PASS'), JSON.stringify(styles));
  for (const r of styles) validatePng(await readFile(r.image));
  const bilingualFile = join(dirname(styleFile), 'bilingual.md');
  const bilingualCss = (await readFile(bilingualFile, 'utf8')).match(/```css\r?\n([\s\S]*?)```/)[1];
  const bilingualPages = [];
  for (let i = 1; i < blocks.length; i++) {
    for (const intensive of [false, true]) {
      const page = 11 + bilingualPages.length;
      bilingualPages.push(String(page));
      const en = intensive
        ? 'Lower computing costs do not always mean lower total spending. When a service becomes cheaper to use, customers may use it more often or apply it to new tasks. Whether a business saves money therefore depends not only on the price of each request, but also on how demand changes.'
        : 'More data does not always mean better answers.';
      const zh = intensive
        ? '计算成本降低，并不总意味着总支出减少。当服务的使用成本下降，客户可能更频繁地使用，或将其用于新任务。因此，企业能否省钱，不仅取决于每次请求的价格，也取决于需求如何变化。'
        : '数据更多，答案未必更好。';
      await writeFile(join(dir, `card${page}.html`), `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
        <style>${blocks[i]}\n${blocks[0]}\n${bilingualCss}</style><div class="card bilingual">
        <div class="topbar"><span class="brand">科技财经 顺带学英语</span></div><div class="rule"></div>
        <div class="kicker">${intensive ? '精读卡' : '观点卡'}</div><h1 class="cardtitle">${intensive ? '单次更便宜，总账未必更少' : '更多，不等于更好'}</h1>
        <section class="pair"><div class="label">原创示例 · 英文</div><p class="en" lang="en">${en}</p><p class="zh">${zh}</p></section>
        ${intensive ? '' : '<p class="context">编者解释：数据量与回答质量，并非总是同步提升。</p>'}
        <p class="expression"><strong>${intensive ? 'depends not only on' : 'does not always mean'}</strong>：${intensive ? '不仅取决于；后接另一项影响因素。' : '并不总意味着；不是“完全没有关系”。'}</p>
        <div class="footer"><span>原创排版示例 非新闻引文</span><span class="pg">01 / 02</span></div></div></html>`);
    }
  }
  const bilingual = await runCards(dir, bilingualPages, { render: true });
  assert.ok(bilingual.every(r => r.verdict === 'PASS'), JSON.stringify(bilingual));
  for (const r of bilingual) validatePng(await readFile(r.image));
  await writeFile(join(dir, 'card3.html'), '<!doctype html><p>No card container</p>');
  const renderer = join(dirname(fileURLToPath(import.meta.url)), 'render-cards.mjs');
  for (const page of ['1', '2', '3']) {
    const r = spawnSync(process.execPath, [renderer, dir, page], { encoding: 'utf8', timeout: 45000, windowsHide: true });
    assert.equal(r.status, page === '1' ? 0 : 1, r.stderr || r.stdout);
    assert.match(r.stdout, page === '1' ? /"verdict":"PASS"/ : page === '2' ? /"verdict":"FAIL"/ : /"verdict":"ERROR"/);
  }
  console.log('PASS: normal/overflow cards, seven themes in Chinese and two bilingual densities, PNG dimensions, invalid input, and nonzero failure exits');
} finally { await rm(dir, { recursive: true, force: true }); }
