import type { Metadata } from "next";
import { Fraunces, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", axes: ["opsz"] });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Trimline: find out how much your LLM bill can shrink",
  description: "Free LLM cost optimizer. Describe your workload and see which cheaper models, caching, batch and routing would cut your API bill.",
  openGraph: { title: "Trimline: shrink your LLM bill", description: "Free LLM cost optimizer by Meterline.", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body>
        <main>
          <div className="ruler" aria-hidden="true" />
          <div className="topbar"><Link href="/"><b>TRIMLINE</b></Link><span>free LLM cost check &middot; by Meterline</span></div>
          {children}
        </main>
      </body>
    </html>
  );
}
