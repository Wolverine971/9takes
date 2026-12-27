// src/lib/types/db.ts
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../../database.types';

/** The typed Supabase client. Use it for every function that takes a client. */
export type Db = SupabaseClient<Database>;

/**
 * Send SQL NULL to an RPC argument. Postgres accepts it, but the generated types don't say so.
 * `undefined` also becomes NULL: leaving an argument out would use the function's default instead.
 */
export const sqlNull = <T>(value: T | null | undefined): T => (value ?? null) as T;
