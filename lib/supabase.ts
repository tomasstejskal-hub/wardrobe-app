import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

// Client-side: safe to use in browser code, respects RLS policies.
export const supabase = createClient(supabaseUrl, supabasePublishableKey);

// Server-side: uses the secret key, bypasses RLS. Never import this in client components.
export function createServerSupabaseClient() {
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY!;
  return createClient(supabaseUrl, supabaseSecretKey);
}
