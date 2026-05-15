import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function corsHeaders(origin: string | null, allowedDomains: string[]): Record<string, string> {
  const base: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };

  // If allowed_domains is empty, allow all origins
  if (allowedDomains.length === 0) {
    base["Access-Control-Allow-Origin"] = "*";
    return base;
  }

  if (!origin) {
    base["Access-Control-Allow-Origin"] = "null";
    return base;
  }

  try {
    const requestHost = new URL(origin).hostname;
    const allowed = allowedDomains.some((d) => {
      const domainHost = d.startsWith("http") ? new URL(d).hostname : d;
      return requestHost === domainHost || requestHost.endsWith("." + domainHost);
    });
    base["Access-Control-Allow-Origin"] = allowed ? origin : "null";
  } catch {
    base["Access-Control-Allow-Origin"] = "null";
  }

  return base;
}

serve(async (req: Request) => {
  const origin = req.headers.get("origin");

  // Handle preflight before we know the client (use wildcard for OPTIONS)
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  let body: { message?: string; client_id?: string; session_id?: string; channel?: string };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { message, client_id, session_id, channel = "web" } = body;

  if (!message || !client_id || !session_id) {
    return new Response(
      JSON.stringify({ error: "message, client_id, and session_id are required" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // 1. Validate client
  const { data: client, error: clientError } = await supabase
    .from("clients")
    .select("id, name, system_prompt, active, allowed_domains")
    .eq("id", client_id)
    .single();

  if (clientError || !client) {
    return new Response(JSON.stringify({ error: "Client not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!client.active) {
    return new Response(JSON.stringify({ error: "Client is inactive" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  const cors = corsHeaders(origin, client.allowed_domains ?? []);

  // Check origin against allowed_domains (skip if empty = allow all)
  if (
    (client.allowed_domains ?? []).length > 0 &&
    cors["Access-Control-Allow-Origin"] === "null"
  ) {
    return new Response(JSON.stringify({ error: "Origin not allowed" }), {
      status: 403,
      headers: { "Content-Type": "application/json", ...cors },
    });
  }

  // 2. Fetch last 20 messages for this session
  const { data: history } = await supabase
    .from("messages")
    .select("role, content")
    .eq("session_id", session_id)
    .eq("client_id", client_id)
    .order("created_at", { ascending: true })
    .limit(20);

  const messages = (history ?? []).map((m: { role: string; content: string }) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  // Add the new user message
  messages.push({ role: "user", content: message });

  // 3. Call Anthropic API
  let reply: string;
  try {
    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1024,
        system: client.system_prompt,
        messages,
      }),
    });

    if (!anthropicRes.ok) {
      const errText = await anthropicRes.text();
      console.error("Anthropic error:", errText);
      throw new Error("Anthropic API error");
    }

    const anthropicData = await anthropicRes.json();
    reply = anthropicData.content?.[0]?.text ?? "Sorry, I couldn't generate a response.";
  } catch (err) {
    console.error("AI call failed:", err);
    return new Response(JSON.stringify({ error: "AI service error" }), {
      status: 502,
      headers: { "Content-Type": "application/json", ...cors },
    });
  }

  // 4. Persist both messages
  const { error: insertError } = await supabase.from("messages").insert([
    { client_id, session_id, channel, role: "user", content: message },
    { client_id, session_id, channel, role: "assistant", content: reply },
  ]);

  if (insertError) {
    console.error("DB insert error:", insertError);
    // Don't fail the response — still return the reply
  }

  // 5. Return reply
  return new Response(JSON.stringify({ reply }), {
    status: 200,
    headers: { "Content-Type": "application/json", ...cors },
  });
});
