import { ToastContext, type ToastMessage } from "@/hooks/use-toast";
import { useCallback, useState, type PropsWithChildren } from "react";
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";

export function Toaster({ children }: PropsWithChildren) {
  const [message, setMessage] = useState<
    (ToastMessage & { id: number }) | null
  >(null);
  const toast = useCallback((next: ToastMessage) => {
    setMessage((previous) => ({ ...next, id: (previous?.id ?? 0) + 1 }));
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastProvider duration={3000}>
        {message && (
          <Toast key={message.id} variant={message.variant}>
            <div className="grid gap-1">
              <ToastTitle>{message.title}</ToastTitle>
              <ToastDescription>{message.description}</ToastDescription>
            </div>
            <ToastClose aria-label="Dismiss notification" />
          </Toast>
        )}
        <ToastViewport />
      </ToastProvider>
    </ToastContext.Provider>
  );
}
