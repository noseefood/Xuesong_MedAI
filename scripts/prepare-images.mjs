import { mkdir, readdir, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { parse } from 'smol-toml';

// GitHub Pages serves static files. Prepare the small display sizes at build
// time and leave the full-size originals available for the gallery viewer.
const root = path.resolve('public');
const output = path.join(root, 'optimized');
const config = parse(readFileSync('content/config.toml', 'utf8'));
const scriptMtime = (await stat(import.meta.filename)).mtimeMs;
const jobs = [];

function preview(file, width, quality, square = false) {
  const src = path.join(root, file);
  const dest = path.join(output, file + '.' + width + '.webp');
  jobs.push(async () => {
    const current = await stat(dest).catch(() => null);
    if (current && current.mtimeMs >= scriptMtime && current.mtimeMs >= (await stat(src)).mtimeMs) return;
    await mkdir(path.dirname(dest), { recursive: true });
    await sharp(src).rotate().resize({
      width,
      height: square ? width : undefined,
      withoutEnlargement: true,
    }).webp({ quality }).toFile(dest);
  });
}

if (!/^(https?:|\/\/|data:)/.test(config.author.avatar)) {
  for (const width of [224, 496]) preview(config.author.avatar, width, 86, true);
}
preview('icons/xuesong_icon_US.png', 424, 83);

for (const dir of ['blogs-thumbs', 'publications-thumbs']) {
  const files = await readdir(path.join(root, dir), { recursive: true }).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  for (const name of files) {
    if (!/\.(jpe?g|webp|png)$/i.test(name)) continue;
    const gallery = dir === 'blogs-thumbs';
    preview(path.join(dir, name), gallery ? 360 : 480, gallery ? 77 : 87, gallery);
  }
}

// Bound concurrent decodes on both laptops and CI.
async function processQueue() {
  while (jobs.length) await jobs.pop()();
}
await Promise.all(Array.from({ length: 4 }, processQueue));
