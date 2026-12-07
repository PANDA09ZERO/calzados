import { useEffect, useState } from 'react';
import { reportService } from '../../services';
import { DashboardData } from '../../types';
import { formatPrice, formatDateTime } from '../../utils/helpers';
import {
  ClipboardList, Clock, CheckCircle2, Package, Truck, Ban, AlertTriangle, Wallet, Calendar, Trophy, Tag
} from '../../components/common/icons';

const statusCards = [
  { key: 'total_pedidos', label: 'Total pedidos', color: 'bg-slate-100 text-slate-700', icon: ClipboardList },
  { key: 'pendientes', label: 'Pendientes', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  { key: 'confirmados', label: 'Confirmados', color: 'bg-blue-100 text-blue-700', icon: CheckCircle2 },
  { key: 'preparados', label: 'Preparando', color: 'bg-purple-100 text-purple-700', icon: Package },
  { key: 'entregados', label: 'Entregados', color: 'bg-green-100 text-green-700', icon: Truck },
  { key: 'cancelados', label: 'Cancelados', color: 'bg-red-100 text-red-700', icon: Ban }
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="tile h-28 animate-pulse bg-shoe-100/60" />
        ))}
      </div>
    );
  }

  if (!data) {
    return <div className="text-center py-16 text-shoe-muted">No hay datos disponibles.</div>;
  }

  const maxVentas = Math.max(...(data.ventas7dias || []).map(d => Number(d.ventas)), 1);

  const kpiProductos = [
    { label: 'Total', value: data.productos.total_productos || 0, icon: Package, color: 'from-shoe-dark to-shoe-brown', text: 'text-white' },
    { label: 'Disponibles', value: data.productos.disponibles || 0, icon: CheckCircle2, color: 'from-emerald-500 to-emerald-600', text: 'text-white' },
    { label: 'Stock bajo', value: data.productos.stock_bajo || 0, icon: AlertTriangle, color: 'from-orange-400 to-orange-500', text: 'text-white' },
    { label: 'Agotados', value: data.productos.agotados || 0, icon: Ban, color: 'from-red-500 to-red-600', text: 'text-white' }
  ];

  return (
    <div className="space-y-7">
      {/* KPI PRODUCTOS */}
      <section>
        <h2 className="text-sm font-bold text-shoe-muted uppercase tracking-wider mb-4">Productos</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {kpiProductos.map(card => (
            <div key={card.label} className={`card relative overflow-hidden p-5 bg-gradient-to-br ${card.color} hover:-translate-y-1`}>
              <span className="absolute -right-4 -bottom-4 opacity-15 text-white">
                <card.icon size={72} />
              </span>
              <p className={`text-xs font-medium ${card.text}/80`}>{card.label}</p>
              <p className={`text-3xl font-bold mt-1 ${card.text}`}>{card.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* VENTAS */}
      <section>
        <h2 className="text-sm font-bold text-shoe-muted uppercase tracking-wider mb-4">Ventas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="card p-6 flex items-center gap-4 hover:-translate-y-1">
            <span className="w-12 h-12 rounded-2xl bg-shoe-cream flex items-center justify-center text-shoe-brown">
              <Wallet size={22} />
            </span>
            <div>
              <p className="text-xs text-shoe-muted">Ventas de hoy</p>
              <p className="text-2xl font-bold text-shoe-800 mt-1">{formatPrice(Number(data.ventasHoy) || 0)}</p>
            </div>
          </div>
          <div className="card p-6 flex items-center gap-4 hover:-translate-y-1">
            <span className="w-12 h-12 rounded-2xl bg-shoe-cream flex items-center justify-center text-shoe-brown">
              <Calendar size={22} />
            </span>
            <div>
              <p className="text-xs text-shoe-muted">Ventas del mes</p>
              <p className="text-2xl font-bold text-shoe-800 mt-1">{formatPrice(Number(data.ventasMes) || 0)}</p>
            </div>
          </div>
        </div>

        {data.ventas7dias && data.ventas7dias.length > 0 && (
          <div className="card p-6 mt-4 hover:-translate-y-0">
            <h3 className="font-bold text-shoe-900 mb-4">Ventas últimos 7 días</h3>
            <div className="flex items-end gap-2 h-40">
              {data.ventas7dias.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group">
                  <div
                    className="w-full bg-gradient-to-t from-shoe-brown to-shoe-tan rounded-t-xl transition-all duration-300 group-hover:from-shoe-gold group-hover:to-shoe-tan"
                    style={{ height: `${Math.max(4, (Number(d.ventas) / maxVentas) * 100)}%` }}
                    title={formatPrice(Number(d.ventas))}
                  />
                  <span className="text-[10px] text-shoe-muted">{formatDateTime(d.fecha).split(',')[0]}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ESTADO DE PEDIDOS */}
      <section>
        <h2 className="text-sm font-bold text-shoe-muted uppercase tracking-wider mb-4">Pedidos</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {statusCards.map(card => (
            <div key={card.key} className="card p-4 flex flex-col items-center text-center hover:-translate-y-1">
              <card.icon size={22} className="text-shoe-muted" />
              <p className={`badge mt-3 ${card.color}`}>{card.label}</p>
              <p className="text-3xl font-bold mt-1">{data.pedidos[card.key as keyof typeof data.pedidos] || 0}</p>
            </div>
          ))}
        </div>
      </section>

      {/* MÁS VENDIDOS Y PROMOCIONES */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-bold text-shoe-900 mb-4 flex items-center gap-2">
            <Trophy size={18} className="text-shoe-gold" /> Más vendidos
          </h3>
          {(data.masVendidos || []).length === 0 ? (
            <p className="text-sm text-shoe-muted">Sin datos de ventas.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[320px]">
                <thead>
                  <tr className="text-left text-shoe-muted border-b border-shoe-100">
                    <th className="py-2.5">Producto</th>
                    <th className="py-2.5">Unidades</th>
                    <th className="py-2.5 text-right">Ingreso</th>
                  </tr>
                </thead>
                <tbody>
                  {data.masVendidos.slice(0, 5).map((p, i) => (
                    <tr key={p.id} className="border-b border-shoe-100/70 hover:bg-shoe-50 transition">
                      <td className="py-2.5 flex items-center gap-2">
                        <span className={`w-6 h-6 rounded-lg text-center text-xs font-bold flex items-center justify-center ${
                          i === 0 ? 'bg-shoe-gold text-shoe-900' : 'bg-shoe-100 text-shoe-muted'
                        }`}>
                          {i + 1}
                        </span>
                        {p.nombre}
                      </td>
                      <td className="py-2.5 font-semibold">{p.total_vendido}</td>
                      <td className="py-2.5 text-right font-bold text-shoe-800">{formatPrice(Number(p.ingreso))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card p-6">
          <h3 className="font-bold text-shoe-900 mb-4 flex items-center gap-2">
            <Tag size={18} className="text-shoe-tan" /> Promociones activas
          </h3>
          {(data.promocionesActivas || []).length === 0 ? (
            <p className="text-sm text-shoe-muted">No hay promociones activas.</p>
          ) : (
            <ul className="space-y-2.5">
              {data.promocionesActivas.map(p => (
                <li key={p.id} className="flex items-center justify-between bg-shoe-50 border border-shoe-100 rounded-xl p-3.5 hover:bg-shoe-100 transition">
                  <span className="text-sm font-medium text-shoe-900">{p.nombre}</span>
                  <span className="badge bg-shoe-gold text-shoe-900">
                    {p.tipoDescuento === 'porcentaje' ? `${p.valorDescuento}% OFF` : `S/ ${p.valorDescuento} OFF`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;