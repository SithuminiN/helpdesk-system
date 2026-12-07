import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { AuthProvider } from "@/context/AuthContext";
import { UserProvider } from "@/context/UserContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "HelpDesk Pro",
  description: "HelpDesk Pro helpdesk and ticketing system",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <AuthProvider>
          <UserProvider>
            <AppShell>{children}</AppShell>
          </UserProvider>
        </AuthProvider>
      </body>
    </html>
  );
}