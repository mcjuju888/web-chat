"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Client } from "@/lib/supabase";

interface Props {
  client?: Client;
}

export function ClientForm({ client }: Props) {
  const router = useRouter();
  const isEdit = !!client;

  const [name, setName] = useState(client?.name ?? "");
  const [systemPrompt, setSystemPrompt] = useState(client?.system_prompt ?? "");
  const [greeting, setGreeting] = useState(client?.greeting ?? "Hi! How can I help you today?");
  const [brandColor, setBrandColor] = useState(client?.brand_color ?? "#6366f1");
  const [allowedDomains, setAllowedDomains] = useState(
    (client?.allowed_domains ?? []).join(", ")
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const domains = allowedDomains
      .split(",")
      .map((d) => d.trim())
      .filter(Boolean);

    const payload = {
      name: name.trim(),
      system_prompt: systemPrompt.trim(),
      greeting: greeting.trim(),
      brand_color: brandColor,
      allowed_domains: domains,
    };

    if (isEdit) {
      const { error: err } = await supabase
        .from("clients")
        .update(payload)
        .eq("id", client!.id);
      if (err) { setError(err.message); setSaving(false); return; }
      router.refresh();
    } else {
      const { data, error: err } = await supabase
        .from("clients")
        .insert(payload)
        .select("id")
        .single();
      if (err || !data) { setError(err?.message ?? "Insert failed"); setSaving(false); return; }
      router.push(`/clients/${data.id}`);
    }

    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1.5">Client name</label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="Acme Corp"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">System prompt</label>
        <textarea
          required
          rows={6}
          value={systemPrompt}
          onChange={(e) => setSystemPrompt(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
          placeholder="You are a helpful assistant for..."
        />
        <p className="text-xs text-gray-400 mt-1">
          Instructions that define the AI's personality and knowledge for this client.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Greeting message</label>
        <input
          value={greeting}
          onChange={(e) => setGreeting(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="Hi! How can I help you today?"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Brand color</label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={brandColor}
            onChange={(e) => setBrandColor(e.target.value)}
            className="h-9 w-16 rounded border border-gray-300 cursor-pointer p-0.5"
          />
          <span className="text-sm text-gray-500 font-mono">{brandColor}</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Allowed domains</label>
        <input
          value={allowedDomains}
          onChange={(e) => setAllowedDomains(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="example.com, shop.example.com"
        />
        <p className="text-xs text-gray-400 mt-1">
          Comma-separated. Leave empty to allow all origins (not recommended for production).
        </p>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create client"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/clients")}
          className="px-5 py-2 rounded-lg border border-gray-300 text-sm hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
