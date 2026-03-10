import { create } from "zustand";

export type ToastVariant = "default" | "success" | "error";

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
}

interface ToastStore {
  toasts: ToastItem[];
  toast: (options: {
    variant?: ToastVariant;
    title: string;
    description?: string;
  }) => void;
  dismiss: (id: string) => void;
}

let idCounter = 0;
function generateId() {
  return `toast-${Date.now()}-${++idCounter}`;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  toast: (options) => {
    const id = generateId();
    const item: ToastItem = {
      id,
      variant: options.variant ?? "default",
      title: options.title,
      description: options.description,
    };
    set((state) => ({ toasts: [...state.toasts, item] }));
  },
  dismiss: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));

export function toast(options: {
  variant?: ToastVariant;
  title: string;
  description?: string;
}) {
  useToastStore.getState().toast(options);
}
