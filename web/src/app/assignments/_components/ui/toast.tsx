"use client";
import { Toast } from "@base-ui/react/toast";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useRef, type ReactNode } from "react";

export const toastManager = Toast.createToastManager();

function Toasts({ portalProps }: { portalProps: Toast.Portal.Props }) {
  const { toasts } = Toast.useToastManager();
  return (
    <Toast.Portal data-slot="toast-portal" {...portalProps}>
      <Toast.Viewport data-position="bottom-right" data-slot="toast-viewport" className="assignments-toast-viewport">
        {toasts.map(toast => {
          const Icon = toast.type === "error" ? CircleAlert : CircleCheck;
          return (
            <Toast.Root key={toast.id} toast={toast} swipeDirection={["right", "down"]}
              className="assignments-toast" data-slot="toast" data-tone={toast.type}>
              <Toast.Content data-slot="toast-content" className="assignments-toast-content">
                <Icon size={17} aria-hidden />
                <div><Toast.Title data-slot="toast-title" /><Toast.Description data-slot="toast-description" /></div>
                <Toast.Action className="assignments-toast-undo" />
                <Toast.Close className="assignments-toast-close" aria-label="Dismiss notification"><X size={15} aria-hidden /></Toast.Close>
              </Toast.Content>
            </Toast.Root>
          );
        })}
      </Toast.Viewport>
    </Toast.Portal>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  return (
    <Toast.Provider toastManager={toastManager} limit={3}>
      {children}
      <div ref={container} />
      <Toasts portalProps={{ container }} />
    </Toast.Provider>
  );
}
