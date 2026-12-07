import { useEffect, useState } from 'react';
import { promotionService, productService } from '../../services';
import { Promotion, Product } from '../../types';
import { formatDateTime } from '../../utils/helpers';

const emptyForm = {
  nombre: '',
  descripcion: '',
  tipoDescuento: 'porcentaje',
  valorDescuento: '',
  aplicaA: 'producto',
  fechaInicio: '',
  fechaFin: '',
  codigoPromocional: '',
  maxUsos: '',
  productos: [] as number[]
};

const Promotions = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [promos, prodRes] = await Promise.all([
        promotionService.getAll(),
        productService.getAll({ limite: 100 })
      ]);
      setPromotions(promos);
      setProducts(prodRes.productos || []);
    } catch (err) {
      console.error('Error cargando promociones:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, fechaInicio: new Date().toISOString().slice(0, 16), fechaFin: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16) });
    setShowForm(true);
    setError('');
  };

  const openEdit = (p: Promotion) => {
    setEditing(p);
    setForm({
      nombre: p.nombre,
      descripcion: p.descripcion || '',
      tipoDescuento: p.tipoDescuento,
      valorDescuento: String(p.valorDescuento),
      aplicaA: p.aplicaA,
      fechaInicio: new Date(p.fechaInicio).toISOString().slice(0, 16),
      fechaFin: new Date(p.fechaFin).toISOString().slice(0, 16),
      codigoPromocional: p.codigoPromocional || '',
      maxUsos: p.maxUsos ? String(p.maxUsos) : '',
      productos: (p.productos || []).map((prod: any) => prod.id)
    });
    setShowForm(true);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        nombre: form.nombre,
        descripcion: form.descripcion,
        tipoDescuento: form.tipoDescuento as 'porcentaje' | 'monto_fijo',
        valorDescuento: parseFloat(form.valorDescuento),
        aplicaA: form.aplicaA as 'producto' | 'categoria' | 'toda_tienda',
        fechaInicio: new Date(form.fechaInicio).toISOString(),
        fechaFin: new Date(form.fechaFin).toISOString(),
        codigoPromocional: form.codigoPromocional || undefined,
        maxUsos: form.maxUsos ? parseInt(form.maxUsos) : undefined,
        productos: form.productos
      };

      if (editing) {
        await promotionService.update(editing.id, payload);
      } else {
        await promotionService.create(payload);
      }
      setShowForm(false);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al guardar promoción.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (id: number) => {
    await promotionService.toggleActive(id);
    await load();
  };

  const inputClass = "mt-1 w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-shoe-tan";

  const isActive = (p: Promotion) =>
    p.activo && new Date(p.fechaInicio) <= new Date() && new Date(p.fechaFin) >= new Date();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-serif text-xl font-bold text-shoe-dark">Promociones y Descuentos</h2>
          <p className="text-sm text-shoe-muted">{promotions.length} promociones</p>
        </div>
        <button onClick={openCreate} className="px-5 py-2 bg-shoe-brown text-white rounded-full text-sm font-semibold hover:bg-shoe-tan transition">
          + Nueva promoción
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-shoe-tan/15 p-6 mb-6">
          <h3 className="font-bold text-lg mb-4">{editing ? `Editar: ${editing.nombre}` : 'Nueva promoción'}</h3>

          {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3 mb-4">{error}</p>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Nombre *</label>
              <input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Código promocional</label>
              <input value={form.codigoPromocional} onChange={e => setForm({ ...form, codigoPromocional: e.target.value })} className={inputClass} placeholder="Ej: VERANO10" />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-gray-700">Descripción</label>
              <input value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Tipo de descuento</label>
              <select value={form.tipoDescuento} onChange={e => setForm({ ...form, tipoDescuento: e.target.value })} className={inputClass}>
                <option value="porcentaje">Porcentaje (%)</option>
                <option value="monto_fijo">Monto fijo (S/)</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Valor de descuento *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.valorDescuento}
                onChange={e => setForm({ ...form, valorDescuento: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Aplica a</label>
              <select value={form.aplicaA} onChange={e => setForm({ ...form, aplicaA: e.target.value })} className={inputClass}>
                <option value="producto">Productos específicos</option>
                <option value="toda_tienda">Toda la tienda</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Máximo de usos</label>
              <input type="number" min="0" value={form.maxUsos} onChange={e => setForm({ ...form, maxUsos: e.target.value })} className={inputClass} placeholder="Ilimitado" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Fecha inicio *</label>
              <input type="datetime-local" required value={form.fechaInicio} onChange={e => setForm({ ...form, fechaInicio: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Fecha fin *</label>
              <input type="datetime-local" required value={form.fechaFin} onChange={e => setForm({ ...form, fechaFin: e.target.value })} className={inputClass} />
            </div>
          </div>

          {form.aplicaA === 'producto' && (
            <div className="mt-4">
              <label className="text-sm font-medium text-gray-700">Productos incluidos</label>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto border border-gray-200 rounded-xl p-3">
                {products.map(p => (
                  <label key={p.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.productos.includes(p.id)}
                      onChange={e => {
                        const checked = e.target.checked;
                        setForm({
                          ...form,
                          productos: checked
                            ? [...form.productos, p.id]
                            : form.productos.filter(id => id !== p.id)
                        });
                      }}
                      className="w-4 h-4 accent-shoe-brown"
                    />
                    {p.nombre}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex gap-3">
            <button type="submit" disabled={saving} className="px-6 py-2.5 bg-shoe-brown text-white rounded-full font-semibold hover:bg-shoe-tan transition disabled:opacity-50">
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 border border-gray-300 text-gray-600 rounded-full hover:bg-gray-50">
              Cancelar
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center py-12 text-shoe-muted">Cargando...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {promotions.map(p => {
            const activa = isActive(p);
            return (
              <div key={p.id} className="bg-white rounded-2xl border border-shoe-tan/15 p-5">
                <div className="flex items-start justify-between">
                  <span className="bg-shoe-gold text-shoe-dark text-xs font-bold px-3 py-1 rounded-full">
                    {p.tipoDescuento === 'porcentaje' ? `${p.valorDescuento}%` : `S/ ${p.valorDescuento}`}
                  </span>
                  <span className={`px-2 py-0.5 text-xs rounded-full ${
                    activa ? 'bg-green-100 text-green-700' : p.activo ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {activa ? 'Activa' : p.activo ? 'Programada' : 'Inactiva'}
                  </span>
                </div>
                <h4 className="font-bold mt-3">{p.nombre}</h4>
                {p.descripcion && <p className="text-sm text-shoe-muted mt-1">{p.descripcion}</p>}
                <p className="text-xs text-shoe-muted mt-3">
                  {formatDateTime(p.fechaInicio)} → {formatDateTime(p.fechaFin)}
                </p>
                {p.codigoPromocional && (
                  <p className="text-xs mt-1 bg-shoe-cream inline-block px-2 py-0.5 rounded font-mono">
                    Código: {p.codigoPromocional}
                  </p>
                )}
                {p.maxUsos && (
                  <p className="text-xs text-shoe-muted mt-1">Usos: {p.usosActuales}/{p.maxUsos}</p>
                )}
                <div className="mt-4 flex gap-3">
                  <button onClick={() => openEdit(p)} className="text-sm text-shoe-brown hover:underline">Editar</button>
                  <button onClick={() => toggleActive(p.id)} className={`text-sm ${p.activo ? 'text-red-500 hover:underline' : 'text-green-600 hover:underline'}`}>
                    {p.activo ? 'Desactivar' : 'Activar'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Promotions;