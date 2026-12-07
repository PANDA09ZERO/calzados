import { useEffect, useState } from 'react';
import { orderService } from '../../services';
import { Order } from '../../types';
import { formatDateTime, orderStateLabels, orderStateColors, formatPrice } from '../../utils/helpers';
import { X, StickyNote } from '../../components/common/icons';
import { PageHeader, StatGrid, StatTile, RecordGrid, RecordTile, Empty, searchInput, ghostButton, primaryButton } from '../../components/admin/bento';

const estadoOptions = [
  { value: '', label: 'Todos' },
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'preparando', label: 'Preparando' },
  { value: 'listo_entrega', label: 'Listo para entrega' },
  { value: 'entregado', label: 'Entregado' },
  { value: 'cancelado', label: 'Cancelado' }
];

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [selected, setSelected] = useState<Order | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { limite: 50 };
      if (filtroEstado) params.estado = filtroEstado;
      if (busqueda) params.busqueda = busqueda;
      const data = await orderService.getAll(params);
      setOrders(data.pedidos || []);
    } catch (err) {
      console.error('Error cargando pedidos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filtroEstado, busqueda]);

  const updateStatus = async (id: number, estado: string) => {
    await orderService.updateStatus(id, estado);
    if (selected && selected.id === id) {
      setSelected({ ...selected, estado } as Order);
    }
    await load();
  };

  const cancelOrder = async (id: number) => {
    if (!confirm('¿Cancelar el pedido? El stock será restaurado.')) return;
    await orderService.cancel(id);
    setSelected(null);
    await load();
  };

  const handleWhatsApp = (order: Order) => {
    orderService.getWhatsAppLink(order.id).then((res: any) => {
      window.open(res.link, '_blank');
    });
  };

  const porEstado = (estado: string) => orders.filter(o => o.estado === estado).length;

  return (
    <div>
      <PageHeader
        title="Pedidos"
        subtitle={`${orders.length} en esta lista`}
        actions={
          <>
            <input
              type="text"
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              placeholder="Código o cliente"
              className={searchInput}
            />
            <select
              value={filtroEstado}
              onChange={e => setFiltroEstado(e.target.value)}
              className="px-4 py-2 text-sm bg-white border border-shoe-200 rounded-full focus:outline-none"
              aria-label="Filtrar por estado"
            >
              {estadoOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </>
        }
      />

      <StatGrid>
        <StatTile label="Pendientes" value={porEstado('pendiente')} dark />
        <StatTile label="Preparando" value={porEstado('preparando')} />
        <StatTile label="Listos para entrega" value={porEstado('listo_entrega')} />
        <StatTile label="Entregados" value={porEstado('entregado')} />
      </StatGrid>

      {loading ? (
        <p className="py-12 text-center text-sm text-shoe-muted">Cargando…</p>
      ) : (
        <RecordGrid>
          {orders.length === 0 && <Empty>No hay pedidos con estos filtros.</Empty>}
          {orders.map(o => (
            <RecordTile
              key={o.id}
              title={o.codigo}
              subtitle={`${o.cliente?.nombre ?? ''} ${o.cliente?.apellido ?? ''}`.trim() || 'Cliente sin nombre'}
              badge={
                <span className={`badge ${orderStateColors[o.estado] || 'bg-shoe-100 text-shoe-700'}`}>
                  {orderStateLabels[o.estado] || o.estado}
                </span>
              }
              meta={[
                { label: 'Fecha', value: formatDateTime(o.fecha) },
                { label: 'Total', value: formatPrice(Number(o.total)) }
              ]}
              actions={
                <button onClick={() => setSelected(o)} className={ghostButton}>Ver detalle</button>
              }
            />
          ))}
        </RecordGrid>
      )}

      {/* Detalle del pedido */}
      {selected && (
        <div className="fixed inset-0 bg-shoe-dark/40 flex items-end md:items-center justify-center z-50 p-0 md:p-4" onClick={() => setSelected(null)}>
          <div
            className="bg-white rounded-t-3xl md:rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-7 border border-shoe-200"
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <h3 className="font-serif text-xl text-shoe-900">{selected.codigo}</h3>
                <p className="text-sm text-shoe-muted">{formatDateTime(selected.fecha)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-shoe-500 hover:text-shoe-900 p-1" aria-label="Cerrar">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              <div className="bg-shoe-50 rounded-2xl p-4 border border-shoe-200">
                <p className="text-xs text-shoe-muted">Cliente</p>
                <p className="font-medium text-shoe-900">{selected.cliente?.nombre} {selected.cliente?.apellido}</p>
                <p className="text-xs text-shoe-700">{selected.cliente?.email} · {selected.cliente?.telefono || '—'}</p>
              </div>
              <div className="bg-shoe-50 rounded-2xl p-4 border border-shoe-200">
                <label htmlFor="estado-pedido" className="text-xs text-shoe-muted">Estado</label>
                <select
                  id="estado-pedido"
                  value={selected.estado}
                  onChange={e => updateStatus(selected.id, e.target.value)}
                  className="mt-1 w-full text-sm bg-white border border-shoe-200 rounded-xl px-3 py-2"
                >
                  {estadoOptions.filter(o => o.value).map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <h4 className="font-medium text-shoe-900 mb-2">Productos</h4>
            <ul className="divide-y divide-shoe-100 mb-4">
              {(selected.items || []).map(item => (
                <li key={item.id} className="flex justify-between gap-3 py-2.5 text-sm">
                  <span className="text-shoe-900">
                    {item.producto?.nombre}
                    <span className="text-shoe-muted"> · {item.variante?.talla}/{item.variante?.color} × {item.cantidad}</span>
                  </span>
                  <span className="font-medium">{formatPrice(Number(item.subtotal))}</span>
                </li>
              ))}
            </ul>

            <div className="bg-shoe-50 rounded-2xl p-4 border border-shoe-200 text-sm space-y-1.5">
              <div className="flex justify-between text-shoe-700">
                <span>Subtotal</span>
                <span>{formatPrice(Number(selected.subtotal))}</span>
              </div>
              {Number(selected.descuento) > 0 && (
                <div className="flex justify-between text-green-800">
                  <span>Descuento</span>
                  <span>− {formatPrice(Number(selected.descuento))}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-shoe-900 pt-2 border-t border-shoe-200">
                <span>Total</span>
                <span>{formatPrice(Number(selected.total))}</span>
              </div>
            </div>

            {selected.observaciones && (
              <p className="mt-4 text-sm text-shoe-700 flex items-start gap-1.5">
                <StickyNote size={14} className="mt-0.5 shrink-0" /> {selected.observaciones}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
              <button onClick={() => handleWhatsApp(selected)} className={primaryButton}>Enviar por WhatsApp</button>
              {selected.estado !== 'cancelado' && (
                <button onClick={() => cancelOrder(selected.id)} className={ghostButton}>Cancelar pedido</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
