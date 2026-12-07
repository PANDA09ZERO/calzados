import { useEffect, useState } from 'react';
import { configService } from '../../services';

const Config = () => {
  const [config, setConfig] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const fields = [
    { key: 'tienda_nombre', label: 'Nombre de la tienda', type: 'text' },
    { key: 'tienda_logo', label: 'URL del logotipo', type: 'text' },
    { key: 'whatsapp_numero', label: 'Número de WhatsApp', type: 'text' },
    { key: 'direccion', label: 'Dirección', type: 'text' },
    { key: 'horarios', label: 'Horarios de atención', type: 'text' },
    { key: 'moneda', label: 'Moneda', type: 'text' },
    { key: 'redes_facebook', label: 'URL Facebook', type: 'text' },
    { key: 'redes_instagram', label: 'URL Instagram', type: 'text' },
    { key: 'redes_tiktok', label: 'URL TikTok', type: 'text' },
    { key: 'metodos_entrega', label: 'Métodos de entrega', type: 'text' },
    { key: 'mensaje_whatsapp_pedido', label: 'Mensaje WhatsApp para pedidos', type: 'textarea' }
  ];

  const load = async () => {
    setLoading(true);
    try {
      const data = await configService.getAll();
      setConfig(data);
    } catch (err) {
      console.error('Error cargando configuración:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setError('');
    try {
      await configService.update(config);
      setMsg('Configuración guardada correctamente.');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al guardar configuración.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "mt-1 w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-shoe-tan";

  return (
    <div>
      <h2 className="font-serif text-xl font-bold text-shoe-dark mb-6">Configuración del Sistema</h2>

      {loading ? (
        <div className="text-center py-12 text-shoe-muted">Cargando...</div>
      ) : (
        <form onSubmit={handleSubmit} className="max-w-2xl bg-white rounded-2xl border border-shoe-tan/15 p-6">
          <div className="space-y-4">
            {fields.map(field => (
              <div key={field.key}>
                <label className="text-sm font-medium text-gray-700">{field.label}</label>
                {field.type === 'textarea' ? (
                  <textarea
                    value={config[field.key] || ''}
                    onChange={e => setConfig({ ...config, [field.key]: e.target.value })}
                    rows={3}
                    className={inputClass}
                  />
                ) : (
                  <input
                    type={field.type}
                    value={config[field.key] || ''}
                    onChange={e => setConfig({ ...config, [field.key]: e.target.value })}
                    className={inputClass}
                  />
                )}
              </div>
            ))}
          </div>

          {msg && <p className="mt-4 text-sm text-green-600 bg-green-50 rounded-lg p-3">{msg}</p>}
          {error && <p className="mt-4 text-sm text-red-600 bg-red-50 rounded-lg p-3">{error}</p>}

          <div className="mt-6">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-shoe-brown text-white rounded-full font-semibold hover:bg-shoe-tan transition disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar configuración'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default Config;