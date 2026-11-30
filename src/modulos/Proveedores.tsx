import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Truck, Phone, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Proveedor } from '@/lib/tipos';
import Modal from '@/components/Modal';
import { Cargando, Vacio, EstadoError } from '@/components/Estados';
import { useToastContext } from '@/components/ToastProvider';

export default function Proveedores() {
  const { mostrar } = useToastContext();
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [proveedorEditar, setProveedorEditar] = useState<Proveedor | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    const { data, error: err } = await supabase.from('proveedores').select('*').order('created_at', { ascending: false });
    if (err) {
      setError('No se pudieron cargar los proveedores.');
      setCargando(false);
      return;
    }
    setProveedores((data as Proveedor[]) ?? []);
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function eliminar(p: Proveedor) {
    if (!confirm(`¿Eliminar al proveedor "${p.nombre}"?`)) return;
    const { error: err } = await supabase.from('proveedores').delete().eq('id', p.id);
    if (err) {
      mostrar('Error al eliminar el proveedor', 'error');
      return;
    }
    mostrar('Proveedor eliminado', 'exito');
    cargar();
  }

  const filtrados = proveedores.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  if (cargando) return <Cargando mensaje="Cargando proveedores..." />;
  if (error) return <EstadoError mensaje={error} onReintentar={cargar} />;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl text-cafe-800">Proveedores</h1>
        <button onClick={() => { setProveedorEditar(null); setModalAbierto(true); }} className="btn-primario !py-2.5 !px-3 text-sm">
          <Plus size={18} /> Nuevo
        </button>
      </div>

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-cafe-300" />
        <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar proveedor..." className="input pl-10" />
      </div>

      {filtrados.length === 0 ? (
        <Vacio icono={<Truck size={40} />} mensaje={busqueda ? 'No se encontraron proveedores' : 'No hay proveedores registrados'} />
      ) : (
        <div className="space-y-3">
          {filtrados.map((p) => (
            <div key={p.id} className="tarjeta p-4">
              <div className="flex items-start justify-between">
                <div className="flex gap-3 min-w-0 flex-1">
                  <div className="w-12 h-12 rounded-2xl bg-beige-200 text-cafe-700 flex items-center justify-center flex-shrink-0">
                    <Truck size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium text-cafe-800">{p.nombre}</h3>
                    {p.telefono && (
                      <p className="text-xs text-cafe-400 flex items-center gap-1 mt-1">
                        <Phone size={12} /> {p.telefono}
                      </p>
                    )}
                    {p.productos_suministrados && (
                      <p className="text-xs text-cafe-500 mt-2 bg-beige-50 rounded-lg px-2 py-1.5">
                        Suministra: {p.productos_suministrados}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => { setProveedorEditar(p); setModalAbierto(true); }} className="btn-fantasma !py-1.5 !px-2">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => eliminar(p)} className="btn-fantasma !py-1.5 !px-2 text-red-500 hover:bg-red-50">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <FormularioProveedor
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
        proveedor={proveedorEditar}
        onGuardado={() => { setModalAbierto(false); cargar(); }}
      />
    </div>
  );
}

function FormularioProveedor({
  abierto, onCerrar, proveedor, onGuardado,
}: {
  abierto: boolean; onCerrar: () => void; proveedor: Proveedor | null; onGuardado: () => void;
}) {
  const { mostrar } = useToastContext();
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [productos, setProductos] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (abierto) {
      setNombre(proveedor?.nombre ?? '');
      setTelefono(proveedor?.telefono ?? '');
      setProductos(proveedor?.productos_suministrados ?? '');
    }
  }, [abierto, proveedor]);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim()) {
      mostrar('Ingresa el nombre del proveedor', 'error');
      return;
    }
    setGuardando(true);
    const payload = {
      nombre: nombre.trim(),
      telefono: telefono.trim() || null,
      productos_suministrados: productos.trim() || null,
    };
    let err;
    if (proveedor) {
      const res = await supabase.from('proveedores').update(payload).eq('id', proveedor.id);
      err = res.error;
    } else {
      const res = await supabase.from('proveedores').insert(payload);
      err = res.error;
    }
    setGuardando(false);
    if (err) {
      mostrar('Error al guardar el proveedor', 'error');
      return;
    }
    mostrar(proveedor ? 'Proveedor actualizado' : 'Proveedor registrado', 'exito');
    onGuardado();
  }

  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo={proveedor ? 'Editar proveedor' : 'Nuevo proveedor'}>
      <form onSubmit={guardar} className="space-y-4">
        <div>
          <label className="label">Nombre</label>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} className="input" placeholder="Nombre del proveedor" />
        </div>
        <div>
          <label className="label">Teléfono</label>
          <input value={telefono} onChange={(e) => setTelefono(e.target.value)} className="input" placeholder="Teléfono de contacto" />
        </div>
        <div>
          <label className="label">Productos suministrados</label>
          <textarea value={productos} onChange={(e) => setProductos(e.target.value)} className="input min-h-[80px] resize-none" placeholder="Ej. Harina, azúcar, levadura..." />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onCerrar} className="btn-secundario flex-1">Cancelar</button>
          <button type="submit" disabled={guardando} className="btn-primario flex-1">
            {guardando ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
