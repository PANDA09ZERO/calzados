import { ReactNode } from 'react';

// Piezas compartidas del panel admin: encabezado, estadísticas y registros en tarjetas.

export const PageHeader = ({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) => (
  <div className="mb-5 md:mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h2 className="font-serif text-2xl text-shoe-900">{title}</h2>
      {subtitle && <p className="text-sm text-shoe-muted mt-0.5">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-2 w-full md:w-auto">{actions}</div>}
  </div>
);

export const StatGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4 mb-5 md:mb-6">{children}</div>
);

export const StatTile = ({ label, value, dark = false }: { label: string; value: ReactNode; dark?: boolean }) => (
  <div className={`rounded-3xl p-5 border ${dark ? 'bg-shoe-dark text-white border-transparent' : 'bg-white border-shoe-200'}`}>
    <p className={`text-xs ${dark ? 'text-white/70' : 'text-shoe-muted'}`}>{label}</p>
    <p className="mt-2 text-2xl font-semibold">{value}</p>
  </div>
);

export const RecordGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">{children}</div>
);

export const Empty = ({ children }: { children: ReactNode }) => (
  <div className="col-span-full rounded-3xl border border-shoe-200 bg-white py-14 text-center text-sm text-shoe-muted">
    {children}
  </div>
);

export const RecordTile = ({
  title, subtitle, badge, meta = [], actions
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  meta?: { label: string; value: ReactNode }[];
  actions?: ReactNode;
}) => (
  <article className="bg-white rounded-3xl border border-shoe-200 p-5 flex flex-col gap-4">
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="font-semibold text-shoe-900 truncate">{title}</h3>
        {subtitle && <p className="text-sm text-shoe-muted truncate">{subtitle}</p>}
      </div>
      {badge}
    </header>
    {meta.length > 0 && (
      <dl className="grid grid-cols-2 gap-3 text-sm">
        {meta.map(m => (
          <div key={m.label} className="min-w-0">
            <dt className="text-xs text-shoe-muted">{m.label}</dt>
            <dd className="font-medium text-shoe-900 truncate">{m.value}</dd>
          </div>
        ))}
      </dl>
    )}
    {actions && <footer className="mt-auto pt-3 border-t border-shoe-100 flex flex-wrap gap-2">{actions}</footer>}
  </article>
);

export const ghostButton = 'px-3.5 py-1.5 text-sm rounded-full border border-shoe-300 text-shoe-800 hover:bg-shoe-100 transition-colors';
export const primaryButton = 'px-4 py-2 text-sm rounded-full bg-shoe-brown text-white font-medium hover:bg-shoe-600 transition-colors';
export const searchInput = 'px-4 py-2 text-sm bg-white border border-shoe-200 rounded-full w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-shoe-tan/40';
