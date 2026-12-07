import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Sneaker, Truck, Repeat, Gift, Key, MessageCircle } from '../../components/common/icons';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  const perks = [
    { icon: Truck, text: 'Envío gratis desde S/ 199' },
    { icon: Repeat, text: 'Cambios en 7 días' },
    { icon: Gift, text: 'Promociones para clientes' }
  ];

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 max-w-4xl w-full rounded-[2rem] overflow-hidden shadow-lift border border-shoe-100 animate-fade-up bg-white">
        {/* Panel de marca */}
        <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-shoe-dark to-shoe-brown text-white p-10 relative overflow-hidden">
          <div className="absolute inset-0 bg-hero-mesh opacity-70" />
          <div className="relative">
            <span className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center">
              <Sneaker size={24} className="text-shoe-gold" />
            </span>
            <h2 className="mt-5 font-serif text-3xl font-bold leading-tight">
              Bienvenido de <br />vuelta
            </h2>
            <p className="mt-3 text-white/70 text-sm leading-relaxed">
              Accede para guardar tus pedidos, ver tu historial
              y aprovechar ofertas exclusivas.
            </p>
          </div>
          <div className="relative">
            <ul className="space-y-3 text-sm text-white/85">
              {perks.map(p => (
                <li key={p.text} className="flex items-center gap-2.5">
                  <p.icon size={16} className="text-shoe-gold shrink-0" />
                  {p.text}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center gap-3 bg-white/10 backdrop-blur border border-white/15 rounded-2xl p-4">
              <MessageCircle size={22} className="text-shoe-gold shrink-0" />
              <p className="text-xs text-white/80">"Calidad premium y el mejor asesoramiento, siempre."</p>
            </div>
          </div>
        </div>

        {/* Formulario */}
        <div className="bg-white p-8 md:p-10">
          <h1 className="font-serif text-2xl font-bold text-shoe-900">Iniciar Sesión</h1>
          <p className="text-sm text-shoe-muted mt-1">Ingresa tus datos para continuar</p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="input"
                placeholder="tu@email.com"
              />
            </div>
            <div>
              <label className="label">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="input"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 rounded-xl p-3">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5"
            >
              {loading ? 'Iniciando...' : 'Iniciar sesión'}
            </button>
          </form>

          <div className="mt-5 bg-shoe-50 border border-shoe-100 rounded-2xl p-4 text-xs text-shoe-600">
            <p className="font-semibold text-shoe-900 mb-2 flex items-center gap-1.5">
              <Key size={14} className="text-shoe-brown" /> Cuentas de prueba:
            </p>
            <div className="grid grid-cols-1 gap-1">
              <p>Admin: admin@calzados.com / admin123</p>
              <p>Vendedor: vendedor@calzados.com / vendedor123</p>
              <p>Almacén: almacen@calzados.com / almacen123</p>
              <p>Cliente: cliente@calzados.com / cliente123</p>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-shoe-muted">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="text-shoe-brown font-bold hover:text-shoe-tan transition">
              Regístrate
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;