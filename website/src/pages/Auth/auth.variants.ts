import { type Variants } from "framer-motion";

export const panelVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 24 : -24, opacity: 0 }),
  center: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.2,
      ease: "easeOut",
      staggerChildren: 0.055,
      delayChildren: 0.04,
    },
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -24 : 24,
    opacity: 0,
    transition: { duration: 0.14, ease: "easeIn" },
  }),
} satisfies Variants;

export const fieldVariants = {
  enter: { opacity: 0, y: 10 },
  center: { opacity: 1, y: 0, transition: { duration: 0.22, ease: "easeOut" } },
} satisfies Variants;
