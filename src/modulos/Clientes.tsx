import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Users, Phone, Mail, MapPin, Search, Receipt, ChevronLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatoMoneda, formatoFechaHora } from '@/lib/formato';
import type { Cliente, Venta, VentaDetalle } from '@/lib/tipos';
import Modal from '@/components/Modal';
import { Cargando, Vacio, EstadoError } from '@/components/Estados';
import { useToastContext } from '@/components/ToastProvider';

export default function Clientes() {
  const { mostrar } = useToastContext();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [clienteEditar, setClienteEditar] = useState<Cliente | null>(null);
  const [clienteDetalle, setClienteDetalle] = useState<Cliente | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    const { data, error: err } = await supabase.from('clientes').select('*').order('created_at', { ascending: false });
    if (err) {
      setError('No se pudieron cargar los clientes.');
      setCargando(false);
      return;
    }
    setClientes((data as Cliente[]) ?? []);
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function eliminar(c: Cliente) {
    if (!confirm(`¿Eliminar al cliente "${c.nombre}"?`)) return;
    const { error: err } = await supabase.from('clientes').delete().eq('id', c.id);
    if (err) {
      mostrar('Error al eliminar el cliente', 'error');
      return;
    }
    mostrar('Cliente eliminado', 'exito');
    cargar();
  }

  const filtrados = clientes.filter((c) =>
    c.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  if (cargando) return <Cargando mensaje="Cargando clientes..." />;
  if (error) return <EstadoError mensaje={error} onReintentar={cargar} />;

  if (clienteDetalle) {
    return <DetalleCliente cliente={clienteDetalle} onVolver={() => setClienteDetalle(null)} />;
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl text-cafe-800">Clientes</h1>
        <button onClick={() => { setClienteEditar(null); setModalAbierto(true); }} className="btn-primario !py-2.5 !px-3 text-sm">
          <Plus size={18} /> Nuevo
        </button>
      </div>

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-cafe-300" />
        <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar cliente..." className="input pl-10" />
      </div>

      {filtrados.length === 0 ? (
        <Vacio icono={<Users size={40} />} mensaje={busqueda ? 'No se encontraron clientes' : 'No hay clientes registrados'} />
      ) : (
        <div className="space-y-3">
          {filtrados.map((c) => (
            <div key={c.id} className="tarjeta p-4">
              <div className="flex items-start justify-between">
                <button onClick={() => setClienteDetalle(c)} className="flex-1 text-left min-w-0">
                  <h3 className="font-medium text-cafe-800">{c.nombre}</h3>
                  {c.telefono && (
                    <p className="text-xs text-cafe-400 flex items-center gap-1 mt-1">
                      <Phone size={12} /> {c.telefono}
                    </p>
                  )}
                </button>
                <div className="flex gap-1">
                  <button onClick={() => { setClienteEditar(c); setModalAbierto(true); }} className="btn-fantasma !py-1.5 !px-2">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => eliminar(c)} className="btn-fantasma !py-1.5 !px-2 text-red-500 hover:bg-red-50">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <FormularioCliente
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
        cliente={clienteEditar}
        onGuardado={() => { setModalAbierto(false); cargar(); }}
      />
    </div>
  );
}

function DetalleCliente({ cliente, onVolver }: { cliente: Cliente; onVolver: () => void }) {
  const [ventas, setVentas] = useState<(Venta & { venta_detalles?: VentaDetalle[] })[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    (async () => {
      setCargando(true);
      const { data } = await supabase
        .from('ventas')
        .select('*, venta_detalles(*, productos(nombre))')
        .eq('cliente_id', cliente.id)
        .order('created_at', { ascending: false });
      setVentas((data as (Venta & { venta_detalles?: VentaDetalle[] })[]) ?? []);
      setCargando(false);
    })();
  }, [cliente.id]);

  const totalCompras = ventas.reduce((s, v) => s + Number(v.total), 0);

  return (
    <div className="space-y-4 animate-fade-in">
      <button onClick={onVolver} className="btn-fantasma !px-2">
        <ChevronLeft size={20} /> Volver
      </button>

      <div className="tarjeta p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-cafe-600 text-white flex items-center justify-center font-serif text-2xl">
            {cliente.nombre.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-serif text-xl text-cafe-800">{cliente.nombre}</h2>
            <p className="text-xs text-cafe-400">Cliente desde {new Date(cliente.created_at).toLocaleDateString('es-MX')}</p>
          </div>
        </div>
        <div className="space-y-2">
          {cliente.telefono && (
            <p className="text-sm text-cafe-600 flex items-center gap-2"><Phone size={16} className="text-cafe-400" /> {cliente.telefono}</p>
          )}
          {cliente.email && (
            <p className="text-sm text-cafe-600 flex items-center gap-2"><Mail size={16} className="text-cafe-400" /> {cliente.email}</p>
          )}
          {cliente.direccion && (
            <p className="text-sm text-cafe-600 flex items-center gap-2"><MapPin size={16} className="text-cafe-400" /> {cliente.direccion}</p>
          )}
        </div>
      </div>

      <div className="tarjeta p-4 bg-cafe-700 text-crema-50">
        <p className="text-sm text-crema-100/80">Total de compras</p>
        <p className="font-serif text-2xl">{formatoMoneda(totalCompras)}</p>
        <p className="text-xs text-crema-100/60 mt-1">{ventas.length} compra{ventas.length !== 1 ? 's' : ''}</p>
      </div>

      <div>
        <h3 className="font-serif text-lg text-cafe-800 mb-3 px-1">Historial de compras</h3>
        {cargando ? (
          <Cargando />
        ) : ventas.length === 0 ? (
          <Vacio icono={<Receipt size={36} />} mensaje="Sin compras registradas" />
        ) : (
          <div className="space-y-3">
            {ventas.map((v) => (
              <div key={v.id} className="tarjeta p-4">
                <div className="flex justify-between mb-2">
                  <span className="text-xs text-cafe-400">{formatoFechaHora(v.created_at)}</span>
                  <span className="font-serif text-cafe-800">{formatoMoneda(v.total)}</span>
                </div>
                {v.venta_detalles && v.venta_detalles.length > 0 && (
                  <div className="space-y-1 border-t border-beige-100 pt-2">
                    {v.venta_detalles.map((d) => (
                      <div key={d.id} className="flex justify-between text-xs text-cafe-500">
                        <span>{d.cantidad}x {d.productos?.nombre ?? 'Producto'}</span>
                        <span>{formatoMoneda(d.subtotal)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FormularioCliente({
  abierto, onCerrar, cliente, onGuardado,
}: {
  abierto: boolean; onCerrar: () => void; cliente: Cliente | null; onGuardado: () => void;
}) {
  const { mostrar } = useToastContext();
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [direccion, setDireccion] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (abierto) {
      setNombre(cliente?.nombre ?? '');
      setTelefono(cliente?.telefono ?? '');
      setEmail(cliente?.email ?? '');
      setDireccion(cliente?.direccion ?? '');
    }
  }, [abierto, cliente]);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim()) {
      mostrar('Ingresa el nombre del cliente', 'error');
      return;
    }
    setGuardando(true);
    const payload = {
      nombre: nombre.trim(),
      telefono: telefono.trim() || null,
      email: email.trim() || null,
      direccion: direccion.trim() || null,
    };
    let err;
    if (cliente) {
      const res = await supabase.from('clientes').update(payload).eq('id', cliente.id);
      err = res.error;
    } else {
      const res = await supabase.from('clientes').insert(payload);
      err = res.error;
    }
    setGuardando(false);
    if (err) {
      mostrar('Error al guardar el cliente', 'error');
      return;
    }
    mostrar(cliente ? 'Cliente actualizado' : 'Cliente registrado', 'exito');
    onGuardado();
  }

  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo={cliente ? 'Editar cliente' : 'Nuevo cliente'}>
      <form onSubmit={guardar} className="space-y-4">
        <div>
          <label className="label">Nombre</label>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} className="input" placeholder="Nombre del cliente" />
        </div>
        <div>
          <label className="label">Teléfono</label>
          <input value={telefono} onChange={(e) => setTelefono(e.target.value)} className="input" placeholder="Teléfono" />
        </div>
        <div>
          <label className="label">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="correo@ejemplo.com" />
        </div>
        <div>
          <label className="label">Dirección</label>
          <input value={direccion} onChange={(e) => setDireccion(e.target.value)} className="input" placeholder="Dirección" />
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
