import { CheckCircle2, FileText, Plus, Printer, Search, ShoppingBag } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CakeProduct,
  ClientRecord,
  PaymentMethod,
  QuoteRecord,
  QuoteStatus,
  SaleLineItem,
  SaleRecord,
  ShopSettings,
} from '../types/bakery';
import { formatCurrency, formatDateTime } from '../utils/formatters';

interface QuotesViewProps {
  quotes: QuoteRecord[];
  cakes: CakeProduct[];
  clients: ClientRecord[];
  settings: ShopSettings;
  onAddQuote: (input: {
    clientId?: string;
    clientName: string;
    clientPhone: string;
    eventType: string;
    eventDate: string;
    validUntil: string;
    items: SaleLineItem[];
    discount: number;
    notes?: string;
  }) => QuoteRecord;
  onUpdateStatus: (quoteId: string, status: QuoteStatus) => void;
  onConvertToSale: (
    quoteId: string,
    paymentMethod: PaymentMethod
  ) => { ok: boolean; sale?: SaleRecord; error?: string };
  onViewSaleReceipt: (sale: SaleRecord) => void;
}

export function QuotesView({
  quotes,
  cakes,
  clients,
  settings,
  onAddQuote,
  onUpdateStatus,
  onConvertToSale,
  onViewSaleReceipt,
}: QuotesViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | QuoteStatus>('all');
  const [creating, setCreating] = useState(false);
  const [previewQuote, setPreviewQuote] = useState<QuoteRecord | null>(null);
  const [convertTarget, setConvertTarget] = useState<QuoteRecord | null>(null);
  const [convertPayment, setConvertPayment] = useState<PaymentMethod>('Transferencia');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [eventType, setEventType] = useState('Cumpleaños');
  const [eventDate, setEventDate] = useState(() =>
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [validUntil, setValidUntil] = useState(() =>
    new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10)
  );
  const [discount, setDiscount] = useState('0');
  const [notes, setNotes] = useState('');
  const [selectedCakeId, setSelectedCakeId] = useState(cakes[0]?.id ?? '');
  const [selectedQty, setSelectedQty] = useState('1');
  const [builderItems, setBuilderItems] = useState<SaleLineItem[]>([]);

  const filteredQuotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotes.filter((quote) => {
      const matchesStatus = statusFilter === 'all' || quote.status === statusFilter;
      const matchesQ =
        !q ||
        quote.folio.toLowerCase().includes(q) ||
        quote.clientName.toLowerCase().includes(q) ||
        quote.eventType.toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });
  }, [quotes, statusFilter, search]);

  const handleSelectClient = (cid: string) => {
    setSelectedClientId(cid);
    const found = clients.find((c) => c.id === cid);
    if (found) {
      setClientName(found.name);
      setClientPhone(found.phone);
    }
  };

  const handleAddLine = () => {
    const cake = cakes.find((c) => c.id === selectedCakeId);
    const qty = Math.max(1, Number.parseInt(selectedQty, 10) || 1);
    if (!cake) return;
    setBuilderItems((prev) => {
      const existing = prev.find((i) => i.cakeId === cake.id);
      if (existing) {
        return prev.map((i) =>
          i.cakeId === cake.id
            ? {
                ...i,
                quantity: i.quantity + qty,
                subtotal: Number(((i.quantity + qty) * i.unitPrice).toFixed(2)),
              }
            : i
        );
      }
      return [
        ...prev,
        {
          cakeId: cake.id,
          sku: cake.sku,
          name: cake.name,
          quantity: qty,
          unitPrice: cake.price,
          unitCost: cake.cost,
          subtotal: Number((cake.price * qty).toFixed(2)),
        },
      ];
    });
  };

  const handleCreateQuote = () => {
    setErrorMsg(null);
    if (builderItems.length === 0) {
      setErrorMsg('Agrega al menos una torta a la cotización.');
      return;
    }
    const created = onAddQuote({
      clientId: selectedClientId || undefined,
      clientName: clientName || 'Cliente Mostrador',
      clientPhone,
      eventType,
      eventDate,
      validUntil,
      items: builderItems,
      discount: Math.max(0, Number.parseFloat(discount) || 0),
      notes,
    });
    setCreating(false);
    setBuilderItems([]);
    setClientName('');
    setClientPhone('');
    setSelectedClientId('');
    setNotes('');
    setDiscount('0');
    setPreviewQuote(created);
  };

  const handleConfirmConvert = () => {
    if (!convertTarget) return;
    setErrorMsg(null);
    const res = onConvertToSale(convertTarget.id, convertPayment);
    if (!res.ok || !res.sale) {
      setErrorMsg(res.error ?? 'No se pudo convertir la cotización.');
      setConvertTarget(null);
      return;
    }
    setConvertTarget(null);
    onViewSaleReceipt(res.sale);
  };

  const builderSubtotal = builderItems.reduce((s, i) => s + i.subtotal, 0);
  const builderTotal = Math.max(
    0,
    builderSubtotal - Math.max(0, Number.parseFloat(discount) || 0)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#2A1721] dark:text-rose-50">
            Cotizaciones y Proformas PDF
          </h1>
          <p className="text-xs text-rose-950/60 dark:text-rose-200/60 mt-1">
            Emisión de presupuestos en Bolivianos (Bs) para eventos, bodas y pedidos especiales · Conversión directa a venta
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setCreating((v) => !v);
          }}
          className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{creating ? 'Cerrar constructor' : 'Nueva cotización PDF'}</span>
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3 text-xs font-medium text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-lg"
        >
          {errorMsg}
        </div>
      )}

      {creating && (
        <section className="bg-white dark:bg-[#24141D] border border-rose-100 dark:border-[#3E2432] rounded-xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-[#2A1721] dark:text-rose-50">
            Constructor de Proforma de Evento / Pedido
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-rose-950/75 dark:text-rose-200/80 mb-1">
                Cliente registrado (opcional)
              </label>
              <select
                value={selectedClientId}
                onChange={(e) => handleSelectClient(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-rose-50/40 dark:bg-[#1A0E14] border border-rose-200 dark:border-[#3E2432] rounded-lg"
              >
                <option value="">-- Ingreso manual --</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.segment})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-rose-950/75 dark:text-rose-200/80 mb-1">
                Nombre / Razón social
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ej. María Laura Suárez"
                className="w-full px-3 py-2 text-sm bg-rose-50/40 dark:bg-[#1A0E14] border border-rose-200 dark:border-[#3E2432] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-rose-950/75 dark:text-rose-200/80 mb-1">
                Teléfono de contacto
              </label>
              <input
                type="text"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="+591 700-00000"
                className="w-full px-3 py-2 text-sm bg-rose-50/40 dark:bg-[#1A0E14] border border-rose-200 dark:border-[#3E2432] rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-rose-950/75 dark:text-rose-200/80 mb-1">
                Tipo de evento
              </label>
              <input
                type="text"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-rose-50/40 dark:bg-[#1A0E14] border border-rose-200 dark:border-[#3E2432] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-rose-950/75 dark:text-rose-200/80 mb-1">
                Fecha de entrega
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-rose-50/40 dark:bg-[#1A0E14] border border-rose-200 dark:border-[#3E2432] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-rose-950/75 dark:text-rose-200/80 mb-1">
                Válida hasta
              </label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-rose-50/40 dark:bg-[#1A0E14] border border-rose-200 dark:border-[#3E2432] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-rose-950/75 dark:text-rose-200/80 mb-1">
                Descuento ({settings.currencySymbol.trim()})
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-rose-50/40 dark:bg-[#1A0E14] border border-rose-200 dark:border-[#3E2432] rounded-lg"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-rose-100 dark:border-[#3E2432] space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={selectedCakeId}
                onChange={(e) => setSelectedCakeId(e.target.value)}
                className="flex-1 px-3 py-2 text-sm bg-rose-50/40 dark:bg-[#1A0E14] border border-rose-200 dark:border-[#3E2432] rounded-lg"
              >
                {cakes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.sku} — {c.name} ({formatCurrency(c.price, settings.currencySymbol)})
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                value={selectedQty}
                onChange={(e) => setSelectedQty(e.target.value)}
                className="w-24 px-3 py-2 text-sm font-mono tabular-nums bg-rose-50/40 dark:bg-[#1A0E14] border border-rose-200 dark:border-[#3E2432] rounded-lg"
              />
              <button
                type="button"
                onClick={handleAddLine}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#3B1F2B] dark:bg-pink-700 hover:bg-[#4D2938] rounded-lg whitespace-nowrap"
              >
                + Añadir torta
              </button>
            </div>

            {builderItems.length > 0 && (
              <div className="border border-rose-100 dark:border-[#3E2432] rounded-lg divide-y divide-rose-100 dark:divide-[#3E2432]">
                {builderItems.map((item) => (
                  <div
                    key={item.cakeId}
                    className="px-4 py-2.5 flex items-center justify-between text-xs"
                  >
                    <span className="font-medium">
                      {item.quantity}× {item.name}
                    </span>
                    <div className="flex items-center gap-4">
                      <span className="font-mono tabular-nums">
                        {formatCurrency(item.subtotal, settings.currencySymbol)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setBuilderItems((prev) =>
                            prev.filter((x) => x.cakeId !== item.cakeId)
                          )
                        }
                        className="text-rose-600 hover:underline"
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-rose-100 dark:border-[#3E2432]">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notas de entrega, dedicatoria o condiciones..."
              className="flex-1 px-3 py-2 text-xs bg-rose-50/40 dark:bg-[#1A0E14] border border-rose-200 dark:border-[#3E2432] rounded-lg"
            />
            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <p className="text-xs text-rose-950/60 dark:text-rose-200/60">Total proforma</p>
                <p className="font-mono text-base font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                  {formatCurrency(builderTotal * settings.exchangeRate, settings.currencySymbol)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCreateQuote}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg whitespace-nowrap"
              >
                Emitir Cotización
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="bg-white dark:bg-[#24141D] border border-rose-100 dark:border-[#3E2432] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-4 h-4 text-rose-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar folio, cliente o evento..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-rose-50/40 dark:bg-[#1A0E14] border border-rose-200 dark:border-[#3E2432] rounded-lg"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-rose-50 dark:bg-[#1A0E14] rounded-lg overflow-x-auto">
          {(
            [
              { id: 'all', label: 'Todas' },
              { id: 'pendiente', label: 'Pendientes' },
              { id: 'aprobada', label: 'Aprobadas' },
              { id: 'convertida', label: 'Convertidas' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-white dark:bg-[#311B27] text-rose-700 dark:text-rose-200 shadow-xs'
                  : 'text-rose-950/65 dark:text-rose-200/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-[#24141D] border border-rose-100 dark:border-[#3E2432] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-rose-100 dark:border-[#3E2432] bg-rose-50/50 dark:bg-[#1A0E14] text-xs font-medium text-rose-950/60 dark:text-rose-200/60">
                <th className="py-3 px-4">Folio</th>
                <th className="py-3 px-4">Cliente y Evento</th>
                <th className="py-3 px-4">Fecha Entrega</th>
                <th className="py-3 px-4 text-right">Total (Bs)</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-100 dark:divide-[#3E2432] text-sm">
              {filteredQuotes.map((quote) => (
                <tr
                  key={quote.id}
                  className="hover:bg-rose-50/40 dark:hover:bg-[#2F1A26] transition-colors"
                >
                  <td className="py-3 px-4 font-mono text-xs font-semibold whitespace-nowrap">
                    {quote.folio}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium">{quote.clientName}</p>
                    <p className="text-xs text-rose-950/55 dark:text-rose-200/55">
                      {quote.eventType} · {quote.items.length} ítems
                    </p>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-rose-950/65 dark:text-rose-200/65 tabular-nums whitespace-nowrap">
                    {quote.eventDate}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-sm font-semibold text-rose-600 dark:text-rose-400 tabular-nums whitespace-nowrap">
                    {formatCurrency(
                      quote.total * settings.exchangeRate,
                      settings.currencySymbol
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">
                    <span
                      className={
                        quote.status === 'convertida'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : quote.status === 'aprobada'
                          ? 'text-pink-600 dark:text-pink-400'
                          : quote.status === 'rechazada'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }
                    >
                      {quote.status === 'convertida'
                        ? `Convertida (${quote.convertedSaleFolio})`
                        : quote.status === 'aprobada'
                        ? 'Aprobada'
                        : quote.status === 'rechazada'
                        ? 'Rechazada'
                        : 'Pendiente'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewQuote(quote)}
                        className="px-2.5 py-1.5 text-xs font-medium text-[#3B1F2B] dark:text-rose-100 bg-rose-50 dark:bg-[#311B27] hover:bg-rose-100 dark:hover:bg-[#3E2432] rounded-md inline-flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>PDF</span>
                      </button>
                      {quote.status === 'pendiente' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(quote.id, 'aprobada')}
                          title="Aprobar cotización"
                          className="p-1.5 text-pink-600 hover:bg-pink-50 dark:hover:bg-pink-950 rounded-md"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      )}
                      {quote.status !== 'convertida' && quote.status !== 'rechazada' && (
                        <button
                          type="button"
                          onClick={() => setConvertTarget(quote)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-md inline-flex items-center gap-1"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Facturar</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {previewQuote && (
        <div
          className="fixed inset-0 z-50 bg-[#160D12]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#24141D] border border-rose-100 dark:border-[#3E2432] rounded-xl w-full max-w-xl overflow-hidden shadow-xl">
            <div id="printable-quote" className="p-6 space-y-5">
              <div className="flex items-start justify-between border-b border-rose-100 dark:border-[#3E2432] pb-4">
                <div>
                  <p className="font-display text-lg font-bold">{settings.shopName}</p>
                  <p className="text-xs text-rose-950/60 dark:text-rose-200/60">
                    {settings.shopSubtitle}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-bold text-rose-600">
                    PROFORMA {previewQuote.folio}
                  </p>
                  <p className="font-mono text-xs text-rose-950/55 dark:text-rose-200/55">
                    Emitida: {formatDateTime(previewQuote.createdAt)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-rose-950/60 dark:text-rose-200/60">Cliente:</span>{' '}
                  <strong>{previewQuote.clientName}</strong>
                  {previewQuote.clientPhone && (
                    <p className="text-rose-950/55 dark:text-rose-200/55 mt-0.5">
                      {previewQuote.clientPhone}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p>
                    <span className="text-rose-950/60 dark:text-rose-200/60">Evento:</span>{' '}
                    <strong>{previewQuote.eventType}</strong>
                  </p>
                  <p className="text-rose-950/55 dark:text-rose-200/55 mt-0.5">
                    Entrega: {previewQuote.eventDate} · Válida hasta: {previewQuote.validUntil}
                  </p>
                </div>
              </div>

              <table className="w-full text-xs border-t border-b border-rose-100 dark:border-[#3E2432]">
                <thead>
                  <tr className="text-rose-950/60 dark:text-rose-200/60 border-b border-rose-100 dark:border-[#3E2432]">
                    <th className="py-2 text-left">Descripción</th>
                    <th className="py-2 text-right">Cant.</th>
                    <th className="py-2 text-right">P. Unit.</th>
                    <th className="py-2 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rose-100 dark:divide-[#3E2432]">
                  {previewQuote.items.map((item) => (
                    <tr key={item.cakeId}>
                      <td className="py-2 font-medium">{item.name}</td>
                      <td className="py-2 text-right font-mono tabular-nums">{item.quantity}</td>
                      <td className="py-2 text-right font-mono tabular-nums">
                        {formatCurrency(
                          item.unitPrice * settings.exchangeRate,
                          settings.currencySymbol
                        )}
                      </td>
                      <td className="py-2 text-right font-mono font-semibold tabular-nums">
                        {formatCurrency(
                          item.subtotal * settings.exchangeRate,
                          settings.currencySymbol
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-between items-end pt-1">
                <p className="text-xs text-rose-950/60 dark:text-rose-200/60 max-w-xs">
                  {previewQuote.notes || 'Sujeto a confirmación con 50% de anticipo.'}
                </p>
                <div className="text-right">
                  {previewQuote.discount > 0 && (
                    <p className="text-xs text-emerald-600 font-mono tabular-nums">
                      Descuento: -{formatCurrency(previewQuote.discount, settings.currencySymbol)}
                    </p>
                  )}
                  <p className="font-mono text-lg font-bold text-rose-600 tabular-nums">
                    Total:{' '}
                    {formatCurrency(
                      previewQuote.total * settings.exchangeRate,
                      settings.currencySymbol
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-rose-50/60 dark:bg-[#1A0E14] border-t border-rose-100 dark:border-[#3E2432] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 text-xs font-medium text-[#3B1F2B] dark:text-rose-100 bg-white dark:bg-[#311B27] border border-rose-200 dark:border-[#3E2432] rounded-lg inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Imprimir / Guardar PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewQuote(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {convertTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#160D12]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#24141D] border border-rose-100 dark:border-[#3E2432] rounded-xl w-full max-w-sm p-6 space-y-4 shadow-xl">
            <div>
              <h3 className="text-base font-semibold">
                Convertir {convertTarget.folio} en Venta
              </h3>
              <p className="text-xs text-rose-950/60 dark:text-rose-200/60 mt-1">
                Se descontará el stock automáticamente y se generará el ticket de venta por{' '}
                <strong className="font-mono">
                  {formatCurrency(convertTarget.total, settings.currencySymbol)}
                </strong>
                .
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">Método de cobro</label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-rose-50 dark:bg-[#1A0E14] rounded-lg">
                {(['Efectivo', 'Tarjeta', 'Transferencia'] as PaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setConvertPayment(m)}
                    className={`py-1.5 text-xs font-medium rounded-md ${
                      convertPayment === m
                        ? 'bg-white dark:bg-[#311B27] text-rose-700 dark:text-rose-200 shadow-xs'
                        : 'text-rose-950/65 dark:text-rose-200/60'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConvertTarget(null)}
                className="px-4 py-2 text-xs font-medium bg-rose-50 dark:bg-[#311B27] rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmConvert}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
              >
                Confirmar Venta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
