import { Ban, Download, FileText, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PaymentMethod, SaleRecord, ShopSettings } from '../types/bakery';
import { downloadCsv, formatCurrency, formatDateTime } from '../utils/formatters';

interface SalesViewProps {
  sales: SaleRecord[];
  settings: ShopSettings;
  onViewReceipt: (sale: SaleRecord) => void;
  onRequestCancelSale: (sale: SaleRecord) => void;
}

export function SalesView({
  sales,
  settings,
  onViewReceipt,
  onRequestCancelSale,
}: SalesViewProps) {
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'Todos' | PaymentMethod>('Todos');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completada' | 'anulada'>('all');

  const filteredSales = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales.filter((s) => {
      const matchesPayment = paymentFilter === 'Todos' || s.paymentMethod === paymentFilter;
      const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
      const matchesQuery =
        !q ||
        s.folio.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q) ||
        s.items.some((item) => item.name.toLowerCase().includes(q));
      return matchesPayment && matchesStatus && matchesQuery;
    });
  }, [sales, paymentFilter, statusFilter, search]);

  const metrics = useMemo(() => {
    const completed = filteredSales.filter((s) => s.status === 'completada');
    const revenue = completed.reduce((sum, s) => sum + s.total, 0);
    const totalCost = completed.reduce((sum, s) => sum + s.totalCost, 0);
    const profit = revenue - totalCost;
    const avgTicket = completed.length > 0 ? revenue / completed.length : 0;
    return {
      count: completed.length,
      revenue,
      profit,
      avgTicket,
    };
  }, [filteredSales]);

  const handleExportCsv = () => {
    downloadCsv(
      `ventas_tortas_${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Folio',
        'Fecha',
        'Cliente',
        'Operador',
        'Método de Pago',
        'Productos',
        'Total',
        'Estado',
      ],
      filteredSales.map((s) => [
        s.folio,
        formatDateTime(s.createdAt),
        s.customerName,
        s.operatorName,
        s.paymentMethod,
        s.items.map((i) => `${i.quantity}x ${i.name}`).join('; '),
        s.total.toFixed(2),
        s.status === 'completada' ? 'Completada' : 'Anulada',
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Ingresos Netos
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatCurrency(metrics.revenue, settings.currencySymbol)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Ventas completadas del filtro
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Ventas Realizadas
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {metrics.count}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tickets emitidos válidos
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Ticket Promedio
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
            {formatCurrency(metrics.avgTicket, settings.currencySymbol)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Ingreso medio por orden
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Utilidad Bruta Estimada
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatCurrency(metrics.profit, settings.currencySymbol)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Ingresos menos costo de producción
          </p>
        </div>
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
              placeholder="Buscar por folio, cliente o torta..."
              aria-label="Buscar ventas"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
            {(['Todos', 'Efectivo', 'Tarjeta', 'Transferencia'] as const).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setPaymentFilter(method)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  paymentFilter === method
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {method}
              </button>
            ))}
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'completada' | 'anulada')
            }
            aria-label="Estado de venta"
            className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200"
          >
            <option value="all">Todos los estados</option>
            <option value="completada">Completadas</option>
            <option value="anulada">Anuladas</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Exportar CSV</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {filteredSales.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              No hay ventas registradas para estos criterios
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Folio</th>
                  <th className="py-3 px-4">Fecha y Hora</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Detalle</th>
                  <th className="py-3 px-4">Pago</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredSales.map((sale) => (
                  <tr
                    key={sale.id}
                    className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                      sale.status === 'anulada' ? 'opacity-65' : ''
                    }`}
                  >
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {sale.folio}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {formatDateTime(sale.createdAt)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {sale.customerName}
                      </p>
                      <p className="text-[11px] text-slate-500">{sale.operatorName}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 max-w-xs truncate">
                      {sale.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {sale.paymentMethod}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                      {formatCurrency(sale.total, settings.currencySymbol)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-medium ${
                          sale.status === 'completada'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {sale.status === 'completada' ? 'Completada' : 'Anulada'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onViewReceipt(sale)}
                          className="px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md inline-flex items-center gap-1"
                        >
                          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Ticket</span>
                        </button>
                        {sale.status === 'completada' && (
                          <button
                            type="button"
                            onClick={() => onRequestCancelSale(sale)}
                            title="Anular venta y reintegrar stock"
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-md"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
