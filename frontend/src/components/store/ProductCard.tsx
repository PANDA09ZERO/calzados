import { Link } from 'react-router-dom';
import { Product } from '../../types';
import { formatPrice } from '../../utils/helpers';
import { Sneaker, Star, ShoppingCart } from '../common/icons';

const ProductCard = ({ product, onQuickAdd }: {
  product: Product;
  onQuickAdd?: (e: React.MouseEvent, product: Product) => void;
}) => {
  const precioFinal = product.precioPromocional && product.precioPromocional < product.precio
    ? product.precioPromocional
    : product.precio;

  const hasDiscount = !!product.precioPromocional && product.precioPromocional < product.precio;
  const stockAgotado = product.totalStock === 0;
  const descuentoPct = hasDiscount && Number(product.precio) > 0
    ? Math.round((1 - Number(precioFinal) / Number(product.precio)) * 100)
    : 0;

  return (
    <Link
      to={`/producto/${product.id}`}
      className="group card overflow-hidden hover:-translate-y-1.5 animate-fade-up"
    >
      <div className="relative h-44 sm:h-52 bg-gradient-to-br from-shoe-100 to-shoe-200 flex items-center justify-center overflow-hidden">
        {product.imagenPrincipal ? (
          <img
            src={product.imagenPrincipal}
            alt={product.nombre}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <Sneaker size={72} className="text-shoe-400 transition-transform duration-500 group-hover:scale-125" />
        )}

        {hasDiscount && descuentoPct > 0 && (
          <span className="absolute top-3 left-3 bg-shoe-gold text-shoe-900 text-xs font-bold px-3 py-1 rounded-full shadow-md animate-fade-in">
            -{descuentoPct}%
          </span>
        )}
        {stockAgotado && (
          <span className="absolute top-3 right-3 bg-shoe-dark/85 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur">
            Agotado
          </span>
        )}
        {!hasDiscount && !stockAgotado && (
          <span className="absolute top-3 right-3 bg-white/90 backdrop-blur text-shoe-800 text-[11px] font-bold px-3 py-1 rounded-full">
            NUEVO
          </span>
        )}

        {onQuickAdd && !stockAgotado && (
          <button
            onClick={e => { e.preventDefault(); e.stopPropagation(); onQuickAdd(e, product); }}
            className="absolute bottom-3 inset-x-3 py-2.5 bg-shoe-dark/90 text-white text-sm font-semibold rounded-full
              opacity-100 md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition-all duration-300
              hover:bg-shoe-tan backdrop-blur inline-flex items-center justify-center gap-2"
          >
            <ShoppingCart size={15} /> Agregar al carrito
          </button>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold tracking-wider uppercase text-shoe-tan">
            {product.marca?.nombre || 'Nuestra tienda'}
          </p>
          <div className="flex items-center gap-0.5" aria-label="4.5 de 5 estrellas">
            {[0, 1, 2, 3, 4].map(i => (
              <Star key={i} size={13} fill="currentColor" className={i < 4 ? 'text-shoe-gold' : 'text-shoe-300'} />
            ))}
          </div>
        </div>

        <h4 className="mt-1.5 font-bold text-shoe-900 leading-snug group-hover:text-shoe-brown transition line-clamp-2">
          {product.nombre}
        </h4>

        {product.categoria?.nombre && (
          <p className="mt-0.5 text-xs text-shoe-muted">{product.categoria.nombre}</p>
        )}

        <div className="flex items-end justify-between mt-3">
          <div>
            {hasDiscount && (
              <p className="text-xs text-shoe-muted line-through">{formatPrice(product.precio)}</p>
            )}
            <p className="text-xl font-bold text-shoe-800">{formatPrice(precioFinal)}</p>
          </div>
          {!stockAgotado && product.totalStock && product.totalStock < 5 && (
            <span className="badge bg-orange-100 text-orange-700">Últimas</span>
          )}
          {!stockAgotado && (!product.totalStock || product.totalStock >= 5) && (
            <span className="badge bg-shoe-cream text-shoe-600">{product.totalStock} en stock</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;