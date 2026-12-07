import { useEffect, useState } from 'react';
import { reportService } from '../../services';
import { DashboardData } from '../../types';
import { formatPrice, formatDateTime } from '../../utils/helpers';
import {
  ClipboardList, Clock, CheckCircle2, Package, Truck, Ban, AlertTriangle, Wallet, Calendar, Trophy, Tag
} from '../../components/common/icons';

const statusCards = [
  { key: 'total_pedidos', label: 'Total', tone: 'bg-shoe-100 text-shoe-700', icon: ClipboardList },
  { key: 'pendientes', label: 'Pendientes', tone: 'bg-amber-50 text-amber-800', icon: Clock },
  { key: 'confirmados', label: 'Confirmados', tone: 'bg-shoe-100 text-shoe-700', icon: CheckCircle2 },
  { key: 'preparados', label: 'Preparando', tone: 'bg-shoe-100 text-shoe-700', icon: Package },
  { key: 'entregados', label: 'Entregados', tone: 'bg-green-50 text-green-800', icon: Truck },
  { key: 'cancelados', label: 'Cancelados', tone: 'bg-red-50 text-red-800', icon: Ban }
];

const Dashboard = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await reportService.dashboard();
        setData(res);
      } catch (error) {
        console.error('Error cargando dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="tile h-28 animate-pulse bg-shoe-100" />
        ))}
      </div>
    );
  }

  if (!data) {
    return <div className="text-center py-16 text-shoe-muted">No hay datos disponibles.</div>;
  }

  const maxVentas = Math.max(...(data.ventas7dias || []).map(d => Number(d.ventas)), 1);

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Bento superior: ventas destacadas + inventario */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div className="col-span-2 rounded-3xl bg-shoe-dark text-white p-6 md:p-7 flex flex-col justify-between min-h-[170px]">
          <div className="flex items-center gap-2 text-white/70 text-sm">
            <Wallet size={16} /> Ventas de hoy
          </div>
          <p className="mt-6 font-serif text-4xl md:text-5xl font-semibold">
            {formatPrice(Number(data.ventasHoy) || 0)}
          </p>
        </div>

        <div className="tile p-5 flex flex-col justify-between">
          <Calendar size={18} className="text-shoe-brown" />
          <div className="mt-4">
            <p className="text-xs text-shoe-muted">Ventas del mes</p>
            <p className="mt-1 text-xl md:text-2xl font-semibold text-shoe-900">{formatPrice(Number(data.ventasMes) || 0)}</p>
          </div>
        </div>

        <div className="tile p-5 flex flex-col justify-between">
          <Package size={18} className="text-shoe-brown" />
          <div className="mt-4">
            <p className="text-xs text-shoe-muted">Productos</p>
            <p className="mt-1 text-xl md:text-2xl font-semibold text-shoe-900">{data.productos.total_productos || 0}</p>
            <p className="text-xs text-shoe-muted mt-0.5">{data.productos.disponibles || 0} disponibles</p>
          </div>
        </div>

        <div className="tile p-5">
          <AlertTriangle size={18} className="text-amber-700" />
          <p className="mt-4 text-xs text-shoe-muted">Stock bajo</p>
          <p className="mt-1 text-2xl font-semibold text-shoe-900">{data.productos.stock_bajo || 0}</p>
        </div>

        <div className="tile p-5">
          <Ban size={18} className="text-shoe-muted" />
          <p className="mt-4 text-xs text-shoe-muted">Agotados</p>
          <p className="mt-1 text-2xl font-semibold text-shoe-900">{data.productos.agotados || 0}</p>
        </div>
      </section>

      {/* Pedidos por estado */}
      <section className="tile p-5 md:p-6">
        <h2 className="font-serif text-lg font-semibold text-shoe-900 mb-4">Pedidos por estado</h2>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2.5 md:gap-3">
          {statusCards.map(card => (
            <div key={card.key} className={`rounded-2xl p-4 ${card.tone}`}>
              <card.icon size={18} />
              <p className="mt-3 text-2xl font-semibold">{data.pedidos[card.key as keyof typeof data.pedidos] || 0}</p>
              <p className="text-xs mt-0.5 opacity-80">{card.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Gráfico y listas */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-3 md:gap-4">
        {data.ventas7dias && data.ventas7dias.length > 0 && (
          <div className="tile p-5 md:p-6 lg:col-span-2">
            <h2 className="font-serif text-lg font-semibold text-shoe-900 mb-5">Últimos 7 días</h2>
            <div className="flex items-end gap-2 h-44">
              {data.ventas7dias.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full bg-shoe-brown/80 rounded-t-lg"
                    style={{ height: `${Math.max(4, (Number(d.ventas) / maxVentas) * 100)}%` }}
                    title={formatPrice(Number(d.ventas))}
                  />
                  <span className="text-[10px] text-shoe-muted">{formatDateTime(d.fecha).split(',')[0]}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="tile p-5 md:p-6">
          <h2 className="font-serif text-lg font-semibold text-shoe-900 mb-4 flex items-center gap-2">
            <Tag size={16} className="text-shoe-tan" /> Promociones activas
          </h2>
          {(data.promocionesActivas || []).length === 0 ? (
            <p className="text-sm text-shoe-muted">No hay promociones activas.</p>
          ) : (
            <ul className="space-y-2">
              {data.promocionesActivas.map(p => (
                <li key={p.id} className="flex items-center justify-between rounded-xl bg-shoe-50 border border-shoe-200 p-3">
                  <span className="text-sm text-shoe-900">{p.nombre}</span>
                  <span className="badge bg-shoe-cream text-shoe-800">
                    {p.tipoDescuento === 'porcentaje' ? `${p.valorDescuento}%` : `S/ ${p.valorDescuento}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Más vendidos */}
      <section className="tile p-5 md:p-6">
        <h2 className="font-serif text-lg font-semibold text-shoe-900 mb-4 flex items-center gap-2">
          <Trophy size={16} className="text-shoe-tan" /> Más vendidos
        </h2>
        {(data.masVendidos || []).length === 0 ? (
          <p className="text-sm text-shoe-muted">Sin datos de ventas.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[320px]">
              <thead>
                <tr className="text-left text-shoe-muted border-b border-shoe-200">
                  <th className="py-2.5 font-medium">Producto</th>
                  <th className="py-2.5 font-medium">Unidades</th>
                  <th className="py-2.5 font-medium text-right">Ingreso</th>
                </tr>
              </thead>
              <tbody>
                {data.masVendidos.slice(0, 5).map(p => (
                  <tr key={p.id} className="border-b border-shoe-100 last:border-0">
                    <td className="py-3 text-shoe-900">{p.nombre}</td>
                    <td className="py-3 text-shoe-700">{p.total_vendido}</td>
                    <td className="py-3 text-right font-semibold text-shoe-900">{formatPrice(Number(p.ingreso))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
