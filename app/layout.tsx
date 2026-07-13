import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://compass-invest.app"),
  title: "Compass · the investing guide that actually tells you what to do",
  description:
    "A calm, plain-English investing guide for people who aren't finance nerds. Watch your money grow, and get the specific next move: capture your match, open a Roth IRA, and stop overthinking which fund to buy. Free.",
  openGraph: {
    title: "Compass · the investing guide that actually tells you what to do",
    description:
      "Watch your money grow and get the specific next move, in plain English. Free, no signup.",
    type: "website",
    siteName: "Compass",
  },
  twitter: {
    card: "summary_large_image",
    title: "Compass · the investing guide that tells you what to do",
    description: "Watch your money grow, get your next move in plain English. Free.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">
        <div className="ambient-bg" aria-hidden />
        <main className="relative z-10">{children}</main>
      </body>
    </html>
  );
}
