import type { Metadata } from "next";
import { IBM_Plex_Sans, Source_Serif_4 } from "next/font/google";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "cyrillic"],
  variable: "--font-sans",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  weight: ["400", "600", "700", "800"],
  subsets: ["latin", "cyrillic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "STNN reports — The World, Through Student Journalism",
    template: "%s | STNN reports",
  },
  description: "A professional, bilingual student-powered digital newspaper.",
  openGraph: {
    type: "website",
    siteName: "STNN reports",
    title: "STNN reports — The World, Through Student Journalism",
    description: "A professional, bilingual student-powered digital newspaper.",
  },
  twitter: {
    card: "summary_large_image",
    title: "STNN reports — The World, Through Student Journalism",
    description: "A professional, bilingual student-powered digital newspaper.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${ibmPlexSans.variable} ${sourceSerif.variable} font-sans-ui min-h-screen`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
