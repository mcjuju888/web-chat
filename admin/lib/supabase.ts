import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Client-safe (anon) client — use in Client Components
export const supabase = createClient(url, anonKey);

// Server-only (service role) client — use in Server Components / Route Handlers
export function createServiceClient() {
  return createClient(url, serviceKey);
}

export type Client = {
  id: string;
  name: string;
  system_prompt: string;
  brand_color: string;
  greeting: string;
  allowed_domains: string[];
  active: boolean;
  created_at: string;
};

export type Message = {
  id: string;
  client_id: string;
  session_id: string;
  channel: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};
