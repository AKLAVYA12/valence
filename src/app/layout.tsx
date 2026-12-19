import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VALENCE | LLM Cost Intelligence",
  description: "Estimate AI workload costs and compare explainable optimization options.",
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
