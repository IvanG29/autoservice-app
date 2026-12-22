import type { Metadata } from "next";
import { Sidebar } from "@/components/modules/sidebar";
import "./global.css";

export const metadata: Metadata = {
  title: "СТО-КОНТРОЛЬ — Управление автосервисом",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="dark">
      <body className="flex h-screen bg-[#0B0E11] text-zinc-100 font-sans antialiased overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}
