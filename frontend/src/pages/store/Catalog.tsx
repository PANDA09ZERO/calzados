import { useEffect, useState } from 'react';
import { productService } from '../../services';
import { Product, Category, Brand } from '../../types';
import ProductCard from '../../components/store/ProductCard';
import { useCategories, useBrands } from '../../hooks/useCatalog';
import { SlidersHorizontal, Search, ChevronLeft, ChevronRight } from '../../components/common/icons';

const Catalog = () => {
  const [productos, setProductos] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showFiltros, setShowFiltros] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [limite] = useState(9);
  const [filtros, setFiltros] = useState({
    busqueda: '',
    categoria: '',
    marca: '',
    talla: '',
    color: '',
    precioTipo: '',
    disponibilidad: ''
  });
  const [precios] = useState([
    { label: 'Hasta S/ 150', value: '150', min: 0, max: 150 },
    { label: 'S/ 150 - S/ 300', value: '150-300', min: 150, max: 300 },
    { label: 'S/ 300 - S/ 500', value: '300-500', min: 300, max: 500 },
    { label: 'Más de S/ 500', value: '500+', min: 500, max: null }
  ]);
  const [tallas] = useState(['36', '37', '38', '39', '40', '41', '42', '43', '44']);

  const { categories } = useCategories();
  const { brands } = useBrands();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params: Record<string, unknown> = { pagina, limite };
        if (filtros.busqueda) params.busqueda = filtros.busqueda;
        if (filtros.categoria) params.categoria = filtros.categoria;
        if (filtros.marca) params.marca = filtros.marca;
        if (filtros.talla) params.talla = filtros.talla;
        if (filtros.color) params.color = filtros.color;
        if (filtros.disponibilidad) params.disponibilidad = filtros.disponibilidad;

        if (filtros.precioTipo) {
          const rango = precios.find(p => p.value === filtros.precioTipo);
          if (rango) {
            params.precioMin = rango.min;
            if (rango.max) params.precioMax = rango.max;
          }
        }

        const data = await productService.getAll(params);
        setProductos(data.productos || []);
        setTotal(data.total || 0);
      } catch (error) {
        console.error('Error cargando catálogo:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [pagina, filtros, limite]);

  const handleFilter = (key: string, value: string) => {
    setPagina(1);
    setFiltros(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setPagina(1);
    setFiltros({
      busqueda: '',
      categoria: '',
      marca: '',
      talla: '',
      color: '',
      precioTipo: '',
      disponibilidad: ''
    });
  };

  const totalPaginas = Math.max(1, Math.ceil(total / limite));
  const filtrosActivos = Object.values(filtros).filter(Boolean).length;

  const selectClass = "input mt-1.5 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2364748b%22%20stroke-width%3D%223%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_0.9rem_center] pr-10 cursor-pointer";

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 animate-fade-in">
      <div className="text-center mb-10">
        <p className="text-xs font-bold tracking-[0.25em] uppercase text-shoe-tan">Explora nuestra colección</p>
        <h1 className="mt-2 font-serif text-3xl md:text-5xl font-bold text-shoe-900">Catálogo de Calzado</h1>
        <p className="mt-3 text-shoe-muted flex items-center justify-center gap-2 flex-wrap">
          {total} productos disponibles
          {filtrosActivos > 0 && (
            <span className="badge bg-shoe-brown text-white">
              {filtrosActivos} filtro{filtrosActivos > 1 ? 's' : ''} activo{filtrosActivos > 1 ? 's' : ''}
            </span>
          )}
        </p>
      </div>

      <button
        onClick={() => setShowFiltros(v => !v)}
        className="lg:hidden btn-outline w-full mb-5 text-sm"
      >
        <SlidersHorizontal size={16} /> {showFiltros ? 'Ocultar filtros' : 'Filtrar y ordenar'}
        {filtrosActivos > 0 && <span className="badge bg-shoe-brown text-white">{filtrosActivos}</span>}
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* FILTROS */}
        <aside className={`lg:col-span-1 ${showFiltros ? 'block' : 'hidden'} lg:block`}>
          <div className="card p-6 sticky top-28">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-shoe-900 flex items-center gap-2">
                <SlidersHorizontal size={17} className="text-shoe-brown" /> Filtros
              </h3>
              {filtrosActivos > 0 && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-shoe-brown font-semibold hover:underline"
                >
                  Limpiar todo
                </button>
              )}
            </div>

            <div className="space-y-5">
              <div>
                <label className="label">Buscar</label>
                <input
                  type="text"
                  value={filtros.busqueda}
                  onChange={e => handleFilter('busqueda', e.target.value)}
                  placeholder="Nombre, código, modelo..."
                  className="input"
                />
              </div>

              <div>
                <label className="label">Categoría</label>
                <select
                  value={filtros.categoria}
                  onChange={e => handleFilter('categoria', e.target.value)}
                  className={selectClass}
                >
                  <option value="">Todas</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Marca</label>
                <select
                  value={filtros.marca}
                  onChange={e => handleFilter('marca', e.target.value)}
                  className={selectClass}
                >
                  <option value="">Todas</option>
                  {brands.map(b => (
                    <option key={b.id} value={b.id}>{b.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Talla</label>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {tallas.map(t => (
                    <button
                      key={t}
                      onClick={() => handleFilter('talla', filtros.talla === t ? '' : t)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition ${
                        filtros.talla === t
                          ? 'bg-shoe-brown text-white border-shoe-brown shadow-md scale-105'
                          : 'bg-white border-shoe-200 text-shoe-muted hover:border-shoe-tan'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Precio</label>
                <select
                  value={filtros.precioTipo}
                  onChange={e => handleFilter('precioTipo', e.target.value)}
                  className={selectClass}
                >
                  <option value="">Todos</option>
                  {precios.map(p => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Disponibilidad</label>
                <select
                  value={filtros.disponibilidad}
                  onChange={e => handleFilter('disponibilidad', e.target.value)}
                  className={selectClass}
                >
                  <option value="">Todos</option>
                  <option value="disponible">Disponible</option>
                  <option value="agotado">Agotado</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        {/* PRODUCTOS */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="tile h-80 animate-pulse bg-shoe-100/60" />
              ))}
            </div>
          ) : productos.length === 0 ? (
            <div className="card py-20 text-center">
              <Search size={44} className="mx-auto text-shoe-300" />
              <p className="mt-4 text-shoe-muted font-medium">No se encontraron productos con esos filtros.</p>
              <button onClick={clearFilters} className="btn-primary mt-6 text-sm">
                Limpiar filtros
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {productos.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPaginas > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-10">
                  <button
                    onClick={() => setPagina(p => Math.max(1, p - 1))}
                    disabled={pagina === 1}
                    className="btn-outline text-sm px-4 py-2 disabled:opacity-40 inline-flex items-center gap-1.5"
                  >
                    <ChevronLeft size={15} /> Anterior
                  </button>
                  <div className="flex items-center gap-1.5">
                    {[...Array(totalPaginas)].map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setPagina(i + 1)}
                        className={`w-9 h-9 text-sm font-semibold rounded-full transition ${
                          pagina === i + 1
                            ? 'bg-shoe-brown text-white shadow-md'
                            : 'bg-white border border-shoe-200 text-shoe-muted hover:border-shoe-tan'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))}
                    disabled={pagina === totalPaginas}
                    className="btn-outline text-sm px-4 py-2 disabled:opacity-40 inline-flex items-center gap-1.5"
                  >
                    Siguiente <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Catalog;