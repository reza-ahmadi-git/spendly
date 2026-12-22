import type { ToastSliceCreator } from "../types";

export const createToastSlice: ToastSliceCreator = (set) => ({
  toasts: [],
  showToast: (message, kind = "success") => {
    // Browser-generated IDs keep concurrent notifications independent without relying on array indexes.
    const toast = { id: crypto.randomUUID(), message, kind };
    set((state) => ({ toasts: [...state.toasts, toast] }));
  },
  dismissToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },
});
