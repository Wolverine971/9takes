// src/lib/server/testing/asDb.ts
import type { Db } from '$lib/types/db';

/** Lets a hand-written fake stand in for the typed client while keeping its own mock types. */
export const asDb = <T extends object>(fake: T) => fake as unknown as T & Db;
