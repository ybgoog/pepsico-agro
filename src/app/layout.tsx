import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PepsiCo Smart Translator",
  description: "AI-Powered Agricultural Data Loader",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
