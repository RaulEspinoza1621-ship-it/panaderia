import { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, X } from 'lucide-react';

type Toast = {
  id: number;
  mensaje: string;
  tipo: 'exito' | 'error' | 'info';
};

let toastId = 0;

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const mostrar = useCallback((mensaje: string, tipo: Toast['tipo'] = 'info') => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, mensaje, tipo }]);
  }, []);

  const cerrar = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, mostrar, cerrar };
}

export function ToastContainer({ toasts, onCerrar }: { toasts: Toast[]; onCerrar: (id: number) => void }) {
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onCerrar={onCerrar} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onCerrar }: { toast: Toast; onCerrar: (id: number) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onCerrar(toast.id), 3500);
    return () => clearTimeout(timer);
  }, [toast.id, onCerrar]);

  const config = {
    exito: { bg: 'bg-green-50 border-green-200', icon: <CheckCircle2 size={18} className="text-green-600" />, text: 'text-green-800' },
    error: { bg: 'bg-red-50 border-red-200', icon: <AlertTriangle size={18} className="text-red-600" />, text: 'text-red-800' },
    info: { bg: 'bg-beige-100 border-beige-200', icon: <CheckCircle2 size={18} className="text-cafe-600" />, text: 'text-cafe-700' },
  }[toast.tipo];

  return (
    <div
      className={`${config.bg} ${config.text} border rounded-xl shadow-media px-4 py-3 flex items-center gap-3 animate-slide-up`}
    >
      {config.icon}
      <p className="text-sm font-medium flex-1">{toast.mensaje}</p>
      <button onClick={() => onCerrar(toast.id)} className="opacity-60 hover:opacity-100 transition">
        <X size={16} />
      </button>
    </div>
  );
}
