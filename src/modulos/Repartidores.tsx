import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Bike, Phone, User, CheckCircle2, XCircle, Truck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import Modal from '@/components/Modal';
import { Cargando, Vacio, EstadoError } from '@/components/Estados';
import { useToastContext } from '@/components/ToastProvider';

export type Repartidor = {
  id: string;
  nombre: string;
  telefono: string | null;
  vehiculo: string | null;
  activo: boolean;
  created_at: string;
};

export default function Repartidores() {
  const { mostrar } = useToastContext();
  const [repartidores, setRepartidores] = useState<Repartidor[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editar, setEditar] = useState<Repartidor | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('repartidores')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) {
      setError('No se pudieron cargar los repartidores.');
      setCargando(false);
      return;
    }
    setRepartidores((data as Repartidor[]) ?? []);
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function alternarActivo(r: Repartidor) {
    const { error: err } = await supabase.from('repartidores').update({ activo: !r.activo }).eq('id', r.id);
    if (err) {
      mostrar('Error al actualizar el repartidor', 'error');
      return;
    }
    mostrar(r.activo ? 'Repartidor desactivado' : 'Repartidor activado', 'exito');
    cargar();
  }

  async function eliminar(r: Repartidor) {
    if (!confirm(`¿Eliminar al repartidor "${r.nombre}"? Los pedidos asignados quedarán sin repartidor.`)) return;
    const { error: err } = await supabase.from('repartidores').delete().eq('id', r.id);
    if (err) {
      mostrar('Error al eliminar el repartidor', 'error');
      return;
    }
    mostrar('Repartidor eliminado', 'exito');
    cargar();
  }

  if (cargando) return <Cargando mensaje="Cargando repartidores..." />;
  if (error) return <EstadoError mensaje={error} onReintentar={cargar} />;

  const activos = repartidores.filter((r) => r.activo).length;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl text-cafe-800">Repartidores</h1>
          <p className="text-xs text-cafe-400">{activos} activo{activos !== 1 ? 's' : ''} de {repartidores.length}</p>
        </div>
        <button onClick={() => { setEditar(null); setModalAbierto(true); }} className="btn-primario !py-2.5 !px-3 text-sm">
          <Plus size={18} /> Nuevo
        </button>
      </div>

      {repartidores.length === 0 ? (
        <Vacio icono={<Bike size={40} />} mensaje="No hay repartidores registrados" />
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {repartidores.map((r) => (
            <div key={r.id} className={`tarjeta p-4 ${!r.activo ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-beige-200 text-cafe-700 flex items-center justify-center flex-shrink-0">
                    <Bike size={22} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-medium text-cafe-800 truncate flex items-center gap-1.5">
                      {r.nombre}
                      {r.activo ? (
                        <CheckCircle2 size={14} className="text-green-600 flex-shrink-0" />
                      ) : (
                        <XCircle size={14} className="text-cafe-300 flex-shrink-0" />
                      )}
                    </h3>
                    {r.telefono && (
                      <p className="text-xs text-cafe-400 flex items-center gap-1 mt-1">
                        <Phone size={11} /> {r.telefono}
                      </p>
                    )}
                    {r.vehiculo && (
                      <p className="text-xs text-cafe-500 flex items-center gap-1 mt-0.5">
                        <Truck size={11} /> {r.vehiculo}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-0.5 flex-shrink-0">
                  <button onClick={() => { setEditar(r); setModalAbierto(true); }} className="btn-fantasma !py-1.5 !px-2">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => eliminar(r)} className="btn-fantasma !py-1.5 !px-2 text-red-500 hover:bg-red-50">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <button
                onClick={() => alternarActivo(r)}
                className={`w-full mt-3 py-1.5 rounded-lg text-xs font-medium transition active:scale-95 ${
                  r.activo ? 'bg-beige-100 text-cafe-600' : 'bg-green-100 text-green-700'
                }`}
              >
                {r.activo ? 'Desactivar' : 'Activar'}
              </button>
            </div>
          ))}
        </div>
      )}

      <FormularioRepartidor
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
        repartidor={editar}
        onGuardado={() => { setModalAbierto(false); cargar(); }}
      />
    </div>
  );
}

function FormularioRepartidor({
  abierto, onCerrar, repartidor, onGuardado,
}: {
  abierto: boolean; onCerrar: () => void; repartidor: Repartidor | null; onGuardado: () => void;
}) {
  const { mostrar } = useToastContext();
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [vehiculo, setVehiculo] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (abierto) {
      setNombre(repartidor?.nombre ?? '');
      setTelefono(repartidor?.telefono ?? '');
      setVehiculo(repartidor?.vehiculo ?? '');
    }
  }, [abierto, repartidor]);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim()) {
      mostrar('Ingresa el nombre del repartidor', 'error');
      return;
    }
    setGuardando(true);
    const payload = {
      nombre: nombre.trim(),
      telefono: telefono.trim() || null,
      vehiculo: vehiculo.trim() || null,
    };
    let err;
    if (repartidor) {
      const res = await supabase.from('repartidores').update(payload).eq('id', repartidor.id);
      err = res.error;
    } else {
      const res = await supabase.from('repartidores').insert(payload);
      err = res.error;
    }
    setGuardando(false);
    if (err) {
      mostrar('Error al guardar el repartidor', 'error');
      return;
    }
    mostrar(repartidor ? 'Repartidor actualizado' : 'Repartidor registrado', 'exito');
    onGuardado();
  }

  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo={repartidor ? 'Editar repartidor' : 'Nuevo repartidor'}>
      <form onSubmit={guardar} className="space-y-4">
        <div>
          <label className="label">Nombre</label>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} className="input" placeholder="Nombre del repartidor" />
        </div>
        <div>
          <label className="label">Teléfono</label>
          <input value={telefono} onChange={(e) => setTelefono(e.target.value)} className="input" placeholder="Teléfono de contacto" />
        </div>
        <div>
          <label className="label">Vehículo</label>
          <input value={vehiculo} onChange={(e) => setVehiculo(e.target.value)} className="input" placeholder="Ej. Motocicleta, Bicicleta..." />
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
