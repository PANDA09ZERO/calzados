import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productService } from '../../services';
import { Product, ProductVariant } from '../../types';
import { formatPrice, buildWhatsAppLink } from '../../utils/helpers';
import { useCart } from '../../context/CartContext';
import {
  Sneaker, Star, ShoppingCart, WhatsApp, Truck, Repeat, ShieldCheck, Info, Check, ChevronRight, Plus, Minus
} from '../../components/common/icons';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [talla, setTalla] = useState('');
  const [color, setColor] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await productService.getById(Number(id));
        setProduct(data);

        const variantsLoad = (data.variantes || []) as ProductVariant[];
        const uniqueColors = [...new Set(variantsLoad.map(v => v.color))];
        if (uniqueColors.length === 1) setColor(uniqueColors[0]);

        const uniqueTallas = [...new Set(variantsLoad.map(v => v.talla))];
        if (uniqueTallas.length === 1) setTalla(uniqueTallas[0]);
      } catch (error) {
        console.error('Error cargando producto:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="h-[28rem] rounded-3xl animate-pulse bg-shoe-100" />
          <div className="space-y-4">
            <div className="h-4 w-1/3 rounded-full animate-pulse bg-shoe-100" />
            <div className="h-10 w-2/3 rounded-xl animate-pulse bg-shoe-100" />
            <div className="h-14 w-40 rounded-xl animate-pulse bg-shoe-100" />
            <div className="h-24 w-full rounded-xl animate-pulse bg-shoe-100" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-24">
        <Sneaker size={72} className="mx-auto text-shoe-300" />
        <p className="mt-4 text-shoe-muted">Producto no encontrado.</p>
        <Link to="/catalogo" className="btn-primary mt-6">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const colores = [...new Set((product.variantes || []).map(v => v.color))];
  const tallas = [...new Set((product.variantes || []).map(v => v.talla))];

  const variante = product.variantes?.find(v => v.talla === talla && v.color === color);
  const stock = variante?.stock ?? 0;
  const sinStock = stock === 0;

  const precioFinal = product.precioPromocional && product.precioPromocional < product.precio
    ? product.precioPromocional
    : product.precio;
  const tieneDescuento = !!product.precioPromocional && product.precioPromocional < product.precio;
  const descuentoPct = tieneDescuento && Number(product.precio) > 0
    ? Math.round((1 - Number(precioFinal) / Number(product.precio)) * 100)
    : 0;

  const handleAddToCart = () => {
    if (!variante || sinStock) return;
    addToCart({
      varianteId: variante.id,
      productoId: product.id,
      nombre: product.nombre,
      talla: variante.talla,
      color: variante.color,
      precio: Number(product.precio),
      precioPromocional: product.precioPromocional ? Number(product.precioPromocional) : undefined,
      cantidad,
      imagen: product.imagenPrincipal || undefined,
      stockDisponible: variante.stock
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (!variante || sinStock) return;
    const msg = `Hola, quiero comprar:\n- ${product.nombre} (${variante.talla}/${variante.color}) x ${cantidad} = ${formatPrice(precioFinal * cantidad)}\nTotal: ${formatPrice(precioFinal * cantidad)}`;
    window.open(buildWhatsAppLink(msg), '_blank');
    navigate('/carrito');
  };

  const imagen = product.imagenPrincipal;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 animate-fade-in">
      <nav className="text-sm text-shoe-muted mb-8 flex items-center gap-2 flex-wrap">
        <Link to="/" className="hover:text-shoe-brown transition">Inicio</Link>
        <ChevronRight size={14} className="text-shoe-300" />
        <Link to="/catalogo" className="hover:text-shoe-brown transition">Catálogo</Link>
        <ChevronRight size={14} className="text-shoe-300" />
        {product.categoria?.nombre && (
          <>
            <Link to="/catalogo" className="hover:text-shoe-brown transition">{product.categoria.nombre}</Link>
            <ChevronRight size={14} className="text-shoe-300" />
          </>
        )}
        <span className="text-shoe-900 font-medium">{product.nombre}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
        {/* IMAGEN */}
        <div className="space-y-4">
          <div className="relative bg-gradient-to-br from-shoe-100 to-shoe-200 rounded-[2rem] overflow-hidden aspect-square flex items-center justify-center shadow-soft">
            {imagen ? (
              <img src={imagen} alt={product.nombre} className="w-full h-full object-cover" />
            ) : (
              <Sneaker size={180} className="text-shoe-400 animate-float" />
            )}

            {tieneDescuento && (
              <span className="absolute top-5 left-5 bg-shoe-gold text-shoe-900 text-sm font-bold px-4 py-1.5 rounded-full shadow-lg animate-fade-in">
                -{descuentoPct}% OFF
              </span>
            )}
            {!tieneDescuento && (
              <span className="absolute top-5 right-5 bg-white/90 backdrop-blur text-shoe-800 text-xs font-bold px-4 py-1.5 rounded-full shadow">
                NUEVO
              </span>
            )}
          </div>

          <div className="flex items-center justify-center gap-3 text-xs text-shoe-muted">
            <span className="px-3 py-1.5 bg-shoe-cream rounded-full"><strong className="text-shoe-900">SKU:</strong> {product.sku}</span>
            {product.modelo && (
              <span className="px-3 py-1.5 bg-shoe-cream rounded-full"><strong className="text-shoe-900">Modelo:</strong> {product.modelo}</span>
            )}
          </div>
        </div>

        {/* INFORMACIÓN */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="badge bg-shoe-brown text-white">{product.marca?.nombre || 'Nuestra tienda'}</span>
            <span className="text-xs text-shoe-muted">{product.categoria?.nombre}</span>
            <div className="ml-auto flex items-center gap-0.5" aria-label="4.5 de 5 estrellas">
              {[0, 1, 2, 3, 4].map(i => (
                <Star key={i} size={15} fill="currentColor" className={i < 4 ? 'text-shoe-gold' : 'text-shoe-300'} />
              ))}
            </div>
          </div>

          <h1 className="mt-3 font-serif text-3xl md:text-4xl font-bold text-shoe-900">{product.nombre}</h1>
          <p className="mt-1.5 text-shoe-muted">{product.modelo}</p>

          <div className="mt-5 flex items-end gap-3 flex-wrap">
            {tieneDescuento && (
              <p className="text-xl text-shoe-muted line-through font-bold">{formatPrice(product.precio)}</p>
            )}
            <p className="text-4xl font-bold text-shoe-800">{formatPrice(precioFinal)}</p>
          </div>
          <p className="text-xs text-shoe-muted mt-1">Precio incluye IGV</p>

          <p className="mt-5 text-sm leading-relaxed text-gray-600 bg-shoe-cream/60 rounded-2xl p-4">
            {product.descripcion}
          </p>

          {/* COLOR */}
          {colores.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-semibold text-shoe-900">
                Color <span className="text-shoe-muted font-normal">— {color || 'Selecciona'}</span>
              </p>
              <div className="flex gap-2 mt-2.5 flex-wrap">
                {colores.map(c => (
                  <button
                    key={c}
                    onClick={() => { setColor(c); setCantidad(1); }}
                    className={`px-4 py-2 text-sm rounded-full border-2 transition-all ${
                      color === c
                        ? 'bg-shoe-brown text-white border-shoe-brown shadow-md scale-105'
                        : 'border-shoe-200 hover:border-shoe-tan'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TALLA */}
          {tallas.length > 0 && (
            <div className="mt-5">
              <p className="text-sm font-semibold text-shoe-900">
                Talla <span className="text-shoe-muted font-normal">— {talla || 'Selecciona'}</span>
              </p>
              <div className="flex gap-2 mt-2.5 flex-wrap">
                {tallas.map(t => (
                  <button
                    key={t}
                    onClick={() => { setTalla(t); setCantidad(1); }}
                    className={`px-4 py-2 text-sm rounded-full border-2 transition-all ${
                      talla === t
                        ? 'bg-shoe-brown text-white border-shoe-brown shadow-md scale-105'
                        : 'border-shoe-200 hover:border-shoe-tan'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* CANTIDAD */}
          {variante && !sinStock && (
            <div className="mt-5">
              <p className="text-sm font-semibold text-shoe-900">
                Cantidad <span className="text-shoe-muted font-normal ml-1">({stock} disponibles)</span>
              </p>
              <div className="flex items-center border-2 border-shoe-200 rounded-full mt-2.5 w-fit overflow-hidden">
                <button
                  onClick={() => setCantidad(c => Math.max(1, c - 1))}
                  className="px-5 py-2 text-shoe-800 hover:bg-shoe-50 transition font-bold"
                  aria-label="Disminuir cantidad"
                >
                  <Minus size={15} />
                </button>
                <span className="px-4 min-w-[4ch] text-center font-bold border-x border-shoe-100">{cantidad}</span>
                <button
                  onClick={() => setCantidad(c => Math.min(stock, c + 1))}
                  className="px-5 py-2 text-shoe-800 hover:bg-shoe-50 transition font-bold"
                  aria-label="Aumentar cantidad"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>
          )}

          {!variante && (
            <p className="mt-4 text-sm text-shoe-muted flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-shoe-cream flex items-center justify-center text-shoe-brown">
                <Info size={13} />
              </span>
              Selecciona color y talla para ver stock.
            </p>
          )}

          {variante && sinStock && (
            <p className="mt-4 text-sm font-semibold text-red-600 bg-red-50 rounded-xl p-3">
              Este producto está agotado en esa combinación.
            </p>
          )}

          {/* ACCIONES */}
          <div className="mt-7 flex gap-3 flex-wrap">
            <button
              onClick={handleAddToCart}
              disabled={!variante || sinStock}
              className="btn-primary flex-1 min-w-[200px] px-8 py-3.5 text-base"
            >
              {added
                ? (<><Check size={18} /> Agregado al carrito</>)
                : (<><ShoppingCart size={18} /> Añadir al carrito</>)}
            </button>
            <button
              onClick={handleBuyNow}
              disabled={!variante || sinStock}
              className="btn-whatsapp flex-1 min-w-[220px] px-8 py-3.5 text-base"
            >
              <WhatsApp size={18} /> Comprar por WhatsApp
            </button>
          </div>

          {added && (
            <Link to="/carrito" className="mt-3 inline-block text-sm text-shoe-brown font-semibold hover:underline">
              Ver carrito → 
            </Link>
          )}

          {/* CONFIANZA */}
          <div className="mt-7 grid grid-cols-3 gap-3 text-center">
            {[
              { icon: Truck, text: 'Envío 24h' },
              { icon: Repeat, text: 'Cambios 7 días' },
              { icon: ShieldCheck, text: 'Pago seguro' }
            ].map(f => (
              <div key={f.text} className="bg-shoe-50 rounded-2xl py-3 px-2 border border-shoe-100">
                <f.icon size={18} className="mx-auto text-shoe-brown" />
                <p className="text-[11px] font-semibold text-shoe-800 mt-1.5">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;