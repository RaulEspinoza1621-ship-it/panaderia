import { useEffect } from 'react';
import { X } from 'lucide-react';

type ModalProps = {
  abierto: boolean;
  onCerrar: () => void;
  titulo: string;
  children: React.ReactNode;
};

export default function Modal({ abierto, onCerrar, titulo, children }: ModalProps) {
  useEffect(() => {
    if (abierto) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [abierto]);

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div
        className="absolute inset-0 bg-cafe-900/40 backdrop-blur-sm animate-fade-in"
        onClick={onCerrar}
      />
      <div className="relative w-full max-w-md bg-crema-50 rounded-t-3xl sm:rounded-3xl shadow-fuerte max-h-[90vh] overflow-y-auto animate-slide-up sm:animate-scale-in">
        <div className="sticky top-0 bg-crema-50/95 backdrop-blur px-5 py-4 border-b border-beige-100 flex items-center justify-between z-10">
          <h3 className="font-serif text-xl text-cafe-800">{titulo}</h3>
          <button
            onClick={onCerrar}
            className="w-9 h-9 rounded-full bg-beige-100 text-cafe-600 flex items-center justify-center hover:bg-beige-200 transition active:scale-90"
          >
            <X size={20} />
          </button>
        </div>
        <div className="px-5 py-5">{children}</div>
      </div>
    </div>
  );
}
