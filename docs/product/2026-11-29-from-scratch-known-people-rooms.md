<!-- docs/product/2026-11-29-from-scratch-known-people-rooms.md -->

# 9takes From Scratch: Answer Blind With Someone You Know

**Status:** Idea stage. Captured 2026-11-29. Nothing is built. DJ liked the direction; lean vs ambitious is not decided, and DJ has not been interviewed on it yet.
**Owner:** DJ
**Kin:** [`the-chorus-vision.md`](./the-chorus-vision.md), [`the-mirror-moment.md`](./the-mirror-moment.md), [`2026-09-23-therapy-on-steroids.md`](./2026-09-23-therapy-on-steroids.md)

## The question

DJ asked on 2026-11-29: if we were starting 9takes from scratch, without inheriting existing assumptions, what would we build?

## The answer in one line

A way to answer a question blind with someone you know, then see both answers side by side, with the nine types as the lens for the gap.

The mechanic DJ invented stays: you commit before you see. The assumption that goes is that the room is strangers arriving from Google.

## Why the stranger room is the assumption to drop

The numbers below come from the August to November 2026 audits (growth log, gaps and opportunities review, core-update diagnosis, engagement loop diagnosis). They were not re-pulled on 2026-11-29. Re-check any figure older than about six weeks before sizing work against it.

- **The room never filled.** 8,331 engaged readers in 89 days left 59 takes. About 1 in 7 questions has ever had a human answer, so the give-first wall usually guards an empty room.
- **Nothing pulls people back.** 1 of 45 contributors returned, and that was the one DJ replied to personally. The most active logged-in user checked their own question 8 times in two days and got no answers.
- **Search sends the wrong people, and fewer of them.** Over half of attributable impressions were name and bio lookups that almost never clicked. Those pages kept about 11% of their impressions after the 2026-11-13 drop.
- **What people bring is a specific person.** The beta sessions are mostly about real people in someone's life, and the brand line is "Stop mistaking someone else's alarm for a defect."

## What a room of two fixes

| Problem today                                     | With someone you know                                   |
| ------------------------------------------------- | ------------------------------------------------------- |
| The wall guards an empty room                     | A room of two is never empty                            |
| No reason to come back                            | The other person's answer arriving is the reason        |
| Distribution depends on search and on posting     | Inviting someone is how the product works               |
| Most takes have no type (66 of 82 were anonymous) | Both people have a type before the reveal               |
| A stranger's take is mildly interesting           | Your partner's blind answer to the same question is not |

## What it would be

- **Product.** Pick a question, answer it, and send it to a partner, sibling, friend or cofounder. Neither person sees the other's answer until both have written. The reveal shows both answers with a read of the gap by type: why the same sentence means something different coming from an 8 than from a 7.
- **Public layer.** One question a week for everyone, on a clock, with the reveal sorted by type. All the answers land on one question instead of spreading across 413.
- **Front door.** The test plus about 40 problem pages, which readers engage with 3 to 7 times more than celebrity pages. Celebrity reads move to video, where people are already arguing.
- **Money.** A paid read of one relationship with DJ, once pairs are producing gaps worth reading.

## What would not get built

- The 450-page celebrity pipeline. Its answer box converts at 1.9%, against 20.7% on question pages.
- Open question browse.
- Accounts (7 registrations in 89 days).
- Coaching admin before an offer exists.
- Social queue tooling. Queues got built and nothing got posted.

## Where this is weak

- **The one adjacent test went badly.** The friend link on the test result got 1 opt-in from 35. It was a buried exit on a dead-end page, but it is the only data and it is negative.
- **The space is crowded.** Couples apps such as Paired and Agapé already use answer-to-unlock (from memory, not verified on 2026-11-29). That suggests the mechanic works between people who know each other. The edge would have to be the type read, and covering any relationship rather than only couples.
- **It brushes against a rule DJ set.** A gap read by type means AI writing about a real person's answer. That is close to the AI summaries of human takes DJ ruled out on 2026-10-09. Without the read, the reveal is just two answers. DJ's call.
- **The public weekly layer is unproven.** 0 of 14 email subscribers ever left a take. The test answer chain read due around 2026-12-07 is the first real evidence of whether people who answer will leave an email (the bar is 30%).

## Two sizes

- **Lean.** Add "send this question to someone" to the existing reveal on question pages and on the test result. Two weeks shows whether anyone invites.
- **Ambitious.** Pairs become the homepage and the product. Public Q&A shrinks to the weekly question.

## Open questions for DJ

1. Does "people you know" match what DJ pictures 9takes being, or is the chorus of strangers the point?
2. Is a type-based read of the gap between two real answers acceptable, given the no-AI-summaries rule? If not, who or what writes the read?
3. Lean or ambitious?
4. Which relationships first: couples, family, friends, or work?

Next step is an interview with DJ on what the reveal moment should feel like, before anything is built.

## Update 2026-11-29 (later the same day): DJ's answers and what the data says

**DJ's answers.**

1. **People you know: yes.** The top priority is getting comments, and sending a question to people you know is the easier way to get them. Sent questions should feed the broader public room, not sit in a private one. His reasoning: people don't send each other Reddit posts, but they would send a specific question. Better questions would travel better.
2. **Type read of the gap: okay**, with a condition. Most people don't know their type, so nothing can depend on it up front. The pitch for someone who has never heard of the Enneagram is "see how you came at this compared with everyone else, without anyone's answer steering you". The Enneagram comes in afterward as the lens that explains the difference. The blind answer is the point: it is unbiased in a way Reddit isn't.
3. Lean or ambitious, and which relationships first: not answered yet.

DJ's open problem: "send this to your friend" is a big ask. What makes someone actually do it?

**The lean version has already run.** `QuestionInviteCard` ("Who would answer this differently?" / "Ask one person") has been on question pages since 2026-08-03. Production numbers pulled 2026-11-29:

- 0 visits arrived on an invite link (`landing_query` containing `via=`) out of 68,987 recorded visits since 2026-08-31, 747 of them on question pages. Taps on the button live in PostHog and were not read.
- 3 friend reads on 72 saved test results since 2026-10-09.
- The most-answered question is "what were you like as a kid in 3 words" at 62 takes; next is 38.

So the "Lean" option under "Two sizes" above is not a new test. Another share button will not change the result.

**Why it fails, and what would work.** The card asks after the reveal, when the person has what they came for, and nothing comes back to them when the friend answers (no notice, and the friend's take is unmarked). A link moves between friends when the sender wants something: the friend's answer, to be proven right, or help. Five mechanics built on those, compared against the live questions, are in the explainer: https://claude.ai/artifact/7x14n3yhaBRxaVvrvHewub

- **Sealed.** "I answered. You can't read mine until you do." The sender's take is pinned for the friend after they answer, and the sender is told when they do. The friend's take is a normal anonymous take on the public question, so every answered send adds to the room. Smallest build.
- **The Guess.** The sender writes what they think the friend will say. One extra line on top of Sealed.
- **Group chat, blind.** One link in a group chat, nothing opens until you're in. Several takes per send.
- **Settle it.** Needs verdict-style questions with two defensible sides.
- **Your own question.** The sender is the customer. Largest build, and those takes are private by default.

**Sendable questions are a different kind.** The Mirror Moment test picks questions "too exposed to answer in public", which suits strangers. A sent question is answered to someone who knows you, so it needs to be quick to answer, safe to say to a friend, guessable, and likely to split. The 62-take question passes all four; the fear and secrets questions pass almost none.

**DJ rejected this plan the same day.** His objection: it takes a lot for someone to share with a friend, and the five mechanics above are five wordings of the same ask. The order of work that was proposed here (Sealed first, then The Guess, then group rooms) is withdrawn. The open question is who has a reason to put a question in front of other people at all.

## Second pass 2026-11-29: who sends, and why

**Two facts that reframe it** (production database, 2026-11-29):

- **The base is too small for any share loop.** About 20 people a month answer a question (79 since 2026-08-01; 11 answered two or more questions; 1 came back on a second day). If 1 in 5 of them sent a link and 1 in 3 links got answered, that adds one or two takes a month. Getting answerers to share cannot fill the room at this size. The room needs a source of people, and a loop only multiplies whatever that source brings.
- **The busiest day in the site's history was a live room.** On 2023-10-21, 13 takes landed on "what were you like as a kid in 3 words" inside two minutes, then 13 on "if you had to be trapped somewhere" two minutes later, from 9 to 10 different connections. 28 takes that day. The whole site now gets 20 to 31 a month. Nobody sent a link to a friend; a group answered together. DJ has not yet said what that occasion was.

**Approaches, each resting on a different belief about the sender:**

1. **The Host.** Sharing is a role. People who already put questions to groups (Enneagram coaches and creators, team leads, small-group leaders, teachers, podcast hosts) get a blind room for their people. One host brings 10 to 1,000 answers, and their audiences know their types.
2. **The Table.** Nobody sends anything. People in the same room scan a code, answer blind and reveal together (holidays, date night, road trips).
3. **The Mirror on Me.** People share themselves. The question is about the sender ("describe me in 3 words"), posted to a story or group chat, answered anonymously, and compared with the sender's own answer.
4. **The Live Problem.** People already poll friends about what is happening to them. They bring their own situation and their people answer blind and anonymously.
5. **The Human Reward.** The one contributor who ever returned was the one DJ replied to. Answer with one person and DJ reads the gap between you.
6. **The Result** (later, as a multiplier). Each answer produces a card saying which of the nine it sounds like. It multiplies a base, so it waits until there is one.

Host and Table share one build (a room that opens when everyone is in) and are the only two with evidence in 9takes' own history. No approach is chosen yet.

Still open: which approach DJ wants to bet on, what the 2023-10-21 occasion was, whether a sender's take is marked for the people they invite (takes are anonymous today), and which relationships first.

## DJ's direction 2026-11-29 (third pass)

- **2023-10-21** was probably a meetup where DJ showed 9takes and people answered live. He doesn't remember for certain and doesn't get many chances to do that, so in-person rooms run by him are not a repeatable source.
- **Questions are the lever he wants to pull.** Conflict and conflict-resolution situations in particular: something happened with a girlfriend or boyfriend, how would you respond? A good scenario gets many different answers.
- **The mechanic he wants is the personal invite link.** A logged-in person gets a unique link for a question, tied to their profile. The friend can tell who sent it. After the friend answers, they see what the sender said. The sender is notified that the friend answered and can see that take. DJ called the notice "a good trigger".

Not decided: whether the friend needs an account to answer (DJ described the friend logging in; only 7 people registered in 89 days and 66 of 82 takes were anonymous, so the recommendation is no account for the friend, just a first name), whether the sender needs a full account or only a first name and email, and lean or ambitious. Nothing is built.

Scenario question rules proposed: one specific moment instead of a topic, stop right before the response ("what do you say?"), no obvious villain, readable in a text preview, answerable in a sentence or two.

## Built 2026-11-29

DJ's calls: ambitious version; no signup wall anywhere; the sender gives a first name and an email (no password); the friend needs nothing; the eight scenario drafts are approved and are released spread out, never all at once.

**What exists** (code landed uncommitted in the main working copy on 2026-11-29; migration `20261129120000_question_invites.sql` applied to production the same day):

- **Send card under your take** (`QuestionInviteCard.svelte`). First name and email the first time, nothing after that on the same browser. It makes a personal link (`/questions/<slug>?via=<invite id>`) and opens the share sheet with "I answered. You can't read mine until you do." It replaces the reply-email tray in that spot, so there is one email ask.
- **Friend arrives** to "DJ answered this and sent it to you. You can't read DJ's take until you give yours", with an optional first-name field. After they answer, the sender's take opens under their own, and the same send card offers them a link of their own.
- **Sender is told.** One email per answer ("Sam answered the question you sent"), carrying the name and the question, never the take. On the question page and on `/your-people` the sender sees each person's take next to their own. `/your-people` opens from the browser that made the links, from the link in the email, or signed in.
- **Privacy.** Both takes stay ordinary anonymous takes in the public room. Only the two people on a link are told whose take is whose. The sender's email never reaches the browser.
- **Scenarios.** The bank is `src/lib/data/scenarioQuestions.json`, in release order. A daily job releases the next one a week after the last (the first on the first run after deploy). `/what-would-you-do` leads with the current one and lists earlier ones; a scenario's "next" link goes to another scenario.

**Tested:** unit tests for the link logic, release timing and the send card; one real run in a browser against production data on 2026-11-29 (sender answered and made a link, a second visitor opened it, answered and saw the sender's take, the sender saw the answer on the question page and on `/your-people`). Test rows were removed afterward.

**Not yet proven:** the "they answered" email has not been sent for real. Local development cannot send Gmail (the key fails to parse locally), so the first real send will be in production. Check the first one arrives.

**Read it by:** share of answerers who make a link, share of links that get an answer, share of senders who come back. PostHog events: `question_invite_prompt_shown`, `question_invite_link_created`, `question_shared_from_invite_card`. Rows: `question_invites`, `question_invite_answers`.

**Found along the way, not fixed:** two database triggers both adjust a question's take counter when a take is added, and one of them counts hidden takes. A question with hidden takes shows a count that is too high after its next new take (the top question shows 62 with 58 visible).
