import { createClient } from "@supabase/supabase-js";

let supabaseClient = null;

export const getSupabase = () => {
  if (supabaseClient) {
    return supabaseClient;
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseSecretKey) {
    throw new Error("Supabase environment configuration is missing.");
  }

  supabaseClient = createClient(
    supabaseUrl,
    supabaseSecretKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    }
  );

  return supabaseClient;
};

export const getResumeBucket = () => {
  const bucket = process.env.SUPABASE_BUCKET;

  if (!bucket) {
    throw new Error("Supabase storage bucket is not configured.");
  }

  return bucket;
};
