import { Minus, Plus, Search, ShoppingBag, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CakeCategory,
  CakeProduct,
  CartItem,
  ClientRecord,
  PaymentMethod,
  SaleRecord,
  ShopSettings,
} from '../types/bakery';
import { formatCurrency, getStockStatus } from '../utils/formatters';
import { CakeThumbnail } from './CakeThumbnail';

interface PosViewProps {
  cakes: CakeProduct[];
  clients: ClientRecord[];
  settings: ShopSettings;
  onCompleteSale: (params: {
    items: CartItem[];
    customerName: string;
    clientId?: string;
    paymentMethod: PaymentMethod;
    discount: number;
    notes?: string;
  }) => { ok: boolean; sale?: SaleRecord; error?: string };
  onSaleCompleted: (sale: SaleRecord) => void;
}

const CATEGORIES: ('Todas' | CakeCategory)[] = [
  'Todas',
  'Clásicas',
  'Especiales',
  'Frutales',
  'Porciones',
  'Eventos',
];

const PAYMENT_METHODS: PaymentMethod[] = ['Efectivo', 'Tarjeta', 'Transferencia'];

export function PosView({
  cakes,
  clients,
  settings,
  onCompleteSale,
  onSaleCompleted,
}: PosViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'Todas' | CakeCategory>('Todas');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Efectivo');
  const [discountInput, setDiscountInput] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredCakes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cakes.filter((c) => {
      if (!c.active) return false;
      const matchesCat = category === 'Todas' || c.category === category;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.sku.toLowerCase().includes(q) ||
        c.line.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [cakes, category, search]);

  const addToCart = (cake: CakeProduct) => {
    setErrorMsg(null);
    if (cake.stock <= 0) {
      setErrorMsg(`"${cake.name}" está agotada en inventario.`);
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.cakeId === cake.id);
      if (existing) {
        if (existing.quantity >= cake.stock) {
          setErrorMsg(`Solo hay ${cake.stock} unidades disponibles de "${cake.name}".`);
          return prev;
        }
        return prev.map((i) =>
          i.cakeId === cake.id
            ? { ...i, quantity: i.quantity + 1, maxStock: cake.stock }
            : i
        );
      }
      return [
        ...prev,
        {
          cakeId: cake.id,
          sku: cake.sku,
          name: cake.name,
          unitPrice: cake.price,
          unitCost: cake.cost,
          quantity: 1,
          maxStock: cake.stock,
          imageUrl: cake.imageUrl,
        },
      ];
    });
  };

  const updateCartQty = (cakeId: string, delta: number) => {
    setErrorMsg(null);
    const liveCake = cakes.find((c) => c.id === cakeId);
    const maxAllowed = liveCake?.stock ?? 0;

    setCart((prev) =>
      prev
        .map((item) => {
          if (item.cakeId !== cakeId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          if (nextQty > maxAllowed) {
            setErrorMsg(`Stock máximo alcanzado para "${item.name}" (${maxAllowed}).`);
            return item;
          }
          return { ...item, quantity: nextQty, maxStock: maxAllowed };
        })
        .filter((x): x is CartItem => x !== null)
    );
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const parsedDiscount = Math.max(0, Number.parseFloat(discountInput) || 0);
  const effectiveDiscount = Math.min(parsedDiscount, subtotal);
  const taxableBase = Math.max(0, subtotal - effectiveDiscount);
  const taxAmount = (taxableBase * settings.taxRatePercent) / 100;
  const total = taxableBase + taxAmount;

  const handleCheckout = () => {
    setErrorMsg(null);
    const result = onCompleteSale({
      items: cart,
      customerName,
      clientId: selectedClientId || undefined,
      paymentMethod,
      discount: effectiveDiscount,
      notes,
    });
    if (!result.ok || !result.sale) {
      setErrorMsg(result.error ?? 'No se pudo completar la venta.');
      return;
    }
    setCart([]);
    setSelectedClientId('');
    setCustomerName('');
    setDiscountInput('');
    setNotes('');
    onSaleCompleted(result.sale);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <section className="xl:col-span-8 space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar torta por nombre, línea o código SKU..."
              aria-label="Buscar torta"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
            />
          </div>

          <div
            className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto"
            role="tablist"
            aria-label="Categorías de tortas"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredCakes.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              No se encontraron tortas con ese filtro
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('Todas');
              }}
              className="mt-4 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg"
            >
              Mostrar todas
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCakes.map((cake) => {
              const status = getStockStatus(cake);
              const inCartQty =
                cart.find((item) => item.cakeId === cake.id)?.quantity ?? 0;
              const isOut = status === 'out';

              return (
                <article
                  key={cake.id}
                  className={`group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col transition-colors ${
                    isOut ? 'opacity-65' : 'hover:border-rose-300 dark:hover:border-rose-700'
                  }`}
                >
                  <CakeThumbnail
                    imageUrl={cake.imageUrl}
                    name={cake.name}
                    accentColor={cake.accentColor}
                    className="w-full h-40 border-b border-slate-100 dark:border-slate-800"
                  />

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                        <span className="font-mono">{cake.sku}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{cake.location}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {cake.name}
                      </h3>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                          {formatCurrency(cake.price, settings.currencySymbol)}
                        </p>
                        <p
                          className={`text-xs font-medium tabular-nums ${
                            status === 'out'
                              ? 'text-rose-600 dark:text-rose-400'
                              : status === 'low'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {status === 'out'
                            ? 'Agotada'
                            : status === 'low'
                            ? `Stock bajo: ${cake.stock}`
                            : `${cake.stock} disponibles`}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isOut || inCartQty >= cake.stock}
                        onClick={() => addToCart(cake)}
                        className="px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{inCartQty > 0 ? `En orden (${inCartQty})` : 'Agregar'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <aside className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 xl:sticky xl:top-20 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Orden Mostrador
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {cart.reduce((s, i) => s + i.quantity, 0)} unidades seleccionadas
            </p>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setCart([]);
                setErrorMsg(null);
              }}
              className="text-xs font-medium text-slate-500 hover:text-rose-600 transition-colors whitespace-nowrap"
            >
              Vaciar orden
            </button>
          )}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3 text-xs font-medium text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-lg"
          >
            {errorMsg}
          </div>
        )}

        {cart.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-950/40">
            <ShoppingBag className="w-7 h-7 text-slate-300 dark:text-slate-700 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Tu orden está vacía
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 px-4">
              Selecciona tortas del catálogo para iniciar el cobro.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.cakeId} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {formatCurrency(item.unitPrice, settings.currencySymbol)} c/u
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.cakeId, -1)}
                      aria-label={`Disminuir ${item.name}`}
                      className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center text-xs font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.cakeId, 1)}
                      aria-label={`Aumentar ${item.name}`}
                      className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="w-16 text-right font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatCurrency(item.unitPrice * item.quantity, settings.currencySymbol)}
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      setCart((prev) => prev.filter((x) => x.cakeId !== item.cakeId))
                    }
                    aria-label={`Quitar ${item.name}`}
                    className="p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Cliente frecuente (opcional)
            </label>
            <select
              value={selectedClientId}
              onChange={(e) => {
                const cid = e.target.value;
                setSelectedClientId(cid);
                const c = clients.find((item) => item.id === cid);
                if (c) setCustomerName(c.name);
              }}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            >
              <option value="">Cliente Mostrador / Nuevo</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.segment})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Nombre en ticket
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Cliente Mostrador"
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Descuento ({settings.currencySymbol})
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Método de Pago
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    paymentMethod === method
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Notas o dedicatoria
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Tarjeta Feliz Cumpleaños..."
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">
              {formatCurrency(subtotal, settings.currencySymbol)}
            </span>
          </div>
          {effectiveDiscount > 0 && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <span>Descuento</span>
              <span className="font-mono tabular-nums">
                -{formatCurrency(effectiveDiscount, settings.currencySymbol)}
              </span>
            </div>
          )}
          <div className="flex justify-between items-baseline pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Total a Cobrar
            </span>
            <span className="font-mono text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {formatCurrency(total, settings.currencySymbol)}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={cart.length === 0}
          onClick={handleCheckout}
          className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed whitespace-nowrap"
        >
          Registrar Venta
        </button>
      </aside>
    </div>
  );
}
