import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, buildWhatsAppLink } from '../../utils/helpers';
import { orderService } from '../../services';
import { useState } from 'react';
import {
  Sneaker, ShoppingCart, WhatsApp, X, ShieldCheck, Check, MessageCircle, ArrowLeft
} from '../../components/common/icons';

const Cart = () => {
  const { items, removeFromCart, updateQuantity, subtotal, descuento, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [observaciones, setObservaciones] = useState('');

  const ENVIO_GRATIS = 199;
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
      setError(e.response?.data?.error || 'Error al procesar el pedido.');
    } finally {
      setProcessing(false);
    }
  };

  const handleWhatsAppOrder = async () => {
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
      <div className="max-w-2xl mx-auto px-4 py-24 text-center animate-fade-in">
        <div className="card p-12">
          <ShoppingCart size={64} className="mx-auto text-shoe-200" />
          <h2 className="mt-5 font-serif text-3xl font-bold text-shoe-900">Tu carrito está vacío</h2>
          <p className="mt-3 text-shoe-muted">Explora nuestro catálogo y encuentra tu calzado ideal.</p>
          <Link to="/catalogo" className="btn-primary mt-7 px-9 py-3">
            Ver catálogo
          </Link>
          <p className="mt-6 text-xs text-shoe-muted flex items-center justify-center gap-1.5">
            <MessageCircle size={13} /> ¿Buscas algo especial? Escríbenos por WhatsApp
          </p>
        </div>
      </div>
    );
  }

  const articulos = items.reduce((acc, i) => acc + i.cantidad, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <div>
          <p className="text-xs font-bold tracking-[0.25em] uppercase text-shoe-tan">Revisa tu compra</p>
          <h1 className="mt-1 font-serif text-3xl md:text-4xl font-bold text-shoe-900">Tu Carrito</h1>
        </div>
        <span className="badge bg-shoe-cream text-shoe-700 text-sm">{articulos} artículo{articulos > 1 ? 's' : ''}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => {
            const precio = item.precioPromocional ?? item.precio;
            const tieneDescuento = !!item.precioPromocional && item.precioPromocional < item.precio;
            return (
              <div key={item.varianteId} className="card p-4 flex gap-4 group animate-fade-up">
                <div className="w-24 h-24 bg-gradient-to-br from-shoe-100 to-shoe-200 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden">
                  {item.imagen ? (
                    <img src={item.imagen} alt={item.nombre} className="w-full h-full object-cover" />
                  ) : (
                    <Sneaker size={40} className="text-shoe-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2">
                    <h4 className="font-bold text-shoe-900">{item.nombre}</h4>
                    <button
                      onClick={() => removeFromCart(item.varianteId)}
                      className="text-shoe-300 hover:text-red-500 transition shrink-0 p-1"
                      title="Eliminar"
                      aria-label="Eliminar producto"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <p className="text-xs text-shoe-muted mt-0.5">
                    {item.talla && <span className="mr-2">Talla: <strong>{item.talla}</strong></span>}
                    {item.color && <span>Color: <strong>{item.color}</strong></span>}
                  </p>
                  <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
                    <div className="flex items-center border-2 border-shoe-200 rounded-full overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item.varianteId, item.cantidad - 1)}
                        className="px-3.5 py-1.5 text-shoe-800 hover:bg-shoe-50 transition font-bold"
                        aria-label="Disminuir"
                      >
                        −
                      </button>
                      <span className="px-3 min-w-[3ch] text-center font-bold text-sm border-x border-shoe-100">{item.cantidad}</span>
                      <button
                        onClick={() => updateQuantity(item.varianteId, item.cantidad + 1)}
                        className="px-3.5 py-1.5 text-shoe-800 hover:bg-shoe-50 transition font-bold"
                        aria-label="Aumentar"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-right">
                      {tieneDescuento && (
                        <p className="text-xs text-shoe-muted line-through">{formatPrice(item.precio)}</p>
                      )}
                      <p className="font-bold text-lg text-shoe-800">{formatPrice(precio * item.cantidad)}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <button
            onClick={handleWhatsAppOrder}
            className="btn-whatsapp w-full py-3.5"
          >
            <WhatsApp size={16} /> Pedir todo por WhatsApp
          </button>
        </div>

        {/* RESUMEN */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-28">
            <h3 className="font-serif text-xl font-bold text-shoe-900 mb-5">Resumen del pedido</h3>

            {/* Progreso envío gratis */}
            <div className="mb-5">
              <p className="text-xs text-shoe-muted">
                {progresoEnvio >= 100
                  ? (<span className="inline-flex items-center gap-1.5 text-green-600 font-semibold"><Check size={13} /> ¡Tienes envío gratis!</span>)
                  : <span>Te faltan <strong className="text-shoe-800">{formatPrice(ENVIO_GRATIS - (subtotal + descuento))}</strong> para envío gratis</span>}
              </p>
              <div className="mt-2 h-2 bg-shoe-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${progresoEnvio >= 100 ? 'bg-green-500' : 'bg-gradient-to-r from-shoe-tan to-shoe-brown'}`}
                  style={{ width: `${progresoEnvio}%` }}
                />
              </div>
            </div>

            <textarea
              value={observaciones}
              onChange={e => setObservaciones(e.target.value)}
              placeholder="Observaciones (opcional): talla, dirección, etc."
              rows={3}
              className="input mb-5"
            />

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-shoe-muted">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal + descuento)}</span>
              </div>
              {descuento > 0 && (
                <div className="flex justify-between text-green-600 font-medium">
                  <span>Descuento aplicado</span>
                  <span>− {formatPrice(descuento)}</span>
                </div>
              )}
              <div className="flex justify-between text-shoe-muted">
                <span>Envío</span>
                <span className={progresoEnvio >= 100 ? 'text-green-600 font-medium' : ''}>
                  {progresoEnvio >= 100 ? 'Gratis' : 'Se calcula al confirmar'}
                </span>
              </div>
              <div className="flex justify-between font-bold text-xl pt-4 border-t-2 border-shoe-100 text-shoe-900">
                <span>Total</span>
                <span className="text-shoe-800">{formatPrice(total)}</span>
              </div>
            </div>

            {error && (
              <p className="mt-4 text-sm text-red-600 bg-red-50 rounded-xl p-3">{error}</p>
            )}

            <div className="mt-6 space-y-3">
              <button
                onClick={handleCheckout}
                disabled={processing}
                className="btn-primary w-full py-3.5 text-base"
              >
                {processing ? 'Procesando...' : user ? 'Generar pedido' : 'Iniciar sesión y pedir'}
              </button>
              <Link
                to="/catalogo"
                className="flex items-center justify-center gap-1.5 text-sm text-shoe-muted hover:text-shoe-800 font-medium"
              >
                <ArrowLeft size={14} /> Seguir comprando
              </Link>
            </div>

            <p className="mt-5 text-[11px] text-shoe-muted flex items-center justify-center gap-1.5">
              <ShieldCheck size={13} className="text-green-600" /> Compra 100% segura · Cambios en 7 días
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;