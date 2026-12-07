import { useEffect, useState } from 'react';
import { Store } from './icons';

type InstallEvent = Event & { prompt: () => Promise<void> };

// Tarjeta para descargar la tienda como app (sirve sin internet)
const InstallTile = () => {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches
      || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) setInstalled(true);

    const onPrompt = (e: Event) => { e.preventDefault(); setEvt(e as InstallEvent); };
    const onInstalled = () => { setInstalled(true); setEvt(null); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) return null;

  const install = async () => {
    if (!evt) return;
    await evt.prompt();
    setEvt(null);
  };

  return (
    <div className="col-span-2 rounded-[1.75rem] bg-shoe-dark text-white p-5 md:p-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <span className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
          <Store size={20} className="text-shoe-gold" />
        </span>
        <div className="min-w-0">
          <p className="font-bold text-sm">Tu tienda en el celular</p>
          <p className="text-xs text-white/60 leading-relaxed">
            {evt
              ? 'Instálala y úsala sin internet.'
              : 'Android: menú ⋮ › Instalar app. iPhone: Compartir › Añadir a inicio.'}
          </p>
        </div>
      </div>
      {evt && (
        <button onClick={install} className="btn-gold px-4 py-2 text-xs shrink-0">Instalar</button>
      )}
    </div>
  );
};

export default InstallTile;
