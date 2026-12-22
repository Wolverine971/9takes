// src/lib/server/hostIdentity.ts
import { env } from '$env/dynamic/private';
import { DEFAULT_HOST_USER_ID } from '$lib/hostUserId';

export { DEFAULT_HOST_USER_ID };
export function resolveHostUserId(): string {
	return env.PRIVATE_HOST_USER_ID?.trim() || DEFAULT_HOST_USER_ID;
}
