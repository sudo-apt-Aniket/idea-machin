import type { Metadata } from "next";
import { Inter_Tight, Geist_Mono } from "next/font/google";
import "./globals.css";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://idea-machin.vercel.app";

const DESCRIPTION =
  "Type a song or short-film idea, get YouTube titles, a description, hashtags, thumbnail prompts and a shareable release page.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Idea Machine — YouTube launch packs for AI songs & films",
  description: DESCRIPTION,
  openGraph: {
    title: "Idea Machine — YouTube launch packs for AI songs & films",
    description: DESCRIPTION,
    url: "/",
    siteName: "Idea Machine",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Idea Machine — YouTube launch packs for AI songs & films",
    description: DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${interTight.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
