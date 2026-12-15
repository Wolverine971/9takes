// src/lib/server/homeExperiment.ts
//
// Deals each homepage visitor one version of the homepage test
// ($lib/data/homeExperiment.ts) and keeps it in a cookie, so a visitor sees the
// same page every time. `/` is rendered per request (no shared cache), so the
// server picks and the page never flickers between versions.
import type { Cookies } from '@sveltejs/kit';
import {
	HOME_CONTROL,
	HOME_EXPERIMENT,
	HOME_PREVIEW_PARAM,
	HOME_VARIANT_COOKIE,
	HOME_VARIANT_COOKIE_DAYS,
	HOME_VARIANTS,
	isHomeVariantId,
	type HomeVariantId
} from '$lib/data/homeExperiment';

export type HomeAssignment = {
	variant: HomeVariantId;
	/** Shown through `?home=`: not dealt, not counted. */
	preview: boolean;
};

type Variant = { id: HomeVariantId; weight: number };

/** Weighted pick. `roll` is in [0, 1). Falls back to the control when nothing is live. */
export function pickHomeVariant(
	roll: number,
	variants: readonly Variant[] = HOME_VARIANTS
): HomeVariantId {
	const live = variants.filter((variant) => variant.weight > 0);
	const total = live.reduce((sum, variant) => sum + variant.weight, 0);
	if (total <= 0) return HOME_CONTROL;
	let point = Math.min(Math.max(roll, 0), 0.999999) * total;
	for (const variant of live) {
		point -= variant.weight;
		if (point < 0) return variant.id;
	}
	return live[live.length - 1].id;
}

/** The variant in a cookie value, if it belongs to this experiment and is still being dealt. */
export function readHomeVariantCookie(
	value: string | undefined,
	variants: readonly Variant[] = HOME_VARIANTS
): HomeVariantId | null {
	if (!value) return null;
	const [experiment, variant] = value.split(':');
	if (experiment !== HOME_EXPERIMENT || !isHomeVariantId(variant)) return null;
	const live = variants.find((candidate) => candidate.id === variant);
	return live && live.weight > 0 ? variant : null;
}

export function assignHomeVariant(
	{ cookies, url }: { cookies: Pick<Cookies, 'get' | 'set'>; url: URL },
	roll: () => number = Math.random
): HomeAssignment {
	const preview = url.searchParams.get(HOME_PREVIEW_PARAM);
	if (isHomeVariantId(preview)) return { variant: preview, preview: true };

	const kept = readHomeVariantCookie(cookies.get(HOME_VARIANT_COOKIE));
	if (kept) return { variant: kept, preview: false };

	const variant = pickHomeVariant(roll());
	cookies.set(HOME_VARIANT_COOKIE, `${HOME_EXPERIMENT}:${variant}`, {
		path: '/',
		maxAge: HOME_VARIANT_COOKIE_DAYS * 24 * 60 * 60,
		httpOnly: true,
		sameSite: 'lax',
		secure: url.protocol === 'https:'
	});
	return { variant, preview: false };
}
