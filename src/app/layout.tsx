import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AMS & SON - Billing",
  description: "Write a bill and send it on WhatsApp.",
};

export const viewport: Viewport = {
  themeColor: "#17150f",
  // The counter is a one-handed surface; pinch-zoom stays available, but the
  // page should never start zoomed.
  initialScale: 1,
  width: "device-width",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
