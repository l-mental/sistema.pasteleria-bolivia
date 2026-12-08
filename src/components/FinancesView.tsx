import { useMemo } from 'react';
import { PaymentMethod, PurchaseRecord, SaleRecord, ShopSettings } from '../types/bakery';
import { formatCurrency, formatDateTime } from '../utils/formatters';

interface FinancesViewProps {
  sales: SaleRecord[];
  purchases: PurchaseRecord[];
  settings: ShopSettings;
}

export function FinancesView({ sales, purchases, settings }: FinancesViewProps) {
  const summary = useMemo(() => {
    const validSales = sales.filter((s) => s.status === 'completada');
    const grossRevenue = validSales.reduce((sum, s) => sum + s.total, 0);
    const productionCost = validSales.reduce((sum, s) => sum + s.totalCost, 0);
    const purchaseExpenses = purchases.reduce((sum, p) => sum + p.total, 0);
    const grossMargin = grossRevenue - productionCost;
    const netCashflow = grossRevenue - purchaseExpenses;

    const byPayment: Record<PaymentMethod, number> = {
      Efectivo: 0,
      Tarjeta: 0,
      Transferencia: 0,
    };
    for (const s of validSales) {
      byPayment[s.paymentMethod] += s.total;
    }

    return {
      grossRevenue,
      productionCost,
      purchaseExpenses,
      grossMargin,
      netCashflow,
      byPayment,
    };
  }, [sales, purchases]);

  const cashLedger = useMemo(() => {
    const entries = [
      ...sales
        .filter((s) => s.status === 'completada')
        .map((s) => ({
          id: s.id,
          date: s.createdAt,
          ref: s.folio,
          concept: `Venta · ${s.customerName}`,
          method: s.paymentMethod,
          amount: s.total,
          kind: 'ingreso' as const,
        })),
      ...purchases.map((p) => ({
        id: p.id,
        date: p.createdAt,
        ref: p.folio,
        concept: `Compra (${p.category}) · ${p.supplierName}`,
        method: p.paymentMethod,
        amount: -p.total,
        kind: 'egreso' as const,
      })),
    ];
    return entries.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [sales, purchases]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Finanzas y Arqueo de Caja
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Consolidado de ingresos por ventas, egresos por compras de insumos y balance por medio de pago.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Ingresos por Ventas
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatCurrency(summary.grossRevenue, settings.currencySymbol)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Margen bruto est.: {formatCurrency(summary.grossMargin, settings.currencySymbol)}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Egresos en Compras
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
            {formatCurrency(summary.purchaseExpenses, settings.currencySymbol)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {purchases.length} facturas de proveedores
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Flujo Neto de Caja
          </p>
          <p
            className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
              summary.netCashflow >= 0
                ? 'text-slate-900 dark:text-slate-100'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatCurrency(summary.netCashflow, settings.currencySymbol)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Ingresos menos egresos registrados
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Efectivo en Caja (Ventas)
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
            {formatCurrency(summary.byPayment.Efectivo, settings.currencySymbol)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Tarjeta: {formatCurrency(summary.byPayment.Tarjeta, settings.currencySymbol)} · Transf.:{' '}
            {formatCurrency(summary.byPayment.Transferencia, settings.currencySymbol)}
          </p>
        </div>
      </div>

      {/* Libro de Caja */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Libro Diario de Movimientos Financieros
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {cashLedger.length} asientos
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Referencia</th>
                <th className="py-3 px-4">Fecha y Hora</th>
                <th className="py-3 px-4">Concepto</th>
                <th className="py-3 px-4">Medio</th>
                <th className="py-3 px-4 text-right">Importe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {cashLedger.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.ref}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {formatDateTime(row.date)}
                  </td>
                  <td className="py-3 px-4 text-slate-800 dark:text-slate-200">
                    {row.concept}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {row.method}
                  </td>
                  <td
                    className={`py-3 px-4 text-right font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${
                      row.kind === 'ingreso'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {row.amount >= 0
                      ? `+${formatCurrency(row.amount, settings.currencySymbol)}`
                      : `-${formatCurrency(Math.abs(row.amount), settings.currencySymbol)}`}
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
