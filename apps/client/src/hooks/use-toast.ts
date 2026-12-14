import { createContext, useContext } from "react";

export type ToastMessage = {
  title: string;
  description: string;
  variant?: "destructive";
};

export const ToastContext = createContext<
  ((message: ToastMessage) => void) | null
>(null);

export function useToast() {
  const toast = useContext(ToastContext);
  if (!toast) throw new Error("useToast requires a Toaster");
  return toast;
}
