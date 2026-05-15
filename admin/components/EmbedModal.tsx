"use client";
import { useState } from "react";

interface Props {
  clientId: string;
  cdnUrl: string;
}

export function EmbedModal({ clientId, cdnUrl }: Props) {
  const [open, setOpen] = useState(false);
  const snippet = `<script src="${cdnUrl}/chatbot.js" data-client-id="${clientId}" async></script>`;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-xs px-3 py-1.5 rounded-md border border-gray-300 hover:bg-gray-50 text-gray-700"
      >
        Get embed code
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg mx-4">
            <h2 className="text-lg font-semibold mb-1">Embed this chatbot</h2>
            <p className="text-sm text-gray-500 mb-4">
              Paste this snippet before the closing{" "}
              <code className="bg-gray-100 px-1 rounded">&lt;/body&gt;</code> tag.
            </p>
            <pre className="bg-gray-900 text-green-400 text-xs rounded-lg p-4 overflow-x-auto whitespace-pre-wrap break-all">
              {snippet}
            </pre>
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => navigator.clipboard.writeText(snippet)}
                className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Copy
              </button>
              <button
                onClick={() => setOpen(false)}
                className="px-4 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
