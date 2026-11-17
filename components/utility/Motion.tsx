import React from "react";
import { motion } from "framer-motion";
import { fadeUp, staggerChildren } from "@/utils/motion";

type MotionSectionProps = {
  children: React.ReactNode;
  className?: string;
  id?: string;
};

/**
 * Reveals its MotionItem children in sequence. Always renders the same element: reduced motion is handled
 * by the MotionConfig in _app, so server and client markup match.
 */
export function MotionSection({ children, className, id }: MotionSectionProps) {
  return (
    <motion.div
      id={id}
      className={className}
      initial="hidden"
      whileInView="show"
      // Reveal as soon as any of it is on screen, so tall sections never sit blank mid-scroll.
      viewport={{ once: true, amount: 0 }}
      variants={staggerChildren}
    >
      {children}
    </motion.div>
  );
}

export function MotionItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={fadeUp}>
      {children}
    </motion.div>
  );
}
