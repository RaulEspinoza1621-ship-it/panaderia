import { createContext, useContext, type ReactNode } from 'react';
import { useToast, ToastContainer } from '@/components/Toast';

type ToastContextType = {
  mostrar: (mensaje: string, tipo?: 'exito' | 'error' | 'info') => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const { toasts, mostrar, cerrar } = useToast();
  return (
    <ToastContext.Provider value={{ mostrar }}>
      {children}
      <ToastContainer toasts={toasts} onCerrar={cerrar} />
    </ToastContext.Provider>
  );
}

export function useToastContext() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToastContext debe usarse dentro de ToastProvider');
  return ctx;
}
