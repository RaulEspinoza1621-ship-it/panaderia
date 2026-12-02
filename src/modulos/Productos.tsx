import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, Croissant, Package, Tags } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatoMoneda } from '@/lib/formato';
import type { Categoria, ProductoConCategoria } from '@/lib/tipos';
import Modal from '@/components/Modal';
import { Cargando, Vacio, EstadoError } from '@/components/Estados';
import { useToastContext } from '@/components/ToastProvider';

export default function Productos() {
  const { mostrar } = useToastContext();
  const [productos, setProductos] = useState<ProductoConCategoria[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalCategorias, setModalCategorias] = useState(false);
  const [productoEditar, setProductoEditar] = useState<ProductoConCategoria | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('productos')
      .select('*, categorias(nombre)')
      .order('created_at', { ascending: false });
    if (err) {
      setError('No se pudieron cargar los productos.');
      setCargando(false);
      return;
    }
    setProductos((data as ProductoConCategoria[]) ?? []);
    setCargando(false);
  }, []);

  const cargarCategorias = useCallback(async () => {
    const { data } = await supabase.from('categorias').select('*').order('nombre');
    setCategorias((data as Categoria[]) ?? []);
  }, []);

  useEffect(() => {
    cargar();
    cargarCategorias();
  }, [cargar, cargarCategorias]);

  const filtrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  async function eliminar(p: ProductoConCategoria) {
    if (!confirm(`¿Eliminar "${p.nombre}"? Esta acción no se puede deshacer.`)) return;
    setEliminando(true);
    const { error: err } = await supabase.from('productos').delete().eq('id', p.id);
    setEliminando(false);
    if (err) {
      mostrar('Error al eliminar el producto', 'error');
      return;
    }
    mostrar('Producto eliminado', 'exito');
    cargar();
  }

  function abrirNuevo() {
    setProductoEditar(null);
    setModalAbierto(true);
  }

  function abrirEditar(p: ProductoConCategoria) {
    setProductoEditar(p);
    setModalAbierto(true);
  }

  if (cargando) return <Cargando mensaje="Cargando productos..." />;
  if (error) return <EstadoError mensaje={error} onReintentar={cargar} />;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl text-cafe-800">Productos</h1>
        <div className="flex gap-2">
          <button onClick={() => setModalCategorias(true)} className="btn-secundario !py-2.5 !px-3 text-sm">
            <Tags size={18} />
          </button>
          <button onClick={abrirNuevo} className="btn-primario !py-2.5 !px-3 text-sm">
            <Plus size={18} /> Nuevo
          </button>
        </div>
      </div>

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-cafe-300" />
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar producto..."
          className="input pl-10"
        />
      </div>

      {filtrados.length === 0 ? (
        <Vacio
          icono={<Package size={40} />}
          mensaje={busqueda ? 'No se encontraron productos' : 'No hay productos registrados'}
        />
      ) : (
        <div className="space-y-3">
          {filtrados.map((p) => (
            <div key={p.id} className="tarjeta overflow-hidden">
              <div className="flex">
                <div className="w-24 h-24 flex-shrink-0 bg-beige-100 overflow-hidden">
                  {p.imagen_url ? (
                    <img src={p.imagen_url} alt={p.nombre} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Croissant size={28} className="text-cafe-300" />
                    </div>
                  )}
                </div>
                <div className="flex-1 p-3 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-medium text-cafe-800 truncate">{p.nombre}</h3>
                      <p className="text-xs text-cafe-400">{p.categorias?.nombre ?? 'Sin categoría'}</p>
                    </div>
                    <span className={`badge ${p.cantidad <= p.minimo ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                      {p.cantidad} pz
                    </span>
                  </div>
                  <p className="font-serif text-lg text-cafe-700 mt-1">{formatoMoneda(p.precio)}</p>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => abrirEditar(p)} className="btn-fantasma !py-1.5 !px-3 text-xs">
                      <Pencil size={14} /> Editar
                    </button>
                    <button
                      onClick={() => eliminar(p)}
                      disabled={eliminando}
                      className="btn-fantasma !py-1.5 !px-3 text-xs text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={14} /> Eliminar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <FormularioProducto
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
        producto={productoEditar}
        categorias={categorias}
        onGuardado={() => {
          setModalAbierto(false);
          cargar();
        }}
      />

      <ModalCategorias
        abierto={modalCategorias}
        onCerrar={() => setModalCategorias(false)}
        categorias={categorias}
        onCambio={cargarCategorias}
      />
    </div>
  );
}

function ModalCategorias({
  abierto,
  onCerrar,
  categorias,
  onCambio,
}: {
  abierto: boolean;
  onCerrar: () => void;
  categorias: Categoria[];
  onCambio: () => void;
}) {
  const { mostrar } = useToastContext();
  const [nueva, setNueva] = useState('');
  const [guardando, setGuardando] = useState(false);

  async function agregar(e: React.FormEvent) {
    e.preventDefault();
    if (!nueva.trim()) {
      mostrar('Escribe el nombre de la categoría', 'error');
      return;
    }
    setGuardando(true);
    const { error: err } = await supabase.from('categorias').insert({ nombre: nueva.trim() });
    setGuardando(false);
    if (err) {
      mostrar('Error al crear la categoría', 'error');
      return;
    }
    mostrar('Categoría creada', 'exito');
    setNueva('');
    onCambio();
  }

  async function eliminar(c: Categoria) {
    if (!confirm(`¿Eliminar la categoría "${c.nombre}"? Los productos quedarán sin categoría.`)) return;
    const { error: err } = await supabase.from('categorias').delete().eq('id', c.id);
    if (err) {
      mostrar('Error al eliminar la categoría', 'error');
      return;
    }
    mostrar('Categoría eliminada', 'exito');
    onCambio();
  }

  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo="Categorías del catálogo">
      <form onSubmit={agregar} className="flex gap-2 mb-4">
        <input
          value={nueva}
          onChange={(e) => setNueva(e.target.value)}
          className="input flex-1"
          placeholder="Nueva categoría, ej. Panes"
        />
        <button type="submit" disabled={guardando} className="btn-primario !px-4">
          <Plus size={18} />
        </button>
      </form>
      {categorias.length === 0 ? (
        <p className="text-sm text-cafe-400 text-center py-6">No hay categorías aún</p>
      ) : (
        <div className="space-y-2">
          {categorias.map((c) => (
            <div key={c.id} className="flex items-center justify-between bg-white rounded-xl border border-beige-100 px-4 py-3">
              <span className="text-sm font-medium text-cafe-700">{c.nombre}</span>
              <button
                onClick={() => eliminar(c)}
                className="w-8 h-8 rounded-lg text-red-500 flex items-center justify-center hover:bg-red-50 active:scale-90 transition"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}

function FormularioProducto({
  abierto,
  onCerrar,
  producto,
  categorias,
  onGuardado,
}: {
  abierto: boolean;
  onCerrar: () => void;
  producto: ProductoConCategoria | null;
  categorias: Categoria[];
  onGuardado: () => void;
}) {
  const { mostrar } = useToastContext();
  const [nombre, setNombre] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [precio, setPrecio] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [minimo, setMinimo] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (abierto) {
      setNombre(producto?.nombre ?? '');
      setCategoriaId(producto?.categoria_id ?? '');
      setPrecio(producto ? String(producto.precio) : '');
      setCantidad(producto ? String(producto.cantidad) : '');
      setMinimo(producto ? String(producto.minimo) : '5');
      setImagenUrl(producto?.imagen_url ?? '');
    }
  }, [abierto, producto]);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim()) {
      mostrar('Ingresa el nombre del producto', 'error');
      return;
    }
    if (!precio || Number(precio) < 0) {
      mostrar('Ingresa un precio válido', 'error');
      return;
    }
    setGuardando(true);
    const payload = {
      nombre: nombre.trim(),
      categoria_id: categoriaId || null,
      precio: Number(precio),
      cantidad: Number(cantidad) || 0,
      minimo: Number(minimo) || 5,
      imagen_url: imagenUrl.trim() || null,
    };
    let err;
    if (producto) {
      const res = await supabase.from('productos').update(payload).eq('id', producto.id);
      err = res.error;
    } else {
      const res = await supabase.from('productos').insert(payload);
      err = res.error;
    }
    setGuardando(false);
    if (err) {
      mostrar('Error al guardar el producto', 'error');
      return;
    }
    mostrar(producto ? 'Producto actualizado' : 'Producto registrado', 'exito');
    onGuardado();
  }

  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo={producto ? 'Editar producto' : 'Nuevo producto'}>
      <form onSubmit={guardar} className="space-y-4">
        <div>
          <label className="label">Nombre</label>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} className="input" placeholder="Ej. Pan Francés" />
        </div>
        <div>
          <label className="label">Categoría</label>
          <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} className="input">
            <option value="">Sin categoría</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Precio (MXN)</label>
            <input type="number" step="0.01" min="0" value={precio} onChange={(e) => setPrecio(e.target.value)} className="input" placeholder="0.00" />
          </div>
          <div>
            <label className="label">Cantidad</label>
            <input type="number" min="0" value={cantidad} onChange={(e) => setCantidad(e.target.value)} className="input" placeholder="0" />
          </div>
        </div>
        <div>
          <label className="label">Existencia mínima (alerta)</label>
          <input type="number" min="0" value={minimo} onChange={(e) => setMinimo(e.target.value)} className="input" placeholder="5" />
        </div>
        <div>
          <label className="label">URL de la fotografía</label>
          <input value={imagenUrl} onChange={(e) => setImagenUrl(e.target.value)} className="input" placeholder="https://..." />
        </div>
        {imagenUrl && (
          <div className="w-full h-32 rounded-xl overflow-hidden bg-beige-100">
            <img src={imagenUrl} alt="Vista previa" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          </div>
        )}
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
