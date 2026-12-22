"use client";

import { create } from "zustand";
import { createToastSlice } from "./slices/toast-slice";
import type { ToastStore } from "./types";

export const useToastStore = create<ToastStore>()((...args) =>
  createToastSlice(...args),
);
