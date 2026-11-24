import type { Metadata } from "next";
import "@/styles/globals.css";
import { SettingsProvider } from "@/context/SettingsContext";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Royalgrandin Resort — Admin Console",
  description: "Administrative console for managing resort operations, bookings, rooms, and guests.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-charcoal font-sans antialiased">
        <SettingsProvider>
          <AdminShell>{children}</AdminShell>
        </SettingsProvider>
      </body>
    </html>
  );
}
