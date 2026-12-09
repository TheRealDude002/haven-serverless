"use client";

import { ReactNode } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

// Global overlays — mounted once, controlled by useUIStore
import { AIFinderModal } from "@/components/ai/AIFinderModal";
import { EnquiryModal } from "@/components/forms/EnquiryModal";
import { ContactModal } from "@/components/forms/ContactModal";
import { ShortlistModal } from "@/components/shortlist/ShortlistModal";
import { CompareBar } from "@/components/compare/CompareBar";
import { CompareModal } from "@/components/compare/CompareModal";

/**
 * SiteShell — wraps every route. Renders the fixed Navbar, the main content,
 * the Footer, and all global overlays (modals/compare bar) that are controlled
 * by useUIStore.
 */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />

      {/* Global overlays */}
      <AIFinderModal />
      <EnquiryModal />
      <ContactModal />
      <ShortlistModal />
      <CompareBar />
      <CompareModal />
    </div>
  );
}
