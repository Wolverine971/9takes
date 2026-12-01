<!-- docs/content-generation/midjourney_prompt_templates.md -->

# Statue Prompt Examples for 9takes

> **Rewritten 2026-11-30 for Cold Light.** The old version of this file (analysis of 73 early
> Midjourney prompts) recommended cyberpunk, neon, hacker, philosopher-scene and gold palettes. All
> of that is retired. The spec is [`docs/brand/cold-light.md`](../brand/cold-light.md) and the
> `midjourney-prompt` skill. If anything here disagrees with them, they win.
>
> **Agents never generate images.** Write the prompt and hand it to DJ, who runs it himself in
> ChatGPT on his subscription. Social cards, carousel text cards and link previews come from
> `pnpm brand:card`, never from an image model.

## The one theme: Greek statues with a modern emotion

Every 9takes image is a weathered Greek marble statue carrying a recognizable human feeling. No
photos of people, places or phones; no cyberpunk, neon, gold, warm light or glossy CGI.

The base image must show:

- Dry, matte, weathered grey Greek marble with visible stone texture.
- Blank carved eyes and a restrained expression, like real sculpture.
- One light from the upper left and a black background.
- Neutral grey stone, no text, no warm light, no neon or metallic gold, no colored tint.

The indigo tint ramp is applied afterward with `sharp`, so the prompt asks for neutral grey.

### Base template

```text
A weathered Greek marble statue [concrete pose expressing the situation],
[restrained expression and framing]. Dry matte neutral-grey stone with visible
chisel marks and blank carved eyes. A single light from the upper left reveals
the form against a black background. [Composition and crop for the intended use].
No lettering, no warm lighting, no neon, no gold, no colored tint.
```

### Subjects that have worked (pose ideas, restated for Cold Light)

- **Stressed / worried:** a statue with one hand pressed to its temple, shoulders drawn in.
- **Speaking up:** a statue mid-gesture, one arm half-raised, as if about to make a point.
- **The phone moment:** a statue looking down at its own open hand as if reading a message.
- **Group of friends:** two or three statues leaning in close, one whispering to another.
- **Transformation:** a statue half-emerged from rough uncarved stone.
- **Nine perspectives:** nine statue heads in a loose row, each turned a different way.

### Placeholders

- `[CORE_EMOTION]`: stressed, curious, guarded, hopeful, ashamed, defiant, calm.
- `[ENNEAGRAM_TYPE]` cue: show it through pose and gesture, never through a color code.
- Aspect ratio by use: blog hero 16:9, Instagram 4:5, X 16:9, Story 9:16.

For an explicit Midjourney request, follow the skill: check current version docs before adding
flags, and keep parameters separate from the description. Do not carry old render-engine keyword
chains ("Unreal Engine, 32k, hypermaximalist, Ray Tracing") into new prompts.
