import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TokenForge - Token & Credential Generator",
  description: "Generate JWT tokens, API keys, UUIDs, passwords & more. Powered by MiMo AI.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen" style={{ margin: 0, padding: 0, antialias: true }}>{children}</body>
    </html>
  );
}
