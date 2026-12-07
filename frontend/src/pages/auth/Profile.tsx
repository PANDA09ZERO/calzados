import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services';
import { User, Lock } from '../../components/common/icons';

const Profile = () => {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    nombre: user?.nombre || '',
    apellido: user?.apellido || '',
    telefono: user?.telefono || '',
    direccion: user?.direccion || ''
  });
  const [passwords, setPasswords] = useState({
    passwordActual: '',
    nuevaPassword: '',
    confirmar: ''
  });
  const [profileMsg, setProfileMsg] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passError, setPassError] = useState('');

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handlePassChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileMsg('');
    try {
      const data = await authService.updateProfile(profile);
      updateUser({ ...user!, ...data.usuario });
      setProfileMsg('Perfil actualizado correctamente.');
    } catch (err: any) {
      setProfileError(err.response?.data?.error || 'Error al actualizar perfil.');
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassMsg('');

    if (passwords.nuevaPassword !== passwords.confirmar) {
      setPassError('Las contraseñas no coinciden.');
      return;
    }
    if (passwords.nuevaPassword.length < 6) {
      setPassError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    try {
      const data = await authService.changePassword(passwords.passwordActual, passwords.nuevaPassword);
      setPassMsg(data.mensaje || 'Contraseña actualizada.');
      setPasswords({ passwordActual: '', nuevaPassword: '', confirmar: '' });
    } catch (err: any) {
      setPassError(err.response?.data?.error || 'Error al cambiar contraseña.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 animate-fade-in">
      <div>
        <p className="text-xs font-bold tracking-[0.25em] uppercase text-shoe-tan">Tu cuenta</p>
        <h1 className="mt-1 font-serif text-3xl md:text-4xl font-bold text-shoe-900">Mi Perfil</h1>
      </div>

      {/* Cabecera del usuario */}
      <div className="mt-6 card p-6 flex flex-wrap items-center gap-5 bg-gradient-to-br from-white to-shoe-50">
        <span className="w-20 h-20 rounded-full bg-gradient-to-br from-shoe-tan to-shoe-brown flex items-center justify-center font-serif text-3xl font-bold text-white shadow-lift">
          {user?.nombre[0]}{user?.apellido ? user.apellido[0] : ''}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-serif text-xl font-bold text-shoe-900">
            {user?.nombre} {user?.apellido}
          </p>
          <p className="text-sm text-shoe-muted truncate">{user?.email}</p>
          <span className="badge bg-shoe-brown text-white mt-2">{user?.rol?.nombre}</span>
        </div>
        <div className="hidden md:block text-right">
          <p className="text-xs text-shoe-muted">Miembro desde</p>
          <p className="text-sm font-semibold text-shoe-900">
            {user ? new Date(user.createdAt || Date.now()).toLocaleDateString('es-PE', { year: 'numeric', month: 'long' }) : '—'}
          </p>
        </div>
      </div>

      <div className="mt-6 tile p-6 md:p-8 bg-white">
        <h2 className="font-bold text-lg text-shoe-900 flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-shoe-cream flex items-center justify-center text-shoe-brown">
            <User size={17} />
          </span>
          Datos personales
        </h2>

        <form onSubmit={saveProfile} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Nombre</label>
              <input name="nombre" value={profile.nombre} onChange={handleProfileChange} required className="input" />
            </div>
            <div>
              <label className="label">Apellido</label>
              <input name="apellido" value={profile.apellido} onChange={handleProfileChange} required className="input" />
            </div>
          </div>
          <div>
            <label className="label">Teléfono</label>
            <input name="telefono" value={profile.telefono} onChange={handleProfileChange} className="input" placeholder="987 654 321" />
          </div>
          <div>
            <label className="label">Dirección</label>
            <input name="direccion" value={profile.direccion} onChange={handleProfileChange} className="input" placeholder="Av. Principal 123" />
          </div>

          {profileMsg && <p className="text-sm text-green-600 bg-green-50 rounded-xl p-3">{profileMsg}</p>}
          {profileError && <p className="text-sm text-red-600 bg-red-50 rounded-xl p-3">{profileError}</p>}

          <button type="submit" className="btn-primary">
            Guardar cambios
          </button>
        </form>
      </div>

      <div className="mt-6 tile p-6 md:p-8 bg-white">
        <h2 className="font-bold text-lg text-shoe-900 flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-shoe-cream flex items-center justify-center text-shoe-brown">
            <Lock size={17} />
          </span>
          Cambiar contraseña
        </h2>

        <form onSubmit={changePassword} className="mt-5 space-y-4">
          <div>
            <label className="label">Contraseña actual</label>
            <input
              name="passwordActual"
              type="password"
              value={passwords.passwordActual}
              onChange={handlePassChange}
              required
              className="input"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Nueva contraseña</label>
              <input
                name="nuevaPassword"
                type="password"
                value={passwords.nuevaPassword}
                onChange={handlePassChange}
                required
                className="input"
              />
            </div>
            <div>
              <label className="label">Confirmar nueva contraseña</label>
              <input
                name="confirmar"
                type="password"
                value={passwords.confirmar}
                onChange={handlePassChange}
                required
                className="input"
              />
            </div>
          </div>

          {passMsg && <p className="text-sm text-green-600 bg-green-50 rounded-xl p-3">{passMsg}</p>}
          {passError && <p className="text-sm text-red-600 bg-red-50 rounded-xl p-3">{passError}</p>}

          <button type="submit" className="btn-primary">
            Cambiar contraseña
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;