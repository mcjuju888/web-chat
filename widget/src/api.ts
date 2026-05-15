const API_URL = import.meta.env.VITE_API_URL as string;

export async function sendMessage(params: {
  message: string;
  clientId: string;
  sessionId: string;
  channel?: string;
}): Promise<string> {
  const res = await fetch(`${API_URL}/functions/v1/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: params.message,
      client_id: params.clientId,
      session_id: params.sessionId,
      channel: params.channel ?? "web",
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? `HTTP ${res.status}`);
  }

  const data = await res.json() as { reply: string };
  return data.reply;
}
