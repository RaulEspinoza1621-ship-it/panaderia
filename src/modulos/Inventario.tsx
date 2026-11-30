import { useEffect, useState, useCallback } from 'react';
import { AlertTriangle, Minus, Plus, Boxes, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatoMoneda } from '@/lib/formato';
import type { ProductoConCategoria } from '@/lib/tipos';
import { Cargando, Vacio, EstadoError } from '@/components/Estados';
import { useToastContext } from '@/components/ToastProvider';

export default function Inventario() {
  const { mostrar } = useToastContext();
  const [productos, setProductos] = useState<ProductoConCategoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [actualizando, setActualizando] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('productos')
      .select('*, categorias(nombre)')
      .order('nombre');
    if (err) {
      setError('No se pudo cargar el inventario.');
      setCargando(false);
      return;
    }
    setProductos((data as ProductoConCategoria[]) ?? []);
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function ajustarCantidad(p: ProductoConCategoria, delta: number) {
    const nuevaCantidad = p.cantidad + delta;
    if (nuevaCantidad < 0) {
      mostrar('La cantidad no puede ser negativa', 'error');
      return;
    }
    setActualizando(p.id);
    const { error: err } = await supabase.from('productos').update({ cantidad: nuevaCantidad }).eq('id', p.id);
    setActualizando(null);
    if (err) {
      mostrar('Error al actualizar', 'error');
      return;
    }
    setProductos((prev) =>
      prev.map((item) => (item.id === p.id ? { ...item, cantidad: nuevaCantidad } : item))
    );
    if (nuevaCantidad <= p.minimo) {
      mostrar(`${p.nombre} tiene existencias bajas`, 'info');
    }
  }

  async function establecerCantidad(p: ProductoConCategoria, valor: number) {
    if (valor < 0 || isNaN(valor)) return;
    setActualizando(p.id);
    const { error: err } = await supabase.from('productos').update({ cantidad: valor }).eq('id', p.id);
    setActualizando(null);
    if (err) {
      mostrar('Error al actualizar', 'error');
      return;
    }
    setProductos((prev) => prev.map((item) => (item.id === p.id ? { ...item, cantidad: valor } : item)));
    mostrar('Cantidad actualizada', 'exito');
  }

  const filtrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );
  const bajos = filtrados.filter((p) => p.cantidad <= p.minimo);

  if (cargando) return <Cargando mensaje="Cargando inventario..." />;
  if (error) return <EstadoError mensaje={error} onReintentar={cargar} />;

  return (
    <div className="space-y-4 animate-fade-in">
      <h1 className="font-serif text-2xl text-cafe-800">Inventario</h1>

      {bajos.length > 0 && (
        <div className="tarjeta p-4 bg-amber-50 border-amber-200">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle size={18} className="text-amber-600" />
            <h2 className="font-medium text-amber-800">Alerta de existencias</h2>
          </div>
          <p className="text-sm text-amber-700">
            {bajos.length} producto{bajos.length !== 1 ? 's' : ''} con pocas existencias requieren reposición.
          </p>
        </div>
      )}

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-cafe-300" />
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar en inventario..."
          className="input pl-10"
        />
      </div>

      {filtrados.length === 0 ? (
        <Vacio icono={<Boxes size={40} />} mensaje="No hay productos en el inventario" />
      ) : (
        <div className="space-y-3">
          {filtrados.map((p) => {
            const bajo = p.cantidad <= p.minimo;
            return (
              <div key={p.id} className="tarjeta p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0">
                    <h3 className="font-medium text-cafe-800 truncate">{p.nombre}</h3>
                    <p className="text-xs text-cafe-400">{p.categorias?.nombre ?? 'Sin categoría'} · {formatoMoneda(p.precio)}</p>
                  </div>
                  {bajo && (
                    <span className="badge bg-red-50 text-red-600 flex-shrink-0">
                      <AlertTriangle size={12} /> Bajo
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-cafe-400">Mínimo: {p.minimo}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => ajustarCantidad(p, -1)}
                      disabled={actualizando === p.id}
                      className="w-9 h-9 rounded-lg bg-beige-100 text-cafe-700 flex items-center justify-center active:scale-90 transition disabled:opacity-50"
                    >
                      <Minus size={18} />
                    </button>
                    <input
                      type="number"
                      value={p.cantidad}
                      onChange={(e) => establecerCantidad(p, parseInt(e.target.value) || 0)}
                      className="w-16 text-center bg-crema-50 border border-beige-200 rounded-lg py-2 text-cafe-800 font-medium focus:outline-none focus:ring-2 focus:ring-cafe-400"
                    />
                    <button
                      onClick={() => ajustarCantidad(p, 1)}
                      disabled={actualizando === p.id}
                      className="w-9 h-9 rounded-lg bg-cafe-600 text-white flex items-center justify-center active:scale-90 transition disabled:opacity-50"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
