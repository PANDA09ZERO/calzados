import { ReactNode, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../../components/store/ProductCard';
import InstallTile from '../../components/common/InstallTile';
import { productService, promotionService } from '../../services';
import { Product, Promotion } from '../../types';
import { useCart } from '../../context/CartContext';
import { Truck, Repeat, ShieldCheck, MessageCircle, Clock, MapPin, Phone, ArrowRight, WhatsApp } from '../../components/common/icons';

const WA_ASESORIA = 'https://wa.me/51987654321?text=Hola%20me%20interesa%20un%20calzado';
const TALLAS = ['36', '37', '38', '39', '40', '41', '42', '43', '44'];

const Section = ({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) => (
  <section>
    <div className="flex items-end justify-between gap-4 mb-4 md:mb-6">
      <h2 className="font-serif text-2xl md:text-3xl text-shoe-900">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

const Home = () => {
  const [destacados, setDestacados] = useState<Product[]>([]);
  const [ofertas, setOfertas] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    const load = async () => {
      try {
        const [destacadosRes, ofertasRes] = await Promise.all([
          productService.getAll({ destacados: 'true', limite: 6 }),
          promotionService.getActive()
        ]);
        setDestacados(destacadosRes.productos || []);
        setOfertas(ofertasRes || []);
      } catch (error) {
        console.error('Error cargando datos:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    const variant = product.variantes?.[0];
    if (!variant || variant.stock === 0) return;
    addToCart({
      varianteId: variant.id,
      productoId: product.id,
      nombre: product.nombre,
      talla: variant.talla,
      color: variant.color,
      precio: Number(product.precio),
      precioPromocional: product.precioPromocional ? Number(product.precioPromocional) : undefined,
      cantidad: 1,
      imagen: product.imagenPrincipal || undefined,
      stockDisponible: variant.stock
    });
  };

  // Datos reales de la tienda (no métricas inventadas)
  const beneficios = [
    { icon: Truck, title: 'Envío gratis', desc: 'En compras desde S/ 199' },
    { icon: Repeat, title: 'Cambios', desc: 'Hasta 7 días después de comprar' },
    { icon: ShieldCheck, title: 'Pago seguro', desc: 'Efectivo, tarjeta, Yape o Plin' },
    { icon: MessageCircle, title: 'Te asesoramos', desc: 'Ayuda para elegir tu talla' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 pt-4 md:pt-10 pb-8 space-y-12 md:space-y-16">
      {/* Bento superior */}
      <section className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
        <div className="col-span-2 md:row-span-2 rounded-[2rem] bg-shoe-dark text-shoe-50 p-6 md:p-12 flex flex-col justify-between min-h-[300px] md:min-h-[440px] animate-rise">
          <div>
            <h1 className="font-serif text-4xl md:text-6xl leading-[1.05] text-white">
              Calzado para caminar todo el día
            </h1>
            <p className="mt-4 md:mt-5 text-base md:text-lg text-shoe-300 max-w-md leading-relaxed">
              Cuero y materiales de buena calidad, con horma pensada para durar.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/catalogo" className="btn-gold">Ver catálogo</Link>
            <a href={WA_ASESORIA} target="_blank" rel="noreferrer" className="btn-whatsapp">
              <WhatsApp size={16} /> Consultar
            </a>
          </div>
        </div>

        {/* Guía de tallas: el detalle que da identidad a la tienda */}
        <div className="col-span-2 md:col-span-1 md:row-span-2 rounded-[2rem] bg-shoe-cream p-6 md:p-8 flex flex-col">
          <p className="text-sm font-medium text-shoe-700">Tu talla, sin adivinar</p>
          <p className="mt-1 text-sm text-shoe-600">Tallas disponibles en el catálogo</p>
          <div className="mt-auto pt-8">
            <div className="flex items-end justify-between gap-1">
              {TALLAS.map(t => (
                <div key={t} className="flex flex-col items-center gap-2 flex-1">
                  <span className={`w-px bg-shoe-brown ${t === '40' ? 'h-10' : 'h-5'}`} />
                  <span className={`text-xs ${t === '40' ? 'font-semibold text-shoe-900' : 'text-shoe-600'}`}>{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Destacados */}
      <Section
        title="Lo más pedido"
        action={
          <Link to="/catalogo" className="text-sm font-medium text-shoe-brown inline-flex items-center gap-1 shrink-0">
            Ver todo <ArrowRight size={14} />
          </Link>
        }
      >
        {loading ? (
          <div className="flex gap-3 overflow-hidden md:grid md:grid-cols-3 md:gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="tile h-72 w-[72vw] shrink-0 md:w-auto animate-pulse bg-shoe-100" />
            ))}
          </div>
        ) : destacados.length === 0 ? (
          <div className="tile p-10 text-center text-shoe-muted text-sm">Todavía no hay productos destacados.</div>
        ) : (
          <div className="-mx-4 md:mx-0 flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar px-4 pb-2 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
            {destacados.map(product => (
              <div key={product.id} className="snap-start shrink-0 w-[72vw] sm:w-64 md:w-auto">
                <ProductCard product={product} onQuickAdd={handleQuickAdd} />
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Ofertas */}
      {ofertas.length > 0 && (
        <Section
          title="Ofertas vigentes"
          action={
            <Link to="/catalogo" className="text-sm font-medium text-shoe-brown inline-flex items-center gap-1 shrink-0">
              Ver catálogo <ArrowRight size={14} />
            </Link>
          }
        >
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
            {ofertas.map((promo, idx) => (
              <div
                key={promo.id}
                className={`rounded-[1.5rem] border border-shoe-200 p-5 md:p-6 ${idx === 0 ? 'col-span-2 bg-shoe-cream border-transparent' : 'bg-white'}`}
              >
                <span className="badge bg-shoe-dark text-white">
                  {promo.tipoDescuento === 'porcentaje' ? `${promo.valorDescuento}% de descuento` : `S/ ${promo.valorDescuento} de descuento`}
                </span>
                <h3 className="mt-3 font-serif text-xl md:text-2xl text-shoe-900">{promo.nombre}</h3>
                <p className="mt-1.5 text-sm text-shoe-600 leading-relaxed">{promo.descripcion}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Beneficios */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {beneficios.map(b => (
          <div key={b.title} className="tile p-5">
            <b.icon size={20} className="text-shoe-brown" />
            <p className="mt-4 font-semibold text-shoe-900 text-sm">{b.title}</p>
            <p className="mt-1 text-xs text-shoe-600 leading-relaxed">{b.desc}</p>
          </div>
        ))}
        <InstallTile />
      </section>

      {/* Tienda física */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        <div className="tile p-6 md:p-10">
          <h2 className="font-serif text-2xl md:text-3xl text-shoe-900">Visítanos</h2>
          <p className="mt-3 text-shoe-600 leading-relaxed max-w-md">
            Te ayudamos a elegir la talla y el modelo que mejor te quede.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-shoe-800">
            <li className="flex items-center gap-3"><MapPin size={16} className="text-shoe-brown" /> Av. Primavera 450, Lima</li>
            <li className="flex items-center gap-3"><Clock size={16} className="text-shoe-brown" /> Lunes a sábado, 10 am a 8 pm</li>
            <li className="flex items-center gap-3"><Phone size={16} className="text-shoe-brown" /> +51 987 654 321</li>
          </ul>
        </div>
        <div className="rounded-3xl bg-shoe-100 p-6 md:p-10 flex flex-col justify-between min-h-[180px]">
          <p className="font-serif text-xl md:text-2xl text-shoe-900">¿Tienes dudas de talla o modelo?</p>
          <a href={WA_ASESORIA} target="_blank" rel="noreferrer" className="mt-6 btn-whatsapp self-start">
            <WhatsApp size={16} /> Escribir por WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
};

export default Home;
