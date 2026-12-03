import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { Croissant, Lock, Mail, AlertTriangle } from 'lucide-react';

type SesionContexto = {
  cerrarSesion: () => Promise<void>;
};

const SesionAdmin = createContext<SesionContexto | null>(null);

export function useSesionAdmin() {
  const ctx = useContext(SesionAdmin);
  if (!ctx) throw new Error('useSesionAdmin debe usarse dentro de ProveedorAdmin');
  return ctx;
}

export function ProveedorAdmin({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSesion(!!data.session);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, s) => {
      setSesion(!!s);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (sesion === null) return null;

  if (!sesion) return <PantallaLogin />;

  async function cerrarSesion() {
    await supabase.auth.signOut();
  }

  const valor: SesionContexto = { cerrarSesion };
  return <SesionAdmin.Provider value={valor}>{children}</SesionAdmin.Provider>;
}

function PantallaLogin() {
  const [modo, setModo] = useState<'entrar' | 'crear'>('entrar');
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !contrasena) {
      setError('Escribe tu correo y contraseña');
      return;
    }
    setEnviando(true);
    if (modo === 'entrar') {
      const { error: err } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: contrasena,
      });
      if (err) {
        setError('Correo o contraseña incorrectos');
        setEnviando(false);
      }
    } else {
      const { error: err } = await supabase.auth.signUp({
        email: email.trim(),
        password: contrasena,
      });
      if (err) {
        setError('No se pudo crear la cuenta. La contraseña debe tener al menos 6 caracteres.');
        setEnviando(false);
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cafe-800 via-cafe-700 to-cafe-600 flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-scale-in">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-crema-50 flex items-center justify-center mx-auto mb-4 shadow-fuerte">
            <Croissant size={32} className="text-cafe-700" />
          </div>
          <h1 className="font-serif text-3xl text-crema-50">Panadería</h1>
          <p className="text-crema-100/70 text-sm mt-1">Panel de administración</p>
        </div>

        <form
          onSubmit={enviar}
          className="bg-crema-50 rounded-3xl p-6 shadow-fuerte space-y-4"
        >
          <div>
            <label className="label">Correo</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-cafe-300" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input pl-10"
                placeholder="admin@panaderia.com"
                autoComplete="email"
              />
            </div>
          </div>
          <div>
            <label className="label">Contraseña</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-cafe-300" />
              <input
                type="password"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                className="input pl-10"
                placeholder="Tu contraseña"
                autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'}
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 flex items-start gap-1.5">
              <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" /> {error}
            </p>
          )}

          <button type="submit" disabled={enviando} className="btn-primario w-full">
            {enviando ? 'Espere...' : modo === 'entrar' ? 'Entrar' : 'Crear cuenta'}
          </button>

          <button
            type="button"
            onClick={() => {
              setModo(modo === 'entrar' ? 'crear' : 'entrar');
              setError(null);
            }}
            className="w-full text-center text-xs text-cafe-400 hover:text-cafe-600 transition"
          >
            {modo === 'entrar'
              ? 'Primera vez? Crear cuenta de administrador'
              : 'Ya tengo cuenta, iniciar sesión'}
          </button>
        </form>

        <p className="text-center text-[11px] text-crema-100/50 mt-4">
          Acceso exclusivo para personal autorizado
        </p>
      </div>
    </div>
  );
}
