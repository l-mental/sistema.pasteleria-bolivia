import { useMemo, useState } from 'react';
import {
  ActiveView,
  CakeProduct,
  ClientRecord,
  DashboardPeriod,
  SaleRecord,
  ShopSettings,
} from '../types/bakery';
import { formatCurrency, getStockStatus } from '../utils/formatters';

interface TableroViewProps {
  cakes: CakeProduct[];
  sales: SaleRecord[];
  clients: ClientRecord[];
  settings: ShopSettings;
  onNavigate: (view: ActiveView, lineFilter?: string) => void;
  onNewQuote: () => void;
}

const PERIODS: DashboardPeriod[] = [
  'Día',
  'Semana',
  'Mes',
  'Bimestre',
  'Trimestre',
  'Año',
];

function getPeriodDays(period: DashboardPeriod): number {
  switch (period) {
    case 'Día':
      return 1;
    case 'Semana':
      return 7;
    case 'Mes':
      return 30;
    case 'Bimestre':
      return 60;
    case 'Trimestre':
      return 90;
    case 'Año':
      return 365;
  }
}

export function TableroView({
  cakes,
  sales,
  clients,
  settings,
  onNavigate,
  onNewQuote,
}: TableroViewProps) {
  const [period, setPeriod] = useState<DashboardPeriod>('Mes');

  const completedSales = useMemo(
    () => sales.filter((s) => s.status === 'completada'),
    [sales]
  );

  const totalRevenue = useMemo(
    () => completedSales.reduce((sum, s) => sum + s.total, 0),
    [completedSales]
  );

  const totalUnits = useMemo(
    () => cakes.reduce((sum, c) => sum + c.stock, 0),
    [cakes]
  );

  const lowStockCount = useMemo(
    () => cakes.filter((c) => getStockStatus(c) !== 'normal').length,
    [cakes]
  );

  const periodStats = useMemo(() => {
    const days = getPeriodDays(period);
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    const windowSales = completedSales.filter(
      (s) => new Date(s.createdAt).getTime() >= cutoff
    );
    const revenue = windowSales.reduce((sum, s) => sum + s.total, 0);
    const avg = windowSales.length > 0 ? revenue / windowSales.length : 0;
    return {
      operations: windowSales.length,
      revenue,
      avgTicket: avg,
    };
  }, [completedSales, period]);

  const distributionByLine = useMemo(() => {
    const map = new Map<string, { line: string; count: number; units: number }>();
    for (const cake of cakes) {
      const key = cake.line || cake.category;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        existing.units += cake.stock;
      } else {
        map.set(key, { line: key, count: 1, units: cake.stock });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.units - a.units);
  }, [cakes]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#2A1721] dark:text-rose-50">
            Tablero Operativo
          </h1>
          <p className="text-xs text-rose-950/60 dark:text-rose-200/60 mt-1">
            Catálogo maestro y facturación en Bolivianos ({settings.secondaryCurrencySymbol}) · Control de vitrina y pedidos
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onNewQuote}
            className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Nueva cotización PDF
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pos')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#3B1F2B] hover:bg-[#4D2938] dark:bg-pink-700 dark:hover:bg-pink-600 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            POS Mostrador
          </button>
          <button
            type="button"
            onClick={() => onNavigate('catalogo')}
            className="px-4 py-2 text-xs font-medium text-[#3B1F2B] dark:text-rose-100 bg-white dark:bg-[#24141D] border border-rose-200 dark:border-[#3E2432] hover:bg-rose-50 dark:hover:bg-[#2F1A26] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Ver catálogo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#24141D] border border-rose-100 dark:border-[#3E2432] rounded-xl p-5">
          <p className="text-xs font-medium text-rose-950/60 dark:text-rose-200/60">
            Recaudación neta (Bs)
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatCurrency(totalRevenue, settings.currencySymbol)}
          </p>
          <p className="mt-1.5 text-xs text-rose-950/55 dark:text-rose-200/55 tabular-nums">
            {completedSales.length} operaciones registradas
          </p>
        </div>

        <div className="bg-white dark:bg-[#24141D] border border-rose-100 dark:border-[#3E2432] rounded-xl p-5">
          <p className="text-xs font-medium text-rose-950/60 dark:text-rose-200/60">
            Unidades en vitrina y cámaras
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#2A1721] dark:text-rose-50 tabular-nums">
            {totalUnits.toLocaleString('es-BO')}
          </p>
          <p className="mt-1.5 text-xs text-rose-950/55 dark:text-rose-200/55 tabular-nums">
            {cakes.length} variedades de tortas activas
          </p>
        </div>

        <div className="bg-white dark:bg-[#24141D] border border-rose-100 dark:border-[#3E2432] rounded-xl p-5">
          <p className="text-xs font-medium text-rose-950/60 dark:text-rose-200/60">
            Clientes y eventos
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-pink-600 dark:text-pink-400 tabular-nums">
            {clients.length}
          </p>
          <p className="mt-1.5 text-xs text-rose-950/55 dark:text-rose-200/55">
            Particulares, empresas y eventos
          </p>
        </div>

        <div className="bg-white dark:bg-[#24141D] border border-rose-100 dark:border-[#3E2432] rounded-xl p-5">
          <p className="text-xs font-medium text-rose-950/60 dark:text-rose-200/60">
            Tortas bajo mínimo
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
            {lowStockCount}
          </p>
          <p className="mt-1.5 text-xs text-rose-950/55 dark:text-rose-200/55">
            Ítems con stock &le; mínimo requerido
          </p>
        </div>
      </div>

      <section className="bg-white dark:bg-[#24141D] border border-rose-100 dark:border-[#3E2432] rounded-xl p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#2A1721] dark:text-rose-50">
              Desempeño por periodo (Bs)
            </h2>
            <p className="text-xs text-rose-950/60 dark:text-rose-200/60 mt-0.5">
              Resumen de operaciones y ticket promedio según ventana temporal.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-rose-50 dark:bg-[#1A0E14] rounded-lg overflow-x-auto">
            {PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  period === p
                    ? 'bg-white dark:bg-[#311B27] text-rose-700 dark:text-rose-200 shadow-xs'
                    : 'text-rose-950/65 dark:text-rose-200/60 hover:text-rose-900 dark:hover:text-rose-100'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-3 border-t border-rose-100 dark:border-[#3E2432]">
          <div>
            <p className="text-xs text-rose-950/60 dark:text-rose-200/60">Operaciones</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-[#2A1721] dark:text-rose-50 tabular-nums">
              {periodStats.operations}
            </p>
          </div>

          <div>
            <p className="text-xs text-rose-950/60 dark:text-rose-200/60">
              Total recaudado (Bs)
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatCurrency(periodStats.revenue, settings.currencySymbol)}
            </p>
          </div>

          <div>
            <p className="text-xs text-rose-950/60 dark:text-rose-200/60">Ticket promedio</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
              {formatCurrency(periodStats.avgTicket, settings.currencySymbol)}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-[#24141D] border border-rose-100 dark:border-[#3E2432] rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#2A1721] dark:text-rose-50">
              Distribución de inventario por línea
            </h2>
            <p className="text-xs text-rose-950/60 dark:text-rose-200/60 mt-0.5">
              Conteo de variedades y stock físico agrupado por sabor o línea de pastelería.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('catalogo')}
            className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            Explorar todo el catálogo
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3">
          {distributionByLine.map((item) => (
            <button
              key={item.line}
              type="button"
              onClick={() => onNavigate('catalogo', item.line)}
              className="text-left p-4 rounded-xl border border-rose-100 dark:border-[#3E2432] bg-rose-50/40 dark:bg-[#1A0E14] hover:border-rose-400 dark:hover:border-rose-500 transition-colors"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-600 dark:text-rose-400 truncate">
                {item.line}
              </p>
              <p className="mt-2 font-mono text-xl font-bold text-[#2A1721] dark:text-rose-50 tabular-nums">
                {item.count}
              </p>
              <p className="mt-0.5 text-xs text-rose-950/55 dark:text-rose-200/55 tabular-nums">
                {item.units} uds
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
