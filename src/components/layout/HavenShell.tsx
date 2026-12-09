"use client";

import * as React from "react";

import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

interface HavenShellProps {
  children: React.ReactNode;
}

/**
 * App shell: fixed Navbar on top, main content area, Footer at bottom.
 *
 * Page-level modals (AIFinderModal, PropertyDetailModal, EnquiryModal,
 * CompareBar, ShortlistSection, etc.) are intentionally NOT rendered here —
 * they are owned by other subagents and added to the page by the master agent.
 */
export function HavenShell({ children }: HavenShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default HavenShell;
