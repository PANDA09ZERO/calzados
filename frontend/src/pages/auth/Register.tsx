import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Sneaker, CreditCard, Package, Gift } from '../../components/common/icons';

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
      setError(err.response?.data?.error || 'Error al registrarse.');
    } finally {
      setLoading(false);
    }
  };

  const perks = [
    { icon: CreditCard, text: 'Pagos fáciles: Yape, Plin y tarjeta' },
    { icon: Package, text: 'Seguimiento de tus pedidos' },
    { icon: Gift, text: 'Ofertas solo para miembros' }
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
              Únete a la <br />familia
            </h2>
            <p className="mt-3 text-white/70 text-sm leading-relaxed">
              Crea tu cuenta y empieza a comprar calzado con
              estilo y comfort en pocos pasos.
            </p>
          </div>
          <div className="relative space-y-3 text-sm text-white/85">
            {perks.map(p => (
              <div key={p.text} className="flex items-center gap-3 bg-white/10 backdrop-blur border border-white/15 rounded-2xl p-3.5">
                <p.icon size={18} className="text-shoe-gold shrink-0" />
                {p.text}
              </div>
            ))}
          </div>
        </div>

        {/* Formulario */}
        <div className="bg-white p-8 md:p-10">
          <h1 className="font-serif text-2xl font-bold text-shoe-900">Crear Cuenta</h1>
          <p className="text-sm text-shoe-muted mt-1">Regístrate para realizar pedidos y ver tu historial</p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Nombre</label>
                <input name="nombre" value={form.nombre} onChange={handleChange} required className="input" placeholder="Juan" />
              </div>
              <div>
                <label className="label">Apellido</label>
                <input name="apellido" value={form.apellido} onChange={handleChange} required className="input" placeholder="Pérez" />
              </div>
            </div>

            <div>
              <label className="label">Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} required className="input" placeholder="tu@email.com" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Contraseña</label>
                <input name="password" type="password" value={form.password} onChange={handleChange} required className="input" placeholder="Mínimo 6 caracteres" />
              </div>
              <div>
                <label className="label">Confirmar</label>
                <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} required className="input" placeholder="Repite la contraseña" />
              </div>
            </div>

            <div>
              <label className="label">Teléfono <span className="text-shoe-muted">(opcional)</span></label>
              <input name="telefono" value={form.telefono} onChange={handleChange} className="input" placeholder="987 654 321" />
            </div>

            <div>
              <label className="label">Dirección <span className="text-shoe-muted">(opcional)</span></label>
              <input name="direccion" value={form.direccion} onChange={handleChange} className="input" placeholder="Av. Principal 123" />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 rounded-xl p-3">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5"
            >
              {loading ? 'Registrando...' : 'Crear cuenta'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-shoe-muted">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-shoe-brown font-bold hover:text-shoe-tan transition">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;