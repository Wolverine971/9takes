// src/lib/data/testStartCard.ts
//
// Names for the test card inside celebrity articles (TestStartCard.svelte), as
// they are stored in cta_experiment_events. Shared by the card and the endpoint.

export const TEST_START_CARD = {
	experiment: 'test_start_card_2026_12',
	/** The card shows the test's own first question. */
	variant: 'first_question'
} as const;

export const TEST_START_CARD_SURFACES = ['celebrity'] as const;
export type TestStartCardSurface = (typeof TEST_START_CARD_SURFACES)[number];
