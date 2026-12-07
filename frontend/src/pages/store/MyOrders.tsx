import { useEffect, useState } from 'react';
import { orderService } from '../../services';
import { Order } from '../../types';
import { Link } from 'react-router-dom';
import { formatDateTime, orderStateLabels, orderStateColors, buildWhatsAppLink } from '../../utils/helpers';
import { Package, Sneaker, WhatsApp } from '../../components/common/icons';

const MyOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await orderService.getMine();
        setOrders(data);
      } catch (error) {
        console.error('Error cargando pedidos:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleWhatsApp = (order: Order) => {
    const itemsText = (order.items || [])
      .map(i => `- ${i.producto?.nombre || ''} (${i.variante?.talla || ''}/${i.variante?.color || ''}): ${i.cantidad} x S/ ${i.precioUnitario}`)
      .join('%0A');
    const msg = `¡Hola! Quiero confirmar mi pedido ${order.codigo}.%0A%0A${itemsText}%0A%0ATotal: S/ ${order.total}`;
    window.open(buildWhatsAppLink(msg), '_blank');
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-3">
        <div className="h-9 w-56 rounded-xl animate-pulse bg-shoe-100" />
        {[...Array(2)].map((_, i) => (
          <div key={i} className="h-40 rounded-3xl animate-pulse bg-shoe-100" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 pt-4 md:pt-10 pb-10">
      <h1 className="font-serif text-3xl md:text-4xl text-shoe-900">Mis pedidos</h1>

      {orders.length === 0 ? (
        <div className="mt-8 bg-white rounded-3xl border border-shoe-200 py-16 px-6 text-center">
          <Package size={44} className="mx-auto text-shoe-300" />
          <p className="mt-4 text-shoe-700">Todavía no tienes pedidos.</p>
          <Link to="/catalogo" className="btn-primary mt-6">Ver catálogo</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map(order => (
            <article key={order.id} className="bg-white rounded-3xl border border-shoe-200 p-5 md:p-6">
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-shoe-900">Pedido {order.codigo}</p>
                  <p className="text-sm text-shoe-muted mt-0.5">{formatDateTime(order.fecha)}</p>
                </div>
                <span className={`badge px-3 py-1 ${orderStateColors[order.estado] || 'bg-shoe-100 text-shoe-700'}`}>
                  {orderStateLabels[order.estado] || order.estado}
                </span>
              </header>

              <ul className="mt-5 divide-y divide-shoe-100">
                {(order.items || []).map(item => (
                  <li key={item.id} className="py-3 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-shoe-100 flex items-center justify-center overflow-hidden shrink-0">
                      {item.producto?.imagenPrincipal ? (
                        <img src={item.producto.imagenPrincipal} alt={item.producto.nombre} className="w-full h-full object-cover" />
                      ) : (
                        <Sneaker size={22} className="text-shoe-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-shoe-900 truncate">{item.producto?.nombre}</p>
                      <p className="text-xs text-shoe-muted">
                        {[item.variante?.talla && `Talla ${item.variante.talla}`, item.variante?.color, `${item.cantidad} ${item.cantidad === 1 ? 'unidad' : 'unidades'}`]
                          .filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-shoe-900">S/ {item.subtotal}</p>
                  </li>
                ))}
              </ul>

              <footer className="mt-4 pt-4 border-t border-shoe-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-shoe-700">Total <span className="font-semibold text-shoe-900">S/ {order.total}</span></p>
                  {order.observaciones && <p className="text-xs text-shoe-muted mt-1">Nota: {order.observaciones}</p>}
                </div>
                <button onClick={() => handleWhatsApp(order)} className="btn-whatsapp text-sm px-4 py-2.5">
                  <WhatsApp size={15} /> Confirmar por WhatsApp
                </button>
              </footer>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
