import { Printer, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  CakeCategory,
  CakeProduct,
  MovementType,
  SaleRecord,
  ShopSettings,
  StorageLocation,
} from '../types/bakery';
import { formatCurrency, formatDateTime } from '../utils/formatters';

interface CakeFormModalProps {
  open: boolean;
  cake: CakeProduct | null;
  onClose: () => void;
  onSave: (data: {
    name: string;
    sku: string;
    category: CakeCategory;
    line: string;
    location: StorageLocation;
    portions: string;
    price: number;
    cost: number;
    stock: number;
    minStock: number;
    imageUrl?: string;
    active: boolean;
  }) => void;
}

export function CakeFormModal({ open, cake, onClose, onSave }: CakeFormModalProps) {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState<CakeCategory>('Clásicas');
  const [line, setLine] = useState('Chocolate');
  const [location, setLocation] = useState<StorageLocation>('Vitrina Principal');
  const [portions, setPortions] = useState('12 porciones');
  const [price, setPrice] = useState('38');
  const [cost, setCost] = useState('16');
  const [stock, setStock] = useState('5');
  const [minStock, setMinStock] = useState('3');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (cake) {
      setName(cake.name);
      setSku(cake.sku);
      setCategory(cake.category);
      setLine(cake.line);
      setLocation(cake.location);
      setPortions(cake.portions);
      setPrice(String(cake.price));
      setCost(String(cake.cost));
      setStock(String(cake.stock));
      setMinStock(String(cake.minStock));
      setImageUrl(cake.imageUrl ?? '');
    } else {
      setName('');
      setSku(`TRT-${String(Math.floor(100 + Math.random() * 900))}`);
      setCategory('Clásicas');
      setLine('Chocolate');
      setLocation('Vitrina Principal');
      setPortions('12 porciones');
      setPrice('');
      setCost('');
      setStock('6');
      setMinStock('3');
      setImageUrl('');
    }
  }, [open, cake]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numPrice = Number.parseFloat(price);
    const numCost = Number.parseFloat(cost);
    const numStock = Number.parseInt(stock, 10);
    const numMinStock = Number.parseInt(minStock, 10);

    if (!name.trim() || !sku.trim()) {
      setError('El nombre y el código SKU son obligatorios.');
      return;
    }
    if (Number.isNaN(numPrice) || numPrice <= 0) {
      setError('Ingresa un precio de venta válido mayor a 0.');
      return;
    }
    if (Number.isNaN(numCost) || numCost < 0) {
      setError('Ingresa un costo válido (0 o mayor).');
      return;
    }
    if (Number.isNaN(numStock) || numStock < 0 || Number.isNaN(numMinStock) || numMinStock < 0) {
      setError('Las cantidades de stock deben ser números enteros positivos.');
      return;
    }

    onSave({
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      category,
      line: line.trim() || category,
      location,
      portions: portions.trim() || '12 porciones',
      price: numPrice,
      cost: numCost,
      stock: numStock,
      minStock: numMinStock,
      imageUrl: imageUrl.trim() || undefined,
      active: true,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cake-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-lg overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 id="cake-modal-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {cake ? 'Editar Producto' : 'Registrar Nueva Torta'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p className="p-3 text-xs font-medium text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 rounded-lg">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Nombre de la torta
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Torta Selva Negra"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Código SKU
              </label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Categoría
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CakeCategory)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                <option value="Clásicas">Clásicas</option>
                <option value="Especiales">Especiales</option>
                <option value="Frutales">Frutales</option>
                <option value="Porciones">Porciones</option>
                <option value="Eventos">Eventos</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Línea / Sabor
              </label>
              <input
                type="text"
                value={line}
                onChange={(e) => setLine(e.target.value)}
                placeholder="Chocolate"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Ubicación física
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value as StorageLocation)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                <option value="Vitrina Principal">Vitrina Principal</option>
                <option value="Cámara Fría 1">Cámara Fría 1</option>
                <option value="Cámara Fría 2">Cámara Fría 2</option>
                <option value="Obrador">Obrador</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Porciones
              </label>
              <input
                type="text"
                value={portions}
                onChange={(e) => setPortions(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Costo
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Precio
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Stock
              </label>
              <input
                type="number"
                min="0"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Mínimo
              </label>
              <input
                type="number"
                min="0"
                required
                value={minStock}
                onChange={(e) => setMinStock(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
            >
              {cake ? 'Guardar Cambios' : 'Agregar al Catálogo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface StockAdjustModalProps {
  open: boolean;
  cake: CakeProduct | null;
  onClose: () => void;
  onConfirm: (
    cakeId: string,
    type: Extract<MovementType, 'entrada' | 'merma' | 'ajuste' | 'traspaso'>,
    quantity: number,
    reason: string,
    targetLocation?: StorageLocation
  ) => { ok: boolean; error?: string };
}

export function StockAdjustModal({
  open,
  cake,
  onClose,
  onConfirm,
}: StockAdjustModalProps) {
  const [type, setType] = useState<'entrada' | 'merma' | 'ajuste' | 'traspaso'>('entrada');
  const [quantity, setQuantity] = useState('5');
  const [targetLocation, setTargetLocation] = useState<StorageLocation>('Vitrina Principal');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !cake) return;
    setType('entrada');
    setQuantity('5');
    setTargetLocation(
      cake.location === 'Vitrina Principal' ? 'Cámara Fría 1' : 'Vitrina Principal'
    );
    setReason('');
    setError(null);
  }, [open, cake]);

  if (!open || !cake) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const qty = Number.parseInt(quantity, 10);
    if (type !== 'traspaso' && Number.isNaN(qty)) {
      setError('Ingresa una cantidad numérica válida.');
      return;
    }
    const res = onConfirm(
      cake.id,
      type,
      type === 'traspaso' ? cake.stock : qty,
      reason,
      targetLocation
    );
    if (!res.ok) {
      setError(res.error ?? 'No se pudo aplicar el movimiento.');
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-md overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 id="stock-modal-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Movimiento o Traspaso
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {cake.name} · {cake.location} ·{' '}
              <strong className="font-mono text-slate-800 dark:text-slate-200">
                {cake.stock} uds
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p className="p-3 text-xs font-medium text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 rounded-lg">
              {error}
            </p>
          )}

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Tipo de operación
            </span>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(
                [
                  { id: 'entrada', label: 'Entrada' },
                  { id: 'merma', label: 'Merma' },
                  { id: 'ajuste', label: 'Conteo' },
                  { id: 'traspaso', label: 'Traspaso' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setType(opt.id);
                    setQuantity(opt.id === 'ajuste' ? String(cake.stock) : '1');
                    setError(null);
                  }}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    type === opt.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {type === 'traspaso' ? (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Ubicación destino (actual: {cake.location})
              </label>
              <select
                value={targetLocation}
                onChange={(e) => setTargetLocation(e.target.value as StorageLocation)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                <option value="Vitrina Principal">Vitrina Principal</option>
                <option value="Cámara Fría 1">Cámara Fría 1</option>
                <option value="Cámara Fría 2">Cámara Fría 2</option>
                <option value="Obrador">Obrador</option>
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {type === 'ajuste'
                  ? 'Nuevo stock total'
                  : type === 'entrada'
                  ? 'Unidades producidas / recibidas'
                  : 'Unidades dadas de baja por merma'}
              </label>
              <input
                type="number"
                min={type === 'ajuste' ? 0 : 1}
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Motivo o nota
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                type === 'traspaso'
                  ? 'Ej. Traslado a vitrina de atención'
                  : 'Ej. Horneado turno mañana'
              }
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
            >
              Aplicar Movimiento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ReceiptModalProps {
  sale: SaleRecord | null;
  settings: ShopSettings;
  onClose: () => void;
}

export function ReceiptModal({ sale, settings, onClose }: ReceiptModalProps) {
  if (!sale) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-md overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 id="receipt-modal-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Comprobante de Venta · {sale.folio}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar comprobante"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div id="printable-receipt" className="p-6 space-y-4 text-sm text-slate-800 dark:text-slate-200">
          <div className="text-center border-b border-dashed border-slate-300 dark:border-slate-700 pb-4">
            <p className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {settings.shopName}
            </p>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400 mt-1">
              Folio {sale.folio} · {formatDateTime(sale.createdAt)}
            </p>
            {sale.status === 'anulada' && (
              <p className="mt-2 text-xs font-semibold text-rose-600">
                COMPROBANTE ANULADO
              </p>
            )}
          </div>

          <div className="text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Cliente:</span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {sale.customerName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Método de pago:</span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {sale.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Atendido por:</span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {sale.operatorName}
              </span>
            </div>
          </div>

          <div className="border-t border-b border-dashed border-slate-300 dark:border-slate-700 py-3 space-y-2">
            {sale.items.map((item) => (
              <div key={item.cakeId} className="flex justify-between gap-3 text-xs">
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {item.quantity}× {item.name}
                  </p>
                  <p className="font-mono text-slate-500 tabular-nums">
                    {formatCurrency(item.unitPrice, settings.currencySymbol)} c/u
                  </p>
                </div>
                <p className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
                  {formatCurrency(item.subtotal, settings.currencySymbol)}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(sale.subtotal, settings.currencySymbol)}
              </span>
            </div>
            {sale.discount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Descuento</span>
                <span className="font-mono tabular-nums">
                  -{formatCurrency(sale.discount, settings.currencySymbol)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-slate-900 dark:text-slate-100 pt-2 border-t border-slate-200 dark:border-slate-800">
              <span>Total</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(sale.total, settings.currencySymbol)}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-center text-slate-500 pt-2">
            {settings.receiptFooter}
          </p>
        </div>

        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Imprimir</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}

interface SettingsModalProps {
  open: boolean;
  settings: ShopSettings;
  onClose: () => void;
  onSave: (next: ShopSettings) => void;
  onResetDemo: () => void;
}

export function SettingsModal({
  open,
  settings,
  onClose,
  onSave,
  onResetDemo,
}: SettingsModalProps) {
  const [shopName, setShopName] = useState(settings.shopName);
  const [shopSubtitle, setShopSubtitle] = useState(settings.shopSubtitle);
  const [currencyCode, setCurrencyCode] = useState(settings.currencyCode);
  const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol);
  const [secondarySymbol, setSecondarySymbol] = useState(settings.secondaryCurrencySymbol);
  const [exchangeRate, setExchangeRate] = useState(String(settings.exchangeRate));
  const [taxRate, setTaxRate] = useState(String(settings.taxRatePercent));
  const [footer, setFooter] = useState(settings.receiptFooter);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) return;
    setShopName(settings.shopName);
    setShopSubtitle(settings.shopSubtitle);
    setCurrencyCode(settings.currencyCode);
    setCurrencySymbol(settings.currencySymbol);
    setSecondarySymbol(settings.secondaryCurrencySymbol);
    setExchangeRate(String(settings.exchangeRate));
    setTaxRate(String(settings.taxRatePercent));
    setFooter(settings.receiptFooter);
    setConfirmReset(false);
  }, [open, settings]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      shopName: shopName.trim() || 'Obrador Dulce',
      shopSubtitle: shopSubtitle.trim() || 'Pastelería y Tortas',
      currencyCode: currencyCode.trim() || 'USD',
      currencySymbol: currencySymbol.trim() || '$',
      secondaryCurrencySymbol: secondarySymbol.trim() || 'Bs',
      exchangeRate: Math.max(0.01, Number.parseFloat(exchangeRate) || 1),
      taxRatePercent: Math.max(0, Math.min(50, Number.parseFloat(taxRate) || 0)),
      receiptFooter: footer.trim() || 'Gracias por su preferencia.',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-md overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 id="settings-modal-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Configuración General
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar configuración"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Nombre del negocio
              </label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Subtítulo
              </label>
              <input
                type="text"
                value={shopSubtitle}
                onChange={(e) => setShopSubtitle(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Moneda Base
              </label>
              <input
                type="text"
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Símbolo Base
              </label>
              <input
                type="text"
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Tasa PDF ({secondarySymbol})
              </label>
              <input
                type="number"
                step="0.01"
                value={exchangeRate}
                onChange={(e) => setExchangeRate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Moneda PDF
              </label>
              <input
                type="text"
                value={secondarySymbol}
                onChange={(e) => setSecondarySymbol(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Impuesto (%)
              </label>
              <input
                type="number"
                min="0"
                max="50"
                step="0.5"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Pie de ticket
            </label>
            <input
              type="text"
              value={footer}
              onChange={(e) => setFooter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="text-xs font-medium text-rose-600 hover:underline"
              >
                Restablecer datos de demostración
              </button>
            ) : (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 rounded-lg flex items-center justify-between gap-2">
                <span className="text-xs text-rose-800 dark:text-rose-200">
                  ¿Restaurar todo el catálogo?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded"
                  >
                    No
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemo();
                      onClose();
                    }}
                    className="px-2.5 py-1 text-xs font-semibold text-white bg-rose-600 rounded"
                  >
                    Sí, restaurar
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-sm overflow-hidden shadow-xl p-6 space-y-4">
        <div>
          <h2 id="confirm-modal-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            {message}
          </p>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
