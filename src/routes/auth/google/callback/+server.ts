// src/routes/auth/google/callback/+server.ts
import { finishGoogleAuth } from '$lib/server/googleAuth';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = finishGoogleAuth;
