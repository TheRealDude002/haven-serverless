import type { Metadata } from "next";
import { Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { SiteShell } from "@/components/layout/SiteShell";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Haven — Find Your Haven | Premium Real Estate in Lagos, New York, London, Dubai & Paris",
  description:
    "Haven is a premium, globally-aware real estate platform curating exceptional homes across Lagos, New York, London, Dubai and Paris. Discover verified listings, new developments, and neighbourhoods with Haven AI.",
  keywords: [
    "Haven", "luxury real estate", "Lagos property", "New York property",
    "London property", "Dubai property", "Paris property", "Ikoyi", "Tribeca",
    "Mayfair", "Palm Jumeirah", "Le Marais", "new developments",
  ],
  authors: [{ name: "Haven" }],
  openGraph: {
    title: "Haven — Find Your Haven",
    description: "Premium properties across Lagos, New York, London, Dubai and Paris.",
    siteName: "Haven",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Haven — Find Your Haven",
    description: "Premium properties across Lagos, New York, London, Dubai and Paris.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${cormorant.variable} font-sans antialiased bg-background text-foreground`}
      >
        <ThemeProvider>
          <SiteShell>{children}</SiteShell>
        </ThemeProvider>
        <Toaster />
        <SonnerToaster position="bottom-right" />
      </body>
    </html>
  );
}
