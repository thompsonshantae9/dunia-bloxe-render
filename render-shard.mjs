// Render satu shard frame film SineToon (720x1280 JPG) dari halaman
// /film-bersih project Next.js di folder sinetoon/ (next dev port 3123).
// Env: CUSTOM (default hotel), SHARD (0-4), SHARDS (5),
//      TOTAL_FRAMES (1080), FPS (15), OUT_DIR (frames)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const custom = process.env.CUSTOM || 'hotel';
const shard = Number(process.env.SHARD ?? 0);
const shards = Number(process.env.SHARDS ?? 5);
const total = Number(process.env.TOTAL_FRAMES ?? 1080);
const fps = Number(process.env.FPS ?? 15);
const outDir = process.env.OUT_DIR || 'frames';
const W = 720;
const H = 1280;

for (const [name, v] of [['SHARD', shard], ['SHARDS', shards], ['TOTAL_FRAMES', total], ['FPS', fps]]) {
  if (!Number.isFinite(v) || v < 0 || (name !== 'SHARD' && v === 0)) {
    throw new Error(`env ${name} tidak valid: ${process.env[name]}`);
  }
}
if (shard >= shards) throw new Error(`SHARD ${shard} >= SHARDS ${shards}`);

const per = Math.ceil(total / shards);
const start = shard * per;
const end = Math.min(total, start + per);
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
         '--no-sandbox', '--disable-dev-shm-usage'],
});
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));

  const pull = process.env.PULL || '0.42';
  const url = `http://localhost:3123/film-bersih?custom=${encodeURIComponent(custom)}&t=2&pull=${pull}`;
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => typeof window.__setT === 'function', { timeout: 120000 });
  await page.waitForTimeout(2500);

  // Satu shot: seek ke t, tunggu 2 rAF supaya frame Three.js tergambar,
  // lalu salin canvas ke 720x1280 dengan grade lembut SEKALI saja.
  const shot = async (t, file) => {
    const d = await page.evaluate(async ([v, w, h]) => {
      window.__setT(v);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const src = document.querySelector('canvas');
      if (!src) throw new Error('canvas tidak ditemukan di /film-bersih');
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      g.filter = 'brightness(0.92) saturate(0.94) contrast(1.02)';
      g.drawImage(src, 0, 0, w, h);
      return c.toDataURL('image/jpeg', 0.92);
    }, [t, W, H]);
    fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64'));
  };

  const t0 = Date.now();
  for (let f = start; f < end; f++) {
    await shot(f / fps, path.join(outDir, `f${String(f).padStart(4, '0')}.jpg`));
    if (f % 30 === 0) console.log('frame', f, 'ms', Date.now() - t0);
  }
  console.log(JSON.stringify({
    custom, shard, shards, start, end, frames: Math.max(0, end - start),
    total, fps, width: W, height: H, ms: Date.now() - t0, errors,
  }));
} finally {
  await browser.close();
}
