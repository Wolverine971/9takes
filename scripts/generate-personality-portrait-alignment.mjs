// scripts/generate-personality-portrait-alignment.mjs
// Measure the baked-in violet eye marks without rewriting the portrait assets.
// Run with gen:personality-image-map after adding or replacing a portrait.
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { writeGeneratedFile } from './lib/writeGeneratedFile.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const portraitRoot = path.join(root, 'static/types');
const output = path.join(root, 'src/lib/generated/personalityPortraitAlignment.json');
const files = (await fs.readdir(portraitRoot, { recursive: true }))
	.map((file) => file.split(path.sep).join('/'))
	.filter((file) => /^[1-9]s\/s-.*\.webp$/.test(file))
	.sort();
const cacheFile = path.join(root, 'node_modules/.cache/9takes/portrait-alignment.json');
// A new measurement algorithm or image decoder invalidates old measurements.
const hash = createHash('sha256')
	.update(await fs.readFile(new URL(import.meta.url)))
	.update(JSON.stringify(sharp.versions));

async function measure(file, bytes) {
	const { data, info } = await sharp(bytes)
		.ensureAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });
	// The rail crops square source images to 4:5, so their full vertical span
	// remains visible. Don't apply that geometry to a future non-square source.
	if (info.width !== info.height) throw new Error(`Non-square portrait: ${file}`);
	const rows = new Uint32Array(info.height);
	let count = 0;
	for (let y = 0; y < info.height; y += 1) {
		for (let x = 0; x < info.width; x += 1) {
			const offset = (y * info.width + x) * 4;
			const r = data[offset];
			const g = data[offset + 1];
			const b = data[offset + 2];
			const a = data[offset + 3];
			if (a > 100 && b > r * 1.12 && r > g * 1.3 && b - g > 35 && r > 45) {
				rows[y] += 1;
				count += 1;
			}
		}
	}
	if (count < info.width * info.height * 0.01) {
		throw new Error(`No reliable violet eye mark: ${file}`);
	}
	// Trim sparse antialiasing/brush tips before finding the visual center.
	let cumulative = 0;
	let top;
	let bottom;
	for (let y = 0; y < rows.length; y += 1) {
		cumulative += rows[y];
		if (top === undefined && cumulative >= count * 0.05) top = y;
		if (cumulative >= count * 0.95) {
			bottom = y;
			break;
		}
	}
	const center = (top + bottom + 1) / (2 * info.height);
	if (center < 0.3 || center > 0.6) throw new Error(`Review eye mark position: ${file}`);
	return Number(center.toFixed(6));
}

let cached;
try {
	cached = JSON.parse(await fs.readFile(cacheFile, 'utf8'));
} catch {
	// A fresh checkout or an interrupted cache write can rebuild from the portraits.
}
const alignment = {};
const nextCache = {};
let measured = 0;
for (const file of files) {
	const bytes = await fs.readFile(path.join(portraitRoot, file));
	const digest = hash.copy().update(bytes).digest('hex');
	let center = cached?.[digest];
	if (!Number.isFinite(center) || center < 0.3 || center > 0.6) {
		center = await measure(file, bytes);
		measured++;
	}
	alignment[`/types/${file}`] = center;
	nextCache[digest] = center;
}

await writeGeneratedFile(output, `${JSON.stringify(alignment, null, '\t')}\n`);
if (measured || Object.keys(cached ?? {}).length !== Object.keys(nextCache).length) {
	try {
		await fs.mkdir(path.dirname(cacheFile), { recursive: true });
		await writeGeneratedFile(cacheFile, JSON.stringify(nextCache));
	} catch (error) {
		console.warn(`Could not cache portrait measurements: ${error.message}`);
	}
}
console.log(`Portrait eye marks: ${files.length} total, ${measured} measured.`);
