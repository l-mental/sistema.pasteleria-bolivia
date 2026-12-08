import { Download, Plus, Search } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { PaymentMethod, PurchaseItem, PurchaseRecord, ShopSettings } from '../types/bakery';
import { downloadCsv, formatCurrency, formatDateTime } from '../utils/formatters';

interface PurchasesViewProps {
  purchases: PurchaseRecord[];
  settings: ShopSettings;
  onAddPurchase: (input: Omit<PurchaseRecord, 'id' | 'folio' | 'createdAt'>) => void;
}

export function PurchasesView({
  purchases,
  settings,
  onAddPurchase,
}: PurchasesViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Todas' | PurchaseRecord['category']>('Todas');
  const [creating, setCreating] = useState(false);

  // Form state
  const [supplierName, setSupplierName] = useState('');
  const [category, setCategory] = useState<PurchaseRecord['category']>('Ingredientes');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Transferencia');
  const [itemName, setItemName] = useState('');
  const [itemUnit, setItemUnit] = useState('kg');
  const [itemQty, setItemQty] = useState('1');
  const [itemCost, setItemCost] = useState('');
  const [notes, setNotes] = useState('');
  const [draftItems, setDraftItems] = useState<PurchaseItem[]>([]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return purchases.filter((p) => {
      const matchesCat = categoryFilter === 'Todas' || p.category === categoryFilter;
      const matchesQ =
        !q ||
        p.folio.toLowerCase().includes(q) ||
        p.supplierName.toLowerCase().includes(q) ||
        p.invoiceNumber.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [purchases, categoryFilter, search]);

  const totalSpent = useMemo(
    () => filtered.reduce((sum, p) => sum + p.total, 0),
    [filtered]
  );

  const handleAddDraftItem = () => {
    const qty = Math.max(0.1, Number.parseFloat(itemQty) || 1);
    const cost = Math.max(0, Number.parseFloat(itemCost) || 0);
    if (!itemName.trim() || cost <= 0) return;
    setDraftItems((prev) => [
      ...prev,
      {
        name: itemName.trim(),
        unit: itemUnit.trim() || 'ud',
        quantity: qty,
        unitCost: cost,
        subtotal: Number((qty * cost).toFixed(2)),
      },
    ]);
    setItemName('');
    setItemQty('1');
    setItemCost('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!supplierName.trim() || draftItems.length === 0) return;
    const total = Number(
      draftItems.reduce((s, i) => s + i.subtotal, 0).toFixed(2)
    );
    onAddPurchase({
      supplierName: supplierName.trim(),
      category,
      paymentMethod,
      invoiceNumber: invoiceNumber.trim() || 'S/N',
      items: draftItems,
      total,
      notes: notes.trim() || undefined,
      status: 'pagada',
    });
    setCreating(false);
    setSupplierName('');
    setInvoiceNumber('');
    setDraftItems([]);
    setNotes('');
  };

  const handleExport = () => {
    downloadCsv(
      `compras_insumos_${new Date().toISOString().slice(0, 10)}.csv`,
      ['Folio', 'Fecha', 'Proveedor', 'Categoría', 'Factura', 'Método Pago', 'Total'],
      filtered.map((p) => [
        p.folio,
        formatDateTime(p.createdAt),
        p.supplierName,
        p.category,
        p.invoiceNumber,
        p.paymentMethod,
        p.total.toFixed(2),
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            Compras e Insumos de Obrador
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Control de facturas a proveedores: ingredientes, empaques y decoración · Total filtrado:{' '}
            <strong className="font-mono text-slate-800 dark:text-slate-200 tabular-nums">
              {formatCurrency(totalSpent, settings.currencySymbol)}
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exportar CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{creating ? 'Cerrar formulario' : 'Registrar compra'}</span>
          </button>
        </div>
      </div>

      {creating && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Nueva Orden / Factura de Compra
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Proveedor
              </label>
              <input
                type="text"
                required
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                placeholder="Ej. Molinos Santa Cruz"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Categoría
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as PurchaseRecord['category'])
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                <option value="Ingredientes">Ingredientes</option>
                <option value="Empaques y Cajas">Empaques y Cajas</option>
                <option value="Decoración">Decoración</option>
                <option value="Equipamiento">Equipamiento</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                N° Factura / Recibo
              </label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder="FAC-00412"
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Método de Pago
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                <option value="Transferencia">Transferencia</option>
                <option value="Efectivo">Efectivo</option>
                <option value="Tarjeta">Tarjeta</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="Insumo (Ej. Harina pastelera 0000)"
                className="sm:col-span-5 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                value={itemUnit}
                onChange={(e) => setItemUnit(e.target.value)}
                placeholder="Unidad (kg/caja)"
                className="sm:col-span-2 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={itemQty}
                onChange={(e) => setItemQty(e.target.value)}
                placeholder="Cant."
                className="sm:col-span-2 px-3 py-2 text-xs font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={itemCost}
                onChange={(e) => setItemCost(e.target.value)}
                placeholder={`Costo (${settings.currencySymbol})`}
                className="sm:col-span-2 px-3 py-2 text-xs font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={handleAddDraftItem}
                className="sm:col-span-1 px-3 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-slate-700 rounded-lg"
              >
                +
              </button>
            </div>

            {draftItems.length > 0 && (
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {draftItems.map((it, idx) => (
                  <div key={idx} className="px-4 py-2 flex justify-between items-center">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {it.quantity} {it.unit} × {it.name}
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(it.subtotal, settings.currencySymbol)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observaciones de recepción..."
              className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={draftItems.length === 0 || !supplierName.trim()}
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg disabled:opacity-50"
            >
              Guardar Compra ({formatCurrency(draftItems.reduce((s, i) => s + i.subtotal, 0), settings.currencySymbol)})
            </button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar proveedor, folio o factura..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
          {(
            ['Todas', 'Ingredientes', 'Empaques y Cajas', 'Decoración', 'Equipamiento'] as const
          ).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Folio / Factura</th>
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-4">Proveedor</th>
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4">Insumos</th>
                <th className="py-3 px-4">Pago</th>
                <th className="py-3 px-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <p className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {p.folio}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">{p.invoiceNumber}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {formatDateTime(p.createdAt)}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {p.supplierName}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {p.category}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 max-w-xs truncate">
                    {p.items.map((i) => `${i.quantity} ${i.unit} ${i.name}`).join(', ')}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {p.paymentMethod}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-sm font-semibold text-rose-600 dark:text-rose-400 tabular-nums whitespace-nowrap">
                    -{formatCurrency(p.total, settings.currencySymbol)}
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
