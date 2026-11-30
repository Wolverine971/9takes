-- supabase/migrations/20261129120000_question_invites.sql
--
-- Personal question links (2026-11-29). Someone answers a question, then gets a
-- link of their own for it. Whoever opens that link answers before they can read
-- the sender's take; once they do, the sender's take opens for them, the sender
-- gets an email, and the friend's take shows next to the sender's.
--
--   question_invites         one row per sender take: who sent it and where the
--                            "they answered" email goes. The row id is the
--                            ?via=<uuid> value in the link.
--   question_invite_answers  one row per friend take given through a link.
--
-- No account is needed on either side. The sender is whoever holds the browser
-- that wrote the take (sender_fingerprint), plus a first name and an email they
-- type in; the email is never confirmed, so sends are capped per invite
-- (notify_sent_count) and can be turned off (notify_stopped_at).
--
-- Both takes stay ordinary anonymous takes on the public question. These tables
-- only record which take belongs to whom for the two people involved.
--
-- Written and read only with the service role (src/lib/server/questionInvites.ts).

CREATE TABLE IF NOT EXISTS public.question_invites (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	question_id BIGINT NOT NULL REFERENCES public.questions (id) ON DELETE CASCADE,
	-- The sender's own take. One link per take.
	sender_comment_id BIGINT NOT NULL UNIQUE REFERENCES public.comments (id) ON DELETE CASCADE,
	sender_name TEXT NOT NULL CHECK (char_length(sender_name) BETWEEN 1 AND 40),
	sender_email TEXT NOT NULL CHECK (char_length(sender_email) <= 254),
	sender_fingerprint TEXT CHECK (char_length(sender_fingerprint) <= 100),
	sender_user_id UUID,
	notify_sent_count INTEGER NOT NULL DEFAULT 0,
	notify_stopped_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS question_invites_question_id_idx
	ON public.question_invites (question_id);
CREATE INDEX IF NOT EXISTS question_invites_sender_email_idx
	ON public.question_invites (sender_email);
CREATE INDEX IF NOT EXISTS question_invites_sender_fingerprint_idx
	ON public.question_invites (sender_fingerprint)
	WHERE sender_fingerprint IS NOT NULL;
CREATE INDEX IF NOT EXISTS question_invites_sender_user_id_idx
	ON public.question_invites (sender_user_id)
	WHERE sender_user_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.question_invite_answers (
	id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	invite_id UUID NOT NULL REFERENCES public.question_invites (id) ON DELETE CASCADE,
	-- The friend's take on the same question.
	comment_id BIGINT NOT NULL REFERENCES public.comments (id) ON DELETE CASCADE,
	-- What the friend typed so the sender knows who answered. Optional.
	friend_name TEXT CHECK (char_length(friend_name) <= 40),
	notified_at TIMESTAMPTZ,
	UNIQUE (invite_id, comment_id)
);

CREATE INDEX IF NOT EXISTS question_invite_answers_comment_id_idx
	ON public.question_invite_answers (comment_id);

ALTER TABLE public.question_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_invite_answers ENABLE ROW LEVEL SECURITY;

-- No policies: anon and signed-in clients get nothing. The service role bypasses RLS.
REVOKE ALL ON public.question_invites FROM anon, authenticated;
REVOKE ALL ON public.question_invite_answers FROM anon, authenticated;

-- Scenario questions ("What would you do?") are found by data->>'scenario_key'.
CREATE INDEX IF NOT EXISTS questions_scenario_key_idx
	ON public.questions ((data ->> 'scenario_key'))
	WHERE data ->> 'scenario_key' IS NOT NULL;

NOTIFY pgrst, 'reload schema';
