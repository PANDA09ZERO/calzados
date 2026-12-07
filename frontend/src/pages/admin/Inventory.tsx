import { useEffect, useState } from 'react';
import { inventoryService } from '../../services';
import { InventoryMovement, ProductVariant } from '../../types';
import { formatDateTime } from '../../utils/helpers';
import { PageHeader, RecordGrid, RecordTile, Empty, primaryButton } from '../../components/admin/bento';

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
      <PageHeader
        title="Inventario"
        subtitle="Stock, movimientos y alertas"
        actions={<button onClick={() => setShowMovement(true)} className={primaryButton}>+ Registrar movimiento</button>}
      />

      <div className="flex gap-2 mb-5 overflow-x-auto no-scrollbar">
        <button className={tabClass('stock')} onClick={() => setTab('stock')}>Stock actual</button>
        <button className={tabClass('movimientos')} onClick={() => setTab('movimientos')}>Movimientos</button>
        <button className={tabClass('alertas')} onClick={() => setTab('alertas')}>
          Alertas {alerts.length > 0 && `(${alerts.length})`}
        </button>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-shoe-muted">Cargando…</p>
      ) : tab === 'stock' ? (
        <>
          <div className="mb-4">
            <select value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)} className="px-4 py-2 text-sm bg-white border border-shoe-200 rounded-full focus:outline-none">
              <option value="">Todos los estados</option>
              <option value="disponible">Disponible</option>
              <option value="stock_bajo">Stock bajo</option>
              <option value="agotado">Agotado</option>
            </select>
          </div>
          <RecordGrid>
            {stock.length === 0 && <Empty>No hay productos en este estado.</Empty>}
            {stock.map(p => (
              <RecordTile
                key={p.id}
                title={p.nombre}
                subtitle={`${p.sku} · ${p.marca?.nombre ?? ''}`}
                badge={<span className={estadoBadge(p.estadoStock)}>
                  {p.estadoStock === 'stock_bajo' ? 'Stock bajo' : p.estadoStock === 'agotado' ? 'Agotado' : 'Disponible'}
                </span>}
                meta={[
                  { label: 'Stock', value: p.totalStock },
                  { label: 'Mínimo', value: p.stockMinimo },
                  { label: 'Categoría', value: p.categoria?.nombre ?? '—' }
                ]}
              />
            ))}
          </RecordGrid>
        </>
      ) : tab === 'movimientos' ? (
        <RecordGrid>
          {movements.length === 0 && <Empty>Todavía no hay movimientos.</Empty>}
          {movements.map(m => (
            <RecordTile
              key={m.id}
              title={m.variante?.producto?.nombre || '—'}
              subtitle={`${m.variante?.talla}/${m.variante?.color} · ${formatDateTime(m.fecha)}`}
              badge={<span className={`badge ${
                m.tipo === 'entrada' ? 'bg-green-50 text-green-800'
                : m.tipo === 'salida' ? 'bg-red-50 text-red-800'
                : 'bg-shoe-cream text-shoe-800'
              }`}>{m.tipo}</span>}
              meta={[
                { label: 'Cantidad', value: m.tipo === 'ajuste' ? m.cantidad : `${m.tipo === 'entrada' ? '+' : '−'}${m.cantidad}` },
                { label: 'Usuario', value: m.usuario ? `${m.usuario.nombre} ${m.usuario.apellido}` : '—' },
                { label: 'Motivo', value: m.motivo || '—' }
              ]}
            />
          ))}
        </RecordGrid>
      ) : (
        <RecordGrid>
          {alerts.length === 0 && <Empty>No hay alertas de stock.</Empty>}
          {alerts.map((a, i) => (
            <RecordTile
              key={i}
              title={a.nombre}
              subtitle={`${a.sku} · Talla ${a.talla} · ${a.color}`}
              badge={<span className={estadoBadge(a.estado)}>
                {a.estado === 'agotado' ? 'Agotado' : `Stock: ${a.stock}`}
              </span>}
              meta={a.estado === 'stock_bajo' ? [{ label: 'Mínimo', value: a.stockMinimo }] : []}
            />
          ))}
        </RecordGrid>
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