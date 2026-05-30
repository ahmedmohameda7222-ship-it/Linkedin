import { createClient } from "@supabase/supabase-js";

// Public Supabase project values requested by the owner.
// The anon key is public by design. Never add a service role key to this app.
export const SUPABASE_URL = "https://pokfickvtmvutiqygxpi.supabase.co";
export const SUPABASE_REST_URL = "https://pokfickvtmvutiqygxpi.supabase.co/rest/v1/";
export const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBva2ZpY2t2dG12dXRpcXlneHBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxMjQwODEsImV4cCI6MjA5NTcwMDA4MX0.1MUhdKnRdGR6gYEuFGsRfkcsnkVN_9_rZ92EtW6CU98";
export const DEFAULT_LINKEDIN_URL = "https://www.linkedin.com/in/ahmed-mohamed-a63a1a230/";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

export const createServerSupabase = () =>
  createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
