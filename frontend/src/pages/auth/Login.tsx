import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const usuario = await login(email, password);
      // Personal de la tienda entra directo al panel; si venían de otra página, vuelven ahí
      const rol = usuario.rol?.nombre?.toLowerCase();
      const esPersonal = rol === 'administrador' || rol === 'vendedor' || rol === 'almacenero';
      navigate(from || (esPersonal ? '/admin' : '/'), { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.error || 'No pudimos iniciar sesión. Revisa tu correo y contraseña.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-[2rem] border border-shoe-200 p-7 md:p-9">
        <h1 className="font-serif text-3xl text-shoe-900">Iniciar sesión</h1>
        <p className="mt-2 text-sm text-shoe-muted">Para ver tus pedidos y comprar más rápido.</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label htmlFor="email" className="label">Correo</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="input"
              placeholder="tu@correo.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="label">Contraseña</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className="input"
            />
          </div>

          {error && <p role="alert" className="text-sm text-red-800 bg-red-50 rounded-xl p-3">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'Entrando…' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-shoe-700">
          ¿Aún no tienes cuenta?{' '}
          <Link to="/registro" className="font-semibold text-shoe-brown hover:text-shoe-900">Crear cuenta</Link>
        </p>

        <details className="mt-7 rounded-2xl bg-shoe-50 border border-shoe-200 p-4 text-xs text-shoe-700">
          <summary className="cursor-pointer font-medium text-shoe-900">Cuentas de prueba</summary>
          <ul className="mt-3 space-y-1">
            <li>Administrador: admin@calzados.com / admin123</li>
            <li>Vendedor: vendedor@calzados.com / vendedor123</li>
            <li>Almacén: almacen@calzados.com / almacen123</li>
            <li>Cliente: cliente@calzados.com / cliente123</li>
          </ul>
        </details>
      </div>
    </div>
  );
};

export default Login;
