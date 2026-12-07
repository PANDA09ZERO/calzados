import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    confirmPassword: '',
    telefono: '',
    direccion: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (form.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      await register({
        nombre: form.nombre,
        apellido: form.apellido,
        email: form.email,
        password: form.password,
        telefono: form.telefono || undefined,
        direccion: form.direccion || undefined
      });
      navigate('/login', { state: { registro: true } });
    } catch (err: any) {
      setError(err.response?.data?.error || 'No pudimos crear tu cuenta. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg bg-white rounded-[2rem] border border-shoe-200 p-7 md:p-9">
        <h1 className="font-serif text-3xl text-shoe-900">Crear cuenta</h1>
        <p className="mt-2 text-sm text-shoe-muted">Así guardamos tus pedidos y te avisamos de las ofertas.</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="nombre" className="label">Nombre</label>
              <input id="nombre" name="nombre" value={form.nombre} onChange={handleChange} required className="input" />
            </div>
            <div>
              <label htmlFor="apellido" className="label">Apellido</label>
              <input id="apellido" name="apellido" value={form.apellido} onChange={handleChange} required className="input" />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="label">Correo</label>
            <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required className="input" placeholder="tu@correo.com" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="password" className="label">Contraseña</label>
              <input id="password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={handleChange} required className="input" placeholder="Mínimo 6 caracteres" />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="label">Repite la contraseña</label>
              <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} required className="input" />
            </div>
          </div>

          <div>
            <label htmlFor="telefono" className="label">Teléfono <span className="font-normal text-shoe-muted">(opcional)</span></label>
            <input id="telefono" name="telefono" value={form.telefono} onChange={handleChange} className="input" placeholder="987 654 321" />
          </div>

          <div>
            <label htmlFor="direccion" className="label">Dirección <span className="font-normal text-shoe-muted">(opcional)</span></label>
            <input id="direccion" name="direccion" value={form.direccion} onChange={handleChange} className="input" placeholder="Av. Principal 123" />
          </div>

          {error && <p role="alert" className="text-sm text-red-800 bg-red-50 rounded-xl p-3">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-shoe-700">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-semibold text-shoe-brown hover:text-shoe-900">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
