// Supabase connection settings.
// The publishable (anon) key is designed to be public. Security comes from
// Row Level Security policies in supabase/schema.sql.
// NEVER put the service_role / secret key in this file.

const SUPABASE_URL = "https://YOUR-PROJECT-REF.supabase.co";
const SUPABASE_ANON_KEY = "YOUR-PUBLISHABLE-KEY";

function isSupabaseConfigured() {
  return !SUPABASE_URL.includes("YOUR-PROJECT-REF") && !SUPABASE_ANON_KEY.includes("YOUR-PUBLISHABLE-KEY");
}

// Shared client used by login.js and dashboard.js
const db = isSupabaseConfigured()
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
