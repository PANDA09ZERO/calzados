import { useEffect, useState } from 'react';
import { userService } from '../../services';
import { User, Role } from '../../types';
import { formatDate } from '../../utils/helpers';

const emptyForm = {
  nombre: '',
  apellido: '',
  email: '',
  password: '',
  telefono: '',
  rolId: ''
};

const Users = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [usersData, rolesData] = await Promise.all([userService.getAll(), userService.getRoles()]);
      setUsers(usersData);
      setRoles(rolesData);
    } catch (err) {
      console.error('Error cargando usuarios:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, rolId: roles.length ? String(roles.find(r => r.nombre === 'vendedor')?.id || roles[0].id) : '' });
    setShowForm(true);
    setError('');
  };

  const openEdit = (u: User) => {
    setEditing(u);
    setForm({
      nombre: u.nombre,
      apellido: u.apellido,
      email: u.email,
      password: '',
      telefono: u.telefono || '',
      rolId: String(u.rolId)
    });
    setShowForm(true);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload: Record<string, unknown> = {
        nombre: form.nombre,
        apellido: form.apellido,
        email: form.email,
        telefono: form.telefono || null,
        rolId: parseInt(form.rolId)
      };
      if (form.password) payload.password = form.password;

      if (editing) {
        await userService.update(editing.id, payload);
      } else {
        await userService.create(payload);
      }
      setShowForm(false);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al guardar usuario.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (id: number) => {
    await userService.toggleActive(id);
    await load();
  };

  const inputClass = "mt-1 w-full px-3 py-2 text-sm border border-shoe-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-shoe-tan";

  const roleColor: Record<string, string> = {
    administrador: 'bg-red-100 text-red-700',
    vendedor: 'bg-shoe-100 text-shoe-brown',
    almacenero: 'bg-shoe-100 text-shoe-brown',
    cliente: 'bg-shoe-100 text-shoe-700'
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-serif text-xl font-bold text-shoe-dark">Gestión de Usuarios</h2>
          <p className="text-sm text-shoe-muted">{users.length} usuarios</p>
        </div>
        <button onClick={openCreate} className="px-5 py-2 bg-shoe-brown text-white rounded-full text-sm font-semibold hover:bg-shoe-tan transition">
          + Nuevo usuario
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-shoe-tan/15 p-6 mb-6">
          <h3 className="font-bold text-lg mb-4">{editing ? `Editar: ${editing.email}` : 'Nuevo usuario'}</h3>

          {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3 mb-4">{error}</p>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-shoe-700">Nombre *</label>
              <input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-shoe-700">Apellido *</label>
              <input value={form.apellido} onChange={e => setForm({ ...form, apellido: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-shoe-700">Email *</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-shoe-700">
                Contraseña {editing ? '(vacío = no cambiar)' : '*'}
              </label>
              <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required={!editing} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-shoe-700">Teléfono</label>
              <input value={form.telefono} onChange={e => setForm({ ...form, telefono: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-shoe-700">Rol *</label>
              <select value={form.rolId} onChange={e => setForm({ ...form, rolId: e.target.value })} required className={inputClass}>
                <option value="">Seleccionar</option>
                {roles.map(r => <option key={r.id} value={r.id}>{r.nombre}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button type="submit" disabled={saving} className="px-6 py-2.5 bg-shoe-brown text-white rounded-full font-semibold hover:bg-shoe-tan transition disabled:opacity-50">
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 border border-shoe-300 text-shoe-600 rounded-full hover:bg-shoe-50">
              Cancelar
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center py-12 text-shoe-muted">Cargando...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-shoe-tan/15 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-shoe-muted bg-shoe-cream/60">
                <th className="px-4 py-3">Usuario</th>
                <th className="px-4 py-3">Contacto</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Registro</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-b border-shoe-100 hover:bg-shoe-cream/30">
                  <td className="px-4 py-3 font-medium">{u.nombre} {u.apellido}</td>
                  <td className="px-4 py-3">
                    <p>{u.email}</p>
                    <p className="text-xs text-shoe-muted">{u.telefono || '-'}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${roleColor[u.rol?.nombre || ''] || 'bg-shoe-100'}`}>
                      {u.rol?.nombre}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-shoe-muted">{formatDate(u.createdAt || '')}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${u.activo ? 'bg-green-100 text-green-700' : 'bg-shoe-200 text-shoe-600'}`}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={() => openEdit(u)} className="text-shoe-brown hover:underline mr-3">Editar</button>
                    <button onClick={() => toggleActive(u.id)} className={u.activo ? 'text-red-500 hover:underline' : 'text-green-600 hover:underline'}>
                      {u.activo ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Users;