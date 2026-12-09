"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

/**
 * template.tsx — re-mounts on every navigation, giving each page a subtle
 * fade + upward-slide entrance. Keeps the app feeling premium and continuous.
 */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
