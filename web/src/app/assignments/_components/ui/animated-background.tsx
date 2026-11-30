"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Children, cloneElement, type ReactElement, type ReactNode, useId } from "react";

type Segment = ReactElement<{ "data-id": string; className?: string; children: ReactNode }>;

// Controlled adaptation of Motion Primitives. Native radios own selection and arrow keys.
export function AnimatedBackground({ children, value }: { children: Segment[]; value: string }) {
  const uniqueId = useId();
  const reduced = useReducedMotion();
  return Children.map(children, child => {
    const selected = child.props["data-id"] === value;
    return cloneElement(child, { className: "assignments-segment" },
      <>
        <AnimatePresence initial={false}>
          {selected && <motion.span aria-hidden="true" className="assignments-segment-bg"
            layoutId={reduced ? undefined : "background-" + uniqueId}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 38 }}
            initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}
        </AnimatePresence>
        <span className="assignments-segment-label">{child.props.children}</span>
      </>
    );
  });
}
