import { useEffect, useState } from 'react';
import { clientService } from '../../services';
import { User } from '../../types';
import { formatPrice, formatDate } from '../../utils/helpers';

const Clients = () => {
  const [clients, setClients] = useState<(User & { compras?: number; totalGastado?: number; esFrecuente?: boolean })[]>([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState('');

  const load = async (query: string, sort: string) => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = {};
      if (query) params.busqueda = query;
      if (sort) params.ordenado = sort;
      const data = await clientService.getAll(params);
      setClients(data);
    } catch (err) {
      console.error('Error cargando clientes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => load(busqueda, orden), 300);
    return () => clearTimeout(timer);
  }, [busqueda, orden]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-shoe-dark">Gestión de Clientes</h2>
          <p className="text-sm text-shoe-muted">{clients.length} clientes registrados</p>
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            placeholder="Buscar cliente..."
            className="px-4 py-2 text-sm border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-shoe-tan"
          />
          <select value={orden} onChange={e => setOrden(e.target.value)} className="px-4 py-2 text-sm border border-gray-200 rounded-full focus:outline-none">
            <option value="">Ordenar</option>
            <option value="compras">Por nº de compras</option>
            <option value="gasto">Por total gastado</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-shoe-muted">Cargando...</div>
      ) : (
        <div className="bg-white rounded-2xl border border-shoe-tan/15 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-shoe-muted bg-shoe-cream/60">
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Contacto</th>
                <th className="px-4 py-3">Compras</th>
                <th className="px-4 py-3">Total gastado</th>
                <th className="px-4 py-3">Registro</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {clients.map(c => (
                <tr key={c.id} className="border-b border-gray-100 hover:bg-shoe-cream/30">
                  <td className="px-4 py-3">
                    <p className="font-medium">{c.nombre} {c.apellido}</p>
                    {c.esFrecuente && (
                      <span className="text-xs bg-shoe-gold/20 text-shoe-gold px-2 py-0.5 rounded-full font-semibold mt-0.5 inline-block">
                        Cliente frecuente
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <p>{c.email}</p>
                    <p className="text-shoe-muted text-xs">{c.telefono || '-'}</p>
                  </td>
                  <td className="px-4 py-3">{c.compras || 0}</td>
                  <td className="px-4 py-3 font-semibold text-shoe-brown">
                    {formatPrice(c.totalGastado || 0)}
                  </td>
                  <td className="px-4 py-3 text-shoe-muted">{formatDate(c.createdAt || '')}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${c.activo ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                      {c.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Clients;