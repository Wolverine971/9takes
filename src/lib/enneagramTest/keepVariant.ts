// src/lib/enneagramTest/keepVariant.ts
//
// The top box on an Enneagram test result page is a three-way test
// (2026-12-27). "Email me my result" drew 1 email from 84 finishers, so two
// other asks run beside it:
//
//   email        "Keep this result": email yourself the private link (the old box)
//   send_test    send the test to someone who needs to know their type
//   send_result  send your result to someone
//
// Which one a finisher sees is fixed by their result's id, so it never changes
// between visits and needs no cookie. The page reports it with its `viewed`
// event, and /admin/enneagram-test compares the three.
//
// Neither message carries the private result link. "Send your result" sends
// the type in words plus a link to the test, so the page itself stays private.

export const KEEP_VARIANTS = ['email', 'send_test', 'send_result'] as const;
export type KeepVariant = (typeof KEEP_VARIANTS)[number];

export const KEEP_VARIANT_LABELS: Record<KeepVariant, string> = {
	email: '"Email me my result"',
	send_test: '"Send the test to someone who needs to know their type"',
	send_result: '"Send your result to someone"'
};

/** Where a sent link lands. `from=share` is how the readout counts the people it brings in. */
export const SHARED_TEST_PATH = '/enneagram-test?from=share';

export function keepVariantFor(resultId: number | null | undefined): KeepVariant {
	if (typeof resultId !== 'number' || !Number.isInteger(resultId) || resultId < 0) return 'email';
	return KEEP_VARIANTS[resultId % KEEP_VARIANTS.length];
}

export function isKeepVariant(value: unknown): value is KeepVariant {
	return (KEEP_VARIANTS as readonly unknown[]).includes(value);
}

/** The words that go out with the link. Null for the email box, which sends nothing. */
export function shareMessageFor(variant: KeepVariant, types: readonly number[]): string | null {
	if (variant === 'email') return null;
	if (variant === 'send_test') {
		return 'I just took this Enneagram test. It takes about 3 minutes and starts with one question. What do you get?';
	}
	const landed =
		types.length === 1
			? `I got Type ${types[0]}`
			: `I landed between Type ${types.join(' and Type ')}`;
	return `${landed} on this Enneagram test. It takes about 3 minutes. What do you get?`;
}
