"use client";
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { motion, useReducedMotion } from "motion/react";

// Controlled adaptation of Animate UI's Base Checkbox and CheckboxIndicator.
export function AnimatedCheckbox({ checked, label, onChange }: {
  checked: boolean; label: string; onChange: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <CheckboxPrimitive.Root checked={checked} onCheckedChange={onChange} nativeButton
      aria-label={label} className="assignments-checkbox"
      render={<motion.button type="button" data-slot="checkbox" whileTap={reduced ? undefined : { scale: .97 }} />}>
      <CheckboxPrimitive.Indicator keepMounted render={
        <motion.svg data-slot="checkbox-indicator" aria-hidden="true" viewBox="0 0 24 24"
          fill="none" strokeWidth="3" stroke="currentColor" initial={false} animate={checked ? "checked" : "unchecked"}>
            <motion.path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4.5 12.75l6 6 9-13.5"
              variants={{
                checked: {
                  pathLength: 1,
                  opacity: 1,
                  transition: {
                    duration: reduced ? 0 : 0.16,
                  },
                },
                unchecked: {
                  pathLength: 0,
                  opacity: 0,
                  transition: {
                    duration: reduced ? 0 : 0.16,
                  },
                },
              }}
            />
        </motion.svg>
      } />
    </CheckboxPrimitive.Root>
  );
}
