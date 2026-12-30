// src/routes/auth/google/+server.ts
import { startGoogleAuth } from '$lib/server/googleAuth';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = startGoogleAuth;
