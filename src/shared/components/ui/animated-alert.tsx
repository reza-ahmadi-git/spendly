"use client";

import { AnimatePresence, motion } from "motion/react";
import { alertVariants } from "@/shared/lib/motion";

export function AnimatedAlert({
  message,
  className,
}: {
  message?: string;
  className: string;
}) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.div
          key="alert"
          className={className}
          role="alert"
          variants={alertVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
