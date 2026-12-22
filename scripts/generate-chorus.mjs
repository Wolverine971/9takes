// scripts/generate-chorus.mjs
//
// Generates editorial candidates for the personality-analysis Chorus: one
// evergreen question per person plus the nine takes that answer it. Candidate
// runs are read-only. --publish requires exact human-reviewed copy or explicit
// --auto-approve, which uses the independent veto editor. Nothing is
// generated live on page view.
// See docs/product/the-chorus-vision.md.
//
// Usage:
//   node scripts/generate-chorus.mjs --slug=khloe-kardashian
//       # Generate an editorial candidate and print it. No database writes.
//   node scripts/generate-chorus.mjs --slug=khloe-kardashian \
//     --question="What's a favor you say yes to, then resent later?" \
//     --publish
//       # Publish exact human-reviewed copy and generate its nine takes.
//   node scripts/generate-chorus.mjs --limit=20       # dry-run candidate batch
//
// Every question is checked against every question already on the site, and a near repeat is
// rejected (scripts/lib/questionRepeats.mjs). --allow-repeat skips that check for exact
// human-reviewed copy only.
//   CHORUS_QUESTION_MODEL=anthropic/claude-sonnet-5.5 node scripts/generate-chorus.mjs

import { readFileSync } from 'fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import {
	FAILED_PATTERN_EXAMPLES,
	RESPONSE_PROVEN_EXAMPLES,
	assertQuestionQuality,
	inspectQuestion,
	lifeAreasFor
} from './question-quality.mjs';
import {
	buildRepeatSystemPrompt,
	buildRepeatUserPrompt,
	findWordingRepeat,
	readRepeatVerdicts
} from './lib/questionRepeats.mjs';
import { DEFAULT_HOST_USER_ID } from '../src/lib/hostUserId.js';

dotenv.config({ path: '.env.local' });
dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
const OPENROUTER_KEY = process.env.PRIVATE_OPENROUTER_API_KEY;
const QUESTION_MODEL = process.env.CHORUS_QUESTION_MODEL || 'anthropic/claude-sonnet-5.5';
const REVIEW_MODEL = process.env.CHORUS_REVIEW_MODEL || QUESTION_MODEL;
const TAKES_MODEL = process.env.CHORUS_MODEL || 'google/gemini-3.5-flash-lite';

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) throw new Error('Supabase env not set');
if (!OPENROUTER_KEY) throw new Error('PRIVATE_OPENROUTER_API_KEY not set');

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
	auth: { autoRefreshToken: false, persistSession: false }
});

const args = process.argv.slice(2);
const FORCE = args.includes('--force');
const SLUG = args.find((a) => a.startsWith('--slug='))?.split('=')[1];
const REVIEWED_QUESTION = args
	.find((a) => a.startsWith('--question='))
	?.slice('--question='.length);
const PUBLISH = args.includes('--publish');
// DJ authorized unattended, quality-gated questions for the daily publisher on
// 2026-11-17. Manual --question still publishes the exact approved wording.
const AUTO_APPROVE = args.includes('--auto-approve');
const INCLUDE_UNPUBLISHED = args.includes('--include-unpublished');
const LIMIT = Number(args.find((a) => a.startsWith('--limit='))?.split('=')[1]) || Infinity;
// Restrict a batch run to an explicit set, so a partially-completed backfill can
// be resumed without regenerating the people already done.
const ONLY = (args.find((a) => a.startsWith('--only='))?.slice('--only='.length) || '')
	.split(',')
	.map((slug) => slug.trim())
	.filter(Boolean);
// Extra questions the model must not reproduce, one per line. Used to carry
// already-chosen copy from a previous partial run into this one's avoid-list.
const AVOID_FILE = args.find((a) => a.startsWith('--avoid-file='))?.slice('--avoid-file='.length);
const ALLOW_REPEAT = args.includes('--allow-repeat');
// Fresh sets of eight candidates to try before giving up on a person.
const MAX_SLATES = 5;

if (PUBLISH && (!SLUG || (!REVIEWED_QUESTION?.trim() && !AUTO_APPROVE))) {
	throw new Error(
		'--publish requires one --slug and either approved --question copy or --auto-approve'
	);
}
if (AUTO_APPROVE && (!PUBLISH || !SLUG || REVIEWED_QUESTION))
	throw new Error('--auto-approve requires --publish and one --slug, without --question');
if (INCLUDE_UNPUBLISHED && !SLUG)
	throw new Error('--include-unpublished requires one explicit --slug');
if (ALLOW_REPEAT && !REVIEWED_QUESTION)
	throw new Error('--allow-repeat only applies to approved --question copy');
if (REVIEWED_QUESTION && !SLUG) {
	throw new Error('--question requires exactly one --slug');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ARCHETYPES = {
	1: 'The Reformer',
	2: 'The Helper',
	3: 'The Achiever',
	4: 'The Individualist',
	5: 'The Investigator',
	6: 'The Loyalist',
	7: 'The Enthusiast',
	8: 'The Challenger',
	9: 'The Peacemaker'
};

const TYPE_REFERENCE = `Type 1 (The Reformer): wants integrity; fears being corrupt or wrong.
Type 2 (The Helper): wants to be loved; fears being unwanted.
Type 3 (The Achiever): wants to be valuable; fears being worthless without success.
Type 4 (The Individualist): wants a unique identity; fears being ordinary or insignificant.
Type 5 (The Investigator): wants competence and clarity; fears being depleted or overwhelmed.
Type 6 (The Loyalist): wants security; fears being without support.
Type 7 (The Enthusiast): wants freedom and good experiences; fears being trapped in pain.
Type 8 (The Challenger): wants control and self-protection; fears being controlled or vulnerable.
Type 9 (The Peacemaker): wants peace and harmony; fears conflict and loss of connection.`;

function buildQuestionSystemPrompt() {
	return `You are the senior question editor for 9takes: "one question, nine perspectives."

Write questions that make people remember a real moment before they start explaining themselves. You will receive eight areas of ordinary life and every question 9takes has already asked. For each area, invent one small, specific situation that none of the existing questions touch, then write exactly one candidate about it. Do not make eight paraphrases of one idea.

A publishable 9takes question:
- creates an instant answer: the reader can begin with a specific thing, person, memory, first thought, or action within three seconds;
- has a concrete foothold in ordinary life while leaving the meaning open;
- is lightly exposing without demanding trauma or a polished life lesson;
- allows several emotionally different answers without suggesting which one is mature or correct;
- reveals personality through the answers, never by assigning a personality to the reader;
- sounds natural enough to text to a friend and uses everyday words instead of workplace, coaching, or editorial language;
- uses 7 to 22 words and asks one clean question ending in "?".

Reject candidates that:
- ask "How do you decide...", "How do you navigate...", "What guides your decision...", or "What does ... look like?";
- use a forced choice with "whether to", "would you rather", or a list of options;
- ask for advice, a theory, a value statement, or a generalized personality rule;
- sound philosophical, therapeutic, inspirational, corporate, or poetic;
- assume unusual success, sacrifice, status, trauma, or a type-coded fixation;
- mention a celebrity, personality system, Enneagram type, or archetype;
- have one obviously admirable answer.

A candidate is rejected as a repeat if the same true story would answer both it and an existing question. Swapping friend for coworker, or asking about a face instead of a phone, does not make an old situation new.

For each candidate, write three short sample answers that are genuinely different from one another. If the samples collapse into the same moral or personality stereotype, reject that candidate. Name one specific risk or weakness; "none" is not an acceptable self-critique. Score each surviving candidate from 1 to 5 on instant_answer, specificity, perspective_spread, and natural_voice. The winner must score at least 4 in every category.

Generate eight substantially different candidates, then choose the strongest. Return strict JSON only:
{"candidates":[{"scene_number":number,"scene":string,"question":string,"sample_answers":[string,string,string],"scores":{"instant_answer":number,"specificity":number,"perspective_spread":number,"natural_voice":number},"risk":string}],"question":string}

Response-proven examples and what they teach (learn the shape; do not reuse the wording):
${RESPONSE_PROVEN_EXAMPLES.map((example) => `- "${example.question}" — ${example.lesson}`).join('\n')}

Failed examples (do not imitate or lightly paraphrase them):
${FAILED_PATTERN_EXAMPLES.map((example) => `- "${example.question}" — ${example.reason}`).join('\n')}

"scene_number" is the area's number and "scene" is the situation you invented, in one plain sentence.`;
}

// The model never sees the profile name, biography, occupation, persona title, or Enneagram
// type (the old generator leaked those signals into the premise), so without the full list of
// used questions separate runs converge on the same few moments.
function buildQuestionUserPrompt(areas, usedQuestions, rejected) {
	const rejectedBlock = rejected.length
		? `\n\nJust rejected as repeats. Stay well away from these situations too:\n${rejected.map((question) => `- ${question}`).join('\n')}`
		: '';

	return `Already asked on 9takes (${usedQuestions.length}). Every one of these situations is taken:
${usedQuestions.map((entry) => `- ${entry.question}`).join('\n')}${rejectedBlock}

Areas of life:
${areas.map((area, index) => `${index + 1}. ${area}`).join('\n')}

Write exactly one candidate for each numbered area. Vary the opening words and the shape of the sentence across all eight. Keep each one ordinary, specific, and open. JSON only.`;
}

function buildQuestionReviewSystemPrompt() {
	return `You are the veto editor for 9takes question candidates. You did not write these candidates. Be skeptical and do not preserve a candidate merely because it is grammatical.

Pass a question only when:
- a reader can begin a real answer within three seconds;
- it creates a concrete foothold but opens an emotionally revealing angle;
- the three sample answers differ in motive, assumption, feeling, or reaction, not merely in their nouns;
- no answer is framed as more mature, kind, brave, or correct;
- the premise does not assign the reader a personality, wound, achievement, or Enneagram fixation;
- it sounds like something a perceptive friend would actually text.

Reject a question when:
- it merely repeats the supplied scene or asks when the scene last happened;
- it asks for a general rule, advice, decision framework, theory, or life lesson;
- its sample answers are interchangeable examples of the same emotional response;
- it is generic enough to belong on any engagement-bait account;
- it sounds like HR, therapy, coaching, philosophy, or AI copy;
- it relies on a forced choice, unusual status, or one admirable answer.

Score each candidate from 1 to 5 on instant_answer, specificity, perspective_spread, and natural_voice. Passing requires at least 4 in every category. Choose one winner only from passing candidates. It is valid for every candidate to fail.

Return strict JSON only:
{"reviews":[{"scene_number":number,"pass":boolean,"reason":string,"scores":{"instant_answer":number,"specificity":number,"perspective_spread":number,"natural_voice":number}}],"winner_scene_number":number|null}`;
}

function buildQuestionReviewUserPrompt(candidates) {
	return JSON.stringify({
		candidates: candidates.map((candidate) => ({
			scene_number: candidate.sceneNumber,
			scene: candidate.scene,
			question: candidate.question,
			sample_answers: candidate.sampleAnswers,
			claimed_risk: candidate.risk
		}))
	});
}

function buildTakesSystemPrompt() {
	return `You write the nine distinct answer perspectives for 9takes.

The exact public question has already passed the required editorial approval. Do not revise it.

Write one answer per Enneagram emotional logic (types 1 through 9). Reference:
${TYPE_REFERENCE}

- Each answer is first person, 1 to 2 sentences, and directly answers the exact question.
- Ground the answer in a concrete reaction or decision. Sound like a real person talking, not a poet or therapist.
- Never name the type or archetype inside the answer.
- Do not simply paraphrase the core fear/desire. Let the logic shape the response naturally.
- Make all nine distinct enough that the reader feels a genuine spread of human responses.

Return strict JSON only:
{"takes":[{"type":1,"take":string},{"type":2,"take":string},... all nine in order]}`;
}

function buildTakesUserPrompt(question) {
	return `Exact approved question: ${question}\n\nWrite the nine answers. JSON only.`;
}

function parseJson(content) {
	let text = (content || '').trim();
	// strip code fences if present
	text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
	const start = text.indexOf('{');
	const end = text.lastIndexOf('}');
	if (start >= 0 && end > start) text = text.slice(start, end + 1);
	return JSON.parse(text);
}

async function callOpenRouter(
	systemPrompt,
	userPrompt,
	{ temperature, maxTokens, model = QUESTION_MODEL }
) {
	const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${OPENROUTER_KEY}`,
			'Content-Type': 'application/json',
			'HTTP-Referer': 'https://9takes.com',
			'X-Title': '9takes Chorus Pregen'
		},
		body: JSON.stringify({
			model,
			temperature,
			max_tokens: maxTokens,
			response_format: { type: 'json_object' },
			messages: [
				{ role: 'system', content: systemPrompt },
				{ role: 'user', content: userPrompt }
			]
		}),
		signal: AbortSignal.timeout(120000)
	});

	if (!res.ok) throw new Error(`OpenRouter ${res.status}: ${(await res.text()).slice(0, 200)}`);
	const data = await res.json();
	const content = data?.choices?.[0]?.message?.content;
	return parseJson(content);
}

// Retry transient failures (rate limits, network) with exponential backoff.
async function withRetries(operation) {
	const delays = [0, 2000, 5000, 12000];
	let lastErr;
	for (let attempt = 0; attempt < delays.length; attempt++) {
		if (delays[attempt]) await sleep(delays[attempt]);
		try {
			return await operation();
		} catch (e) {
			lastErr = e;
		}
	}
	throw lastErr;
}

async function reviewQuestionCandidates(candidates) {
	const parsed = await withRetries(() =>
		callOpenRouter(buildQuestionReviewSystemPrompt(), buildQuestionReviewUserPrompt(candidates), {
			temperature: 0.15,
			maxTokens: 2600,
			model: REVIEW_MODEL
		})
	);
	const reviews = (parsed.reviews || []).map((review) => ({
		sceneNumber: Number(review.scene_number) || 0,
		passed: review.pass === true,
		reason: String(review.reason || '').trim(),
		scores: {
			instant_answer: Number(review.scores?.instant_answer) || 0,
			specificity: Number(review.scores?.specificity) || 0,
			perspective_spread: Number(review.scores?.perspective_spread) || 0,
			natural_voice: Number(review.scores?.natural_voice) || 0
		}
	}));
	const reviewSceneNumbers = new Set(reviews.map((review) => review.sceneNumber));
	if (candidates.some((candidate) => !reviewSceneNumbers.has(candidate.sceneNumber))) {
		throw new Error('veto editor must review every candidate it was given');
	}

	return {
		reviewsByScene: new Map(reviews.map((review) => [review.sceneNumber, review])),
		winnerSceneNumber: Number(parsed.winner_scene_number) || null
	};
}

/** AI pass over every question on the site. Returns the verdict per candidate number. */
async function checkForRepeats(candidates, usedQuestions) {
	const numbered = candidates.map((candidate) => ({
		number: candidate.sceneNumber,
		question: candidate.question
	}));
	return withRetries(async () =>
		readRepeatVerdicts(
			await callOpenRouter(
				buildRepeatSystemPrompt(),
				buildRepeatUserPrompt(numbered, usedQuestions),
				{ temperature: 0, maxTokens: 1600, model: REVIEW_MODEL }
			),
			numbered,
			usedQuestions
		)
	);
}

async function draftCandidates(areas, usedQuestions, rejected) {
	const parsed = await withRetries(() =>
		callOpenRouter(
			buildQuestionSystemPrompt(),
			buildQuestionUserPrompt(areas, usedQuestions, rejected),
			{ temperature: 0.7, maxTokens: 4200, model: QUESTION_MODEL }
		)
	);
	const clean = (value) =>
		String(value || '')
			.replace(/\s+/g, ' ')
			.trim();
	const candidates = (parsed.candidates || []).map((candidate) => {
		const question = clean(candidate.question);
		return {
			sceneNumber: Number(candidate.scene_number) || 0,
			scene: clean(candidate.scene),
			question,
			sampleAnswers: (candidate.sample_answers || []).map(clean).filter(Boolean).slice(0, 3),
			risk: clean(candidate.risk),
			quality: inspectQuestion(question),
			repeatOf: findWordingRepeat(question, usedQuestions)?.match.question ?? null,
			editorialReview: null
		};
	});
	// The model sometimes skips or doubles an area. Keep the usable ones: every candidate still
	// has to pass the same checks, so a short slate only means fewer chances.
	const usable = candidates.filter(
		(candidate, index) =>
			candidate.question &&
			candidate.sceneNumber >= 1 &&
			candidate.sceneNumber <= areas.length &&
			candidates.findIndex((other) => other.sceneNumber === candidate.sceneNumber) === index
	);
	if (!usable.length) throw new Error('the writer returned no usable candidates');
	return usable;
}

function passesFreeChecks(candidate) {
	return (
		candidate.quality.passed &&
		!candidate.repeatOf &&
		candidate.sampleAnswers.length === 3 &&
		new Set(candidate.sampleAnswers.map((answer) => answer.toLowerCase())).size === 3 &&
		candidate.risk &&
		!/^no(?:ne| specific risk)?\.?$/i.test(candidate.risk)
	);
}

const reviewTotal = (candidate) =>
	Object.values(candidate.editorialReview.scores).reduce((sum, score) => sum + score, 0);

function passesReview(candidate) {
	return (
		!candidate.repeatOf &&
		candidate.editorialReview.passed &&
		Object.values(candidate.editorialReview.scores).every((score) => score >= 4 && score <= 5)
	);
}

async function generateQuestion(person, usedQuestions) {
	const rejected = [];
	const slates = [];
	let lastError = null;

	for (let slate = 1; slate <= MAX_SLATES; slate += 1) {
		const areas = lifeAreasFor(slate === 1 ? person.person : `${person.person}#${slate}`);
		try {
			const candidates = await draftCandidates(areas, usedQuestions, rejected);
			slates.push(candidates);
			const survivors = candidates.filter(passesFreeChecks);
			if (survivors.length) {
				const [{ reviewsByScene, winnerSceneNumber }, repeats] = await Promise.all([
					reviewQuestionCandidates(survivors),
					checkForRepeats(survivors, usedQuestions)
				]);
				for (const candidate of survivors) {
					candidate.editorialReview = reviewsByScene.get(candidate.sceneNumber);
					const verdict = repeats.get(candidate.sceneNumber);
					if (verdict.repeat) candidate.repeatOf = verdict.closest?.question ?? verdict.reason;
				}
				const eligible = survivors
					.filter(passesReview)
					.sort((a, b) => reviewTotal(b) - reviewTotal(a));
				const winner =
					eligible.find((candidate) => candidate.sceneNumber === winnerSceneNumber) || eligible[0];
				if (winner) return { question: winner.question, slates };
			}
			rejected.push(
				...candidates
					.filter((candidate) => candidate.repeatOf)
					.map((candidate) => candidate.question)
			);
		} catch (error) {
			lastError = error;
			console.warn(`  ${person.person}: slate ${slate} failed: ${error.message}`);
		}
	}

	throw new Error(
		`no candidate was both new and good enough after ${MAX_SLATES} slates${lastError ? ` (last error: ${lastError.message})` : ''}`
	);
}

/** Human-reviewed copy gets the same repeat check, minus the question it is replacing. */
async function assertNotRepeat(question, person, usedQuestions) {
	const others = usedQuestions.filter((entry) => entry.url !== person.chorus_question_url);
	const wording = findWordingRepeat(question, others)?.match.question;
	const verdict = wording
		? null
		: (await checkForRepeats([{ sceneNumber: 1, question }], others)).get(1);
	const repeatOf =
		wording ?? (verdict?.repeat ? (verdict.closest?.question ?? verdict.reason) : null);
	if (repeatOf)
		throw new Error(
			`already asked: "${repeatOf}". Change the question, or add --allow-repeat to publish it anyway`
		);
}

async function generateTakes(question) {
	const parsed = await withRetries(() =>
		callOpenRouter(buildTakesSystemPrompt(), buildTakesUserPrompt(question), {
			temperature: 0.75,
			maxTokens: 1800,
			model: TAKES_MODEL
		})
	);

	const byType = new Map();
	for (const takeRow of parsed.takes || []) {
		const type = Number(takeRow.type);
		const take = (takeRow.take || '').toString().replace(/\s+/g, ' ').trim();
		if (type >= 1 && type <= 9 && take) byType.set(type, take);
	}

	const takes = [];
	for (let type = 1; type <= 9; type++) {
		const take = byType.get(type);
		if (!take) throw new Error(`missing take for type ${type}`);
		takes.push({ type, archetype: ARCHETYPES[type], take, source: 'ai' });
	}
	return takes;
}

async function generate(person, reviewedQuestion, usedQuestions) {
	if (!reviewedQuestion) {
		const result = await generateQuestion(person, usedQuestions);
		return { ...result, takes: AUTO_APPROVE ? await generateTakes(result.question) : null };
	}

	const question = reviewedQuestion.trim();
	assertQuestionQuality(question);
	if (!ALLOW_REPEAT) await assertNotRepeat(question, person, usedQuestions);
	const takes = await generateTakes(question);
	return { question, takes, slates: [] };
}

function slugify(text) {
	const words = (text || '').toLowerCase().match(/[a-z0-9]+/g) || [];
	const slug = words.slice(0, 10).join('-').slice(0, 80).replace(/-+$/g, '');
	return slug || 'question';
}

async function ensureUniqueSlug(base) {
	let candidate = base;
	let n = 1;
	// Cap attempts; collisions are rare.
	while (n < 50) {
		const { data } = await supabase
			.from('questions')
			.select('id')
			.eq('url', candidate)
			.maybeSingle();
		if (!data) return candidate;
		n++;
		candidate = `${base.slice(0, 76)}-${n}`;
	}
	return `${base.slice(0, 72)}-${Date.now().toString(36)}`;
}

/** Counts removed answers too: they can be restored, and were written for the old wording. */
async function hasAnswers(questionId) {
	const { count, error } = await supabase
		.from('comments')
		.select('id', { count: 'exact', head: true })
		.eq('parent_type', 'question')
		.eq('parent_id', questionId);
	if (error) throw new Error(`answer count: ${error.message}`);
	return (count ?? 0) > 0;
}

// Create (or reuse) the real `questions` row backing this chorus; return its slug.
async function ensureQuestion(person, questionText, authorId) {
	const payloadData = {
		source: 'chorus',
		subject_type: 'personality-analysis',
		subject_slug: person.person,
		enneagram: person.enneagram ?? null,
		editorial_status: 'approved',
		editorial_review_version: 3,
		editorial_standard: 'response_first_v1',
		editorial_reviewed_at: new Date().toISOString(),
		editorial_approval_method: AUTO_APPROVE
			? 'automated_independent_veto_review'
			: 'human_exact_copy',
		editorial_model: QUESTION_MODEL,
		editorial_review_model: REVIEW_MODEL,
		takes_model: TAKES_MODEL
	};

	if (person.chorus_question_url) {
		const { data: existing, error: existingError } = await supabase
			.from('questions')
			.select('id, url, question, question_formatted, data')
			.eq('url', person.chorus_question_url)
			.maybeSingle();
		if (existingError) throw new Error(`question lookup: ${existingError.message}`);
		if (existing) {
			if (!PUBLISH || !(REVIEWED_QUESTION || AUTO_APPROVE))
				return { id: existing.id, url: existing.url };

			const sameText = (existing.question_formatted || existing.question) === questionText;
			// People answered the old wording, so it keeps its page and the new one gets its own.
			if (sameText || !(await hasAnswers(existing.id))) {
				const changes = {
					question: questionText,
					question_formatted: questionText,
					author_id: authorId,
					data: { ...(existing.data || {}), ...payloadData },
					flagged: false,
					removed: false,
					updated_at: new Date().toISOString()
				};
				if (!sameText) {
					// The address, share image and search title all spell out the old question.
					changes.url = await ensureUniqueSlug(slugify(questionText));
					changes.img_url = null;
					changes.data = payloadData;
				}
				const { error: updateError } = await supabase
					.from('questions')
					.update(changes)
					.eq('id', existing.id);
				if (updateError) throw new Error(`question update: ${updateError.message}`);
				return { id: existing.id, url: changes.url ?? existing.url };
			}
		}
	}

	const url = await ensureUniqueSlug(slugify(questionText));
	const { data, error } = await supabase
		.from('questions')
		.insert({
			question: questionText,
			question_formatted: questionText,
			url,
			author_id: authorId,
			data: payloadData,
			flagged: false,
			removed: false
		})
		.select('id, url')
		.single();
	if (error) throw new Error(`question insert: ${error.message}`);
	return { id: data.id, url: data.url };
}

async function persist(person, questionText, takes, authorId) {
	const { id: questionId, url } = await ensureQuestion(person, questionText, authorId);

	const { error: blogErr } = await supabase
		.from('blogs_famous_people')
		.update({ chorus_question: questionText, chorus_question_url: url })
		.eq('person', person.person);
	if (blogErr) throw new Error(`blog update: ${blogErr.message}`);

	// Only rewrite the nine takes when we generated fresh ones this run.
	if (takes) {
		const { error: takesErr } = await supabase.from('nine_takes').upsert(
			{
				subject_type: 'personality-analysis',
				subject_slug: person.person,
				situation: questionText,
				takes,
				model: TAKES_MODEL,
				updated_at: new Date().toISOString()
			},
			{ onConflict: 'subject_type,subject_slug' }
		);
		if (takesErr) throw new Error(`takes upsert: ${takesErr.message}`);

		// Keep the question page's AI takes (comments_ai) in sync with the chorus
		// takes — /questions/[slug] reads only comments_ai (2026-08-13 audit).
		const aiRows = (takes || [])
			.filter((t) => t && typeof t.take === 'string' && t.take.trim() && Number.isInteger(t.type))
			.map((t) => ({
				question_id: questionId,
				enneagram_type: String(t.type),
				comment: t.take.trim()
			}));
		if (aiRows.length === 9) {
			const { error: delErr } = await supabase
				.from('comments_ai')
				.delete()
				.eq('question_id', questionId);
			if (delErr) throw new Error(`comments_ai delete: ${delErr.message}`);
			const { error: aiErr } = await supabase.from('comments_ai').insert(aiRows);
			if (aiErr) throw new Error(`comments_ai insert: ${aiErr.message}`);
		}
	}

	return url;
}

// The same account the site posts scenarios under. This used to take whichever admin the
// database returned first, which put 383 questions under someone else's name.
const AUTHOR_ID = process.env.PRIVATE_HOST_USER_ID?.trim() || DEFAULT_HOST_USER_ID;

/** Every question on the site, oldest first: people pages, scenarios, team and members. */
async function loadUsedQuestions() {
	const PAGE = 1000;
	const used = [];
	for (let from = 0; ; from += PAGE) {
		const { data, error } = await supabase
			.from('questions')
			.select('id, url, question, question_formatted')
			.not('removed', 'is', true)
			.order('id', { ascending: true })
			.range(from, from + PAGE - 1);
		if (error) throw new Error(`load used questions: ${error.message}`);
		for (const row of data) {
			const question = String(row.question_formatted || row.question || '')
				.replace(/\s+/g, ' ')
				.trim();
			if (question) used.push({ id: row.id, url: row.url, question });
		}
		if (data.length < PAGE) return used;
	}
}

function printCandidates(person, slates) {
	for (const [index, candidates] of slates.entries()) {
		console.log(`  SLATE ${index + 1} ${person.person}`);
		for (const candidate of candidates) {
			const review = candidate.editorialReview;
			const status = candidate.repeatOf
				? 'REPEAT'
				: !candidate.quality.passed
					? 'REJECT'
					: !review
						? 'INCOMPLETE'
						: `${passesReview(candidate) ? 'EDITOR PASS' : 'REJECT'} ${reviewTotal(candidate)}/20`;
			console.log(`     ${candidate.sceneNumber}. [${status}] ${candidate.question}`);
			if (candidate.repeatOf) console.log(`        = ${candidate.repeatOf}`);
			for (const answer of candidate.sampleAnswers) console.log(`        - ${answer}`);
			for (const issue of candidate.quality.errors) console.log(`        ! ${issue.message}`);
			if (review) console.log(`        Editor: ${review.reason}`);
			if (candidate.risk) console.log(`        Risk: ${candidate.risk}`);
		}
	}
}

async function main() {
	let query = supabase
		.from('blogs_famous_people')
		.select('person, enneagram, chorus_question, chorus_question_url');
	if (!INCLUDE_UNPUBLISHED) query = query.eq('published', true);

	if (SLUG) query = query.eq('person', SLUG);

	const { data, error } = await query;
	if (error) throw error;

	let people = (data || []).filter((p) => p.person);

	// Default run: people who do not yet have a backing question page.
	if (!FORCE && !SLUG) people = people.filter((p) => !p.chorus_question_url);
	if (ONLY.length) {
		const wanted = new Set(ONLY);
		people = people.filter((p) => wanted.has(p.person));
		const missing = ONLY.filter((slug) => !people.some((p) => p.person === slug));
		if (missing.length) console.warn(`--only: no eligible row for ${missing.join(', ')}`);
	}
	people = people.slice(0, LIMIT);

	const usedQuestions = await loadUsedQuestions();
	if (AVOID_FILE) {
		const extra = readFileSync(AVOID_FILE, 'utf8')
			.split('\n')
			.map((line) => line.trim())
			.filter(Boolean);
		usedQuestions.push(...extra.map((question) => ({ id: 0, url: null, question })));
		console.log(`Added ${extra.length} question(s) from ${AVOID_FILE}.`);
	}

	console.log(
		`Chorus editorial generation: ${people.length} person(s), checked against ${usedQuestions.length} existing questions` +
			` [question: ${QUESTION_MODEL}; review: ${REVIEW_MODEL}; takes: ${TAKES_MODEL}]` +
			(FORCE ? ' [force]' : '') +
			(PUBLISH ? ' [publishing reviewed copy]' : ' [dry run; no database writes]')
	);
	if (!people.length) {
		if (SLUG) throw new Error(`No eligible profile found for ${SLUG}`);
		return;
	}

	let ok = 0;
	let failed = 0;
	// One at a time, so each person's question is checked against the ones just picked.
	for (const person of people) {
		try {
			const reviewedQuestion = SLUG === person.person ? REVIEWED_QUESTION : null;
			const needGen =
				Boolean(reviewedQuestion) || FORCE || Boolean(SLUG) || !person.chorus_question;
			let questionText = person.chorus_question;
			let takes = null;
			let slates = [];
			if (needGen) {
				const chorus = await generate(person, reviewedQuestion, usedQuestions);
				({ question: questionText, takes, slates } = chorus);
				usedQuestions.push({ id: 0, url: null, question: questionText });
			}
			if (!PUBLISH) {
				ok++;
				printCandidates(person, slates);
				console.log(`  REVIEW ${person.person}\n     Q: ${questionText}`);
				continue;
			}
			const url = await persist(person, questionText, takes, AUTHOR_ID);
			ok++;
			console.log(`  ✓ ${person.person}  →  /questions/${url}\n     Q: ${questionText}`);
		} catch (e) {
			failed++;
			console.error(`  ✗ ${person.person}: ${e.message}`);
		}
	}

	console.log(`\nDone. ${ok} succeeded, ${failed} failed.`);
	if (failed) process.exitCode = 1;
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
