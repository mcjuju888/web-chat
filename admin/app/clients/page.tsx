import Link from "next/link";
import { createServiceClient } from "@/lib/supabase";
import { ActiveToggle } from "@/components/ActiveToggle";
import { EmbedModal } from "@/components/EmbedModal";

export const revalidate = 0;

export default async function ClientsPage() {
  const supabase = createServiceClient();
  const { data: clients, error } = await supabase
    .from("clients")
    .select("*")
    .order("created_at", { ascending: false });

  const cdnUrl = process.env.NEXT_PUBLIC_CDN_URL ?? "https://yourdomain.com";

  if (error) {
    return <p className="text-red-600">Failed to load clients: {error.message}</p>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Clients</h1>
        <Link
          href="/clients/new"
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
        >
          + New client
        </Link>
      </div>

      {!clients || clients.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          No clients yet.{" "}
          <Link href="/clients/new" className="text-indigo-600 hover:underline">
            Create one
          </Link>
          .
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Name</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Active</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Created</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {clients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: client.brand_color }}
                      />
                      <span className="font-medium">{client.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <ActiveToggle clientId={client.id} initialActive={client.active} />
                  </td>
                  <td className="px-5 py-4 text-gray-500">
                    {new Date(client.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <EmbedModal clientId={client.id} cdnUrl={cdnUrl} />
                      <Link
                        href={`/clients/${client.id}`}
                        className="text-xs px-3 py-1.5 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium"
                      >
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
