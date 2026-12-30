// Use the same Supabase format on both sides. Sending a second copy of the
// Google profile with every request can push the browser over header limits.
export const authCookies = { encode: 'tokens-only' } as const;
