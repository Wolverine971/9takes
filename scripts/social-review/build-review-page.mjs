#!/usr/bin/env node
// scripts/social-review/build-review-page.mjs
//
// Turns one warmup run's review folder into a single visual review page:
//   <dir>/review.json   written by the warmup command (shape: docs/social-review/README.md)
//   <dir>/shots/*.jpg   screenshots the run saved with save_to_disk
//   -> <dir>/index.html (static HTML, every value escaped, images by relative path)
//
// The page is published as a private claude.ai artifact by publish-review.sh.
// Usage: node scripts/social-review/build-review-page.mjs <review-dir>
// Exit 0 = page written. Exit 1 = review.json missing or unusable (reason on stderr).

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
if (!dir) {
	console.error('usage: build-review-page.mjs <review-dir>');
	process.exit(2);
}

const fail = (msg) => {
	console.error(`build-review-page: ${msg}`);
	process.exit(1);
};

let review;
try {
	review = JSON.parse(readFileSync(path.join(dir, 'review.json'), 'utf8'));
} catch (err) {
	fail(`cannot read ${path.join(dir, 'review.json')}: ${err.message}`);
}

const PLATFORMS = {
	instagram: { name: 'Instagram', open: 'Open on Instagram', itemWord: 'post' },
	quora: { name: 'Quora', open: 'Open on Quora', itemWord: 'question' },
	twitter: { name: 'X', open: 'Open on X', itemWord: 'post' }
};
const platform = PLATFORMS[review.platform];
if (!platform) fail(`platform must be one of ${Object.keys(PLATFORMS).join(', ')}`);
if (!/^\d{4}-\d{2}-\d{2}$/.test(review.date || '')) fail('date must be YYYY-MM-DD');

const warnings = [];
const esc = (v) =>
	String(v ?? '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
const list = (v) => (Array.isArray(v) ? v : []);
const safeUrl = (u) => (/^https:\/\//i.test(u || '') ? u : '');

// A shot must be a file inside shots/ that exists; anything else is dropped with a warning.
const shotPath = (rel, where) => {
	if (!rel) return '';
	const clean = path.posix.normalize(String(rel)).replace(/^\.\//, '');
	if (!clean.startsWith('shots/') || clean.includes('..') || !/\.(jpe?g|png|webp)$/i.test(clean)) {
		warnings.push(`${where}: screenshot path "${rel}" is not a shots/ image, left out`);
		return '';
	}
	if (!existsSync(path.join(dir, clean))) {
		warnings.push(`${where}: screenshot ${clean} is missing, left out`);
		return '';
	}
	return clean;
};

const [y, m, d] = review.date.split('-').map(Number);
const dateWords = new Date(y, m - 1, d).toLocaleDateString('en-US', {
	weekday: 'long',
	month: 'long',
	day: 'numeric'
});

const status = ['ok', 'partial', 'blocked'].includes(review.status) ? review.status : 'ok';
const items = list(review.items);
const skipped = list(review.skipped);
const stats = list(review.stats).slice(0, 6);
const notes = list(review.notes);
const title = `${platform.name} research, ${dateWords}`;
const headline =
	review.headline ||
	(status === 'blocked'
		? `Blocked today. Nothing was researched.`
		: `${items.length} ${platform.itemWord}${items.length === 1 ? '' : 's'} worth your time today`);

const figure = (src, alt, cls = 'shot') =>
	src
		? `<button class="${cls}" type="button" data-full="${esc(src)}" aria-label="Enlarge screenshot: ${esc(alt)}"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"></button>`
		: `<div class="${cls} noshot">No screenshot</div>`;

const itemCard = (it, i) => {
	const n = it.rank ?? i + 1;
	const where = `item ${n}`;
	const main = shotPath(it.shot, where);
	const extra = list(it.extra_shots)
		.map((s) => shotPath(s, where))
		.filter(Boolean);
	const url = safeUrl(it.url);
	const facts = list(it.facts)
		.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`)
		.join('');
	const draft = it.draft
		? `<div class="draft"><div class="drafthead"><span>${esc(it.draft_label || 'Draft reply')}</span><button class="copy" type="button" data-copy="${esc(it.draft)}">Copy</button></div><p>${esc(it.draft)}</p></div>`
		: '';
	return `<article class="item" id="item-${esc(n)}">
<div class="pics">${figure(main, it.title)}${extra.length ? `<div class="extra">${extra.map((s) => figure(s, it.title, 'shot small')).join('')}</div>` : ''}</div>
<div class="head">
<div class="rank">${esc(n)}</div>
<h2>${esc(it.title)}</h2>
${it.author ? `<p class="author">${esc(it.author)}</p>` : ''}
${it.action ? `<p class="action">${esc(it.action)}</p>` : ''}
</div>
<div class="body">
${facts ? `<dl class="facts">${facts}</dl>` : ''}
${it.why ? `<h3>Why this one</h3><p>${esc(it.why)}</p>` : ''}
${it.angle ? `<h3>Angle</h3><p>${esc(it.angle)}</p>` : ''}
${draft}
${url ? `<a class="open" href="${esc(url)}" target="_blank" rel="noopener">${platform.open}</a>` : ''}
</div>
</article>`;
};

const blocked = review.blocked || {};
const blockedShot = shotPath(blocked.shot, 'blocked');
const blockedBand =
	status === 'blocked' || review.blocked
		? `<section class="band blocked"><div class="wrap">
<h2>What you need to do</h2>
${blocked.fix ? `<p class="fix">${esc(blocked.fix)}</p>` : ''}
${blocked.reason ? `<p><strong>Why it stopped:</strong> ${esc(blocked.reason)}</p>` : ''}
${blockedShot ? `<div class="blockedshot">${figure(blockedShot, 'What the browser showed')}</div>` : ''}
</div></section>`
		: '';

const jump = items.length
	? `<nav class="jump scroll" aria-label="Items">${items
			.map(
				(it, i) =>
					`<a href="#item-${esc(it.rank ?? i + 1)}"><b>${esc(it.rank ?? i + 1)}</b><span>${esc(it.title)}</span></a>`
			)
			.join('')}</nav>`
	: '';

const skippedRows = skipped
	.map((s, i) => {
		const shot = shotPath(s.shot, `skipped ${i + 1}`);
		const url = safeUrl(s.url);
		return `<tr><td>${shot ? figure(shot, s.title, 'shot thumb') : ''}</td><td>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : esc(s.title)}</td><td>${esc(s.reason)}</td></tr>`;
	})
	.join('');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;800&display=swap" rel="stylesheet">
<style>
/* VOICE work: a morning review desk, read fast and acted on
   IDEA a photographer's contact sheet with the picks marked in red grease pencil
   PICTURE the real screenshots, large, one per pick, the draft beside each
   COLOUR white sheet, black ink, grease-pencil red for picks and actions; night #0e1116
   TYPE Figtree 800 display + Figtree text
   LAYOUT laptop: shot left, verdict and draft right per row; phone: title, shot, draft stacked */
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#0e1116);--ink:light-dark(#111111,#eceef2);--quiet:light-dark(#5b5f66,#a3a8b2);--line:light-dark(#e3e4e7,#262a33);--sheet:light-dark(#f3f3f1,#161a21);--red:light-dark(#d81e2c,#ff5a63);--redsoft:light-dark(#fdecee,#3a1a1e)}
:root[data-theme=light]{color-scheme:light}
:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html,body{margin:0}
body{background:var(--bg);color:var(--ink);font:16px/1.55 Figtree,system-ui,-apple-system,sans-serif;overflow-x:clip}
.band{padding-block:clamp(24px,4vw,48px);padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
.wrap{max-width:1240px;margin:0 auto}
a{color:inherit}
header.band{background:var(--sheet);border-bottom:1px solid var(--line)}
.kicker{margin:0 0 6px;color:var(--quiet);font-weight:600}
h1{margin:0;font-size:clamp(30px,4.6vw,48px);line-height:1.05;letter-spacing:-.02em;font-weight:800;text-wrap:balance;max-width:24ch}
.pill{display:inline-block;margin-top:14px;padding:4px 12px;border-radius:99px;font-weight:600;font-size:14px;background:var(--redsoft);color:var(--red)}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(9em,1fr));gap:12px;margin-top:24px}
.stats div{border-top:2px solid var(--ink);padding-top:8px}
.stats b{display:block;font-size:clamp(24px,3vw,32px);font-weight:800;line-height:1.1;white-space:nowrap}
.stats span{color:var(--quiet);font-size:14px}
.jump{display:flex;gap:8px;margin-top:22px;padding-bottom:4px}
.scroll{overflow-x:auto}
.jump a{flex:none;max-width:22em;white-space:nowrap;text-decoration:none;border:1px solid var(--line);background:var(--bg);border-radius:99px;padding:10px 14px;font-size:14px;min-height:44px;display:flex;align-items:center;gap:6px}
.jump b{color:var(--red);flex:none}
.jump span{overflow:hidden;text-overflow:ellipsis}
.blocked{background:var(--redsoft)}
.blocked h2{margin:0 0 8px;font-size:24px;color:var(--red)}
.fix{font-size:18px;font-weight:600;max-width:65ch}
.blockedshot{max-width:640px;margin-top:16px}
.item{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);grid-template-areas:"pics head" "pics body";grid-template-rows:auto 1fr;column-gap:clamp(20px,3vw,40px);row-gap:0;padding-block:32px;border-bottom:1px solid var(--line);max-width:1240px;margin:0 auto}
.pics{grid-area:pics;display:grid;gap:10px;align-content:start}
.head{grid-area:head}
.body{grid-area:body}
.extra{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px}
.shot{display:block;width:100%;padding:0;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:var(--sheet);cursor:zoom-in}
.shot img{display:block;width:100%;height:auto;max-height:720px;object-fit:cover;object-position:top}
.shot.small img{max-height:160px}
.shot.thumb{width:88px}
.shot.thumb img{max-height:88px}
.noshot{display:grid;place-items:center;min-height:120px;color:var(--quiet);cursor:default}
.rank{width:44px;height:44px;border:3px solid var(--red);border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:20px;color:var(--red);transform:rotate(-6deg)}
.item h2{margin:12px 0 4px;font-size:clamp(22px,2.4vw,28px);line-height:1.15;letter-spacing:-.01em;text-wrap:balance}
.author{margin:0;color:var(--quiet);font-weight:600}
.action{margin:10px 0 0;font-weight:800;color:var(--red)}
.facts{display:flex;flex-wrap:wrap;gap:8px 20px;margin:14px 0 0}
.facts div{display:flex;flex-direction:column}
.facts dt{font-size:13px;color:var(--quiet)}
.facts dd{margin:0;font-weight:800;white-space:nowrap}
.item h3{margin:18px 0 2px;font-size:14px;color:var(--quiet);font-weight:600}
.item p{margin:0;max-width:65ch}
.draft{margin-top:18px;border:2px solid var(--ink);border-radius:8px;background:var(--sheet)}
.drafthead{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 6px 6px 14px;border-bottom:1px solid var(--line);font-size:14px;font-weight:600}
.draft p{padding:12px 14px;font-size:17px;white-space:pre-wrap}
button.copy,.open{min-height:44px;padding:0 16px;border-radius:6px;font:600 15px Figtree,system-ui,sans-serif;cursor:pointer}
button.copy{border:1px solid var(--line);background:var(--bg);color:var(--ink)}
.open{display:inline-flex;align-items:center;margin-top:18px;background:var(--red);color:#fff;text-decoration:none}
button:focus-visible,a:focus-visible{outline:3px solid var(--red);outline-offset:2px}
section.more{max-width:1240px;margin:0 auto}
.more h2{font-size:22px;margin:0 0 12px}
table{border-collapse:collapse;width:100%}
th,td{text-align:left;vertical-align:top;padding:10px 8px;border-bottom:1px solid var(--line)}
th{font-size:13px;color:var(--quiet);font-weight:600}
.notes li{margin-bottom:6px;max-width:75ch}
footer{color:var(--quiet);font-size:14px}
footer code{overflow-wrap:anywhere}
dialog{border:0;padding:0;background:transparent;max-width:96vw;max-height:94vh}
dialog::backdrop{background:rgb(0 0 0/.8)}
dialog img{display:block;max-width:96vw;max-height:88vh;border-radius:6px}
dialog button{margin-top:8px;min-height:44px;padding:0 18px;border-radius:6px;border:0;font:600 15px Figtree,system-ui,sans-serif}
@media(max-width:760px){.item{grid-template-columns:minmax(0,1fr);grid-template-areas:"head" "pics" "body";grid-template-rows:auto;row-gap:14px}.shot img{max-height:560px}}
@media(max-width:600px){table{font-size:14px}.stack thead{display:none}.stack tr{display:grid;padding-block:10px;border-bottom:1px solid var(--line)}.stack td{border:0;padding:3px 0}}
</style>
</head>
<body>
<header class="band"><div class="wrap">
<p class="kicker">9takes ${esc(platform.name)} research, ${esc(dateWords)}</p>
<h1>${esc(headline)}</h1>
${status !== 'ok' ? `<span class="pill">${status === 'blocked' ? 'Blocked: needs you' : 'Partial run'}</span>` : ''}
${stats.length ? `<div class="stats">${stats.map((s) => `<div><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('')}</div>` : ''}
${jump}
</div></header>
${blockedBand}
<main class="band" style="padding-top:0">
${items.map(itemCard).join('\n')}
${!items.length && status !== 'blocked' ? `<p style="max-width:1240px;margin:32px auto">Nothing cleared the bar today, so there is nothing to act on.</p>` : ''}
${skipped.length ? `<section class="more band" style="padding-inline:0"><h2>Looked at and passed on (${skipped.length})</h2><div class="scroll"><table class="stack"><thead><tr><th></th><th>${esc(platform.itemWord[0].toUpperCase() + platform.itemWord.slice(1))}</th><th>Why not</th></tr></thead><tbody>${skippedRows}</tbody></table></div></section>` : ''}
${notes.length ? `<section class="more band" style="padding-inline:0"><h2>Notes from the run</h2><ul class="notes">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></section>` : ''}
</main>
<footer class="band"><div class="wrap">Research and drafts only: nothing was posted, liked, followed or messaged.${review.doc ? ` Full notes: <code>${esc(review.doc)}</code>` : ''}</div></footer>
<dialog id="zoom"><img id="zoomimg" alt=""><button type="button" id="zoomclose">Close</button></dialog>
<script>
{
	const dlg = document.getElementById('zoom');
	const img = document.getElementById('zoomimg');
	for (const b of document.querySelectorAll('[data-full]')) {
		b.addEventListener('click', () => {
			img.src = b.dataset.full;
			img.alt = b.querySelector('img')?.alt || '';
			try { dlg.showModal(); } catch { window.open(b.dataset.full); }
		});
	}
	document.getElementById('zoomclose').addEventListener('click', () => dlg.close());
	dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
	for (const b of document.querySelectorAll('button.copy')) {
		b.addEventListener('click', async () => {
			try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; }
			catch { b.textContent = 'Select the text to copy'; }
			setTimeout(() => { b.textContent = 'Copy'; }, 1800);
		});
	}
}
</script>
</body>
</html>
`;

writeFileSync(path.join(dir, 'index.html'), html);
for (const w of warnings) console.error(`build-review-page: warning: ${w}`);
console.log(
	`build-review-page: wrote ${path.join(dir, 'index.html')} (${items.length} items, ${skipped.length} passed on, ${warnings.length} warnings)`
);
