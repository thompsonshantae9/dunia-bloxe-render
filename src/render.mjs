import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shard = Number(process.env.SHARD ?? 0);
const shards = Number(process.env.SHARDS ?? 5);
const total = Number(process.env.TOTAL_FRAMES ?? 150);
const width = Number(process.env.WIDTH ?? 540);
const height = Number(process.env.HEIGHT ?? 960);
const out = path.join(root, 'out', `shard-${shard}`);
await fs.mkdir(out, { recursive: true });

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const server = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (p === '/') p = '/src/scene.html';
    const file = path.join(root, p);
    if (!file.startsWith(root)) throw new Error('bad path');
    const data = await fs.readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('not found');
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--disable-dev-shm-usage']
});
try {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.on('pageerror', e => { throw e; });
  await page.goto(`http://127.0.0.1:${port}/src/scene.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__ready === true);
  const per = Math.ceil(total / shards);
  const start = shard * per;
  const end = Math.min(total, start + per);
  for (let frame = start; frame < end; frame++) {
    await page.evaluate(([f, t]) => window.renderAt(f, t), [frame, total]);
    await page.screenshot({ path: path.join(out, `frame-${String(frame).padStart(6, '0')}.png`) });
  }
  console.log(JSON.stringify({ shard, start, end, frames: Math.max(0, end - start), width, height }));
} finally {
  await browser.close();
  server.close();
}
