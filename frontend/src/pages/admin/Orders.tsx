import { useEffect, useState } from 'react';
import { orderService } from '../../services';
import { Order } from '../../types';
import { formatDateTime, orderStateLabels, orderStateColors, formatPrice } from '../../utils/helpers';
import { X, StickyNote } from '../../components/common/icons';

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
    const link = orderService.getWhatsAppLink(order.id).then((res: any) => {
      window.open(res.link, '_blank');
    });
  };

  const inputClass = "px-4 py-2 text-sm border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-shoe-tan";

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h2 className="font-serif text-xl font-bold text-shoe-dark">Gestión de Pedidos</h2>
        <div className="flex gap-3">
          <input
            type="text"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            placeholder="Código o cliente..."
            className={inputClass}
          />
          <select value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)} className={inputClass}>
            {estadoOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-shoe-muted">Cargando...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-shoe-tan/15 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-shoe-muted bg-shoe-cream/60">
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id} className="border-b border-gray-100 hover:bg-shoe-cream/30">
                  <td className="px-4 py-3 font-medium">{o.codigo}</td>
                  <td className="px-4 py-3">
                    {o.cliente?.nombre} {o.cliente?.apellido}
                  </td>
                  <td className="px-4 py-3 text-shoe-muted">{formatDateTime(o.fecha)}</td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(Number(o.total))}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${orderStateColors[o.estado]}`}>
                      {orderStateLabels[o.estado]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={() => setSelected(o)} className="text-shoe-brown hover:underline mr-3">Ver</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL DETALLE */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-lg">{selected.codigo}</h3>
                <p className="text-sm text-shoe-muted">{formatDateTime(selected.fecha)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-700 p-1" aria-label="Cerrar">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-shoe-cream rounded-xl p-3">
                <p className="text-xs text-shoe-muted">Cliente</p>
                <p className="font-medium">{selected.cliente?.nombre} {selected.cliente?.apellido}</p>
                <p className="text-xs">{selected.cliente?.email} · {selected.cliente?.telefono || '-'}</p>
              </div>
              <div className="bg-shoe-cream rounded-xl p-3">
                <p className="text-xs text-shoe-muted">Estado</p>
                <select
                  value={selected.estado}
                  onChange={e => updateStatus(selected.id, e.target.value)}
                  className="mt-1 w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5"
                >
                  {estadoOptions.filter(o => o.value).map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-4">
              <h4 className="font-semibold mb-2">Productos</h4>
              <div className="space-y-2">
                {(selected.items || []).map(item => (
                  <div key={item.id} className="flex justify-between text-sm border-b border-gray-100 pb-2">
                    <span>
                      {item.producto?.nombre}
                      <span className="text-shoe-muted"> ({item.variante?.talla}/{item.variante?.color}) × {item.cantidad}</span>
                    </span>
                    <span>{formatPrice(Number(item.subtotal))}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-shoe-cream rounded-xl p-4 text-sm">
              <div className="flex justify-between text-shoe-muted">
                <span>Subtotal</span>
                <span>{formatPrice(Number(selected.subtotal))}</span>
              </div>
              {Number(selected.descuento) > 0 && (
                <div className="flex justify-between text-green-600 mt-1">
                  <span>Descuento</span>
                  <span>− {formatPrice(Number(selected.descuento))}</span>
                </div>
              )}
              <div className="flex justify-between font-bold mt-2 pt-2 border-t border-shoe-tan/20">
                <span>Total</span>
                <span>{formatPrice(Number(selected.total))}</span>
              </div>
            </div>

            {selected.observaciones && (
              <p className="mt-3 text-sm text-shoe-muted flex items-center gap-1.5">
              <StickyNote size={14} /> {selected.observaciones}
            </p>
            )}

            <div className="mt-5 flex gap-3">
              <button onClick={() => handleWhatsApp(selected)} className="px-5 py-2 bg-[#25D366] text-white rounded-full text-sm font-semibold hover:opacity-90 transition">
                Enviar por WhatsApp
              </button>
              {selected.estado !== 'cancelado' && (
                <button onClick={() => cancelOrder(selected.id)} className="px-5 py-2 border border-red-300 text-red-600 rounded-full text-sm font-semibold hover:bg-red-50 transition">
                  Cancelar pedido
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;