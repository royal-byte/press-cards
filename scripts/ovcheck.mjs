#!/usr/bin/env node
// Shared Edge lifecycle for layout checks and rendering; no external dependencies.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, realpath, rename, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const W = 1080, H = 1440, TOL = 2;
const THUMB_W = 360, THUMB_H = 480;
const COVER_THUMB_W = 180, COVER_THUMB_H = 240;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const json = async url => {
  const r = await fetch(url, { signal: AbortSignal.timeout(3000) });
  if (!r.ok) throw new Error(`CDP HTTP ${r.status}`);
  return r.json();
};

async function connect(url) {
  const ws = new WebSocket(url);
  const pending = new Map();
  let id = 0;
  const rejectAll = error => {
    for (const p of pending.values()) { clearTimeout(p.timer); p.reject(error); }
    pending.clear();
  };
  ws.addEventListener('close', () => rejectAll(new Error('CDP connection closed')));
  ws.addEventListener('error', () => rejectAll(new Error('CDP connection failed')));
  ws.addEventListener('message', ev => {
    let m;
    try { m = JSON.parse(ev.data); } catch { rejectAll(new Error('Invalid CDP response')); return; }
    const p = pending.get(m.id);
    if (!p) return;
    clearTimeout(p.timer);
    pending.delete(m.id);
    if (m.error) p.reject(new Error(m.error.message)); else p.resolve(m.result);
  });
  await new Promise((res, rej) => {
    const timer = setTimeout(() => { ws.close(); rej(new Error('CDP connect timeout')); }, 5000);
    ws.addEventListener('open', () => { clearTimeout(timer); res(); }, { once: true });
    ws.addEventListener('error', () => { clearTimeout(timer); rej(new Error('CDP connect failed')); }, { once: true });
  });
  return {
    call(method, params = {}) {
      return new Promise((res, rej) => {
        const n = ++id;
        const timer = setTimeout(() => { pending.delete(n); rej(new Error(`${method} timeout`)); }, 10000);
        pending.set(n, { resolve: res, reject: rej, timer });
        try { ws.send(JSON.stringify({ id: n, method, params })); }
        catch (e) { clearTimeout(timer); pending.delete(n); rej(e); }
      });
    },
    close() { rejectAll(new Error('CDP client closed')); ws.close(); },
  };
}

export function validatePng(data, width = W, height = H) {
  if (data.length < 24 || data.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a'
      || data.toString('ascii', 12, 16) !== 'IHDR'
      || data.readUInt32BE(16) !== width || data.readUInt32BE(20) !== height) {
    throw new Error(`Invalid PNG or dimensions (expected ${width}x${height})`);
  }
}

// 页面内 lint：把 SKILL.md 规则做成可判定检查，并返回高度填充指标与英语模块信号。
const buildLintExpr = (checkBrand) => `(() => {
  const card = document.querySelector('.card');
  if (!card) return { issues: [{ code: 'no-card', msg: '缺少 .card 容器', where: '' }] };
  const issues = [];
  const push = (code, msg, el) => issues.push({
    code, msg,
    where: el ? ((el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).join('.') : el.tagName.toLowerCase())) : '',
  });
  const fs = el => parseFloat(getComputedStyle(el).fontSize);
  const text = el => (el.textContent || '').replace(/\\s+/g, ' ').trim();
  const cjk = s => /[\\u4e00-\\u9fff\\u3000-\\u303f\\uff00-\\uffef\\u2026\\u2014]/.test(s);

  const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, null);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.nodeValue;
    if (!t || !cjk(t)) continue;
    if (/["']/.test(t)) push('ascii-quote', '中文里出现直引号，应改用中文引号', n.parentElement);
    const dots = (t.match(/[·・]/g) || []).length;
    if (dots > 1) push('middle-dot', '同一段有 ' + dots + ' 个间隔点，一行只允许 1 个', n.parentElement);
    if (/(?<![\\d\\/])\\d{1,2}\\s*[\\/／]\\s*\\d{1,2}(?![\\d\\/])/.test(t) && !(n.parentElement && n.parentElement.closest('.footer .pg')))
      push('page-number-dup', '页脚之外还出现了页码样式：' + t.trim().slice(0, 20), n.parentElement);
  }

  const brand = card.querySelector('.topbar .brand, .spine .brand, .bold-badge .brand');
  if (${checkBrand ? 'true' : 'false'} && brand && text(brand) !== '一起读懂') {
    push('brand-mismatch', '顶栏品牌应为「一起读懂」，当前为「' + text(brand) + '」', brand);
  }

  const pgs = card.querySelectorAll('.footer .pg');
  if (pgs.length !== 1) push('page-number', '页脚页码应恰好 1 处，现在是 ' + pgs.length);

  const k = card.querySelector('.kicker');
  if (k && /^(\\d{1,2}|[一二三四五六七八九十]+|[A-Za-z]{1,3}\\d{0,2})[\\s.、:：\\-—]/.test(text(k)))
    push('kicker-number', '眉题不要带编号前缀：' + text(k).slice(0, 12), k);

  const mins = [
    ['.lede', 36], ['td', 36], ['.q', 38], ['.takeaway .x', 36], ['.ask', 36],
    ['.note', 32], ['.sub', 32], ['.expr', 32], ['.footer', 28],
    ['.vocab .def', 32], ['.vocab .tip', 32],
    ['.step .stitle', 36], ['.step .sdesc', 32],
    ['.cmp-col .chead', 36], ['.cmp-col .cbody', 32],
    ['.hookcard .htext', 36], ['.hookcard .hsub', 32],
    ['.splitcard .sval', 36], ['.posterband .ptext', 36], ['.posterband .psub', 32],
  ];
  for (const [sel, min] of mins) for (const el of card.querySelectorAll(sel)) {
    const v = fs(el);
    if (v < min - 0.5) push('font-small', sel + ' 字号 ' + Math.round(v) + 'px 低于下限 ' + min + 'px', el);
  }

  const lineBoxes = el => {
    const r = document.createRange(); r.selectNodeContents(el);
    const boxes = [];
    for (const b of r.getClientRects()) {
      if (!(b.width > 0.5 && b.height > 0.5)) continue;
      const mid = b.top + b.height / 2;
      const hit = boxes.find(x => Math.abs(x.mid - mid) < Math.max(3, b.height * 0.4));
      if (hit) { hit.left = Math.min(hit.left, b.left); hit.right = Math.max(hit.right, b.right); }
      else boxes.push({ mid, left: b.left, right: b.right });
    }
    boxes.sort((a, b) => a.mid - b.mid);
    return boxes.map(x => x.right - x.left);
  };
  for (const el of card.querySelectorAll('td .sub')) {
    const lines = lineBoxes(el);
    if (lines.length > 1) push('sub-wrap', '小注折成 ' + lines.length + ' 行（左列建议 ≤12 字）：' + text(el).slice(0, 14), el);
  }
  for (const el of card.querySelectorAll('.h1cover')) {
    const lines = lineBoxes(el);
    const size = fs(el);
    if (lines.length >= 2 && lines.some(w => w < size * 2.2)) {
      push('cover-wrap', '封面标题存在 1–2 字孤行，请精简该行至 7–10 字或调整换行', el);
    }
  }
  for (const el of card.querySelectorAll('h1, .lede, td, .q, .takeaway .x, .ask, .note, .expr, .bigstat .cap, .vocab .def, .vocab .tip, .step .sdesc, .cmp-col .cbody')) {
    const lines = lineBoxes(el);
    if (lines.length < 2) continue;
    const last = lines[lines.length - 1];
    const size = fs(el);
    const tail = text(el).slice(-1);
    if (!cjk(tail)) continue;
    if (last < size * 1.15) push('orphan', '末行只剩一个字：…' + text(el).slice(-6), el);
    else if (last < size * 2.4) push('orphan2', '末行只剩两个字：…' + text(el).slice(-6), el);
  }

  // 双向高度度量：既查太挤（<20px），也查非封面页太空（>260px）。
  const footer = card.querySelector('.footer');
  const isCover = Boolean(card.querySelector('.h1cover'));
  let bottomGap = null, fillPct = null;
  if (footer) {
    const cr = card.getBoundingClientRect();
    const padTop = parseFloat(getComputedStyle(card).paddingTop) || 0;
    const ft = footer.getBoundingClientRect().top;
    let maxBottom = -Infinity, who = null;
    const scope = card.classList.contains('cover-bold') ? (card.querySelector('.book-face, .bold-main') || card) : card;
    for (const el of scope.children) {
      if (el === footer) continue;
      const b = el.getBoundingClientRect();
      if (b.height && b.bottom > maxBottom) { maxBottom = b.bottom; who = el; }
    }
    if (who && who.tagName === 'TABLE') maxBottom -= 16;
    if (Number.isFinite(maxBottom)) {
      bottomGap = Math.round(ft - maxBottom);
      const avail = ft - (cr.top + padTop);
      if (avail > 0) fillPct = Math.round(((maxBottom - (cr.top + padTop)) / avail) * 100);
      if (bottomGap < 20) {
        push('crowded', '正文底边距页脚只剩 ' + bottomGap + 'px，建议 ≥20px', who);
      } else if (!isCover && bottomGap > 220) {
        push('sparse', '底部留白偏大（' + bottomGap + 'px，填充率 ' + fillPct + '%），建议补原文细节、加随文词卡或合并卡片', who);
      }
    }
  }

  const hasVocab = Boolean(card.querySelector('.vocab, .expr, .bilingual'));
  return { issues, pg: pgs.length === 1 ? text(pgs[0]) : '', bottomGap, fillPct, hasVocab, isCover };
})()`;

const MEASURE_EXPR = `(() => {
  const c = document.querySelector('.card');
  if (!c) return { error: 'Missing .card' };
  if ([...document.images].some(i => !i.complete || !i.naturalWidth)) return { error: 'Image failed to load' };
  const cr = c.getBoundingClientRect();
  let top = cr.top, left = cr.left, bottom = cr.bottom, right = cr.right;
  let culprit = null;
  for (const e of c.querySelectorAll('*')) {
    const b = e.getBoundingClientRect();
    if (!b.width && !b.height) continue;
    top = Math.min(top, b.top); left = Math.min(left, b.left);
    bottom = Math.max(bottom, b.bottom); right = Math.max(right, b.right);
    const over = Math.max(b.bottom - ${H}, b.right - ${W});
    if (over > 0 && (!culprit || over > culprit.over)) {
      const cls = typeof e.className === 'string' && e.className.trim()
        ? '.' + e.className.trim().split(/\\s+/).join('.') : '';
      culprit = {
        over: Math.round(over),
        at: (e.tagName.toLowerCase() + cls) + ' 「' + (e.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 16) + '」',
      };
    }
  }
  return { width: cr.width, height: cr.height, x: cr.x, y: cr.y,
    overflow: Math.max(-top, -left, bottom - ${H}, right - ${W}, c.scrollHeight - ${H}, c.scrollWidth - ${W}),
    culprit };
})()`;

async function openPage(base) {
  const created = await fetch(`${base}/json/new?about:blank`, { method: 'PUT', signal: AbortSignal.timeout(3000) });
  if (!created.ok) throw new Error(`Create page HTTP ${created.status}`);
  const target = await created.json();
  const client = await connect(target.webSocketDebuggerUrl);
  await client.call('Page.enable');
  return { client, target };
}

async function waitReady(client) {
  for (let i = 0; i < 40; i++) {
    const r = await client.call('Runtime.evaluate', { expression: "document.readyState === 'complete'", returnByValue: true });
    if (r.result?.value) break;
    if (i === 39) throw new Error('Page load timeout');
    await sleep(200);
  }
  const fonts = await client.call('Runtime.evaluate', {
    expression: "document.fonts.ready.then(() => true)", awaitPromise: true, returnByValue: true,
  });
  if (fonts.exceptionDetails) throw new Error('Font loading failed');
}

async function launchEdge(edgePath, extraFlags) {
  const profile = await mkdtemp(join(tmpdir(), 'press-cards-edge-'));
  const edge = spawn(edgePath, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--no-default-browser-check', '--remote-debugging-address=127.0.0.1',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
    ...extraFlags,
  ], { stdio: 'ignore', windowsHide: true });
  let launchError;
  edge.on('error', e => { launchError = e; });
  try {
    let port;
    for (let i = 0; i < 60; i++) {
      if (launchError) throw launchError;
      if (edge.exitCode !== null && edge.exitCode !== 0) {
        throw new Error(`Edge exited: ${edge.exitCode}`);
      }
      try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); } catch { /* starting */ }
      if (port > 0) break;
      await sleep(200);
    }
    if (!port) throw new Error('Edge startup timeout (12s)');
    const base = `http://127.0.0.1:${port}`;
    const browser = await connect((await json(`${base}/json/version`)).webSocketDebuggerUrl);
    return { edge, profile, base, browser };
  } catch (err) {
    if (edge.exitCode === null) edge.kill();
    await sleep(200);
    await rm(profile, { recursive: true, force: true }).catch(() => {});
    throw err;
  }
}

// 拼版预览：总是按全套已有 PNG 拼版，局部重渲也不会丢失其他页。
async function captureSheet(base, dir, allFiles) {
  const existing = [];
  for (const f of allFiles) {
    const png = join(dir, basename(f, '.html') + '.png');
    if (existsSync(png)) existing.push(f);
  }
  if (!existing.length) throw new Error('No rendered PNGs available for sheet');
  const cols = Math.min(5, existing.length);
  const rows = Math.ceil(existing.length / cols);
  const cw = 324, ch = 432, gap = 16, cap = 26;
  const width = cols * cw + (cols + 1) * gap;
  const height = rows * (ch + cap) + (rows + 1) * gap;
  const cells = existing.map(f => {
    const src = pathToFileURL(join(dir, basename(f, '.html') + '.png')).href;
    return `<figure><img src="${src}" width="${cw}" height="${ch}" alt=""><figcaption>${basename(f, '.html')}</figcaption></figure>`;
  }).join('');
  const html = `<!doctype html><meta charset="utf-8"><style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{width:${width}px;height:${height}px;background:#2A2A2E;display:grid;
      grid-template-columns:repeat(${cols},${cw}px);gap:${gap}px;padding:${gap}px;
      font:16px/1.3 "Microsoft YaHei",sans-serif;color:#D8D5CC}
    figure{display:flex;flex-direction:column;gap:6px;align-items:center}
    img{display:block;box-shadow:0 2px 10px rgba(0,0,0,.5)}
    figcaption{font-size:16px;letter-spacing:1px}
  </style>${cells}`;
  const tmpDir = await mkdtemp(join(tmpdir(), 'press-cards-sheet-'));
  const page = join(tmpDir, 'sheet.html');
  await writeFile(page, html);
  const { client, target } = await openPage(base);
  try {
    await client.call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    const nav = await client.call('Page.navigate', { url: pathToFileURL(page).href });
    if (nav.errorText) throw new Error(nav.errorText);
    await waitReady(client);
    const imgOk = await client.call('Runtime.evaluate', {
      expression: "[...document.images].every(i => i.complete && i.naturalWidth > 0)", returnByValue: true,
    });
    if (!imgOk.result?.value) throw new Error('Sheet images failed to load');
    const shot = await client.call('Page.captureScreenshot', {
      format: 'png', captureBeyondViewport: false, clip: { x: 0, y: 0, width, height, scale: 1 },
    });
    const data = Buffer.from(shot.data || '', 'base64');
    validatePng(data, width, height);
    const out = join(dir, 'sheet.png');
    await writeFile(out + '.tmp', data);
    await rename(out + '.tmp', out);
    return { sheet: out, width, height, count: existing.length };
  } finally {
    client?.close();
    if (target?.id) await json(`${base}/json/close/${target.id}`).catch(() => {});
    await rm(tmpDir, { recursive: true, force: true });
  }
}

async function staleCards(dir, files) {
  const stale = [];
  for (const f of files) {
    const png = join(dir, basename(f, '.html') + '.png');
    try {
      const [p, h] = await Promise.all([stat(png), stat(join(dir, f))]);
      if (p.mtimeMs + 1 < h.mtimeMs) stale.push(f);
    } catch { stale.push(f); }
  }
  return stale;
}

export async function runCards(directory, numbers = [], opts = {}) {
  const {
    render = false, lint = true, thumb = false, sheet = false, changed = false,
    zhOnly = false, anyBrand = false,
  } = opts;
  if (!directory) throw new Error('Usage: node render-cards.mjs <directory> [page numbers] [--sheet] [--thumb] [--changed] [--no-lint] [--strict] [--zh-only] [--any-brand]');
  const dir = await realpath(resolve(directory));
  if (numbers.some(n => !/^[1-9]\d*$/.test(n))) throw new Error('Page numbers must be positive integers');
  const all = (await readdir(dir)).filter(f => /^card[1-9]\d*\.html$/.test(f))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  if (!all.length) throw new Error('No cardN.html files found');
  let files = numbers.length ? [...new Set(numbers)].map(n => `card${n}.html`) : all;
  const stale = await staleCards(dir, all);
  if (numbers.length) {
    const missed = stale.filter(f => !files.includes(f));
    if (missed.length) console.error(`[warn] 这些卡 HTML 比 PNG 新，但不在本次渲染里：${missed.join(' ')}`);
  }
  if (changed) files = files.filter(f => stale.includes(f));
  if (!files.length) return [];

  for (const f of files) {
    const full = await realpath(join(dir, f));
    if (!full.startsWith(dir + sep)) throw new Error(`Card outside output directory: ${f}`);
  }
  const edgePath = process.env.PRESS_CARDS_EDGE || [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].find(existsSync);
  if (!edgePath || !existsSync(edgePath)) throw new Error('Edge not found; set PRESS_CARDS_EDGE to its executable');

  const userFlags = (process.env.PRESS_CARDS_FLAGS || '').split(/\s+/).filter(Boolean);
  let session;
  try {
    session = await launchEdge(edgePath, userFlags);
  } catch (err) {
    if (!userFlags.length && process.platform === 'win32') {
      console.error(`[info] Edge 默认模式启动失败（${err.message}），自动以沙箱兼容模式重试…`);
      session = await launchEdge(edgePath, ['--no-sandbox', '--single-process']);
    } else {
      throw err;
    }
  }

  const { edge, profile, base, browser } = session;
  const results = [];
  const lintExpr = buildLintExpr(!anyBrand);
  let anyVocab = false;

  try {
    for (const file of files) {
      let client, target;
      try {
        ({ client, target } = await openPage(base));
        await client.call('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
        const nav = await client.call('Page.navigate', { url: pathToFileURL(join(dir, file)).href });
        if (nav.errorText) throw new Error(nav.errorText);
        await waitReady(client);
        const r = await client.call('Runtime.evaluate', { returnByValue: true, expression: MEASURE_EXPR });
        const m = r.result?.value;
        if (r.exceptionDetails || !m || m.error) throw new Error(m?.error || 'Layout measurement failed');
        let lintIssues = [];
        let pgText = '', bottomGap = null, fillPct = null, isCover = false;
        if (lint) {
          const lr = await client.call('Runtime.evaluate', { returnByValue: true, expression: lintExpr });
          const v = lr.result?.value;
          if (!lr.exceptionDetails && v && Array.isArray(v.issues)) {
            lintIssues = v.issues;
            pgText = v.pg || '';
            bottomGap = v.bottomGap;
            fillPct = v.fillPct;
            isCover = Boolean(v.isCover);
            if (v.hasVocab) anyVocab = true;
          }
        }
        if (lint && pgText) {
          const idx = Number(file.match(/(\d+)\.html$/)[1]);
          const totalCards = all.length;
          const pm = pgText.match(/^(\d+)\s*[\/／]\s*(\d+)$/);
          if (!pm) lintIssues.push({ code: 'page-format', msg: '页脚页码格式应为 01 / 08：' + pgText, where: '.footer .pg' });
          else {
            if (Number(pm[1]) !== idx) lintIssues.push({ code: 'page-mismatch', msg: `页码 ${pm[1]} 与文件名 card${idx} 不一致`, where: '.footer .pg' });
            if (Number(pm[2]) !== totalCards) lintIssues.push({ code: 'page-total', msg: `总页数 ${pm[2]} 与目录里 ${totalCards} 张卡不符`, where: '.footer .pg' });
          }
        }
        const issues = [];
        if (Math.abs(m.width - W) > TOL || Math.abs(m.height - H) > TOL || Math.abs(m.x) > TOL || Math.abs(m.y) > TOL) {
          issues.push('Card must fill 1080x1440 viewport at (0,0)');
        }
        if (m.overflow > TOL) {
          issues.push(`Content outside canvas: ${Math.ceil(m.overflow)}px`
            + (m.culprit ? ` — 主要在 ${m.culprit.at}（超出 ${m.culprit.over}px）` : ''));
        }
        let image, thumbImage, thumb180Image;
        if (render) {
          const shot = await client.call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false,
            clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
          const data = Buffer.from(shot.data || '', 'base64');
          validatePng(data);
          image = join(dir, basename(file, '.html') + '.png');
          const temp = image + '.tmp';
          try { await writeFile(temp, data); await rename(temp, image); }
          finally { await rm(temp, { force: true }); }
          if (thumb) {
            await mkdir(join(dir, 'thumbs'), { recursive: true });
            const small = await client.call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false,
              clip: { x: 0, y: 0, width: W, height: H, scale: THUMB_W / W } });
            const sdata = Buffer.from(small.data || '', 'base64');
            validatePng(sdata, THUMB_W, THUMB_H);
            thumbImage = join(dir, 'thumbs', basename(file, '.html') + '.png');
            await writeFile(thumbImage + '.tmp', sdata);
            await rename(thumbImage + '.tmp', thumbImage);

            if (file === 'card1.html' || isCover) {
              const tiny = await client.call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false,
                clip: { x: 0, y: 0, width: W, height: H, scale: COVER_THUMB_W / W } });
              const tdata = Buffer.from(tiny.data || '', 'base64');
              validatePng(tdata, COVER_THUMB_W, COVER_THUMB_H);
              thumb180Image = join(dir, 'thumbs', basename(file, '.html') + '-180.png');
              await writeFile(thumb180Image + '.tmp', tdata);
              await rename(thumb180Image + '.tmp', thumb180Image);
            }
          }
        }
        results.push({
          file,
          verdict: issues.length ? 'FAIL' : 'PASS',
          issues,
          ...(bottomGap !== null ? { bottomGap, fillPct } : {}),
          ...(lintIssues.length ? { lint: lintIssues } : {}),
          ...(image ? { image } : {}),
          ...(thumbImage ? { thumb: thumbImage } : {}),
          ...(thumb180Image ? { thumb180: thumb180Image } : {}),
        });
      } catch (e) {
        results.push({ file, verdict: 'ERROR', issues: [e.message] });
        const png = join(dir, basename(file, '.html') + '.png');
        try {
          const [p, h] = await Promise.all([stat(png), stat(join(dir, file))]);
          if (p.mtimeMs + 1 < h.mtimeMs) await rename(png, png.replace(/\.png$/, '.stale.png'));
        } catch { /* 没有旧图 */ }
      } finally {
        client?.close();
        if (target?.id) await json(`${base}/json/close/${target.id}`).catch(() => {});
      }
    }

    // 整套级别防遗忘检查：全套渲染且未声明 --zh-only 时，检查是否含随文英语模块。
    const isFullDeck = !numbers.length && !changed && all.length >= 2;
    if (lint && isFullDeck && !zhOnly && !anyVocab) {
      console.error('[warn] missing-english: 全套卡片未检测到随文英语表达模块（.vocab / .expr / .bilingual）。外刊或含心理专有概念请补 1–3 个；纯中文原文可加 --zh-only 跳过。');
      if (results.length) {
        const last = results[results.length - 1];
        last.lint = [...(last.lint || []), { code: 'missing-english', msg: '全套未包含英语学习模块（.vocab / .expr）', where: 'deck' }];
      }
    }

    if (sheet) {
      try {
        const s = await captureSheet(base, dir, all);
        console.error(`[sheet] ${s.sheet} (${s.width}x${s.height}, ${s.count} cards)`);
      } catch (e) { console.error(`[sheet] 失败：${e.message}`); }
    }
  } finally {
    if (browser) {
      await browser.call('Browser.close').catch(() => {});
      browser.close();
    }
    await sleep(300);
    if (edge.exitCode === null) edge.kill();
    for (let i = 0; i < 10; i++) {
      try { await rm(profile, { recursive: true, force: true }); break; }
      catch { if (i === 9) console.error(`Temporary profile still locked: ${profile}`); else await sleep(200); }
    }
  }
  return results;
}

export async function cli(render) {
  const argv = process.argv.slice(2);
  const flags = new Set(argv.filter(a => a.startsWith('-')));
  const pos = argv.filter(a => !a.startsWith('-'));
  const opts = {
    render,
    lint: !flags.has('--no-lint'),
    thumb: flags.has('--thumb'),
    sheet: flags.has('--sheet'),
    changed: flags.has('--changed'),
    zhOnly: flags.has('--zh-only'),
    anyBrand: flags.has('--any-brand'),
  };
  try {
    const results = await runCards(pos[0], pos.slice(1), opts);
    for (const r of results) console.log(JSON.stringify(r));
    if (flags.has('--strict') && results.some(r => r.lint?.length)) {
      console.error('[strict] 存在 lint 问题');
      process.exitCode = 1;
    } else {
      process.exitCode = results.every(r => r.verdict === 'PASS') ? 0 : 1;
    }
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await cli(false);
