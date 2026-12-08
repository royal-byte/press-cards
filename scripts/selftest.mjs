#!/usr/bin/env node
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { runCards, validatePng } from './ovcheck.mjs';

const scripts = dirname(fileURLToPath(import.meta.url));
const root = join(scripts, '..');
const dir = await mkdtemp(join(tmpdir(), 'press-cards-test-'));

try {
  // 1. 基础几何与溢出检测
  const html = content => `<!doctype html><meta charset="utf-8"><style>
    *{margin:0;box-sizing:border-box}.card{width:1080px;height:1440px;display:flex;flex-direction:column;font-family:"Microsoft YaHei",sans-serif}
    .card>*{flex-shrink:0}</style><div class="card"><h1>中文排版自检</h1>${content}<footer style="margin-top:auto">来源 / 01</footer></div>`;
  await writeFile(join(dir, 'card1.html'), html('<p style="font-size:36px">一张正常卡片</p>'));
  await writeFile(join(dir, 'card2.html'), html('<div style="height:2000px">溢出</div>'));
  const results = await runCards(dir, [], { render: true, zhOnly: true, anyBrand: true });
  assert.deepEqual(results.map(r => r.verdict), ['PASS', 'FAIL']);
  for (const r of results) validatePng(await readFile(r.image));
  assert.throws(() => validatePng(Buffer.from('not a PNG')), /Invalid PNG/);
  const wrongSize = Buffer.from(await readFile(results[0].image));
  wrongSize.writeUInt32BE(360, 16);
  assert.throws(() => validatePng(wrongSize), /dimensions/);
  await assert.rejects(runCards(dir, ['../1']), /positive integers/);
  await assert.rejects(runCards(dir, ['9']), /ENOENT/);

  // 2. SKILL.md 核心护栏断言（对齐新版「一起读懂」规范）
  const skill = await readFile(join(root, 'SKILL.md'), 'utf8');
  for (const rule of [
    '一起读懂',
    '不乱贴临床病理标签',
    '不传播伪科学读心术',
    '防遗忘三重锁',
    '封面 5 选 1',
    '双向高度预算',
    '排版 PASS 不能抵消内容 fail',
  ]) {
    assert.match(skill, new RegExp(rule.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `Missing editorial safeguard: ${rule}`);
  }

  // 3. 全部 9 套风格模板 + 新组件（.steps / .vocab）渲染 PASS
  const themes = ['editorial', 'sage', 'mono', 'plum', 'zen', 'ink', 'economist', 'noir', 'terminal'];
  const stylePages = [];
  for (let i = 0; i < themes.length; i++) {
    const css = await readFile(join(root, 'templates', themes[i], 'cards.css'), 'utf8');
    const page = 4 + i;
    stylePages.push(String(page));
    await writeFile(join(dir, `card${page}.html`), `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
      <style>${css}</style><div class="card">
      <div class="topbar"><span class="brand">一起读懂</span></div><div class="rule"></div>
      <div class="kicker">机制拆解</div><h1 class="cardtitle">样式自检：${themes[i]} 主题</h1>
      <div class="steps">
        <div class="step"><div class="num">1</div><div class="body"><div class="stitle">具体日常触发</div><div class="sdesc">下班后脑子停不下来，总想再刷一会儿手机。</div></div></div>
        <div class="step"><div class="num">2</div><div class="body"><div class="stitle">心理补偿机制</div><div class="sdesc">白天缺少掌控感时，大脑会在深夜夺回主导权。</div></div></div>
      </div>
      <div class="vocab"><div class="vhead"><span class="vtag">顺便学表达</span></div>
        <div class="term">revenge bedtime procrastination</div>
        <div class="def"><b>报复性熬夜</b>：明知会困，仍推迟入睡以换取自由时间。</div>
      </div>
      <div class="footer"><span>内部样式自检</span><span class="pg"><b>${String(page).padStart(2, '0')}</b> / 12</span></div></div></html>`);
  }
  const styleRes = await runCards(dir, stylePages, { render: true });
  assert.ok(styleRes.every(r => r.verdict === 'PASS'), JSON.stringify(styleRes));
  for (const r of styleRes) validatePng(await readFile(r.image));

  // 4. 双语卡测试
  const editorialCss = await readFile(join(root, 'templates', 'editorial', 'cards.css'), 'utf8');
  const bilingualCss = (await readFile(join(root, 'references', 'bilingual.md'), 'utf8')).match(/```css\r?\n([\s\S]*?)```/)[1];
  await writeFile(join(dir, 'card20.html'), `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
    <style>${editorialCss}\n${bilingualCss}</style><div class="card bilingual">
    <div class="topbar"><span class="brand">一起读懂</span></div><div class="rule"></div>
    <div class="kicker">精读卡</div><h1 class="cardtitle">更多，不等于更好</h1>
    <section class="pair"><div class="label">原创示例 · 英文</div>
      <p class="en" lang="en">More data does not always mean better answers.</p>
      <p class="zh">数据更多，答案未必更好。</p></section>
    <p class="context">编者解释：信息量与判断质量并非总是同步提升。</p>
    <p class="expression"><strong>does not always mean</strong>：并不总意味着。</p>
    <div class="footer"><span>原创排版示例</span><span class="pg">20 / 20</span></div></div></html>`);
  const biRes = await runCards(dir, ['20'], { render: true });
  assert.equal(biRes[0].verdict, 'PASS', JSON.stringify(biRes));

  // 5. CLI 返回码校验
  await writeFile(join(dir, 'card3.html'), '<!doctype html><p>No card container</p>');
  const renderer = join(scripts, 'render-cards.mjs');
  for (const page of ['1', '2', '3']) {
    const r = spawnSync(process.execPath, [renderer, dir, page, '--any-brand', '--zh-only'], { encoding: 'utf8', timeout: 45000, windowsHide: true });
    assert.equal(r.status, page === '1' ? 0 : 1, r.stderr || r.stdout);
    assert.match(r.stdout, page === '1' ? /"verdict":"PASS"/ : page === '2' ? /"verdict":"FAIL"/ : /"verdict":"ERROR"/);
  }

  // 6. lint、双向高度（sparse）、品牌检查、缺失英语检查、180px 封面缩略图与局部重渲拼版
  const lintDir = await mkdtemp(join(tmpdir(), 'press-cards-lint-'));
  try {
    await writeFile(join(lintDir, 'cards.css'), editorialCss);
    await writeFile(join(lintDir, 'card1.html'), `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
      <link rel="stylesheet" href="cards.css"><div class="card">
      <div class="topbar"><span class="brand">错误品牌</span></div><div class="rule"></div>
      <div class="kicker">01 · 栏目</div>
      <h1 class="h1cover">中文里出现"直引号"的标题</h1>
      <div class="hookcard"><div class="htext">一句短钩子</div></div>
      <div class="footer"><span>来源</span><span class="pg"><b>01</b> / 02</span></div></div></html>`);
    await writeFile(join(lintDir, 'card2.html'), `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
      <link rel="stylesheet" href="cards.css"><div class="card">
      <div class="topbar"><span class="brand">一起读懂</span></div><div class="rule"></div>
      <div class="kicker">栏目</div>
      <h1 class="cardtitle">这一页很空且有多个问题</h1>
      <div class="lede">这一行有 A · B · C 三个间隔点。</div>
      <table><tr><td class="k">条目<span class="sub">这一条小注故意写得非常长一定会折成两行以上</span></td><td class="r">3</td></tr></table>
      <div class="note" style="font-size:20px">页脚外页码 03 / 10</div>
      <div class="footer"><span>来源</span><span class="pg"><b>02</b> / 02</span></div></div></html>`);

    const lintRes = await runCards(lintDir, [], { render: true, thumb: true, sheet: true });
    assert.ok(lintRes.every(r => r.verdict === 'PASS'), 'lint must not change geometry verdict');
    const codes = new Set(lintRes.flatMap(r => (r.lint || []).map(i => i.code)));
    for (const code of ['brand-mismatch', 'ascii-quote', 'middle-dot', 'kicker-number', 'sub-wrap', 'font-small', 'page-number-dup', 'sparse', 'missing-english']) {
      assert.ok(codes.has(code), `lint 未报 ${code}；实际 ${[...codes].join(',')}`);
    }
    validatePng(await readFile(lintRes[0].thumb), 360, 480);
    validatePng(await readFile(lintRes[0].thumb180), 180, 240);
    assert.ok((await stat(join(lintDir, 'sheet.png'))).size > 1000, 'sheet.png 未生成');

    // 局部重渲 card2 + --sheet，sheet.png 仍应包含 2 张卡
    const partial = spawnSync(process.execPath, [renderer, lintDir, '2', '--sheet'], { encoding: 'utf8', timeout: 45000, windowsHide: true });
    assert.equal(partial.status, 0, partial.stderr);
    assert.match(partial.stderr, /2 cards/, '局部重渲 --sheet 应保留全套卡片');

    const strictFail = spawnSync(process.execPath, [renderer, lintDir, '--strict'], { encoding: 'utf8', timeout: 45000, windowsHide: true });
    assert.equal(strictFail.status, 1, '--strict 应因 lint 问题返回 1');
  } finally { await rm(lintDir, { recursive: true, force: true }); }

  // 7. 脚手架：测试 4 种封面 + 默认 6 张骨架直接 PASS 且自带 .vocab
  for (const [style, cover] of [['mono', 'bold'], ['editorial', 'hook'], ['sage', 'split'], ['mono', 'poster'], ['plum', 'stat']]) {
    const cliDir = await mkdtemp(join(tmpdir(), `press-cards-cli-${style}-`));
    try {
      const gen = spawnSync(process.execPath, [join(scripts, 'new-cards.mjs'), cliDir, style, '6', `--cover=${cover}`], { encoding: 'utf8', windowsHide: true });
      assert.equal(gen.status, 0, gen.stderr);
      const pages = (await readdir(cliDir)).filter(f => /^card\d+\.html$/.test(f));
      assert.equal(pages.length, 6, '脚手架应生成 6 张卡');
      const scaffold = await runCards(cliDir, [], { render: false });
      assert.ok(scaffold.every(r => r.verdict === 'PASS'), `${style}/${cover}: ${JSON.stringify(scaffold)}`);
      const allLintCodes = scaffold.flatMap(r => (r.lint || []).map(i => i.code));
      assert.ok(!allLintCodes.includes('missing-english'), `${style}/${cover} 骨架应自带英语词卡`);
      assert.ok(!allLintCodes.includes('brand-mismatch'), `${style}/${cover} 骨架品牌应为一起读懂`);
    } finally { await rm(cliDir, { recursive: true, force: true }); }
  }

  console.log('ALL SELFTESTS PASSED (9 themes, 4 covers, lint, thumbs, partial sheet)');
} finally {
  await rm(dir, { recursive: true, force: true });
}
