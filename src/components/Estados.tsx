import { Loader2 } from 'lucide-react';

export function Cargando({ mensaje = 'Cargando...' }: { mensaje?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-cafe-400">
      <Loader2 size={32} className="animate-spin mb-3" />
      <p className="text-sm">{mensaje}</p>
    </div>
  );
}

export function Vacio({
  icono,
  mensaje,
}: {
  icono: React.ReactNode;
  mensaje: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-cafe-300">
      <div className="mb-3">{icono}</div>
      <p className="text-sm text-cafe-400">{mensaje}</p>
    </div>
  );
}

export function EstadoError({
  mensaje,
  onReintentar,
}: {
  mensaje: string;
  onReintentar?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <p className="text-cafe-600 mb-3">{mensaje}</p>
      {onReintentar && (
        <button onClick={onReintentar} className="btn-secundario text-sm">
          Reintentar
        </button>
      )}
    </div>
  );
}
