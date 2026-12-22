"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

export function MotionProvider({ children }: { children: ReactNode }) {
  // Motion follows the operating system preference while keeping the same component and variant structure.
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
