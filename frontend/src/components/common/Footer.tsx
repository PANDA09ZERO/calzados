import { Link } from 'react-router-dom';
import { Sneaker, WhatsApp, Truck, Repeat, Gift, ShieldCheck, MapPin, Phone, Clock, Mail, Instagram, Youtube, Music } from './icons';

const Footer = () => {
  const year = new Date().getFullYear();

  const features = [
    { icon: Truck, text: 'Envíos a todo el país' },
    { icon: Repeat, text: 'Cambios en 7 días' },
    { icon: Gift, text: 'Tarjetas de regalo' },
    { icon: ShieldCheck, text: 'Pago contra entrega' }
  ];

  const contact = [
    { icon: MapPin, text: 'Av. Primavera 450, Lima' },
    { icon: Phone, text: '+51 987 654 321' },
    { icon: Clock, text: 'Lun - Sáb: 10am - 8pm' },
    { icon: Mail, text: 'hola@calzados.com' }
  ];

  const socials = [
    { icon: Instagram, label: 'Instagram' },
    { icon: Youtube, label: 'YouTube' },
    { icon: Music, label: 'TikTok' },
    { icon: WhatsApp, label: 'WhatsApp' }
  ];

  return (
    <footer className="bg-shoe-100 text-shoe-800 mt-16 border-t border-shoe-200">
      {/* Franja superior */}
      <div className="border-b border-shoe-200">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-shoe-700">
            <span className="font-semibold text-shoe-brown">¿Dudas con tu talla?</span> Escríbenos y te asesoramos gratis.
          </p>
          <a
            href="https://wa.me/51987654321?text=Hola%2C%20necesito%20asesor%C3%ADa%20de%20talla"
            target="_blank"
            rel="noreferrer"
            className="btn-whatsapp px-5 py-2 text-sm"
          >
            <WhatsApp size={16} /> Hablemos por WhatsApp
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-shoe-brown flex items-center justify-center text-white shrink-0">
                <Sneaker size={22} />
              </span>
              <span className="font-serif text-lg font-semibold">
                Tienda de <span className="text-shoe-brown">Calzado</span>
              </span>
            </div>
            <p className="mt-4 text-sm text-shoe-700 leading-relaxed">
              Calzado con carácter. Diseños exclusivos, materiales premium
              y el ajuste perfecto para tu día a día.
            </p>
            <div className="flex gap-3 mt-5">
              {socials.map(s => (
                <a
                  key={s.label}
                  href="#"
                  onClick={e => e.preventDefault()}
                  title={s.label}
                  className="w-9 h-9 rounded-full bg-white border border-shoe-200 flex items-center justify-center text-sm hover:bg-shoe-brown hover:text-white transition"
                >
                  <s.icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-shoe-brown tracking-wide">Enlaces</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-shoe-700">
              <li><Link to="/" className="hover:text-shoe-900 transition">Inicio</Link></li>
              <li><Link to="/catalogo" className="hover:text-shoe-900 transition">Catálogo</Link></li>
              <li><Link to="/carrito" className="hover:text-shoe-900 transition">Carrito</Link></li>
              <li><Link to="/login" className="hover:text-shoe-900 transition">Iniciar sesión</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-shoe-brown tracking-wide">Atención al cliente</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-shoe-700">
              {features.map(f => (
                <li key={f.text} className="flex items-center gap-2.5">
                  <f.icon size={15} className="text-shoe-tan shrink-0" />
                  {f.text}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-shoe-brown tracking-wide">Contacto</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-shoe-700">
              {contact.map(c => (
                <li key={c.text} className="flex items-center gap-2.5">
                  <c.icon size={15} className="text-shoe-tan shrink-0" />
                  {c.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-shoe-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-shoe-700">
            &copy; {year} Tienda de Calzado — Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-2 text-xs text-shoe-700">
            <span className="px-2.5 py-1 bg-white border border-shoe-200 rounded-md">VISA</span>
            <span className="px-2.5 py-1 bg-white border border-shoe-200 rounded-md">YAPE</span>
            <span className="px-2.5 py-1 bg-white border border-shoe-200 rounded-md">PLIN</span>
            <span className="px-2.5 py-1 bg-white border border-shoe-200 rounded-md">EFECTIVO</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;