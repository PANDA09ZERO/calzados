import { useEffect, useState } from 'react';
import { auditService } from '../../services';
import { AuditLog } from '../../types';
import { formatDateTime } from '../../utils/helpers';

const Audit = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroModulo, setFiltroModulo] = useState('');
  const [modulos, setModulos] = useState<string[]>([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  const load = async (modulo: string, page: number) => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { pagina: page, limite: 50 };
      if (modulo) params.modulo = modulo;

      const data = await auditService.getAll(params);
      setLogs(data.registros || []);
      setTotalPaginas(data.paginas || 1);
    } catch (err) {
      console.error('Error cargando auditoría:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadModulos = async () => {
    try {
      setModulos(await auditService.getModulos());
    } catch (err) {
      console.error('Error cargando módulos:', err);
    }
  };

  useEffect(() => {
    loadModulos();
  }, []);

  useEffect(() => { load(filtroModulo, pagina); }, [filtroModulo, pagina]);

  const moduloColors: Record<string, string> = {
    auth: 'bg-gray-100 text-gray-700',
    productos: 'bg-blue-100 text-blue-700',
    categorias: 'bg-green-100 text-green-700',
    marcas: 'bg-green-100 text-green-700',
    inventario: 'bg-purple-100 text-purple-700',
    pedidos: 'bg-orange-100 text-orange-700',
    usuarios: 'bg-red-100 text-red-700',
    promociones: 'bg-yellow-100 text-yellow-700',
    configuracion: 'bg-indigo-100 text-indigo-700'
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-shoe-dark">Auditoría</h2>
          <p className="text-sm text-shoe-muted">Historial de acciones administrativas</p>
        </div>
        <select value={filtroModulo} onChange={e => { setFiltroModulo(e.target.value); setPagina(1); }} className="px-4 py-2 text-sm border border-gray-200 rounded-full">
          <option value="">Todos los módulos</option>
          {modulos.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-shoe-muted">Cargando...</div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-shoe-tan/15 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-shoe-muted bg-shoe-cream/60">
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Usuario</th>
                  <th className="px-4 py-3">Módulo</th>
                  <th className="px-4 py-3">Acción</th>
                  <th className="px-4 py-3">Elemento afectado</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(l => (
                  <tr key={l.id} className="border-b border-gray-100 hover:bg-shoe-cream/30">
                    <td className="px-4 py-3 text-shoe-muted">{formatDateTime(l.fecha)}</td>
                    <td className="px-4 py-3">
                      {l.usuario ? `${l.usuario.nombre} ${l.usuario.apellido}` : 'Sistema'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-xs rounded-full ${moduloColors[l.modulo] || 'bg-gray-100'}`}>
                        {l.modulo}
                      </span>
                    </td>
                    <td className="px-4 py-3">{l.accion}</td>
                    <td className="px-4 py-3 text-shoe-muted">{l.elementoAfectado || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPaginas > 1 && (
            <div className="flex justify-center gap-4 mt-4">
              <button
                onClick={() => setPagina(p => Math.max(1, p - 1))}
                disabled={pagina === 1}
                className="px-4 py-2 text-sm border border-shoe-tan text-shoe-brown rounded-full disabled:opacity-40"
              >
                ← Anterior
              </button>
              <span className="text-sm text-shoe-muted self-center">Página {pagina} de {totalPaginas}</span>
              <button
                onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))}
                disabled={pagina === totalPaginas}
                className="px-4 py-2 text-sm border border-shoe-tan text-shoe-brown rounded-full disabled:opacity-40"
              >
                Siguiente →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Audit;