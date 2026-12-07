import type { Metadata } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono, Figtree, EB_Garamond, Noto_Serif_KR, Noto_Sans_KR, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { MODE_SCRIPT } from "@/lib/theme-mode";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const sans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex" });

const headings = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const serif = EB_Garamond({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-eb-garamond" });
const koreanSerif = Noto_Serif_KR({ subsets: ["latin"], variable: "--font-korean-serif", preload: false });
const koreanSans = Noto_Sans_KR({ subsets: ["latin"], variable: "--font-korean-sans", preload: false });

export const metadata: Metadata = {
  title: "Doyeon",
  description: "Doyeon's personal website and projects.",
  icons: { icon: "/doyeon-icon-transparent-256.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-theme="dark" data-mode="light" style={{ colorScheme: 'dark' }} className={cn("font-sans", geist.variable)} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} /></head><body className={`${sans.variable} ${mono.variable} ${headings.variable} ${serif.variable} ${koreanSerif.variable} ${koreanSans.variable} antialiased`}>{children}</body></html>;
}
