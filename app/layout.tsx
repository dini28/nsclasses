import type { Metadata } from "next";
import { IBM_Plex_Mono, Lobster_Two, Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { readDb } from "@/lib/store";

const logo = Lobster_Two({
  variable: "--font-logo",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const heading = Outfit({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-ibm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export async function generateMetadata(): Promise<Metadata> {
  const site = await readDb((db) => db.site);
  return {
    title: {
      default: site.academyName,
      template: `%s · ${site.academyName}`,
    },
    description: site.heroBody,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${heading.variable} ${logo.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-bg text-ink font-sans">{children}</body>
    </html>
  );
}
