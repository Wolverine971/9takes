// src/lib/attachments/portraitReveal.ts
import type { Attachment } from 'svelte/attachments';

/**
 * Drives the portrait reveal on /personality-analysis/[slug]: a line traces the
 * frame, then the photo fades in once it is fully decoded. CSS keys off two
 * attributes on the frame: `data-traced` (the trace animation ended) and
 * `data-loaded` (the image loaded and decoded, or failed).
 *
 * The inline script in src/app.html sets the same attributes before hydration,
 * so a slow JS bundle never holds the photo back. This attachment covers what
 * that script can miss: client-side navigation and an image that finished
 * before hydration. Both writers are idempotent.
 *
 * Usage: `<div data-portrait-frame {@attach portraitReveal()}>…<img />…</div>`.
 */

// Long enough that the trace always ends first; only rescues a missed animationend.
const TRACE_FALLBACK_MS = 2500;

export function portraitReveal(): Attachment<HTMLElement> {
	return (frame) => {
		let active = true;
		const mark = (name: 'data-loaded' | 'data-traced') => {
			if (active) frame.setAttribute(name, '');
		};
		const markLoaded = () => mark('data-loaded');

		const img = frame.querySelector('img');
		const onImageDone = () => {
			if (!img || !img.naturalWidth || typeof img.decode !== 'function') {
				markLoaded();
				return;
			}
			img.decode().then(markLoaded, markLoaded);
		};

		if (!img) {
			markLoaded();
		} else {
			img.addEventListener('load', onImageDone);
			img.addEventListener('error', markLoaded);
			// An img with no src yet also reports complete, so require one.
			if (img.complete && img.getAttribute('src')) onImageDone();
		}

		const onAnimationEnd = (event: AnimationEvent) => {
			if (event.animationName.includes('portrait-trace')) mark('data-traced');
		};
		frame.addEventListener('animationend', onAnimationEnd);
		const fallback = setTimeout(() => mark('data-traced'), TRACE_FALLBACK_MS);

		return () => {
			active = false;
			clearTimeout(fallback);
			frame.removeEventListener('animationend', onAnimationEnd);
			img?.removeEventListener('load', onImageDone);
			img?.removeEventListener('error', markLoaded);
		};
	};
}
