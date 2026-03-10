"use client";

import {
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastClose,
} from "@/components/ui/toast";
import { useToastStore } from "@/lib/toast-store";

export function Toaster() {
  const { toasts, dismiss } = useToastStore();

  return (
    <ToastProvider duration={5000}>
      {toasts.map((item) => (
        <Toast
          key={item.id}
          variant={item.variant}
          open
          onOpenChange={(open) => {
            if (!open) dismiss(item.id);
          }}
        >
          <div className="grid gap-1">
            <ToastTitle>{item.title}</ToastTitle>
            {item.description && (
              <ToastDescription>{item.description}</ToastDescription>
            )}
          </div>
          <ToastClose />
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}
