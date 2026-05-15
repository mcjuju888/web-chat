"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

interface Props {
  clientId: string;
  initialActive: boolean;
}

export function ActiveToggle({ clientId, initialActive }: Props) {
  const [active, setActive] = useState(initialActive);
  const [saving, setSaving] = useState(false);

  async function toggle() {
    setSaving(true);
    const next = !active;
    const { error } = await supabase
      .from("clients")
      .update({ active: next })
      .eq("id", clientId);
    if (!error) setActive(next);
    setSaving(false);
  }

  return (
    <button
      onClick={toggle}
      disabled={saving}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        active ? "bg-indigo-600" : "bg-gray-300"
      } ${saving ? "opacity-60" : ""}`}
      aria-label="Toggle active"
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          active ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}
