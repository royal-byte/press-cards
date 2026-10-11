#!/usr/bin/env node
// Shared Edge lifecycle for layout checks and rendering; no external dependencies.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, readdir, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const W = 1080, H = 1440, TOL = 2;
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

export function validatePng(data) {
  if (data.length < 24 || data.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a'
      || data.toString('ascii', 12, 16) !== 'IHDR'
      || data.readUInt32BE(16) !== W || data.readUInt32BE(20) !== H) {
    throw new Error('Invalid PNG or dimensions (expected 1080x1440)');
  }
}

export async function runCards(directory, numbers = [], { render = false } = {}) {
  if (!directory) throw new Error('Usage: node render-cards.mjs <directory> [page numbers]');
  const dir = await realpath(resolve(directory));
  if (numbers.some(n => !/^[1-9]\d*$/.test(n))) throw new Error('Page numbers must be positive integers');
  const files = numbers.length ? [...new Set(numbers)].map(n => `card${n}.html`)
    : (await readdir(dir)).filter(f => /^card[1-9]\d*\.html$/.test(f))
      .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  if (!files.length) throw new Error('No cardN.html files found');
  for (const f of files) {
    const full = await realpath(join(dir, f));
    if (!full.startsWith(dir + sep)) throw new Error(`Card outside output directory: ${f}`);
  }
  const edgePath = process.env.PRESS_CARDS_EDGE || [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].find(existsSync);
  if (!edgePath || !existsSync(edgePath)) throw new Error('Edge not found; set PRESS_CARDS_EDGE to its executable');
  const profile = await mkdtemp(join(tmpdir(), 'press-cards-edge-'));
  const edge = spawn(edgePath, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--no-default-browser-check', '--remote-debugging-address=127.0.0.1',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore', windowsHide: true });
  let launchError, browser, base;
  edge.on('error', e => { launchError = e; });
  const results = [];
  try {
    let port;
    for (let i = 0; i < 75; i++) {
      if (launchError) throw launchError;
      // ponytail: Windows Edge's launcher may exit 0 while its browser child starts.
      if (edge.exitCode !== null && edge.exitCode !== 0) throw new Error(`Edge exited: ${edge.exitCode}`);
      try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); } catch { /* starting */ }
      if (port > 0) break;
      await sleep(200);
    }
    if (!port) throw new Error('Edge startup timeout (15s)');
    base = `http://127.0.0.1:${port}`;
    browser = await connect((await json(`${base}/json/version`)).webSocketDebuggerUrl);
    for (const file of files) {
      let client, target;
      try {
        const created = await fetch(`${base}/json/new?about:blank`, { method: 'PUT', signal: AbortSignal.timeout(3000) });
        if (!created.ok) throw new Error(`Create page HTTP ${created.status}`);
        target = await created.json();
        client = await connect(target.webSocketDebuggerUrl);
        await client.call('Page.enable');
        await client.call('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
        const nav = await client.call('Page.navigate', { url: pathToFileURL(join(dir, file)).href });
        if (nav.errorText) throw new Error(nav.errorText);
        let ready = false;
        for (let i = 0; i < 40; i++) {
          const r = await client.call('Runtime.evaluate', { expression: "document.readyState === 'complete'", returnByValue: true });
          if (r.result?.value) { ready = true; break; }
          await sleep(200);
        }
        if (!ready) throw new Error('Page load timeout');
        const fonts = await client.call('Runtime.evaluate', {
          expression: "document.fonts.ready.then(() => true)", awaitPromise: true, returnByValue: true,
        });
        if (fonts.exceptionDetails) throw new Error('Font loading failed');
        const r = await client.call('Runtime.evaluate', { returnByValue: true, expression: `(() => {
          const c = document.querySelector('.card');
          if (!c) return { error: 'Missing .card' };
          if ([...document.images].some(i => !i.complete || !i.naturalWidth)) return { error: 'Image failed to load' };
          const cr = c.getBoundingClientRect();
          let top = cr.top, left = cr.left, bottom = cr.bottom, right = cr.right;
          for (const e of c.querySelectorAll('*')) {
            const b = e.getBoundingClientRect();
            if (!b.width && !b.height) continue;
            top = Math.min(top, b.top); left = Math.min(left, b.left);
            bottom = Math.max(bottom, b.bottom); right = Math.max(right, b.right);
          }
          return { width: cr.width, height: cr.height, x: cr.x, y: cr.y,
            overflow: Math.max(-top, -left, bottom - ${H}, right - ${W}, c.scrollHeight - ${H}, c.scrollWidth - ${W}) };
        })()` });
        const m = r.result?.value;
        if (r.exceptionDetails || !m || m.error) throw new Error(m?.error || 'Layout measurement failed');
        const issues = [];
        if (Math.abs(m.width - W) > TOL || Math.abs(m.height - H) > TOL || Math.abs(m.x) > TOL || Math.abs(m.y) > TOL) issues.push('Card must fill 1080x1440 viewport at (0,0)');
        if (m.overflow > TOL) issues.push(`Content outside canvas: ${Math.ceil(m.overflow)}px`);
        let image;
        if (render) {
          const shot = await client.call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false,
            clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
          const data = Buffer.from(shot.data || '', 'base64');
          validatePng(data);
          image = join(dir, basename(file, '.html') + '.png');
          const temp = image + '.tmp';
          try { await writeFile(temp, data); await rename(temp, image); }
          finally { await rm(temp, { force: true }); }
        }
        results.push({ file, verdict: issues.length ? 'FAIL' : 'PASS', issues, ...(image ? { image } : {}) });
      } catch (e) { results.push({ file, verdict: 'ERROR', issues: [e.message] }); }
      finally {
        client?.close();
        if (target?.id) await json(`${base}/json/close/${target.id}`).catch(() => {});
      }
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
  try {
    const results = await runCards(process.argv[2], process.argv.slice(3), { render });
    for (const r of results) console.log(JSON.stringify(r));
    process.exitCode = results.every(r => r.verdict === 'PASS') ? 0 : 1;
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await cli(false);
