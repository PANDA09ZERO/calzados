import { useEffect, useState } from 'react';
import { inventoryService } from '../../services';
import { InventoryMovement, ProductVariant } from '../../types';
import { formatDateTime } from '../../utils/helpers';

const Inventory = () => {
  const [stock, setStock] = useState<any[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'stock' | 'movimientos' | 'alertas'>('stock');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [showMovement, setShowMovement] = useState(false);
  const [movementForm, setMovementForm] = useState({ varianteId: '', tipo: 'entrada', cantidad: 1, motivo: '' });

  const loadStock = async () => {
    const data = await inventoryService.getStock({ estado: filtroEstado || undefined });
    setStock(data);
  };

  const loadMovements = async () => {
    const data = await inventoryService.getMovements({});
    setMovements(data);
  };

  const loadAlerts = async () => {
    const data = await inventoryService.getAlerts();
    setAlerts(data);
  };

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      try {
        await Promise.all([loadStock(), loadMovements(), loadAlerts()]);
      } catch (err) {
        console.error('Error cargando inventario:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, []);

  useEffect(() => {
    if (tab === 'stock') loadStock();
  }, [filtroEstado, tab]);

  const submitMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await inventoryService.registerMovement({
        varianteId: parseInt(movementForm.varianteId),
        tipo: movementForm.tipo,
        cantidad: parseInt(String(movementForm.cantidad)),
        motivo: movementForm.motivo || undefined
      });
      setShowMovement(false);
      setMovementForm({ varianteId: '', tipo: 'entrada', cantidad: 1, motivo: '' });
      await Promise.all([loadStock(), loadMovements(), loadAlerts()]);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Error al registrar movimiento.');
    }
  };

  const tabClass = (t: string) =>
    `px-4 py-2 text-sm font-medium rounded-full transition ${tab === t ? 'bg-shoe-brown text-white' : 'bg-white text-shoe-muted border border-shoe-tan/20 hover:border-shoe-tan'}`;

  const estadoBadge = (estado: string) => {
    const map: Record<string, string> = {
      'disponible': 'bg-green-100 text-green-700',
      'stock_bajo': 'bg-orange-100 text-orange-700',
      'agotado': 'bg-red-100 text-red-700'
    };
    return `px-2.5 py-1 text-xs font-semibold rounded-full ${map[estado] || 'bg-shoe-100'}`;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h2 className="font-serif text-xl font-bold text-shoe-dark">Gestión de Inventario</h2>
        <button onClick={() => setShowMovement(true)} className="px-5 py-2 bg-shoe-brown text-white rounded-full text-sm font-semibold hover:bg-shoe-tan transition">
          + Registrar movimiento
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        <button className={tabClass('stock')} onClick={() => setTab('stock')}>Stock actual</button>
        <button className={tabClass('movimientos')} onClick={() => setTab('movimientos')}>Movimientos</button>
        <button className={tabClass('alertas')} onClick={() => setTab('alertas')}>
          Alertas {alerts.length > 0 && `(${alerts.length})`}
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-shoe-muted">Cargando...</div>
      ) : tab === 'stock' ? (
        <div className="bg-white rounded-2xl border border-shoe-tan/15 overflow-x-auto">
          <div className="p-4 flex">
            <select value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)} className="px-3 py-2 text-sm border border-shoe-200 rounded-lg">
              <option value="">Todos los estados</option>
              <option value="disponible">Disponible</option>
              <option value="stock_bajo">Stock bajo</option>
              <option value="agotado">Agotado</option>
            </select>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-shoe-muted bg-shoe-cream/60">
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">Marca</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Mínimo</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {stock.map(p => (
                <tr key={p.id} className="border-b border-shoe-100 hover:bg-shoe-cream/30">
                  <td className="px-4 py-3 font-medium">{p.nombre}</td>
                  <td className="px-4 py-3 text-shoe-muted">{p.sku}</td>
                  <td className="px-4 py-3">{p.categoria?.nombre}</td>
                  <td className="px-4 py-3">{p.marca?.nombre}</td>
                  <td className="px-4 py-3 font-bold">{p.totalStock}</td>
                  <td className="px-4 py-3 text-shoe-muted">{p.stockMinimo}</td>
                  <td className="px-4 py-3">
                    <span className={estadoBadge(p.estadoStock)}>
                      {p.estadoStock === 'stock_bajo' ? 'Stock bajo' : p.estadoStock === 'agotado' ? 'Agotado' : 'Disponible'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === 'movimientos' ? (
        <div className="bg-white rounded-2xl border border-shoe-tan/15 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-shoe-muted bg-shoe-cream/60">
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3">Talla/Color</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Cantidad</th>
                <th className="px-4 py-3">Motivo</th>
                <th className="px-4 py-3">Usuario</th>
              </tr>
            </thead>
            <tbody>
              {movements.map(m => (
                <tr key={m.id} className="border-b border-shoe-100 hover:bg-shoe-cream/30">
                  <td className="px-4 py-3 text-shoe-muted">{formatDateTime(m.fecha)}</td>
                  <td className="px-4 py-3">{m.variante?.producto?.nombre || '-'}</td>
                  <td className="px-4 py-3">{m.variante?.talla}/{m.variante?.color}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                      m.tipo === 'entrada' ? 'bg-green-100 text-green-700'
                      : m.tipo === 'salida' ? 'bg-red-100 text-red-700'
                      : 'bg-shoe-100 text-shoe-brown'
                    }`}>
                      {m.tipo}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold">{m.tipo === 'ajuste' ? m.cantidad : `${m.tipo === 'entrada' ? '+' : '−'}${m.cantidad}`}</td>
                  <td className="px-4 py-3 text-shoe-muted">{m.motivo || '-'}</td>
                  <td className="px-4 py-3">{m.usuario?.nombre} {m.usuario?.apellido}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.length === 0 ? (
            <p className="text-center text-shoe-muted py-10">No hay alertas de stock.</p>
          ) : alerts.map((a, i) => (
            <div key={i} className={`bg-white rounded-2xl border p-4 mb-3 ${a.estado === 'agotado' ? 'border-red-200' : 'border-orange-200'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{a.nombre}</p>
                  <p className="text-sm text-shoe-muted">
                    {a.sku} · Talla {a.talla} · {a.color}
                  </p>
                </div>
                <div className="text-right">
                  <span className={estadoBadge(a.estado)}>
                    {a.estado === 'agotado' ? 'Agotado' : `Stock: ${a.stock}`}
                  </span>
                  {a.estado === 'stock_bajo' && (
                    <p className="text-xs text-shoe-muted mt-1">Mínimo: {a.stockMinimo}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL MOVIMIENTO */}
      {showMovement && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowMovement(false)}>
          <form className="bg-white rounded-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()} onSubmit={submitMovement}>
            <h3 className="font-bold text-lg mb-4">Registrar movimiento</h3>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-shoe-700">Variante ID *</label>
                <input
                  type="number"
                  required
                  value={movementForm.varianteId}
                  onChange={e => setMovementForm({ ...movementForm, varianteId: e.target.value })}
                  placeholder="ID de la variante (ver stock)"
                  className="mt-1 w-full px-3 py-2 text-sm border border-shoe-200 rounded-lg"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-shoe-700">Tipo</label>
                <select
                  value={movementForm.tipo}
                  onChange={e => setMovementForm({ ...movementForm, tipo: e.target.value })}
                  className="mt-1 w-full px-3 py-2 text-sm border border-shoe-200 rounded-lg"
                >
                  <option value="entrada">Entrada</option>
                  <option value="salida">Salida</option>
                  <option value="ajuste">Ajuste</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-shoe-700">
                  Cantidad {movementForm.tipo === 'ajuste' ? '(nuevo stock)' : ''} *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={movementForm.cantidad}
                  onChange={e => setMovementForm({ ...movementForm, cantidad: parseInt(e.target.value) || 0 })}
                  className="mt-1 w-full px-3 py-2 text-sm border border-shoe-200 rounded-lg"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-shoe-700">Motivo</label>
                <input
                  value={movementForm.motivo}
                  onChange={e => setMovementForm({ ...movementForm, motivo: e.target.value })}
                  placeholder="Ej: reposición, venta, ajuste de inventario"
                  className="mt-1 w-full px-3 py-2 text-sm border border-shoe-200 rounded-lg"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-3">
              <button type="submit" className="px-5 py-2.5 bg-shoe-brown text-white rounded-full text-sm font-semibold hover:bg-shoe-tan transition flex-1">
                Registrar
              </button>
              <button type="button" onClick={() => setShowMovement(false)} className="px-5 py-2.5 border border-shoe-300 text-shoe-600 rounded-full hover:bg-shoe-50">
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Inventory;