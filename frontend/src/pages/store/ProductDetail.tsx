import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productService } from '../../services';
import { Product, ProductVariant } from '../../types';
import { formatPrice, buildWhatsAppLink } from '../../utils/helpers';
import { useCart } from '../../context/CartContext';
import {
  Sneaker, ShoppingCart, WhatsApp, Truck, Repeat, ShieldCheck, Check, ChevronRight, Plus, Minus
} from '../../components/common/icons';

const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    onClick={onClick}
    aria-pressed={active}
    className={`min-w-[3rem] px-4 py-2 text-sm rounded-full border transition-colors ${
      active
        ? 'bg-shoe-dark text-white border-shoe-dark'
        : 'bg-white text-shoe-800 border-shoe-300 hover:border-shoe-700'
    }`}
  >
    {children}
  </button>
);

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
      <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="aspect-square rounded-[2rem] animate-pulse bg-shoe-100" />
        <div className="space-y-4">
          <div className="h-10 w-2/3 rounded-xl animate-pulse bg-shoe-100" />
          <div className="h-10 w-40 rounded-xl animate-pulse bg-shoe-100" />
          <div className="h-24 w-full rounded-xl animate-pulse bg-shoe-100" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-24">
        <Sneaker size={64} className="mx-auto text-shoe-300" />
        <p className="mt-4 text-shoe-muted">No encontramos este producto.</p>
        <Link to="/catalogo" className="btn-primary mt-6">Volver al catálogo</Link>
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

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 pt-4 md:pt-10 pb-10">
      <nav className="text-sm text-shoe-muted mb-6 flex items-center gap-1.5 flex-wrap" aria-label="Migas de pan">
        <Link to="/" className="hover:text-shoe-900 transition">Inicio</Link>
        <ChevronRight size={14} className="text-shoe-300" />
        <Link to="/catalogo" className="hover:text-shoe-900 transition">Catálogo</Link>
        {product.categoria?.nombre && (
          <>
            <ChevronRight size={14} className="text-shoe-300" />
            <Link to="/catalogo" className="hover:text-shoe-900 transition">{product.categoria.nombre}</Link>
          </>
        )}
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 md:gap-8">
        {/* Imagen */}
        <div className="lg:col-span-3 relative rounded-[2rem] bg-shoe-100 overflow-hidden aspect-square flex items-center justify-center">
          {product.imagenPrincipal ? (
            <img src={product.imagenPrincipal} alt={product.nombre} className="w-full h-full object-cover" />
          ) : (
            <Sneaker size={160} className="text-shoe-400" />
          )}
          {tieneDescuento && (
            <span className="absolute top-4 left-4 bg-shoe-gold text-shoe-900 text-sm font-semibold px-3.5 py-1 rounded-full">
              -{descuentoPct}%
            </span>
          )}
        </div>

        {/* Información y compra */}
        <div className="lg:col-span-2 flex flex-col bg-white rounded-[2rem] border border-shoe-200 p-6 md:p-8">
          <p className="text-sm text-shoe-brown font-medium">{product.marca?.nombre || 'Nuestra tienda'}</p>
          <h1 className="mt-1 font-serif text-3xl md:text-4xl text-shoe-900 leading-tight">{product.nombre}</h1>
          {product.modelo && <p className="mt-1 text-sm text-shoe-muted">Modelo {product.modelo}</p>}

          <div className="mt-5 flex items-baseline gap-3 flex-wrap">
            <p className="text-3xl font-semibold text-shoe-900">{formatPrice(precioFinal)}</p>
            {tieneDescuento && <p className="text-base text-shoe-muted line-through">{formatPrice(product.precio)}</p>}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-shoe-700">{product.descripcion}</p>

          {colores.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-medium text-shoe-900">
                Color{color && <span className="font-normal text-shoe-muted"> · {color}</span>}
              </p>
              <div className="flex gap-2 mt-2.5 flex-wrap">
                {colores.map(c => (
                  <Chip key={c} active={color === c} onClick={() => { setColor(c); setCantidad(1); }}>{c}</Chip>
                ))}
              </div>
            </div>
          )}

          {tallas.length > 0 && (
            <div className="mt-5">
              <p className="text-sm font-medium text-shoe-900">
                Talla{talla && <span className="font-normal text-shoe-muted"> · {talla}</span>}
              </p>
              <div className="flex gap-2 mt-2.5 flex-wrap">
                {tallas.map(t => (
                  <Chip key={t} active={talla === t} onClick={() => { setTalla(t); setCantidad(1); }}>{t}</Chip>
                ))}
              </div>
            </div>
          )}

          {variante && !sinStock && (
            <div className="mt-5">
              <p className="text-sm font-medium text-shoe-900">
                Cantidad <span className="font-normal text-shoe-muted">· {stock} disponibles</span>
              </p>
              <div className="flex items-center border border-shoe-300 rounded-full mt-2.5 w-fit overflow-hidden">
                <button
                  onClick={() => setCantidad(c => Math.max(1, c - 1))}
                  className="px-4 py-2 text-shoe-800 hover:bg-shoe-100 transition"
                  aria-label="Disminuir cantidad"
                >
                  <Minus size={15} />
                </button>
                <span className="px-4 min-w-[4ch] text-center text-sm font-medium">{cantidad}</span>
                <button
                  onClick={() => setCantidad(c => Math.min(stock, c + 1))}
                  className="px-4 py-2 text-shoe-800 hover:bg-shoe-100 transition"
                  aria-label="Aumentar cantidad"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>
          )}

          {!variante && (
            <p className="mt-5 text-sm text-shoe-muted">Elige color y talla para ver el stock.</p>
          )}
          {variante && sinStock && (
            <p className="mt-5 text-sm text-red-800 bg-red-50 rounded-xl p-3">
              Esta combinación está agotada. Prueba otra talla o color.
            </p>
          )}

          <div className="mt-7 flex flex-col gap-3">
            <button
              onClick={handleAddToCart}
              disabled={!variante || sinStock}
              className="btn-primary w-full py-3.5 text-base"
            >
              {added ? (<><Check size={18} /> Agregado al carrito</>) : (<><ShoppingCart size={18} /> Agregar al carrito</>)}
            </button>
            <button
              onClick={handleBuyNow}
              disabled={!variante || sinStock}
              className="btn-whatsapp w-full py-3.5 text-base"
            >
              <WhatsApp size={18} /> Pedir por WhatsApp
            </button>
            {added && (
              <Link to="/carrito" className="text-sm text-shoe-brown font-medium text-center hover:underline">
                Ir al carrito
              </Link>
            )}
          </div>

          <ul className="mt-7 pt-6 border-t border-shoe-200 space-y-3 text-sm text-shoe-800">
            <li className="flex items-center gap-3"><Truck size={16} className="text-shoe-brown" /> Envío gratis desde S/ 199</li>
            <li className="flex items-center gap-3"><Repeat size={16} className="text-shoe-brown" /> Cambios hasta 7 días</li>
            <li className="flex items-center gap-3"><ShieldCheck size={16} className="text-shoe-brown" /> Pago seguro</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
