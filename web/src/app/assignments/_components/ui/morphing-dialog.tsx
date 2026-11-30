"use client";
import { createContext, useContext, useId, useLayoutEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";

// Motion Primitives' shared-layout trigger/content pair, scoped to the initiating button.
// A native modal supplies background inertness, focus containment and cancel semantics.
const MorphingDialogContext = createContext("");

export function MorphingDialog({ children }: { children: ReactNode }) {
  const uniqueId = useId();
  return (
    <MorphingDialogContext.Provider value={uniqueId}>
      <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 400, damping: 42 }}>
        {children}
      </MotionConfig>
    </MorphingDialogContext.Provider>
  );
}

export function MorphingDialogTrigger({ origin, ...props }: ComponentProps<typeof motion.button> & { origin: string }) {
  const uniqueId = useContext(MorphingDialogContext);
  const reduced = useReducedMotion();
  return <motion.button type="button" aria-haspopup="dialog" data-dialog-origin={origin}
    layoutId={reduced ? undefined : `dialog-${uniqueId}-${origin}`} {...props} />;
}

export function MorphingDialogContainer({ children, labelledBy, onCancel, initialFocus }: {
  children: ReactNode; labelledBy: string; onCancel: () => void; initialFocus: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const focus = useRef(initialFocus);
  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;
    node.showModal();
    focus.current();
    return () => { if (node.open) node.close(); };
  }, []);
  return (
    <dialog ref={dialog} aria-labelledby={labelledBy} className="assignments-modal"
      onCancel={event => { event.preventDefault(); onCancel(); }}
      onClick={event => {
        if (event.target !== dialog.current) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) onCancel();
      }}>
      {children}
    </dialog>
  );
}

export function MorphingDialogContent({ origin, children, closing, onDismiss }: {
  origin: string;
  children: ReactNode;
  closing: boolean;
  onDismiss: () => void;
}) {
  const uniqueId = useContext(MorphingDialogContext);
  const reduced = useReducedMotion();
  return <motion.div layoutRoot layoutId={reduced ? undefined : `dialog-${uniqueId}-${origin}`}
    className="assignments-morph-content" initial={false} animate={closing ? "closed" : "open"}
    variants={{ open: { opacity: 1 }, closed: { opacity: 0, transition: { type: "tween", duration: reduced ? 0 : .16 } } }}
    onAnimationComplete={definition => { if (definition === "closed") onDismiss(); }}>
    {children}
  </motion.div>;
}
