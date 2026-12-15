// src/lib/data/homeExperiment.ts
//
// The homepage test (DJ, 2026-12-14): five first screens, each visitor sees one,
// kept for 90 days by a cookie. Plan, predictions and the rule for picking a
// winner: docs/planning/homepage-ab-test/README.md. Readout: /admin/home-test.
//
//   a  today: the whispering statues, "Give your take", question box on screen two
//   b  the crowd, then two thinkers slide in: "Answer before the crowd does"
//   c  a circle of statues with one empty seat: "Pull up a seat"
//   d  she writes, he holds his tablet face-down: "Give your take, then read theirs"
//   e  no statue: the question box first, its sealed takes under it
//
// To drop a version, set its weight to 0 and deploy: visitors holding it are
// re-dealt among the rest. Changing the lineup in any other way (new pictures,
// new words) needs a new EXPERIMENT id, so old and new visitors never mix.

export const HOME_EXPERIMENT = 'home_hero_2026_12';

/** Cookie holding `<experiment>:<variant>`, so a new experiment id re-deals everyone. */
export const HOME_VARIANT_COOKIE = '9t_home';
export const HOME_VARIANT_COOKIE_DAYS = 90;

/** `/?home=c` shows a version without dealing a cookie or counting the visit. */
export const HOME_PREVIEW_PARAM = 'home';

export const HOME_VARIANTS = [
	{ id: 'a', name: 'Today: whisper statues', weight: 1 },
	{ id: 'b', name: 'The crowd, then you', weight: 1 },
	{ id: 'c', name: 'Pull up a seat', weight: 1 },
	{ id: 'd', name: 'The trade', weight: 1 },
	{ id: 'e', name: 'Sealed takes, no statue', weight: 1 }
] as const;

export type HomeVariantId = (typeof HOME_VARIANTS)[number]['id'];

/** The version the site falls back to (and the baseline every other one is compared with). */
export const HOME_CONTROL: HomeVariantId = 'a';

export function isHomeVariantId(value: unknown): value is HomeVariantId {
	return typeof value === 'string' && HOME_VARIANTS.some((variant) => variant.id === value);
}

/** What the readout counts per visitor (/admin/home-test, homeExperimentReport.ts). */
export const HOME_METRICS = ['typed', 'posted', 'explored', 'joined', 'returned'] as const;
export type HomeMetric = (typeof HOME_METRICS)[number];

/** The step the decision rule runs on: frequent enough to call within a season. */
export const HOME_MAIN_METRIC: HomeMetric = 'typed';
