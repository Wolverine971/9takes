#!/usr/bin/env node
// scripts/social-review/read-publish-result.mjs
//
// Reads a background publish session's transcript (JSONL) and prints one line:
//   URL <link>     publish_files returned an artifact link
//   ERROR <why>    the session ended with ARTIFACT_ERROR=<why>
//   (nothing)      not finished yet
// Used by publish-review.sh, which polls it. The transcript is the reliable source:
// the session's screen (`claude logs`) wraps and redraws text into the link.

import { existsSync, readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file || !existsSync(file)) process.exit(0);

const textOf = (content) =>
	typeof content === 'string'
		? content
		: Array.isArray(content)
			? content.map((c) => (typeof c === 'string' ? c : (c?.text ?? ''))).join('\n')
			: '';

const publishIds = new Set();
let url = '';
let error = '';
for (const line of readFileSync(file, 'utf8').split('\n')) {
	if (!line.trim()) continue;
	let entry;
	try {
		entry = JSON.parse(line);
	} catch {
		continue;
	}
	const content = entry?.message?.content;
	if (!Array.isArray(content)) continue;
	for (const block of content) {
		if (block?.type === 'tool_use' && /publish_files|publish_version/.test(block.name || '')) {
			publishIds.add(block.id);
		} else if (
			block?.type === 'tool_result' &&
			publishIds.has(block.tool_use_id) &&
			!block.is_error
		) {
			const found = textOf(block.content).match(
				/https:\/\/claude\.ai\/(?:code\/)?artifact\/[A-Za-z0-9_-]+/
			);
			if (found) url = found[0];
		} else if (block?.type === 'text' && entry?.message?.role === 'assistant') {
			const m = block.text.match(/ARTIFACT_ERROR=([A-Za-z0-9_.:-]+)/);
			if (m) error = m[1];
		}
	}
}
if (url) console.log(`URL ${url}`);
else if (error) console.log(`ERROR ${error}`);
