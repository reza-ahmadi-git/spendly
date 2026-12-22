import type { StateCreator } from "zustand";

export type ToastKind = "success" | "error" | "info";

export type ToastItem = {
  id: string;
  message: string;
  kind: ToastKind;
};

export type ToastSlice = {
  toasts: ToastItem[];
  showToast: (message: string, kind?: ToastKind) => void;
  dismissToast: (id: string) => void;
};

export type ToastStore = ToastSlice;

export type ToastSliceCreator = StateCreator<ToastStore, [], [], ToastSlice>;
