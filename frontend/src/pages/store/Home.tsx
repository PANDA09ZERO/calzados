import { ReactNode, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../../components/store/ProductCard';
import InstallTile from '../../components/common/InstallTile';
import { productService, promotionService } from '../../services';
import { Product, Promotion } from '../../types';
import { useCart } from '../../context/CartContext';
import {
  Truck, Repeat, ShieldCheck, MessageCircle, Sparkles, Flame, Store,
  MapPin, Phone, Clock, Users, Star, ArrowRight, WhatsApp, TrendingUp
} from '../../components/common/icons';

const WA_VER = 'https://wa.me/51987654321?text=Hola%20quiero%20ver%20el%20calzado';
const WA_ASESORIA = 'https://wa.me/51987654321?text=Hola%20me%20interesa%20un%20calzado';

const SectionHead = ({ kicker, title, action }: { kicker: string; title: string; action?: ReactNode }) => (
  <div className="flex items-end justify-between gap-4 mb-4 md:mb-8">
    <div>
      <p className="text-[11px] md:text-xs font-bold tracking-[0.2em] uppercase text-shoe-tan">{kicker}</p>
      <h2 className="mt-1 font-serif text-2xl md:text-4xl font-bold text-shoe-900">{title}</h2>
    </div>
    {action}
  </div>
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

  const stats = [
    { icon: Users, top: '+10k', bottom: 'Clientes' },
    { icon: Star, top: '4.9/5', bottom: 'Valoración' },
    { icon: Truck, top: '24h', bottom: 'Despachos' },
    { icon: TrendingUp, top: '30%', bottom: 'Descuento' }
  ];

  const features = [
    { icon: Truck, title: 'Envío gratis', desc: 'Desde S/ 199 a todo el Perú', tile: 'bg-indigo-50 text-indigo-700 border-indigo-100' },
    { icon: Repeat, title: 'Cambios fáciles', desc: 'Hasta 7 días después de la compra', tile: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
    { icon: ShieldCheck, title: 'Compra segura', desc: 'Paga como tú prefieras', tile: 'bg-amber-50 text-amber-700 border-amber-100' },
    { icon: MessageCircle, title: 'Asesoría real', desc: 'Te ayudamos a elegir tu talla', tile: 'bg-rose-50 text-rose-700 border-rose-100' }
  ];

  const categorias = ['Dama', 'Caballero', 'Deportivo', 'Botas', 'Zapatillas', 'Sandalias', 'Accesorios', 'Ofertas'];

  const contact = [
    { icon: MapPin, text: 'Av. Primavera 450, Lima' },
    { icon: Phone, text: '+51 987 654 321' },
    { icon: Clock, text: 'Lun - Sáb: 10am - 8pm' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 md:px-4 pt-3 md:pt-10 pb-8 space-y-8 md:space-y-16">
      {/* HERO BENTO */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <Link
          to="/catalogo"
          className="col-span-2 md:col-span-2 md:row-span-2 relative overflow-hidden rounded-[1.75rem] bg-shoe-dark text-white p-6 md:p-10 min-h-[240px] md:min-h-[420px] flex flex-col justify-between"
        >
          <div className="absolute inset-0 bg-hero-mesh opacity-90" />
          <div className="absolute -bottom-16 -right-10 w-56 h-56 rounded-full bg-shoe-tan/25 blur-3xl" />
          <div className="relative">
            <span className="badge bg-white/10 border border-white/15 text-shoe-gold backdrop-blur">
              <Sparkles size={13} /> Otoño-Invierno 2026
            </span>
            <h1 className="mt-4 font-serif text-3xl md:text-6xl font-bold leading-[1.05]">
              Pasos <span className="text-shoe-gold">con Estilo</span> y Comfort
            </h1>
            <p className="mt-3 text-sm md:text-lg text-white/70 max-w-md">
              Calzado artesanal y materiales premium para tu día a día.
            </p>
          </div>
          <span className="relative mt-6 self-start btn-gold px-6 py-3 text-sm">
            Ver colección <ArrowRight size={16} />
          </span>
        </Link>

        {stats.map((s, i) => (
          <div
            key={s.bottom}
            className={`rounded-[1.5rem] border p-4 md:p-6 flex flex-col justify-between min-h-[110px] ${
              i === 3 ? 'bg-shoe-gold text-shoe-900 border-shoe-gold' : 'bg-white border-shoe-200/70 shadow-soft'
            }`}
          >
            <s.icon size={20} className={i === 3 ? 'text-shoe-900' : 'text-shoe-brown'} />
            <div className="mt-4">
              <p className="font-serif text-2xl md:text-3xl font-bold">{s.top}</p>
              <p className={`text-[11px] uppercase tracking-wider mt-0.5 ${i === 3 ? 'text-shoe-900/70' : 'text-shoe-muted'}`}>
                {s.bottom}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* CATEGORÍAS */}
      <section className="-mx-3 md:mx-0">
        <div className="flex gap-2 overflow-x-auto no-scrollbar px-3 md:flex-wrap md:px-0">
          {categorias.map(cat => (
            <Link
              key={cat}
              to="/catalogo"
              className="shrink-0 px-4 py-2 rounded-full bg-white border border-shoe-200 text-sm font-semibold text-shoe-700 hover:border-shoe-tan transition"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* DESTACADOS */}
      <section>
        <SectionHead
          kicker="Lo más buscado"
          title="Nuestro calzado"
          action={
            <Link to="/catalogo" className="text-sm font-bold text-shoe-brown inline-flex items-center gap-1 shrink-0">
              Ver todo <ArrowRight size={14} />
            </Link>
          }
        />

        {loading ? (
          <div className="flex gap-3 overflow-hidden md:grid md:grid-cols-3 md:gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="tile h-72 w-[72vw] shrink-0 md:w-auto animate-pulse bg-shoe-100/60" />
            ))}
          </div>
        ) : destacados.length === 0 ? (
          <div className="tile p-10 text-center text-shoe-muted text-sm">No hay productos destacados aún.</div>
        ) : (
          <div className="-mx-3 md:mx-0 flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar px-3 pb-2 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
            {destacados.map(product => (
              <div key={product.id} className="snap-start shrink-0 w-[72vw] sm:w-64 md:w-auto">
                <ProductCard product={product} onQuickAdd={handleQuickAdd} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* POR QUÉ ELEGIRNOS: BENTO */}
      <section>
        <SectionHead kicker="Por qué elegirnos" title="Comprar aquí es fácil" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {features.map(f => (
            <div key={f.title} className={`rounded-[1.5rem] border p-4 md:p-6 ${f.tile}`}>
              <span className="w-10 h-10 rounded-2xl bg-white shadow-soft flex items-center justify-center">
                <f.icon size={20} />
              </span>
              <p className="mt-3 font-bold text-shoe-900 text-sm">{f.title}</p>
              <p className="text-xs text-shoe-600 mt-1 leading-relaxed">{f.desc}</p>
            </div>
          ))}
          <InstallTile />
        </div>
      </section>

      {/* OFERTAS: BENTO */}
      {ofertas.length > 0 && (
        <section>
          <SectionHead
            kicker="Por tiempo limitado"
            title="Ofertas especiales"
            action={
              <Link to="/catalogo" className="text-sm font-bold text-shoe-brown inline-flex items-center gap-1 shrink-0">
                Ver todo <ArrowRight size={14} />
              </Link>
            }
          />

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
            {ofertas.map((promo, idx) =>
              idx === 0 ? (
                <div
                  key={promo.id}
                  className="col-span-2 relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-shoe-dark to-shoe-brown text-white p-6 md:p-8 animate-fade-up"
                >
                  <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-shoe-gold/20" />
                  <div className="relative">
                    <span className="badge bg-shoe-gold text-shoe-900">
                      {promo.tipoDescuento === 'porcentaje'
                        ? `${promo.valorDescuento}% DESCUENTO`
                        : `S/ ${promo.valorDescuento} DESCUENTO`}
                    </span>
                    <h4 className="mt-3 font-serif text-2xl md:text-3xl font-bold">{promo.nombre}</h4>
                    <p className="mt-2 text-sm text-white/70 leading-relaxed max-w-md">{promo.descripcion}</p>
                    <Link to="/catalogo" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-shoe-gold">
                      Aprovechar oferta <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              ) : (
                <div
                  key={promo.id}
                  className="rounded-[1.5rem] border border-shoe-200/70 bg-white shadow-soft p-4 md:p-6 animate-fade-up"
                  style={{ animationDelay: `${idx * 80}ms` }}
                >
                  <span className="w-10 h-10 rounded-2xl bg-shoe-cream flex items-center justify-center text-shoe-brown">
                    <Flame size={18} />
                  </span>
                  <span className="badge bg-shoe-gold/15 text-shoe-900 mt-3">
                    {promo.tipoDescuento === 'porcentaje'
                      ? `${promo.valorDescuento}% OFF`
                      : `S/ ${promo.valorDescuento} OFF`}
                  </span>
                  <h4 className="mt-2 font-serif text-base md:text-lg font-bold text-shoe-900">{promo.nombre}</h4>
                  <p className="mt-1 text-xs md:text-sm text-shoe-600 leading-relaxed">{promo.descripcion}</p>
                </div>
              )
            )}
          </div>
        </section>
      )}

      {/* CONTACTO: BENTO */}
      <section className="grid grid-cols-2 gap-3 md:gap-5">
        <div className="col-span-2 rounded-[1.75rem] border border-shoe-200/70 bg-white shadow-soft p-6 md:p-10">
          <span className="w-12 h-12 rounded-2xl bg-shoe-cream flex items-center justify-center text-shoe-brown">
            <Store size={24} />
          </span>
          <p className="mt-4 text-[11px] font-bold tracking-[0.2em] uppercase text-shoe-tan">Tienda física</p>
          <h3 className="mt-1 font-serif text-2xl md:text-4xl font-bold text-shoe-900">Encuentra tu talla perfecta</h3>
          <p className="mt-3 text-sm md:text-base text-shoe-600 leading-relaxed max-w-md">
            Visítanos o escríbenos para asesoría personalizada. Calzado para hombre, mujer y niños.
          </p>
          <ul className="mt-5 space-y-3 text-sm text-shoe-800/80">
            {contact.map(c => (
              <li key={c.text} className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-xl bg-shoe-cream flex items-center justify-center text-shoe-brown shrink-0">
                  <c.icon size={15} />
                </span>
                {c.text}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex gap-3 flex-wrap">
            <Link to="/catalogo" className="btn-primary px-6 py-2.5">Comprar ahora</Link>
            <a href={WA_ASESORIA} target="_blank" rel="noreferrer" className="btn-whatsapp px-6 py-2.5">
              <WhatsApp size={16} /> WhatsApp
            </a>
          </div>
        </div>

        <a
          href="https://www.google.com/maps"
          target="_blank"
          rel="noreferrer"
          className="rounded-[1.75rem] bg-gradient-to-br from-shoe-900 to-shoe-brown text-white p-5 md:p-6 min-h-[150px] flex flex-col justify-between"
        >
          <MapPin size={22} className="text-shoe-gold" />
          <div>
            <p className="font-bold text-sm">Av. Primavera 450</p>
            <p className="text-xs text-white/60 mt-0.5">Cómo llegar →</p>
          </div>
        </a>

        <a
          href={WA_VER}
          target="_blank"
          rel="noreferrer"
          className="rounded-[1.75rem] bg-[#25D366] text-white p-5 md:p-6 min-h-[150px] flex flex-col justify-between"
        >
          <WhatsApp size={24} />
          <div>
            <p className="font-bold text-sm">Pide por WhatsApp</p>
            <p className="text-xs text-white/80 mt-0.5">Respuesta rápida</p>
          </div>
        </a>
      </section>
    </div>
  );
};

export default Home;
