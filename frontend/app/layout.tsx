import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MIDAS AI — Gold Trading Intelligence",
  description: "Next-gen AI trading intelligence for XAUUSD. Upload chart screenshots and receive precision signals powered by Smart Money Concepts.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#030308",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
