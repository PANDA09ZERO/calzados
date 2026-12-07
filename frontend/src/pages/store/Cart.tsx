import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, buildWhatsAppLink } from '../../utils/helpers';
import { orderService } from '../../services';
import { useState } from 'react';
import { Sneaker, ShoppingCart, WhatsApp, X, Check, ArrowLeft } from '../../components/common/icons';

const ENVIO_GRATIS = 199;

const Cart = () => {
  const { items, removeFromCart, updateQuantity, subtotal, descuento, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [observaciones, setObservaciones] = useState('');

  const progresoEnvio = Math.min(100, Math.round((subtotal + descuento) / ENVIO_GRATIS * 100));

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login', { state: { from: '/carrito' } });
      return;
    }

    setProcessing(true);
    setError('');
    try {
      const order = await orderService.create({
        items: items.map(i => ({ varianteId: i.varianteId, cantidad: i.cantidad })),
        observaciones: observaciones || undefined
      });

      const link = await orderService.getWhatsAppLink(order.id);
      clearCart();
      navigate(`/mis-pedidos`);
      window.open(link.link, '_blank');
    } catch (e: any) {
      setError(e.response?.data?.error || 'No pudimos generar el pedido. Intenta de nuevo.');
    } finally {
      setProcessing(false);
    }
  };

  const handleWhatsAppOrder = () => {
    if (!user) {
      navigate('/login', { state: { from: '/carrito' } });
      return;
    }

    const lines = items.map(i =>
      `- ${i.nombre} (${i.talla}/${i.color}): ${i.cantidad} x ${formatPrice(i.precioPromocional ?? i.precio)}`
    ).join('\n');

    const msg = `¡Hola! Quiero ordenar:%0A%0A${encodeURIComponent(lines)}%0A%0ATotal: ${formatPrice(total)}`;
    window.open(buildWhatsAppLink(msg), '_blank');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <span className="mx-auto w-16 h-16 rounded-full bg-shoe-cream flex items-center justify-center text-shoe-brown">
          <ShoppingCart size={26} />
        </span>
        <h1 className="mt-6 font-serif text-3xl text-shoe-900">Tu carrito está vacío</h1>
        <p className="mt-3 text-shoe-muted">Agrega los modelos que te gusten y te ayudamos con la talla.</p>
        <Link to="/catalogo" className="btn-primary mt-7 px-8 py-3">Ver catálogo</Link>
      </div>
    );
  }

  const articulos = items.reduce((acc, i) => acc + i.cantidad, 0);
  const faltante = ENVIO_GRATIS - (subtotal + descuento);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 pt-4 md:pt-10 pb-10">
      <div className="flex items-baseline justify-between gap-3 mb-6">
        <h1 className="font-serif text-3xl md:text-4xl text-shoe-900">Tu carrito</h1>
        <span className="text-sm text-shoe-muted">{articulos} {articulos === 1 ? 'artículo' : 'artículos'}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="lg:col-span-2 space-y-3">
          {items.map(item => {
            const precio = item.precioPromocional ?? item.precio;
            const tieneDescuento = !!item.precioPromocional && item.precioPromocional < item.precio;
            return (
              <div key={item.varianteId} className="bg-white rounded-3xl border border-shoe-200 p-4 flex gap-4">
                <div className="w-24 h-24 md:w-28 md:h-28 bg-shoe-100 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden">
                  {item.imagen ? (
                    <img src={item.imagen} alt={item.nombre} className="w-full h-full object-cover" />
                  ) : (
                    <Sneaker size={36} className="text-shoe-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex justify-between gap-2">
                    <h2 className="font-semibold text-shoe-900 leading-snug">{item.nombre}</h2>
                    <button
                      onClick={() => removeFromCart(item.varianteId)}
                      className="text-shoe-400 hover:text-shoe-900 transition shrink-0 p-1 -mt-1"
                      aria-label={`Quitar ${item.nombre}`}
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <p className="text-sm text-shoe-muted mt-0.5">
                    {[item.talla && `Talla ${item.talla}`, item.color].filter(Boolean).join(' · ')}
                  </p>
                  <div className="mt-auto pt-3 flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center border border-shoe-300 rounded-full overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item.varianteId, item.cantidad - 1)}
                        className="px-3.5 py-1.5 text-shoe-800 hover:bg-shoe-100 transition"
                        aria-label="Disminuir"
                      >
                        −
                      </button>
                      <span className="px-3 min-w-[3ch] text-center text-sm font-medium">{item.cantidad}</span>
                      <button
                        onClick={() => updateQuantity(item.varianteId, item.cantidad + 1)}
                        className="px-3.5 py-1.5 text-shoe-800 hover:bg-shoe-100 transition"
                        aria-label="Aumentar"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-right">
                      {tieneDescuento && (
                        <p className="text-xs text-shoe-muted line-through">{formatPrice(item.precio)}</p>
                      )}
                      <p className="font-semibold text-shoe-900">{formatPrice(precio * item.cantidad)}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <button onClick={handleWhatsAppOrder} className="btn-whatsapp w-full py-3.5">
            <WhatsApp size={16} /> Pedir todo por WhatsApp
          </button>
        </div>

        {/* Resumen */}
        <aside className="lg:col-span-1">
          <div className="bg-white rounded-3xl border border-shoe-200 p-6 lg:sticky lg:top-24">
            <h2 className="font-serif text-xl text-shoe-900">Resumen</h2>

            <div className="mt-5">
              {progresoEnvio >= 100 ? (
                <p className="text-sm text-green-800 flex items-center gap-1.5"><Check size={15} /> Tienes envío gratis</p>
              ) : (
                <p className="text-sm text-shoe-700">
                  Te faltan <span className="font-semibold text-shoe-900">{formatPrice(faltante)}</span> para envío gratis
                </p>
              )}
              <div className="mt-2.5 h-1.5 bg-shoe-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-shoe-brown transition-all duration-500" style={{ width: `${progresoEnvio}%` }} />
              </div>
            </div>

            <textarea
              value={observaciones}
              onChange={e => setObservaciones(e.target.value)}
              placeholder="Notas para el pedido (talla, dirección, etc.)"
              rows={3}
              className="input mt-5"
            />

            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between text-shoe-700">
                <dt>Subtotal</dt>
                <dd>{formatPrice(subtotal + descuento)}</dd>
              </div>
              {descuento > 0 && (
                <div className="flex justify-between text-green-800">
                  <dt>Descuento</dt>
                  <dd>− {formatPrice(descuento)}</dd>
                </div>
              )}
              <div className="flex justify-between text-shoe-700">
                <dt>Envío</dt>
                <dd>{progresoEnvio >= 100 ? 'Gratis' : 'Se confirma al pedir'}</dd>
              </div>
              <div className="flex justify-between text-base font-semibold text-shoe-900 pt-3 border-t border-shoe-200">
                <dt>Total</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>

            {error && <p className="mt-4 text-sm text-red-800 bg-red-50 rounded-xl p-3">{error}</p>}

            <div className="mt-6 space-y-3">
              <button onClick={handleCheckout} disabled={processing} className="btn-primary w-full py-3.5 text-base">
                {processing ? 'Generando pedido…' : user ? 'Generar pedido' : 'Inicia sesión para pedir'}
              </button>
              <Link to="/catalogo" className="flex items-center justify-center gap-1.5 text-sm text-shoe-700 hover:text-shoe-900">
                <ArrowLeft size={14} /> Seguir comprando
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
