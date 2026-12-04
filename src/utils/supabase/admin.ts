import { createClient, SupabaseClient } from '@supabase/supabase-js';

function cleanEnvValue(raw: string | undefined): string {
  if (!raw) return '';
  return raw.trim().replace(/^['"]|['"]$/g, '').trim();
}

function readRuntimeEnv(...names: string[]): string {
  const env = process.env;
  for (const name of names) {
    const cleaned = cleanEnvValue(env[name]);
    if (cleaned) return cleaned;
  }
  return '';
}

function isValidHttpUrl(raw: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Privileged Supabase Service Client (Server-only).
 * Returns null gracefully when Supabase env vars are unconfigured.
 */
export const createAdminClient = (): SupabaseClient | null => {
  const rawUrl = readRuntimeEnv('SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_PROJECT_URL').replace(/\/+$/, '');
  const key = readRuntimeEnv('SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SECRET_KEY', 'SUPABASE_SERVICE_KEY');

  if (!isValidHttpUrl(rawUrl) || !key) {
    return null;
  }

  try {
    return createClient(rawUrl, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
  } catch (err) {
    console.warn('Failed to create Supabase client:', err instanceof Error ? err.message : err);
    return null;
  }
};
