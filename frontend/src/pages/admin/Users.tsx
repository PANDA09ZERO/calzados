import { useEffect, useState } from 'react';
import { userService } from '../../services';
import { User, Role } from '../../types';
import { formatDate } from '../../utils/helpers';
import { PageHeader, RecordGrid, RecordTile, ghostButton, primaryButton } from '../../components/admin/bento';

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
      <PageHeader
        title="Usuarios"
        subtitle={`${users.length} en el sistema`}
        actions={<button onClick={openCreate} className={primaryButton}>+ Nuevo usuario</button>}
      />

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-shoe-200 p-5 md:p-6 mb-6">
          <h3 className="font-serif text-lg text-shoe-900 mb-4">{editing ? `Editar: ${editing.email}` : 'Nuevo usuario'}</h3>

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
        <RecordGrid>
          {users.map(u => (
            <RecordTile
              key={u.id}
              title={`${u.nombre} ${u.apellido}`}
              subtitle={u.email}
              badge={
                <span className={`badge ${u.activo ? 'bg-green-50 text-green-800' : 'bg-shoe-100 text-shoe-600'}`}>
                  {u.activo ? 'Activo' : 'Inactivo'}
                </span>
              }
              meta={[
                { label: 'Rol', value: <span className={`badge ${roleColor[u.rol?.nombre || ''] || 'bg-shoe-100 text-shoe-700'}`}>{u.rol?.nombre ?? '—'}</span> },
                { label: 'Teléfono', value: u.telefono || '—' },
                { label: 'Registro', value: formatDate(u.createdAt || '') }
              ]}
              actions={
                <>
                  <button onClick={() => openEdit(u)} className={ghostButton}>Editar</button>
                  <button onClick={() => toggleActive(u.id)} className={ghostButton}>
                    {u.activo ? 'Desactivar' : 'Activar'}
                  </button>
                </>
              }
            />
          ))}
        </RecordGrid>
      )}
    </div>
  );
};

export default Users;