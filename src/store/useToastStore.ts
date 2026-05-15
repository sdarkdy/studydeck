import { create } from "zustand";

type ToastType = "success" | "error" | "info";

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastState {
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastType) => void;
  removeToast: (toastId: string) => void;
}

const createId = () => crypto.randomUUID();

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  showToast: (message, type = "info") => {
    const id = createId();

    const newToast: ToastMessage = {
      id,
      type,
      message,
    };

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));

    window.setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((toast) => toast.id !== id),
      }));
    }, 3000);
  },

  removeToast: (toastId) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== toastId),
    }));
  },
}));
