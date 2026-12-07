import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services';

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
      setProfileMsg('Cambios guardados.');
    } catch (err: any) {
      setProfileError(err.response?.data?.error || 'No pudimos guardar los cambios.');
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
      setPassError(err.response?.data?.error || 'No pudimos cambiar la contraseña.');
    }
  };

  const iniciales = `${user?.nombre?.[0] ?? ''}${user?.apellido?.[0] ?? ''}`;

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 pt-4 md:pt-10 pb-10 space-y-4 md:space-y-6">
      <h1 className="font-serif text-3xl md:text-4xl text-shoe-900">Mi cuenta</h1>

      <div className="bg-white rounded-3xl border border-shoe-200 p-6 flex items-center gap-5">
        <span className="w-16 h-16 rounded-full bg-shoe-cream flex items-center justify-center font-serif text-2xl text-shoe-800">
          {iniciales}
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-shoe-900">{user?.nombre} {user?.apellido}</p>
          <p className="text-sm text-shoe-muted truncate">{user?.email}</p>
        </div>
      </div>

      <section className="bg-white rounded-3xl border border-shoe-200 p-6 md:p-8">
        <h2 className="font-serif text-xl text-shoe-900">Datos personales</h2>

        <form onSubmit={saveProfile} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="p-nombre" className="label">Nombre</label>
              <input id="p-nombre" name="nombre" value={profile.nombre} onChange={handleProfileChange} required className="input" />
            </div>
            <div>
              <label htmlFor="p-apellido" className="label">Apellido</label>
              <input id="p-apellido" name="apellido" value={profile.apellido} onChange={handleProfileChange} required className="input" />
            </div>
          </div>
          <div>
            <label htmlFor="p-telefono" className="label">Teléfono</label>
            <input id="p-telefono" name="telefono" value={profile.telefono} onChange={handleProfileChange} className="input" placeholder="987 654 321" />
          </div>
          <div>
            <label htmlFor="p-direccion" className="label">Dirección</label>
            <input id="p-direccion" name="direccion" value={profile.direccion} onChange={handleProfileChange} className="input" placeholder="Av. Principal 123" />
          </div>

          {profileMsg && <p role="status" className="text-sm text-green-800 bg-green-50 rounded-xl p-3">{profileMsg}</p>}
          {profileError && <p role="alert" className="text-sm text-red-800 bg-red-50 rounded-xl p-3">{profileError}</p>}

          <button type="submit" className="btn-primary">Guardar cambios</button>
        </form>
      </section>

      <section className="bg-white rounded-3xl border border-shoe-200 p-6 md:p-8">
        <h2 className="font-serif text-xl text-shoe-900">Cambiar contraseña</h2>

        <form onSubmit={changePassword} className="mt-5 space-y-4">
          <div>
            <label htmlFor="p-actual" className="label">Contraseña actual</label>
            <input id="p-actual" name="passwordActual" type="password" autoComplete="current-password" value={passwords.passwordActual} onChange={handlePassChange} required className="input" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="p-nueva" className="label">Nueva contraseña</label>
              <input id="p-nueva" name="nuevaPassword" type="password" autoComplete="new-password" value={passwords.nuevaPassword} onChange={handlePassChange} required className="input" />
            </div>
            <div>
              <label htmlFor="p-confirmar" className="label">Repite la nueva contraseña</label>
              <input id="p-confirmar" name="confirmar" type="password" autoComplete="new-password" value={passwords.confirmar} onChange={handlePassChange} required className="input" />
            </div>
          </div>

          {passMsg && <p role="status" className="text-sm text-green-800 bg-green-50 rounded-xl p-3">{passMsg}</p>}
          {passError && <p role="alert" className="text-sm text-red-800 bg-red-50 rounded-xl p-3">{passError}</p>}

          <button type="submit" className="btn-primary">Cambiar contraseña</button>
        </form>
      </section>
    </div>
  );
};

export default Profile;
