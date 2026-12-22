// src/routes/admin/content-board/ContentEditorModal.spec.ts
// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { notifications } from '$lib/components/molecules/notifications';
import ContentEditorModal from './ContentEditorModal.svelte';
import ProfileEditor from './personality-analysis/[slug]/+page.svelte';
import type { PageData } from './personality-analysis/[slug]/$types';
import { profileEdits } from './profileEdits';

vi.mock('$lib/components/molecules/notifications', () => ({
	notifications: {
		success: vi.fn(),
		danger: vi.fn()
	}
}));

const loadedContent = {
	id: 42,
	person: 'ada-lovelace',
	content: 'Original draft',
	history: [],
	stageName: 'Written'
};

const liveProfile = {
	...loadedContent,
	published: true,
	date: '2026-05-11',
	lastmod: '2026-08-26',
	enneagram: '5'
};

describe('ContentEditorModal', () => {
	afterEach(() => {
		vi.clearAllMocks();
		vi.unstubAllGlobals();
		document.body.innerHTML = '';
		document.body.style.overflow = '';
	});

	it('marks only the selected revision and sends no stored dates or history', async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValueOnce({ ok: true, json: async () => liveProfile })
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ data: { ...liveProfile, content: 'New evidence' } })
			})
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ data: { ...liveProfile, content: 'New evidence.' } })
			});
		vi.stubGlobal('fetch', fetchMock);
		const { unmount } = render(ContentEditorModal, {
			props: { open: true, blogId: 42, contentType: 'people' }
		});

		const editor = await screen.findByDisplayValue('Original draft');
		await fireEvent.input(editor, { target: { value: 'New evidence' } });
		const revision = screen.getByRole('checkbox', { name: 'Substantial revision' });
		expect((revision as HTMLInputElement).checked).toBe(false);
		await fireEvent.click(revision);
		await fireEvent.input(editor, { target: { value: 'Original draft' } });
		expect(screen.queryByRole('checkbox', { name: 'Substantial revision' })).toBeNull();
		await fireEvent.input(editor, { target: { value: 'New evidence' } });
		await fireEvent.click(
			screen.getByRole('checkbox', { name: 'Substantial revision', checked: false })
		);
		await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
		await waitFor(() => expect(notifications.success).toHaveBeenCalledTimes(1));
		expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({
			content: 'New evidence',
			markSubstantialRevision: true
		});

		await fireEvent.input(editor, { target: { value: 'New evidence.' } });
		expect(
			screen.getByRole('checkbox', { name: 'Substantial revision', checked: false })
		).toBeTruthy();
		await fireEvent.keyDown(window, { key: 's', ctrlKey: true });
		await waitFor(() => expect(notifications.success).toHaveBeenCalledTimes(2));
		expect(JSON.parse(fetchMock.mock.calls[2][1].body)).toEqual({ content: 'New evidence.' });
		unmount();
	});

	it('clears revision intent between profiles and excludes metadata-only edits and drafts', async () => {
		const page = (blog: Partial<typeof liveProfile>) =>
			({ blog: { ...liveProfile, ...blog } }) as unknown as PageData;
		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({ data: page({ id: 43, published: false, enneagram: '4' }).blog })
		});
		vi.stubGlobal('fetch', fetchMock);
		const { rerender, unmount } = render(ProfileEditor, { data: page({}) });
		const revision = () => screen.queryByRole('checkbox', { name: 'Substantial revision' });
		await fireEvent.input(screen.getByLabelText('Meta Title'), { target: { value: 'New title' } });
		expect(revision()).toBeNull();
		await fireEvent.change(screen.getByLabelText('Enneagram Type'), { target: { value: '4' } });
		await fireEvent.click(revision()!);
		await rerender({ data: page({ id: 43, person: 'grace-hopper' }) });
		await fireEvent.change(screen.getByLabelText('Enneagram Type'), { target: { value: '4' } });
		expect((revision() as HTMLInputElement).checked).toBe(false);
		await fireEvent.click(revision()!);
		await fireEvent.click(screen.getByLabelText('Published'));
		expect(revision()).toBeNull();
		await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
		await waitFor(() => expect(notifications.success).toHaveBeenCalledTimes(1));
		expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
			enneagram: '4',
			published: false
		});
		await rerender({ data: page({ id: 44, published: false }) });
		await fireEvent.input(screen.getByDisplayValue('Original draft'), {
			target: { value: 'Change' }
		});
		expect(revision()).toBeNull();
		unmount();
	});

	it('ignores a reverted edit but includes changed nested answers', () => {
		const original = { ...liveProfile, faqs: [{ question: 'Why?', answer: 'Old evidence' }] };
		const restored = { ...structuredClone(original), markSubstantialRevision: true };
		expect(profileEdits(original, restored)).toEqual({
			changes: {},
			canMarkRevision: false,
			isDirty: false
		});
		restored.faqs[0].answer = 'Corrected evidence';
		expect(profileEdits(original, restored).changes).toEqual({
			faqs: restored.faqs,
			markSubstantialRevision: true
		});
	});

	it('keeps the editor open when save and close fails', async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValueOnce({ ok: true, json: async () => loadedContent })
			.mockResolvedValueOnce({ ok: false, json: async () => ({ message: 'Save failed' }) });
		vi.stubGlobal('fetch', fetchMock);
		vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
			callback(0);
			return 1;
		});

		const { unmount } = render(ContentEditorModal, {
			props: { open: true, blogId: 42, contentType: 'people' }
		});

		const dialog = await screen.findByRole('dialog', { name: 'ada lovelace' });
		const editor = document.querySelector<HTMLTextAreaElement>('.editor-textarea');
		await waitFor(() => expect(editor?.value).toBe('Original draft'));

		await fireEvent.input(editor!, { target: { value: 'Changed draft' } });
		await fireEvent.click(screen.getByRole('button', { name: 'Done' }));

		await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
		expect(dialog.getAttribute('aria-hidden')).toBeNull();
		expect(notifications.danger).toHaveBeenCalledWith('Failed to save content');

		unmount();
	});

	it('stacks the unsaved warning and restores the editor after Escape', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue({ ok: true, json: async () => loadedContent })
		);
		vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
			callback(0);
			return 1;
		});
		const onclose = vi.fn();

		const { unmount } = render(ContentEditorModal, {
			props: { open: true, blogId: 42, contentType: 'people', onclose }
		});

		const editorDialog = await screen.findByRole('dialog', { name: 'ada lovelace' });
		const editor = document.querySelector<HTMLTextAreaElement>('.editor-textarea');
		await waitFor(() => expect(editor?.value).toBe('Original draft'));
		await fireEvent.input(editor!, { target: { value: 'Changed draft' } });

		await fireEvent.click(screen.getByRole('button', { name: 'Close content editor' }));
		const warningDialog = await screen.findByRole('dialog', { name: 'Keep your changes?' });
		expect(editorDialog.hasAttribute('inert')).toBe(true);
		expect(warningDialog.hasAttribute('inert')).toBe(false);

		await fireEvent.keyDown(window, { key: 'Escape' });
		await waitFor(() => expect(editorDialog.hasAttribute('inert')).toBe(false));
		expect(document.body.style.overflow).toBe('hidden');
		expect(onclose).not.toHaveBeenCalled();

		unmount();
	});
});
