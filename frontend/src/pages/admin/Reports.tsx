import { useEffect, useState } from 'react';
import { reportService, orderService } from '../../services';
import { formatPrice, downloadJSON } from '../../utils/helpers';

const Reports = () => {
  const [tab, setTab] = useState('ventas');
  const [ventas, setVentas] = useState<any>(null);
  const [porCategoria, setPorCategoria] = useState<any[]>([]);
  const [porMarca, setPorMarca] = useState<any[]>([]);
  const [inventario, setInventario] = useState<any[]>([]);
  const [masVendidos, setMasVendidos] = useState<any[]>([]);
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [topClients, setTopClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  const loadVentas = async (inicio?: string, fin?: string) => {
    const params: Record<string, unknown> = {};
    if (inicio) params.desde = inicio;
    if (fin) params.hasta = fin;
    const [v, c, m, top] = await Promise.all([
      reportService.ventas(params),
      reportService.ventasPorCategoria(),
      reportService.ventasPorMarca(),
      reportService.topClients()
    ]);
    setVentas(v);
    setPorCategoria(c);
    setPorMarca(m);
    setTopClients(top);
  };

  const loadAll = async (inicio?: string, fin?: string) => {
    setLoading(true);
    try {
      const [inv, mv] = await Promise.all([
        reportService.inventario(),
        reportService.masVendidos({})
      ]);
      setInventario(inv);
      setMasVendidos(mv);
      await loadVentas(inicio, fin);
    } catch (err) {
      console.error('Error cargando reportes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const applyDateFilter = () => {
    loadAll(desde || undefined, hasta || undefined);
  };

  const exportVentas = () => { downloadJSON(ventas, `reporte_ventas_${Date.now()}.json`); };
  const exportInventario = () => { downloadJSON(inventario, `reporte_inventario_${Date.now()}.json`); };
  const exportPedidos = async () => {
    const data = await orderService.getAll({});
    downloadJSON(data.pedidos, `reporte_pedidos_${Date.now()}.json`);
  };

  const tabClass = (t: string) =>
    `px-4 py-2 text-sm font-medium rounded-full transition ${tab === t ? 'bg-shoe-brown text-white' : 'bg-white text-shoe-muted border border-shoe-tan/20 hover:border-shoe-tan'}`;

  const maxCategoria = Math.max(...porCategoria.map(c => Number(c.total)), 1);
  const maxMarca = Math.max(...porMarca.map(m => Number(m.total)), 1);

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h2 className="font-serif text-xl font-bold text-shoe-dark">Reportes</h2>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportVentas} className="px-4 py-2 text-sm border border-shoe-tan text-shoe-brown rounded-full hover:bg-shoe-cream">Exportar ventas</button>
          <button onClick={exportInventario} className="px-4 py-2 text-sm border border-shoe-tan text-shoe-brown rounded-full hover:bg-shoe-cream">Exportar inventario</button>
          <button onClick={exportPedidos} className="px-4 py-2 text-sm border border-shoe-tan text-shoe-brown rounded-full hover:bg-shoe-cream">Exportar pedidos</button>
        </div>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        <button className={tabClass('ventas')} onClick={() => setTab('ventas')}>Ventas</button>
        <button className={tabClass('inventario')} onClick={() => setTab('inventario')}>Inventario</button>
        <button className={tabClass('productos')} onClick={() => setTab('productos')}>Productos</button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-shoe-muted">Cargando...</div>
      ) : tab === 'ventas' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* KPI */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-shoe-tan/15 p-5">
            <div className="flex items-end justify-between flex-wrap gap-4">
              <div>
                <p className="text-sm text-shoe-muted">Rango de fechas</p>
                <div className="flex gap-2 mt-2">
                  <input type="date" value={desde} onChange={e => setDesde(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg" />
                  <input type="date" value={hasta} onChange={e => setHasta(e.target.value)} className="px-3 py-2 text-sm border border-gray-200 rounded-lg" />
                  <button onClick={applyDateFilter} className="px-4 py-2 text-sm bg-shoe-brown text-white rounded-lg hover:bg-shoe-tan">Filtrar</button>
                </div>
              </div>
              <div className="flex gap-8">
                <div>
                  <p className="text-xs text-shoe-muted">Total ventas</p>
                  <p className="text-3xl font-bold text-shoe-brown">{formatPrice(Number(ventas?.totalVentas) || 0)}</p>
                </div>
                <div>
                  <p className="text-xs text-shoe-muted">Pedidos</p>
                  <p className="text-3xl font-bold">{ventas?.totalPedidos || 0}</p>
                </div>
                <div>
                  <p className="text-xs text-shoe-muted">Ticket promedio</p>
                  <p className="text-3xl font-bold text-shoe-gold">{formatPrice(Number(ventas?.ticketPromedio) || 0)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* VENTAS POR CATEGORIA */}
          <div className="bg-white rounded-2xl border border-shoe-tan/15 p-5">
            <h3 className="font-bold mb-4">Ventas por categoría</h3>
            {(porCategoria || []).map(c => (
              <div key={c.categoria} className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span>{c.categoria}</span>
                  <span className="font-semibold">{formatPrice(Number(c.total))}</span>
                </div>
                <div className="h-2 bg-shoe-cream rounded-full">
                  <div className="h-full bg-shoe-tan rounded-full" style={{ width: `${(Number(c.total) / maxCategoria) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* VENTAS POR MARCA */}
          <div className="bg-white rounded-2xl border border-shoe-tan/15 p-5">
            <h3 className="font-bold mb-4">Ventas por marca</h3>
            {(porMarca || []).map(m => (
              <div key={m.marca} className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span>{m.marca}</span>
                  <span className="font-semibold">{formatPrice(Number(m.total))}</span>
                </div>
                <div className="h-2 bg-shoe-cream rounded-full">
                  <div className="h-full bg-shoe-gold rounded-full" style={{ width: `${(Number(m.total) / maxMarca) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* TOP CLIENTES */}
          <div className="bg-white rounded-2xl border border-shoe-tan/15 p-5">
            <h3 className="font-bold mb-4">Top clientes</h3>
            {topClients.map((c, i) => (
              <div key={c.id} className="flex items-center justify-between mb-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-shoe-cream flex items-center justify-center text-xs font-bold text-shoe-brown">
                    {i + 1}
                  </span>
                  <span>{c.nombre} {c.apellido}</span>
                </div>
                <span className="font-semibold">{formatPrice(Number(c.total_gastado) || 0)}</span>
              </div>
            ))}
          </div>
        </div>
      ) : tab === 'inventario' ? (
        <div className="bg-white rounded-2xl border border-shoe-tan/15 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-shoe-muted bg-shoe-cream/60">
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">Marca</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Mínimo</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {inventario.map(p => (
                <tr key={p.id} className="border-b border-gray-100 hover:bg-shoe-cream/30">
                  <td className="px-4 py-3 font-medium">{p.nombre} <span className="text-xs text-shoe-muted">({p.sku})</span></td>
                  <td className="px-4 py-3">{p.categoria}</td>
                  <td className="px-4 py-3">{p.marca}</td>
                  <td className="px-4 py-3 font-bold">{p.stock_total}</td>
                  <td className="px-4 py-3 text-shoe-muted">{p.stock_minimo}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                      p.estado === 'agotado' ? 'bg-red-100 text-red-700'
                      : p.estado === 'stock_bajo' ? 'bg-orange-100 text-orange-700'
                      : 'bg-green-100 text-green-700'
                    }`}>
                      {p.estado === 'stock_bajo' ? 'Stock bajo' : p.estado === 'agotado' ? 'Agotado' : 'Disponible'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-shoe-tan/15 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-shoe-muted bg-shoe-cream/60">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3">Marca</th>
                <th className="px-4 py-3">Unidades</th>
                <th className="px-4 py-3">Ingreso</th>
              </tr>
            </thead>
            <tbody>
              {masVendidos.map((p, i) => (
                <tr key={p.id} className="border-b border-gray-100 hover:bg-shoe-cream/30">
                  <td className="px-4 py-3">{i + 1}</td>
                  <td className="px-4 py-3 font-medium">{p.nombre}</td>
                  <td className="px-4 py-3">{p.marca}</td>
                  <td className="px-4 py-3 font-bold">{p.unidades_vendidas}</td>
                  <td className="px-4 py-3 font-semibold text-shoe-brown">{formatPrice(Number(p.ingreso))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Reports;