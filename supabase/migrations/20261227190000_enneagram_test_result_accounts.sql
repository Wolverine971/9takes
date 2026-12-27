-- supabase/migrations/20261227190000_enneagram_test_result_accounts.sql
--
-- "Save my type" on the Enneagram test result page: a signed-out finisher
-- enters only an email, gets a sign-in link, and lands back on their result
-- with an account that carries their type.
--
-- The request is remembered on the result row, keyed by the address the link
-- was sent to. When that address signs in (in any browser), the newest open
-- request from the last 24 hours is claimed: the type goes on the profile and
-- the result is linked to the account. The address is cleared on the claim.
--
-- Additive. Apply before the code deploys (src/lib/server/enneagramTestAccount.ts).

ALTER TABLE public.enneagram_test_results
	ADD COLUMN IF NOT EXISTS account_email TEXT CHECK (char_length(account_email) <= 254),
	ADD COLUMN IF NOT EXISTS account_requested_at TIMESTAMPTZ,
	ADD COLUMN IF NOT EXISTS account_user_id UUID REFERENCES auth.users (id) ON DELETE SET NULL,
	ADD COLUMN IF NOT EXISTS account_linked_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS enneagram_test_results_account_request_idx
	ON public.enneagram_test_results (account_email, account_requested_at DESC)
	WHERE account_email IS NOT NULL AND account_linked_at IS NULL;

COMMENT ON COLUMN public.enneagram_test_results.account_email IS
	'Address a "Save my type" sign-in link was sent to. Cleared once that address signs in and claims the result.';
