import { Download, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  InventoryMovement,
  MovementType,
  PaymentMethod,
  SaleRecord,
  ShopSettings,
} from '../types/bakery';
import { downloadCsv, formatCurrency, formatDateTime } from '../utils/formatters';

interface MovementsViewProps {
  movements: InventoryMovement[];
  sales: SaleRecord[];
  settings: ShopSettings;
}

const MOVEMENT_LABELS: Record<MovementType, string> = {
  entrada: 'Entrada / Horneado',
  venta: 'Venta POS',
  merma: 'Merma',
  ajuste: 'Ajuste manual',
  traspaso: 'Traspaso ubicación',
  anulacion: 'Anulación venta',
};

export function MovementsView({
  movements,
  sales,
  settings,
}: MovementsViewProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | MovementType>('all');

  const topCakes = useMemo(() => {
    const map = new Map<string, { name: string; sku: string; units: number; revenue: number }>();
    for (const sale of sales) {
      if (sale.status !== 'completada') continue;
      for (const item of sale.items) {
        const existing = map.get(item.cakeId);
        if (existing) {
          existing.units += item.quantity;
          existing.revenue += item.subtotal;
        } else {
          map.set(item.cakeId, {
            name: item.name,
            sku: item.sku,
            units: item.quantity,
            revenue: item.subtotal,
          });
        }
      }
    }
    const list = Array.from(map.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
    const maxRev = list[0]?.revenue || 1;
    return { list, maxRev };
  }, [sales]);

  const paymentBreakdown = useMemo(() => {
    const totals: Record<PaymentMethod, number> = {
      Efectivo: 0,
      Tarjeta: 0,
      Transferencia: 0,
    };
    let grandTotal = 0;
    for (const sale of sales) {
      if (sale.status !== 'completada') continue;
      totals[sale.paymentMethod] += sale.total;
      grandTotal += sale.total;
    }
    return (['Efectivo', 'Tarjeta', 'Transferencia'] as PaymentMethod[]).map((method) => ({
      method,
      amount: totals[method],
      percent: grandTotal > 0 ? Math.round((totals[method] / grandTotal) * 100) : 0,
    }));
  }, [sales]);

  const filteredMovements = useMemo(() => {
    const q = search.trim().toLowerCase();
    return movements.filter((m) => {
      const matchesType = typeFilter === 'all' || m.type === typeFilter;
      const matchesQuery =
        !q ||
        m.cakeName.toLowerCase().includes(q) ||
        m.sku.toLowerCase().includes(q) ||
        m.reason.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [movements, typeFilter, search]);

  const handleExportCsv = () => {
    downloadCsv(
      `kardex_tortas_${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Fecha',
        'SKU',
        'Producto',
        'Tipo',
        'Variación',
        'Stock Anterior',
        'Stock Nuevo',
        'Operador',
        'Motivo',
      ],
      filteredMovements.map((m) => [
        formatDateTime(m.createdAt),
        m.sku,
        m.cakeName,
        MOVEMENT_LABELS[m.type],
        m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta,
        m.previousStock,
        m.newStock,
        m.operatorName,
        m.reason,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Kardex y Traspasos de Stock
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Historial auditable de horneados, ventas, mermas y traspasos entre cámara fría y vitrina.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-baseline justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Tortas con Mayor Facturación
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Top 5 ventas válidas
            </span>
          </div>

          {topCakes.list.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Aún no hay ventas completadas.
            </p>
          ) : (
            <div className="space-y-3.5">
              {topCakes.list.map((row) => {
                const widthPct = Math.max(6, Math.round((row.revenue / topCakes.maxRev) * 100));
                return (
                  <div key={row.sku} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        {row.name}
                      </span>
                      <span className="font-mono text-slate-600 dark:text-slate-400 tabular-nums shrink-0">
                        {row.units} uds ·{' '}
                        <strong className="text-slate-900 dark:text-slate-100">
                          {formatCurrency(row.revenue, settings.currencySymbol)}
                        </strong>
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-rose-600 rounded-full transition-all duration-200"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-baseline justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Ingresos por Método de Pago
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Distribución acumulada
            </span>
          </div>

          <div className="space-y-4 pt-1">
            {paymentBreakdown.map((item) => (
              <div key={item.method} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {item.method}
                  </span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {item.percent}% ·{' '}
                    <strong className="text-slate-900 dark:text-slate-100">
                      {formatCurrency(item.amount, settings.currencySymbol)}
                    </strong>
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-700 dark:bg-slate-400 rounded-full transition-all duration-200"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por producto, SKU o motivo..."
              aria-label="Buscar en kardex"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'venta', label: 'Ventas' },
                { id: 'entrada', label: 'Entradas' },
                { id: 'traspaso', label: 'Traspasos' },
                { id: 'merma', label: 'Mermas' },
                { id: 'ajuste', label: 'Ajustes' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Exportar Kardex</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Fecha y Hora</th>
                <th className="py-3 px-4">Producto</th>
                <th className="py-3 px-4">Tipo</th>
                <th className="py-3 px-4 text-right">Variación</th>
                <th className="py-3 px-4 text-right">Anterior</th>
                <th className="py-3 px-4 text-right">Final</th>
                <th className="py-3 px-4">Motivo / Responsable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filteredMovements.map((mov) => (
                <tr
                  key={mov.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {formatDateTime(mov.createdAt)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <p className="font-medium text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
                      {mov.cakeName}
                    </p>
                    <p className="font-mono text-xs text-slate-400">{mov.sku}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {MOVEMENT_LABELS[mov.type]}
                  </td>
                  <td
                    className={`py-3 px-4 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                      mov.type === 'traspaso'
                        ? 'text-sky-600 dark:text-sky-400'
                        : mov.quantityDelta > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {mov.type === 'traspaso'
                      ? 'Traslado'
                      : mov.quantityDelta > 0
                      ? `+${mov.quantityDelta}`
                      : mov.quantityDelta}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {mov.previousStock}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                    {mov.newStock}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 min-w-[220px]">
                    <p>{mov.reason}</p>
                    <p className="text-[11px] text-slate-400">{mov.operatorName}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
