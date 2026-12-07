import { useEffect, useState } from 'react';
import { orderService } from '../../services';
import { Order } from '../../types';
import { Link } from 'react-router-dom';
import { formatDateTime, orderStateLabels, orderStateColors, buildWhatsAppLink } from '../../utils/helpers';
import { Package, Sneaker, StickyNote, WhatsApp } from '../../components/common/icons';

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
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="h-9 w-56 rounded-xl animate-pulse bg-shoe-100" />
        <div className="mt-6 space-y-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="tile h-40 animate-pulse bg-shoe-100/60" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 animate-fade-in">
      <div>
        <p className="text-xs font-bold tracking-[0.25em] uppercase text-shoe-tan">Tu historial</p>
        <h1 className="mt-1 font-serif text-3xl md:text-4xl font-bold text-shoe-900">Mis Pedidos</h1>
      </div>

      {orders.length === 0 ? (
        <div className="card mt-8 py-16 text-center">
          <Package size={56} className="mx-auto text-shoe-200" />
          <p className="mt-4 text-shoe-muted">Aún no tienes pedidos.</p>
          <Link to="/catalogo" className="btn-primary mt-6">
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {orders.map(order => (
            <div key={order.id} className="card p-6 hover:-translate-y-0.5 animate-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-2xl bg-shoe-cream flex items-center justify-center text-shoe-brown">
                    <Package size={20} />
                  </span>
                  <div>
                    <p className="font-bold text-shoe-900">{order.codigo}</p>
                    <p className="text-xs text-shoe-muted">{formatDateTime(order.fecha)}</p>
                  </div>
                </div>
                <span className={`badge px-4 ${orderStateColors[order.estado] || 'bg-gray-100 text-gray-700'}`}>
                  {orderStateLabels[order.estado] || order.estado}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
                {(order.items || []).map(item => (
                  <div key={item.id} className="flex items-center gap-3 bg-shoe-50 rounded-2xl p-3 border border-shoe-100">
                    <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center overflow-hidden shrink-0">
                      {item.producto?.imagenPrincipal ? (
                        <img src={item.producto.imagenPrincipal} alt={item.producto.nombre} className="w-full h-full object-cover" />
                      ) : (
                        <Sneaker size={24} className="text-shoe-300" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-shoe-900 truncate">{item.producto?.nombre}</p>
                      <p className="text-xs text-shoe-muted">
                        {item.variante?.talla && <span className="mr-2">Talla {item.variante.talla}</span>}
                        {item.variante?.color && <span>{item.variante.color}</span>}
                        <span className="ml-2">× {item.cantidad}</span>
                      </p>
                    </div>
                    <p className="text-sm font-bold text-shoe-800">S/ {item.subtotal}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-shoe-100 flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <p className="text-sm text-shoe-muted">
                    Total: <span className="font-bold text-lg text-shoe-800">S/ {order.total}</span>
                  </p>
                  {order.observaciones && (
                    <p className="text-xs text-shoe-muted mt-1 flex items-center gap-1.5">
                      <StickyNote size={13} /> {order.observaciones}
                    </p>
                  )}
                </div>
                <button onClick={() => handleWhatsApp(order)} className="btn-whatsapp text-sm px-5 py-2.5">
                  <WhatsApp size={15} /> Confirmar por WhatsApp
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;