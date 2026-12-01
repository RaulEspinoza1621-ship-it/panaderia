import { useEffect } from 'react';
import { ToastProvider } from '@/components/ToastProvider';
import TiendaPublica from '@/modulos/TiendaPublica';

function App() {
  useEffect(() => {
    // Si alguien llega con el hash antiguo de administración, lo limpiamos:
    // la app principal es solo para clientes.
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  return (
    <ToastProvider>
      <TiendaPublica />
    </ToastProvider>
  );
}

export default App;
