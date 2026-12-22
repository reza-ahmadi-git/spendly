import type { Variants } from "motion/react";

// Shared variants establish one consistent timing and easing language across routes, overlays, lists, and feedback.
export const pageVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: -3,
    transition: { duration: 0.12, ease: "easeIn" },
  },
};

export const dialogVariants: Variants = {
  initial: { opacity: 0, scale: 0.98, y: 8 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.2, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    scale: 0.985,
    y: 4,
    transition: { duration: 0.14, ease: "easeIn" },
  },
};

export const listContainerVariants: Variants = {
  hidden: {},
  visible: {},
};

export const listItemVariants: Variants = {
  hidden: { opacity: 0, y: 5 },
  visible: (index: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: "easeOut",
      delay: Math.min(Math.max(index, 0) * 0.025, 0.18),
    },
  }),
  exit: {
    opacity: 0,
    y: -3,
    transition: { duration: 0.13, ease: "easeIn" },
  },
};

export const toastVariants: Variants = {
  initial: { opacity: 0, y: 8, scale: 0.99 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.2, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: 5,
    scale: 0.99,
    transition: { duration: 0.14, ease: "easeIn" },
  },
};

export const alertVariants: Variants = {
  initial: { opacity: 0, y: -3 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.16, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: -2,
    transition: { duration: 0.12, ease: "easeIn" },
  },
};

export const progressTransition = {
  duration: 0.38,
  ease: "easeInOut",
} as const;

export function chartTransition(index: number) {
  return {
    duration: 0.42,
    ease: "easeOut" as const,
    delay: Math.min(index * 0.035, 0.2),
  };
}
