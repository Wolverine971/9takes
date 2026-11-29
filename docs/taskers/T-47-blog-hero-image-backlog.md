<!-- docs/taskers/T-47-blog-hero-image-backlog.md -->

# Tasker: Blog Hero Image Backlog

**For:** Codex, running locally in DJ's main checkout of this repo.
**Owner:** DJ
**Created:** 2026-11-28
**Status:** Phase A and Phase D ready for execution. Phase B waits on DJ's choice of image mode (line below). Phase C runs as images arrive.
**Related:** `docs/design/image-refresh-2026-11-04/README.md` (the standard and the first three rounds), `docs/brand/cold-light.md` ("Imagery"), `docs/taskers/T-47-assets/hero-queue.csv` (the work queue).

**IMAGE MODE: `PROMPTS_ONLY`** (DJ sets this line; see section 2)

---

## 0. What and why

A check of every published non-profile post on 2026-11-28 found:

- **159 published posts, 157 distinct hero images.** Every one has its full-size file and its thumbnail on disk. Nothing is broken.
- **78 heroes are still queued for replacement** from the November 4 review: 35 marked recreate (T1) and 43 marked refine (T2). 11 were replaced in rounds one to three. 37 were kept as they are (T3). 31 are a separate system (celebrity composites and the nine type dossiers, tier E) and are out of scope here.
- **1 post has no hero at all:** `src/blog/pop-culture/the-office-enneagram-types.md` (`pic: ''`).
- **No blog hero carries the Cold Light indigo tint yet**, including the 11 already replaced. The brand doc says every statue on the site takes the same tint. Whether article heroes do is DJ's open call (Phase D gives him the pictures to decide with).

The queued scenes in the review are provisional. They were written from titles and descriptions, not article bodies, and the review's own README says to read the body before generating. That reading is the slow part, and it is what this tasker hands to you.

**Out of scope:** people-page portraits (real photographs, DJ's separate process), the 31 tier E images, social cards and link previews (those come from `pnpm brand:card`, never an image model).

---

## 1. Required reading

1. `docs/design/image-refresh-2026-11-04/README.md`, all of it. It holds the visual standard, the tier definitions, "Choose the scene before writing the prompt", the reusable prompt structure and the lessons from rounds two and three.
2. `docs/brand/cold-light.md`, the "Imagery" section.
3. `docs/design/image-refresh-2026-11-04/prompts.json`, `round-2.json` and `round-3.json`: eleven finished prompts with DJ's feedback on what he kept and rejected. Match their level of specificity.
4. `docs/design/homepage-whispering-statues/prompts-emotions.md`: worked prompts that already meet the standard.
5. `docs/design/image-refresh-2026-11-04/build-review.mjs`: how the visual review page is built, so round four appears in it.
6. `scripts/blog-image-variants.mjs` and `scripts/cold-light-tint.mjs`, the header comments.
7. `docs/taskers/README.md`, the "Hard rules" block.

---

## 2. Rules that hold for the whole run

1. **Image mode is DJ's switch, not yours.** Read the `IMAGE MODE` line at the top.
   - `PROMPTS_ONLY`: you generate no images by any route. You write finished prompts; DJ runs them in ChatGPT and saves the files.
   - `BUILT_IN`: you may generate with Codex's built-in image tool only (it runs on DJ's ChatGPT subscription, and it is how rounds one to three were made). Still nothing else.
   - **In both modes, never:** OpenRouter, the Gemini API or `gemini-imagegen`, the OpenAI image API with a key, Canva AI generate, any other paid image service, or driving ChatGPT in a browser. A single paid run cost about $7 on 2026-10-04 and DJ banned the whole class.
2. **Statues only.** Greek marble statues. No photographs of people or places.
3. **No warm light.** No amber, orange, gold or candle glow anywhere in the frame. Prompts ask for **neutral grey stone**; colour is added afterward by script.
4. **Until DJ rules otherwise, article heroes keep a simple setting** (courtyard, library, workshop) and may use a modern prop when the article needs it. This is the interim rule in the README. The strict brand standard is a black background with no props; do not apply it to article heroes on your own.
5. **No text in the image.** One standing exception: the EMOTIONS chalkboard on the kindergarten post, which is already done.
6. **Never modify `lastmod`.** Changing `pic:` is allowed in Phase C; `lastmod` stays as it is.
7. **The top-traffic post:** `enneagram-and-mental-illness` is in the queue (id 49, T1). Write its prompt in Phase A like any other, but do not swap its hero in Phase C unless DJ approves that image by name. It is the site's most-visited post and takes light-touch changes only.
8. **No commits, no pushes, no stash, no reset.** Leave changes in the working tree. Other agents edit this repo in parallel.
9. **Never search the whole disk** (`find /`, `find ~`).

---

## 3. Phase A: read the article, write the finished prompt

Work `docs/taskers/T-47-assets/hero-queue.csv` in order: all T1 rows, then T2. Add the Office post as a 79th item. For each row:

1. **Read the post body**, not just the title: the opening, the central claim, and the most concrete example in it.
2. **Fill the sentence:** "A statue is doing ___ because ___." If the first blank is only "standing" or "looking thoughtful", the scene is not specific enough yet.
3. **Check the provisional scene** in the queue against what you read. Keep it, sharpen it, or replace it. Say which, and why, in one line.
4. **Pick one observable moment** and remove every object that does not explain it. Gesture and distance before symbols.
5. **Write the finished prompt** on the README's reusable structure. Vary location, figure, viewpoint and shot distance from the rows around it, so adjacent cards on a section page do not look like the same dark room.
6. **Decide the mode:** `generate` (new image) or `edit` (keep the approved concept, change material or light). T2 rows are usually edits of a useful scene; say what must be preserved.
7. **Choose the shape:** note where the image is consumed (section card crop, post hero, community card) and call out which hands, faces and props must stay inside the crop. Most heroes on the site are square or 16:9.
8. **Write the alt text** for the new image: what is shown, in one plain sentence.

**Batch related posts.** The README names three groups to refresh together so neighbouring cards agree: the blue drafting illustrations (`enneagram-concepts`, `greek-mind`, `greek-sculpture-on-a-laptop`, `greek-statue-introducing-9takes`), the neon relationship images, and the glowing mental-health images. Do each group as one batch and say so.

**Write the results to:**

- `docs/design/image-refresh-2026-11-04/round-4.json`, in the same shape as `round-3.json`: one entry per image with `key`, `post`, `original`, `mode`, `scene` (the filled sentence), `changedFromProvisional`, `prompt`, `alt`, `aspect`, `cropNotes`, `deliverySlug`, `batch`.
- Rebuild the review page so round four shows up: read `build-review.mjs` and extend it rather than writing a second page.
- Set the row's `status` in the queue CSV to `prompt_ready`.

**Delivery slug:** a new filename per image, not the old one, so cached copies are bypassed after deploy. Follow round three's pattern (for example `greek-statues-offering-water-v3`). Use lowercase words and hyphens; several current filenames use underscores or capitals, so do not copy those.

When Phase A is finished for a batch, stop and hand DJ the review page. He approves, rewrites or rejects each prompt there before anything is generated.

---

## 4. Phase B: getting the images

**If `PROMPTS_ONLY`:** produce `docs/design/image-refresh-2026-11-04/round-4-prompts.md`, a plain list DJ can paste from: delivery slug, aspect, then the prompt in a code block, grouped by batch. DJ saves each result as `source-assets/blogs/inbox/<deliverySlug>.png` (that folder is git-ignored). Check the inbox when asked; do not poll.

**If `BUILT_IN`:** generate approved prompts with the built-in image tool, copy each result to `source-assets/blogs/inbox/<deliverySlug>.png`, and record the generated file's path in `round-4.json` the way `prompts.json` records `source`. Generate in batches of at most ten and show DJ the batch before starting the next.

---

## 5. Phase C: wire in each approved image

For every file in the inbox that DJ has approved:

1. **Look at it** at full size and at the real card crop. Reject and report: fused hands, an ambiguous gaze, unreadable props, glowing stone, warm light, stray text, a scene that needs a paragraph to explain.
2. **Build the delivery files:** `node scripts/blog-image-variants.mjs <deliverySlug> source-assets/blogs/inbox/<deliverySlug>.png`. This writes the lossless master, the 1200px hero, the 480px thumbnail and the phone variant.
3. **Archive the old artwork** outside `static/`, in `docs/design/image-refresh-2026-11-04/originals/`, the way earlier rounds did. Do not delete a file you have not archived.
4. **Point the post at it:** set `pic: '<deliverySlug>'` in the post's frontmatter. Touch that one line. If the full scene needs a wider card, use the optional `image_aspect_ratio` field as the mercy and empty-room posts do.
5. **Keep old links alive:** add redirects in `vercel.json` from the old hero and thumbnail URLs to the new ones, matching the eight redirects round three added.
6. **Set the queue row to `done`.**

---

## 6. Phase D: the tint decision pack

This phase generates nothing and changes no live file. It gives DJ a picture to decide from.

1. Build a manifest of every statue hero in `static/blogs/` that belongs to a published post and is not tier E (about 126 files: the 37 retained, the 11 already replaced, and the 78 queued).
2. Run the tint into a git-ignored preview folder:

   ```bash
   node scripts/cold-light-tint.mjs --manifest <files.json> --out-dir source-assets/blogs/tint-preview --levels auto
   ```

3. Build before/after contact sheets (original beside tinted, labelled with the filename) and one mock of a section page's card grid in both states, so DJ sees the library as a set, not image by image.
4. Report which images lose their subject under the tint (dim originals that go to near-black) and which improve.

DJ then decides one of: tint every article hero, tint only new ones, or leave article heroes untinted. Do not apply the tint to `static/blogs/` until he says which.

---

## 7. Small fixes to report, not perform

- **The Office post** has no hero. It is item 79 in Phase A.
- **The nine type dossier images** (`enneagram-type-N-dossier`) are 798px wide, below the 1200px the other heroes are delivered at, and they are used as link-preview images. They are tier E, so list them in your handoff with a recommendation; do not regenerate them.
- **43 current heroes have no lossless master** in `source-assets/blogs/`. That only matters for images being kept; list which of the 37 retained ones are affected.
- **Two posts share one hero** (the two Epstein posts). Tier E; note it only.
- **Four unpublished drafts name a hero file that does not exist** (`the-world-is-burning-shared-agency`, `hormozi-marriage-two-type-3s-enneagram`, `my-first-million-shaan-sam-enneagram-dynamic`, `succession-roy-siblings-enneagram-types`). Harmless while unpublished; each needs its image before it goes live. The check below prints them as `MISSING`, which is expected until then.

---

## Verification checklist

```bash
# Every published post still resolves to a real hero and thumbnail
pnpm check:image-variants

# No stray references to an image that no longer exists
git grep -nE "^pic: " -- 'src/blog/**/*.md' | grep -v "people/" | while IFS= read -r l; do
  p=$(printf '%s' "$l" | sed -E "s/.*pic: *['\"]?([^'\"]*)['\"]?.*/\1/"); [ -z "$p" ] && continue
  [ -f "static/blogs/$p.webp" ] && [ -f "static/blogs/s-$p.webp" ] || echo "MISSING: $l"
done

# lastmod is untouched
git diff -- 'src/blog' | grep -E '^[+-]lastmod' && echo "FAIL: lastmod changed" || echo "lastmod untouched"

# The asset budget still passes (a budget failure makes the production deploy fail silently)
pnpm build

# Lint and tests
pnpm lint
pnpm test
```

After Phase C, open two refreshed posts and their section page at `http://127.0.0.1:5173` and confirm the hero, the card thumbnail and the old URL's redirect.

---

## Risks and gotchas

- **The asset budget is the one that bites.** New images that push `runtimeAssetBytes` past `scripts/build-budgets.json` make the Vercel deploy fail without an obvious error. Run `pnpm build` after every batch, not at the end.
- **Thumbnails are a separate file.** Section pages load `s-<pic>.webp`. A hero that works and a thumbnail that is missing shows up only on listing pages.
- **Card crops differ by section.** Community cards default to portrait; check the crop where the image is actually shown.
- **One period per scene.** Round three's feedback: keep a modern prop only when it belongs to the setting and does real work for the article. No edge fades. Check recognisable reflected landmarks.
- **Do not reuse a prompt mechanically.** Material and restraint are the constant; subject and setting are what change.
- **Run in the main checkout.** `source-assets/` is git-ignored, so a fresh clone, a worktree or a cloud sandbox has no masters and no inbox.
- **Port 5173 may be another project's dev server.** Confirm the page is 9takes before trusting what you see, and use `127.0.0.1`, not `localhost`.

---

## Definition of done

**Phase A:** all 79 items have an entry in `round-4.json` with a scene built from the article body, a finished prompt and alt text; the review page shows them; the queue reads `prompt_ready`.

**Phase D:** the tint preview folder, the before/after sheets and the card-grid mock exist, with a short note on which images suffer.

**Phase C, per batch:** every approved image is live locally under a new slug with its thumbnail, the old artwork is archived, old URLs redirect, `lastmod` is unchanged, and `pnpm build`, `pnpm lint` and `pnpm test` pass.

**Handoff:** a short note listing what is done, what is waiting on DJ (prompt approvals, the image mode, the tint call, the article-background call), and the items in section 7.
