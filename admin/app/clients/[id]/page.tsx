import { notFound } from "next/navigation";
import Link from "next/link";
import { createServiceClient } from "@/lib/supabase";
import { ClientForm } from "@/components/ClientForm";
import { EmbedModal } from "@/components/EmbedModal";
import type { Client, Message } from "@/lib/supabase";

export const revalidate = 0;

interface Props {
  params: { id: string };
}

export default async function EditClientPage({ params }: Props) {
  const supabase = createServiceClient();
  const cdnUrl = process.env.NEXT_PUBLIC_CDN_URL ?? "https://yourdomain.com";

  const [{ data: client, error: clientError }, { data: messages }] = await Promise.all([
    supabase.from("clients").select("*").eq("id", params.id).single(),
    supabase
      .from("messages")
      .select("*")
      .eq("client_id", params.id)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  if (clientError || !client) notFound();

  return (
    <div className="max-w-4xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/clients" className="hover:text-gray-900">
          Clients
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">{client.name}</span>
      </div>

      <div className="flex items-start justify-between mb-6">
        <h1 className="text-2xl font-bold">{client.name}</h1>
        <EmbedModal clientId={client.id} cdnUrl={cdnUrl} />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <ClientForm client={client as Client} />
      </div>

      {/* Message history */}
      <div>
        <h2 className="text-lg font-semibold mb-4">
          Recent messages
          <span className="ml-2 text-sm font-normal text-gray-400">
            (last 50 across all sessions)
          </span>
        </h2>

        {!messages || messages.length === 0 ? (
          <div className="text-gray-400 text-sm py-8 text-center border border-dashed border-gray-200 rounded-xl">
            No messages yet.
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 w-36">Session</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 w-20">Channel</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 w-20">Role</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Content</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 w-36">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(messages as Message[]).map((msg) => (
                  <tr key={msg.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-400 truncate max-w-[140px]">
                      {msg.session_id.slice(0, 12)}…
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-1.5 py-0.5 bg-gray-100 rounded text-xs text-gray-600">
                        {msg.channel}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                          msg.role === "user"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-purple-50 text-purple-700"
                        }`}
                      >
                        {msg.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      <span className="line-clamp-2">{msg.content}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                      {new Date(msg.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
