// src/lib/server/adminVisitor.ts
//
// DJ and other admins browse the site too; their visits are not visitor data.
// Tracking endpoints call this before recording anything.

/** True for a signed-in admin, and when that can't be checked (leave it out rather than count it). */
export async function isAdminVisitor(locals: App.Locals): Promise<boolean> {
	const userId = locals?.session?.user?.id;
	if (!userId) return false;
	try {
		const { data } = await locals.supabase
			.from('profiles')
			.select('admin')
			.eq('id', userId)
			.maybeSingle();
		return Boolean(data?.admin);
	} catch {
		return true;
	}
}
