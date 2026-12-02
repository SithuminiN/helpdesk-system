import type { Metadata } from "next";
import { TopNavBar } from "@/components/frontend3/TopNavBar";
import { RoleProvider } from "@/context/RoleContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "HelpDesk Pro",
  description:
    "Ticket conversation, internal notes, assignment, status management, reply templates, reopen and rating.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <RoleProvider>
          <TopNavBar />
          <main>{children}</main>
        </RoleProvider>
      </body>
    </html>
  );
}

