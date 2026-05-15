import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zeno Admin",
  description: "Manage your AI chatbot clients",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-3">
          <span className="text-xl font-bold text-indigo-600">Zeno</span>
          <span className="text-gray-400">/</span>
          <a href="/clients" className="text-sm text-gray-600 hover:text-gray-900">
            Clients
          </a>
        </nav>
        <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
