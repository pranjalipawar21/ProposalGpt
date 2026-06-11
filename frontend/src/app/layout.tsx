import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ProposalGPT — AI Sales Proposals in Under 2 Minutes",
  description:
    "Generate hyper-personalized B2B sales proposals in under 2 minutes. ProposalGPT researches your prospect automatically and writes every section.",
  keywords: [
    "AI sales proposal",
    "B2B proposal generator",
    "sales automation",
    "AI writing",
  ],
  openGraph: {
    title: "ProposalGPT — AI Sales Proposals",
    description: "From prospect URL to polished proposal in under 2 minutes.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
