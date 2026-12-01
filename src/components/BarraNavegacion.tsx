import { Home, Croissant, ShoppingCart, Boxes, Users, Truck, BarChart3, ClipboardList } from 'lucide-react';

export type Modulo =
  | 'panel'
  | 'pedidos'
  | 'productos'
  | 'ventas'
  | 'inventario'
  | 'clientes'
  | 'proveedores'
  | 'reportes';

type NavItem = {
  id: Modulo;
  etiqueta: string;
  icono: React.ReactNode;
};

const items: NavItem[] = [
  { id: 'panel', etiqueta: 'Panel', icono: <Home size={20} /> },
  { id: 'pedidos', etiqueta: 'Pedidos', icono: <ClipboardList size={20} /> },
  { id: 'productos', etiqueta: 'Productos', icono: <Croissant size={20} /> },
  { id: 'ventas', etiqueta: 'Ventas', icono: <ShoppingCart size={20} /> },
  { id: 'inventario', etiqueta: 'Inventario', icono: <Boxes size={20} /> },
  { id: 'clientes', etiqueta: 'Clientes', icono: <Users size={20} /> },
  { id: 'proveedores', etiqueta: 'Proveedores', icono: <Truck size={20} /> },
  { id: 'reportes', etiqueta: 'Reportes', icono: <BarChart3 size={20} /> },
];

export default function BarraNavegacion({
  modulo,
  onCambiar,
}: {
  modulo: Modulo;
  onCambiar: (m: Modulo) => void;
}) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-beige-100">
      <div className="max-w-md mx-auto px-1 py-1">
        <div className="grid grid-cols-8 gap-0.5">
          {items.map((item) => {
            const activo = modulo === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onCambiar(item.id)}
                className={`flex flex-col items-center justify-center py-2 rounded-xl transition-all active:scale-90 ${
                  activo
                    ? 'text-cafe-700 bg-beige-100'
                    : 'text-cafe-300 hover:text-cafe-500'
                }`}
              >
                <span className={`${activo ? 'scale-110' : ''} transition-transform`}>
                  {item.icono}
                </span>
                <span className="text-[9px] mt-0.5 font-medium leading-none">
                  {item.etiqueta}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
