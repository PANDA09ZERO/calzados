import { useEffect, useState } from 'react';
import { clientService } from '../../services';
import { User } from '../../types';
import { formatPrice, formatDate } from '../../utils/helpers';
import { PageHeader, StatGrid, StatTile, RecordGrid, RecordTile, Empty, searchInput } from '../../components/admin/bento';

type ClienteAdmin = User & { compras?: number; totalGastado?: number; esFrecuente?: boolean };

const Clients = () => {
  const [clients, setClients] = useState<ClienteAdmin[]>([]);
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

  const frecuentes = clients.filter(c => c.esFrecuente).length;
  const totalVendido = clients.reduce((acc, c) => acc + (c.totalGastado || 0), 0);

  return (
    <div>
      <PageHeader
        title="Clientes"
        subtitle={`${clients.length} registrados`}
        actions={
          <>
            <input
              type="text"
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              placeholder="Buscar cliente"
              className={searchInput}
            />
            <select
              value={orden}
              onChange={e => setOrden(e.target.value)}
              className="px-4 py-2 text-sm bg-white border border-shoe-200 rounded-full focus:outline-none"
              aria-label="Ordenar"
            >
              <option value="">Orden</option>
              <option value="compras">Más compras</option>
              <option value="gasto">Mayor gasto</option>
            </select>
          </>
        }
      />

      <StatGrid>
        <StatTile label="Clientes" value={clients.length} dark />
        <StatTile label="Frecuentes" value={frecuentes} />
        <StatTile label="Total vendido" value={formatPrice(totalVendido)} />
        <StatTile label="Activos" value={clients.filter(c => c.activo).length} />
      </StatGrid>

      {loading ? (
        <p className="py-12 text-center text-sm text-shoe-muted">Cargando…</p>
      ) : (
        <RecordGrid>
          {clients.length === 0 && <Empty>No encontramos clientes con esa búsqueda.</Empty>}
          {clients.map(c => (
            <RecordTile
              key={c.id}
              title={`${c.nombre} ${c.apellido}`}
              subtitle={c.email}
              badge={
                c.esFrecuente ? (
                  <span className="badge bg-shoe-cream text-shoe-800">Frecuente</span>
                ) : (
                  <span className={`badge ${c.activo ? 'bg-green-50 text-green-800' : 'bg-shoe-100 text-shoe-600'}`}>
                    {c.activo ? 'Activo' : 'Inactivo'}
                  </span>
                )
              }
              meta={[
                { label: 'Compras', value: c.compras || 0 },
                { label: 'Total gastado', value: formatPrice(c.totalGastado || 0) },
                { label: 'Teléfono', value: c.telefono || '—' },
                { label: 'Registro', value: formatDate(c.createdAt || '') }
              ]}
            />
          ))}
        </RecordGrid>
      )}
    </div>
  );
};

export default Clients;
