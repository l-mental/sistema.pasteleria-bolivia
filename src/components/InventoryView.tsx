import { Download, Edit3, PackagePlus, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  CakeCategory,
  CakeProduct,
  ShopSettings,
  StockStatus,
  StorageLocation,
} from '../types/bakery';
import {
  downloadCsv,
  formatCurrency,
  getMarginPercent,
  getStockStatus,
} from '../utils/formatters';
import { CakeThumbnail } from './CakeThumbnail';

interface InventoryViewProps {
  cakes: CakeProduct[];
  settings: ShopSettings;
  initialLineFilter?: string;
  onNewCake: () => void;
  onEditCake: (cake: CakeProduct) => void;
  onAdjustStock: (cake: CakeProduct) => void;
  onRequestDelete: (cake: CakeProduct) => void;
}

export function InventoryView({
  cakes,
  settings,
  initialLineFilter,
  onNewCake,
  onEditCake,
  onAdjustStock,
  onRequestDelete,
}: InventoryViewProps) {
  const [search, setSearch] = useState(initialLineFilter || '');
  const [statusFilter, setStatusFilter] = useState<'all' | StockStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'Todas' | CakeCategory>('Todas');
  const [locationFilter, setLocationFilter] = useState<'Todas' | StorageLocation>('Todas');

  useEffect(() => {
    if (initialLineFilter !== undefined) {
      setSearch(initialLineFilter);
    }
  }, [initialLineFilter]);

  const kpis = useMemo(() => {
    const totalProducts = cakes.length;
    const totalUnits = cakes.reduce((sum, c) => sum + c.stock, 0);
    const retailValue = cakes.reduce((sum, c) => sum + c.stock * c.price, 0);
    const costValue = cakes.reduce((sum, c) => sum + c.stock * c.cost, 0);
    const alertsCount = cakes.filter((c) => getStockStatus(c) !== 'normal').length;
    return { totalProducts, totalUnits, retailValue, costValue, alertsCount };
  }, [cakes]);

  const filteredCakes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cakes.filter((c) => {
      const status = getStockStatus(c);
      const matchesStatus = statusFilter === 'all' || status === statusFilter;
      const matchesCat = categoryFilter === 'Todas' || c.category === categoryFilter;
      const matchesLoc = locationFilter === 'Todas' || c.location === locationFilter;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.sku.toLowerCase().includes(q) ||
        c.line.toLowerCase().includes(q);
      return matchesStatus && matchesCat && matchesLoc && matchesQuery;
    });
  }, [cakes, statusFilter, categoryFilter, locationFilter, search]);

  const handleExportCsv = () => {
    downloadCsv(
      `catalogo_tortas_${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'SKU',
        'Nombre',
        'Línea',
        'Categoría',
        'Ubicación',
        'Porciones',
        'Costo',
        'Precio Venta',
        'Margen %',
        'Stock Actual',
        'Stock Mínimo',
        'Estado',
      ],
      filteredCakes.map((c) => {
        const st = getStockStatus(c);
        const label = st === 'out' ? 'Agotada' : st === 'low' ? 'Stock bajo' : 'Disponible';
        return [
          c.sku,
          c.name,
          c.line,
          c.category,
          c.location,
          c.portions,
          c.cost.toFixed(2),
          c.price.toFixed(2),
          `${getMarginPercent(c.price, c.cost)}%`,
          c.stock,
          c.minStock,
          label,
        ];
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Variedades en Catálogo
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {kpis.totalProducts}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tortas y porciones activas
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Unidades en Stock
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {kpis.totalUnits}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Distribuidas en vitrina y cámaras
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Valor de Venta en Stock
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatCurrency(kpis.retailValue, settings.currencySymbol)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Costo: {formatCurrency(kpis.costValue, settings.currencySymbol)}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Alertas de Reposición
          </p>
          <p
            className={`mt-1.5 font-mono text-2xl font-semibold tabular-nums ${
              kpis.alertsCount > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {kpis.alertsCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Stock bajo o agotado
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar nombre, línea o SKU..."
              aria-label="Buscar en inventario"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'normal', label: 'Disponible' },
                { id: 'low', label: 'Stock bajo' },
                { id: 'out', label: 'Agotadas' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'Todas' | CakeCategory)}
            aria-label="Filtrar por categoría"
            className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200"
          >
            <option value="Todas">Todas las categorías</option>
            <option value="Clásicas">Clásicas</option>
            <option value="Especiales">Especiales</option>
            <option value="Frutales">Frutales</option>
            <option value="Porciones">Porciones</option>
            <option value="Eventos">Eventos</option>
          </select>

          <select
            value={locationFilter}
            onChange={(e) =>
              setLocationFilter(e.target.value as 'Todas' | StorageLocation)
            }
            aria-label="Filtrar por ubicación"
            className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200"
          >
            <option value="Todas">Todas las ubicaciones</option>
            <option value="Vitrina Principal">Vitrina Principal</option>
            <option value="Cámara Fría 1">Cámara Fría 1</option>
            <option value="Cámara Fría 2">Cámara Fría 2</option>
            <option value="Obrador">Obrador</option>
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exportar CSV</span>
          </button>
          <button
            type="button"
            onClick={onNewCake}
            className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Nueva Torta</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {filteredCakes.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              No hay productos que coincidan con el filtro actual
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setCategoryFilter('Todas');
                setLocationFilter('Todas');
              }}
              className="mt-4 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Producto</th>
                  <th className="py-3 px-4">Ubicación</th>
                  <th className="py-3 px-4 text-right">Costo</th>
                  <th className="py-3 px-4 text-right">Precio</th>
                  <th className="py-3 px-4 text-right">Margen</th>
                  <th className="py-3 px-4 text-right">Stock / Mín.</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredCakes.map((cake) => {
                  const status = getStockStatus(cake);
                  const margin = getMarginPercent(cake.price, cake.cost);
                  return (
                    <tr
                      key={cake.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[230px]">
                          <CakeThumbnail
                            imageUrl={cake.imageUrl}
                            name={cake.name}
                            accentColor={cake.accentColor}
                            className="w-11 h-11 rounded-lg border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                              {cake.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono">{cake.sku}</span>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span>{cake.line}</span>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span>{cake.portions}</span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {cake.location}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {formatCurrency(cake.cost, settings.currencySymbol)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                        {formatCurrency(cake.price, settings.currencySymbol)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {margin}%
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {cake.stock}
                        </span>
                        <span className="text-xs text-slate-400"> / {cake.minStock}</span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-medium ${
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
                            ? 'Stock bajo'
                            : 'Disponible'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onAdjustStock(cake)}
                            className="px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md inline-flex items-center gap-1"
                          >
                            <PackagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Mover</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditCake(cake)}
                            aria-label={`Editar ${cake.name}`}
                            className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDelete(cake)}
                            aria-label={`Eliminar ${cake.name}`}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-md"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
