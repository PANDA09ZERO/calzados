import { useEffect, useState } from 'react';
import { productService, categoryService, brandService } from '../../services';
import { Product, Category, Brand } from '../../types';
import { formatPrice } from '../../utils/helpers';
import { X } from '../../components/common/icons';
import { PageHeader, RecordGrid, RecordTile, Empty, searchInput, ghostButton, primaryButton } from '../../components/admin/bento';

const emptyForm = {
  sku: '',
  nombre: '',
  modelo: '',
  descripcion: '',
  precio: '',
  precioPromocional: '',
  categoriaId: '',
  marcaId: '',
  stockMinimo: 5,
  esNuevo: false,
  esDestacado: false,
  esOferta: false,
  esMasVendido: false,
  variantes: [{ talla: '', color: '', stock: 0 }]
};

const Products = () => {
  const [productos, setProductos] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [busqueda, setBusqueda] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, brandRes] = await Promise.all([
        productService.getAll({ limite: 100 }),
        categoryService.getAll(),
        brandService.getAll()
      ]);
      setProductos(prodRes.productos || []);
      setCategories(catRes);
      setBrands(brandRes);
    } catch (err) {
      console.error('Error cargando datos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setForm({ ...form, [name]: checked });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleVariantChange = (index: number, field: string, value: string | number) => {
    const variants = [...form.variantes];
    variants[index] = { ...variants[index], [field]: value };
    setForm({ ...form, variantes: variants });
  };

  const addVariant = () => {
    setForm({ ...form, variantes: [...form.variantes, { talla: '', color: '', stock: 0 }] });
  };

  const removeVariant = (index: number) => {
    setForm({ ...form, variantes: form.variantes.filter((_, i) => i !== index) });
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
    setError('');
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setForm({
      sku: product.sku,
      nombre: product.nombre,
      modelo: product.modelo || '',
      descripcion: product.descripcion || '',
      precio: String(product.precio),
      precioPromocional: product.precioPromocional ? String(product.precioPromocional) : '',
      categoriaId: String(product.categoriaId),
      marcaId: String(product.marcaId),
      stockMinimo: product.stockMinimo,
      esNuevo: product.esNuevo,
      esDestacado: product.esDestacado,
      esOferta: product.esOferta,
      esMasVendido: product.esMasVendido,
      variantes: (product.variantes || []).map(v => ({ talla: v.talla, color: v.color, stock: v.stock }))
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
        sku: form.sku,
        nombre: form.nombre,
        modelo: form.modelo || undefined,
        descripcion: form.descripcion || undefined,
        precio: parseFloat(form.precio),
        precioPromocional: form.precioPromocional ? parseFloat(form.precioPromocional) : undefined,
        categoriaId: parseInt(form.categoriaId),
        marcaId: parseInt(form.marcaId),
        stockMinimo: parseInt(String(form.stockMinimo)),
        esNuevo: form.esNuevo,
        esDestacado: form.esDestacado,
        esOferta: form.esOferta,
        esMasVendido: form.esMasVendido,
        variantes: form.variantes.filter(v => v.talla && v.color)
      };

      if (editing) {
        await productService.update(editing.id, payload);
      } else {
        await productService.create(payload);
      }
      setShowForm(false);
      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al guardar el producto.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (id: number) => {
    await productService.toggleActive(id);
    await loadData();
  };

  const filtered = productos.filter(p =>
    !busqueda || p.nombre.toLowerCase().includes(busqueda.toLowerCase()) || p.sku.toLowerCase().includes(busqueda.toLowerCase())
  );

  const inputClass = "mt-1 w-full px-3 py-2 text-sm border border-shoe-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-shoe-tan";
  const labelClass = "text-sm font-medium text-shoe-700";
  const checkboxClass = "w-4 h-4 accent-shoe-brown";

  return (
    <div>
      <PageHeader
        title="Productos"
        subtitle={`${productos.length} en catálogo`}
        actions={
          <>
            <input
              type="text"
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              placeholder="Buscar producto"
              className={searchInput}
            />
            <button onClick={openCreate} className={primaryButton}>+ Nuevo producto</button>
          </>
        }
      />

      {showForm ? (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-shoe-200 p-5 md:p-6 mb-6">
          <h3 className="font-serif text-lg text-shoe-900 mb-4">{editing ? `Editar: ${editing.nombre}` : 'Nuevo producto'}</h3>

          {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3 mb-4">{error}</p>}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>SKU *</label>
              <input name="sku" value={form.sku} onChange={handleChange} required className={inputClass} />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Nombre *</label>
              <input name="nombre" value={form.nombre} onChange={handleChange} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Modelo</label>
              <input name="modelo" value={form.modelo} onChange={handleChange} className={inputClass} />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Precio (S/) *</label>
              <input name="precio" type="number" step="0.01" min="0" value={form.precio} onChange={handleChange} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Precio promocional</label>
              <input name="precioPromocional" type="number" step="0.01" min="0" value={form.precioPromocional} onChange={handleChange} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Categoría *</label>
              <select name="categoriaId" value={form.categoriaId} onChange={handleChange} required className={inputClass}>
                <option value="">Seleccionar</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Marca *</label>
              <select name="marcaId" value={form.marcaId} onChange={handleChange} required className={inputClass}>
                <option value="">Seleccionar</option>
                {brands.map(b => <option key={b.id} value={b.id}>{b.nombre}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Stock mínimo</label>
              <input name="stockMinimo" type="number" min="0" value={form.stockMinimo} onChange={handleChange} className={inputClass} />
            </div>
          </div>

          <div className="mt-4">
            <label className={labelClass}>Descripción</label>
            <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={3} className={inputClass} />
          </div>

          <div className="mt-4 flex gap-6 flex-wrap">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="esNuevo" checked={form.esNuevo} onChange={handleChange} className={checkboxClass} /> Nuevo</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="esDestacado" checked={form.esDestacado} onChange={handleChange} className={checkboxClass} /> Destacado</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="esOferta" checked={form.esOferta} onChange={handleChange} className={checkboxClass} /> En oferta</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="esMasVendido" checked={form.esMasVendido} onChange={handleChange} className={checkboxClass} /> Más vendido</label>
          </div>

          {/* VARIANTES */}
          <div className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold">Variantes (talla / color / stock)</h4>
              <button type="button" onClick={addVariant} className="text-sm text-shoe-brown hover:underline">
                + Agregar variante
              </button>
            </div>
            <div className="space-y-2">
              {form.variantes.map((v, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-center">
                  <input
                    placeholder="Talla"
                    value={v.talla}
                    onChange={e => handleVariantChange(i, 'talla', e.target.value)}
                    className="px-3 py-2 text-sm border border-shoe-200 rounded-lg"
                  />
                  <input
                    placeholder="Color"
                    value={v.color}
                    onChange={e => handleVariantChange(i, 'color', e.target.value)}
                    className="px-3 py-2 text-sm border border-shoe-200 rounded-lg"
                  />
                  <input
                    type="number"
                    placeholder="Stock"
                    min="0"
                    value={v.stock}
                    onChange={e => handleVariantChange(i, 'stock', parseInt(e.target.value) || 0)}
                    className="px-3 py-2 text-sm border border-shoe-200 rounded-lg"
                  />
                  <button type="button" onClick={() => removeVariant(i)} className="text-red-400 hover:text-red-600 p-2" aria-label="Quitar variante">
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button type="submit" disabled={saving} className="px-6 py-2.5 bg-shoe-brown text-white rounded-full font-semibold hover:bg-shoe-tan transition disabled:opacity-50">
              {saving ? 'Guardando...' : 'Guardar producto'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 border border-shoe-300 text-shoe-600 rounded-full hover:bg-shoe-50 transition">
              Cancelar
            </button>
          </div>
        </form>
      ) : null}

      {loading ? (
        <p className="py-12 text-center text-sm text-shoe-muted">Cargando…</p>
      ) : (
        <RecordGrid>
          {filtered.length === 0 && <Empty>No hay productos con esa búsqueda.</Empty>}
          {filtered.map(p => (
            <RecordTile
              key={p.id}
              title={p.nombre}
              subtitle={`${p.sku} · ${p.marca?.nombre ?? ''}`}
              badge={
                <span className={`badge ${p.activo ? 'bg-green-50 text-green-800' : 'bg-shoe-100 text-shoe-600'}`}>
                  {p.activo ? 'Activo' : 'Inactivo'}
                </span>
              }
              meta={[
                {
                  label: 'Precio',
                  value: p.precioPromocional
                    ? `${formatPrice(Number(p.precioPromocional))}`
                    : formatPrice(Number(p.precio))
                },
                {
                  label: 'Stock',
                  value: (
                    <span className={p.totalStock === 0 ? 'text-red-700' : p.totalStock && p.totalStock < 5 ? 'text-orange-700' : ''}>
                      {p.totalStock}
                    </span>
                  )
                },
                { label: 'Categoría', value: p.categoria?.nombre ?? '—' },
                { label: 'Marca', value: p.marca?.nombre ?? '—' }
              ]}
              actions={
                <>
                  <button onClick={() => openEdit(p)} className={ghostButton}>Editar</button>
                  <button onClick={() => toggleActive(p.id)} className={ghostButton}>
                    {p.activo ? 'Desactivar' : 'Activar'}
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

export default Products;