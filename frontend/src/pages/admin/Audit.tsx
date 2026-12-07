import { useEffect, useState } from 'react';
import { auditService } from '../../services';
import { AuditLog } from '../../types';
import { formatDateTime } from '../../utils/helpers';
import { PageHeader, RecordGrid, RecordTile, Empty, ghostButton } from '../../components/admin/bento';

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
    auth: 'bg-shoe-100 text-shoe-700',
    productos: 'bg-shoe-100 text-shoe-brown',
    categorias: 'bg-green-100 text-green-700',
    marcas: 'bg-green-100 text-green-700',
    inventario: 'bg-shoe-100 text-shoe-brown',
    pedidos: 'bg-orange-100 text-orange-700',
    usuarios: 'bg-red-100 text-red-700',
    promociones: 'bg-yellow-100 text-yellow-700',
    configuracion: 'bg-shoe-100 text-shoe-brown'
  };

  return (
    <div>
      <PageHeader
        title="Auditoría"
        subtitle="Historial de acciones administrativas"
        actions={
          <select
            value={filtroModulo}
            onChange={e => { setFiltroModulo(e.target.value); setPagina(1); }}
            className="px-4 py-2 text-sm bg-white border border-shoe-200 rounded-full focus:outline-none"
            aria-label="Filtrar por módulo"
          >
            <option value="">Todos los módulos</option>
            {modulos.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        }
      />

      {loading ? (
        <p className="py-12 text-center text-sm text-shoe-muted">Cargando…</p>
      ) : (
        <>
          <RecordGrid>
            {logs.length === 0 && <Empty>No hay registros para este módulo.</Empty>}
            {logs.map(l => (
              <RecordTile
                key={l.id}
                title={l.accion}
                subtitle={formatDateTime(l.fecha)}
                badge={
                  <span className={`badge ${moduloColors[l.modulo] || 'bg-shoe-100 text-shoe-700'}`}>{l.modulo}</span>
                }
                meta={[
                  { label: 'Usuario', value: l.usuario ? `${l.usuario.nombre} ${l.usuario.apellido}` : 'Sistema' },
                  { label: 'Elemento', value: l.elementoAfectado || '—' }
                ]}
              />
            ))}
          </RecordGrid>

          {totalPaginas > 1 && (
            <div className="flex justify-center items-center gap-3 mt-6">
              <button
                onClick={() => setPagina(p => Math.max(1, p - 1))}
                disabled={pagina === 1}
                className={`${ghostButton} disabled:opacity-40`}
              >
                ← Anterior
              </button>
              <span className="text-sm text-shoe-muted">Página {pagina} de {totalPaginas}</span>
              <button
                onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))}
                disabled={pagina === totalPaginas}
                className={`${ghostButton} disabled:opacity-40`}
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