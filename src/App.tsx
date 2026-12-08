import {
  ArrowLeftRight,
  Boxes,
  Calculator,
  CakeSlice,
  CircleDollarSign,
  FileText,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  Moon,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { AuditView, TeamView } from './components/AdminViews';
import { ClientsView } from './components/ClientsView';
import { FinancesView } from './components/FinancesView';
import { InventoryView } from './components/InventoryView';
import {
  CakeFormModal,
  ConfirmModal,
  ReceiptModal,
  SettingsModal,
  StockAdjustModal,
} from './components/Modals';
import { MovementsView } from './components/MovementsView';
import { PosView } from './components/PosView';
import { PurchasesView } from './components/PurchasesView';
import { QuotesView } from './components/QuotesView';
import { SalesView } from './components/SalesView';
import { TableroView } from './components/TableroView';
import { useBakeryStore } from './hooks/useBakeryStore';
import { ActiveView, CakeProduct, SaleRecord } from './types/bakery';
import { getStockStatus } from './utils/formatters';

interface NavItem {
  id: ActiveView;
  label: string;
  icon: typeof LayoutGrid;
  suffix?: string;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'tablero', label: 'Tablero', icon: LayoutGrid },
  { id: 'pos', label: 'POS Mostrador', icon: Calculator },
  { id: 'cotizaciones', label: 'Cotizaciones PDF', icon: FileText, suffix: 'Bs' },
];

const INVENTORY_NAV: NavItem[] = [
  { id: 'catalogo', label: 'Catálogo y Vitrina', icon: Boxes, suffix: 'Bs' },
  { id: 'kardex', label: 'Kardex y Traspasos', icon: ArrowLeftRight },
  { id: 'compras', label: 'Compras e Insumos', icon: ShoppingCart },
  { id: 'ventas', label: 'Historial Ventas', icon: Receipt },
  { id: 'clientes', label: 'Clientes y Eventos', icon: Users },
];

const ADMIN_NAV: NavItem[] = [
  { id: 'finanzas', label: 'Finanzas', icon: CircleDollarSign },
  { id: 'equipo', label: 'Equipo y Roles', icon: Lock },
  { id: 'auditoria', label: 'Auditoría', icon: ShieldCheck },
];

export default function App() {
  const {
    cakes,
    sales,
    quotes,
    purchases,
    clients,
    movements,
    team,
    auditLogs,
    settings,
    setSettings,
    darkMode,
    setDarkMode,
    activeUser,
    setActiveUserId,
    addCake,
    updateCake,
    deleteCake,
    adjustStock,
    completeSale,
    cancelSale,
    addQuote,
    updateQuoteStatus,
    convertQuoteToSale,
    addPurchase,
    addClient,
    addTeamMember,
    toggleTeamActive,
    resetDemoData,
  } = useBakeryStore();

  const [activeView, setActiveView] = useState<ActiveView>('tablero');
  const [catalogLineFilter, setCatalogLineFilter] = useState<string | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [cakeModalOpen, setCakeModalOpen] = useState(false);
  const [editingCake, setEditingCake] = useState<CakeProduct | null>(null);
  const [stockCake, setStockCake] = useState<CakeProduct | null>(null);
  const [receiptSale, setReceiptSale] = useState<SaleRecord | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<
    | { type: 'delete_cake'; cake: CakeProduct }
    | { type: 'cancel_sale'; sale: SaleRecord }
    | null
  >(null);

  const lowStockCount = useMemo(
    () => cakes.filter((c) => getStockStatus(c) !== 'normal').length,
    [cakes]
  );

  const handleNavigate = (view: ActiveView, lineFilter?: string) => {
    setCatalogLineFilter(lineFilter);
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  const handleOpenNewCake = () => {
    setEditingCake(null);
    setCakeModalOpen(true);
  };

  const renderNavSection = (title: string | null, items: NavItem[]) => (
    <div className="space-y-1">
      {title && (
        <p className="px-3 pt-4 pb-1 text-[11px] font-medium text-rose-200/55">
          {title}
        </p>
      )}
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavigate(item.id)}
            className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
              isActive
                ? 'bg-rose-600 text-white'
                : 'text-rose-100/80 hover:bg-[#3A202E] hover:text-white'
            }`}
          >
            <span className="flex items-center gap-3 whitespace-nowrap truncate">
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </span>
            {item.id === 'catalogo' && lowStockCount > 0 ? (
              <span
                className={`font-mono text-xs tabular-nums ${
                  isActive ? 'text-white' : 'text-amber-300'
                }`}
              >
                {lowStockCount}
              </span>
            ) : item.suffix ? (
              <span
                className={`font-mono text-xs ${
                  isActive ? 'text-rose-100' : 'text-rose-200/55'
                }`}
              >
                {item.suffix}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );

  const userInitials = activeUser.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const sidebarContent = (
    <>
      <div className="px-4 py-4 flex items-center gap-3 border-b border-[#3D2231]">
        <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
          <CakeSlice className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-sm font-bold text-white truncate">
            {settings.shopName}
          </p>
          <p className="text-[11px] text-rose-200/70 truncate">
            {settings.shopSubtitle}
          </p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-3 overflow-y-auto space-y-1" aria-label="Menú principal">
        {renderNavSection(null, PRIMARY_NAV)}
        {renderNavSection('Almacén e inventario', INVENTORY_NAV)}
        {renderNavSection('Administración', ADMIN_NAV)}
      </nav>

      <div className="p-3 border-t border-[#3D2231] space-y-2">
        <div className="p-2.5 rounded-xl bg-[#22121B] border border-[#3D2231] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-rose-950 border border-rose-800/70 text-rose-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
              {userInitials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {activeUser.name}
              </p>
              <p className="text-[11px] text-rose-300 truncate">
                {activeUser.role}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Configuración del sistema"
            className="p-1.5 text-rose-200/70 hover:text-white rounded-md"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleNavigate('equipo')}
          className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-rose-300 hover:text-rose-200 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Cambiar operador</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#FFF9FA] dark:bg-[#160D12] text-[#2A1721] dark:text-rose-50 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#2A1721] border-r border-[#3D2231]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#160D12]/70"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-full bg-[#2A1721] h-full border-r border-[#3D2231] flex flex-col z-10">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Cerrar menú"
              className="absolute top-4 right-3 p-1.5 text-rose-200/70 hover:text-white rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="h-14 bg-white dark:bg-[#21131B] border-b border-rose-100 dark:border-[#3E2432] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú"
              className="lg:hidden p-1.5 text-[#3B1F2B] dark:text-rose-200 hover:bg-rose-50 dark:hover:bg-[#311B27] rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs min-w-0">
              <span className="font-display font-bold tracking-tight text-[#2A1721] dark:text-rose-50 uppercase truncate">
                {settings.shopName} · {settings.shopSubtitle}
              </span>
              <span className="hidden md:inline text-rose-200 dark:text-[#3E2432]" aria-hidden="true">
                ·
              </span>
              <span className="hidden md:inline text-rose-950/60 dark:text-rose-200/60 whitespace-nowrap">
                Precios en Bolivianos ({settings.secondaryCurrencySymbol})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="px-3 py-1.5 text-xs font-medium text-[#3B1F2B] dark:text-rose-100 bg-white dark:bg-[#2A1721] border border-rose-200 dark:border-[#3E2432] hover:bg-rose-50 dark:hover:bg-[#361E2B] rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  <span>Modo claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" />
                  <span>Modo oscuro</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('cotizaciones')}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Nueva cotización PDF
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeView === 'tablero' && (
            <TableroView
              cakes={cakes}
              sales={sales}
              clients={clients}
              settings={settings}
              onNavigate={handleNavigate}
              onNewQuote={() => handleNavigate('cotizaciones')}
            />
          )}

          {activeView === 'pos' && (
            <PosView
              cakes={cakes}
              clients={clients}
              settings={settings}
              onCompleteSale={completeSale}
              onSaleCompleted={(sale) => setReceiptSale(sale)}
            />
          )}

          {activeView === 'cotizaciones' && (
            <QuotesView
              quotes={quotes}
              cakes={cakes}
              clients={clients}
              settings={settings}
              onAddQuote={addQuote}
              onUpdateStatus={updateQuoteStatus}
              onConvertToSale={convertQuoteToSale}
              onViewSaleReceipt={(sale) => setReceiptSale(sale)}
            />
          )}

          {activeView === 'catalogo' && (
            <InventoryView
              cakes={cakes}
              settings={settings}
              initialLineFilter={catalogLineFilter}
              onNewCake={handleOpenNewCake}
              onEditCake={(cake) => {
                setEditingCake(cake);
                setCakeModalOpen(true);
              }}
              onAdjustStock={(cake) => setStockCake(cake)}
              onRequestDelete={(cake) =>
                setConfirmState({ type: 'delete_cake', cake })
              }
            />
          )}

          {activeView === 'kardex' && (
            <MovementsView
              movements={movements}
              sales={sales}
              settings={settings}
            />
          )}

          {activeView === 'compras' && (
            <PurchasesView
              purchases={purchases}
              settings={settings}
              onAddPurchase={addPurchase}
            />
          )}

          {activeView === 'ventas' && (
            <SalesView
              sales={sales}
              settings={settings}
              onViewReceipt={(sale) => setReceiptSale(sale)}
              onRequestCancelSale={(sale) =>
                setConfirmState({ type: 'cancel_sale', sale })
              }
            />
          )}

          {activeView === 'clientes' && (
            <ClientsView
              clients={clients}
              sales={sales}
              settings={settings}
              onAddClient={addClient}
            />
          )}

          {activeView === 'finanzas' && (
            <FinancesView
              sales={sales}
              purchases={purchases}
              settings={settings}
            />
          )}

          {activeView === 'equipo' && (
            <TeamView
              team={team}
              activeUser={activeUser}
              onSelectActiveUser={(id) => setActiveUserId(id)}
              onAddMember={addTeamMember}
              onToggleActive={toggleTeamActive}
            />
          )}

          {activeView === 'auditoria' && <AuditView logs={auditLogs} />}
        </main>
      </div>

      <CakeFormModal
        open={cakeModalOpen}
        cake={editingCake}
        onClose={() => {
          setCakeModalOpen(false);
          setEditingCake(null);
        }}
        onSave={(data) => {
          if (editingCake) {
            updateCake(editingCake.id, data);
          } else {
            addCake(data);
          }
        }}
      />

      <StockAdjustModal
        open={Boolean(stockCake)}
        cake={stockCake}
        onClose={() => setStockCake(null)}
        onConfirm={adjustStock}
      />

      <ReceiptModal
        sale={receiptSale}
        settings={settings}
        onClose={() => setReceiptSale(null)}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSave={setSettings}
        onResetDemo={resetDemoData}
      />

      <ConfirmModal
        open={Boolean(confirmState)}
        title={
          confirmState?.type === 'delete_cake'
            ? 'Eliminar torta del catálogo'
            : 'Anular venta registrada'
        }
        message={
          confirmState?.type === 'delete_cake'
            ? `¿Seguro que deseas eliminar "${confirmState.cake.name}" (${confirmState.cake.sku})?`
            : confirmState?.type === 'cancel_sale'
            ? `¿Deseas anular el folio ${confirmState.sale.folio}? Las unidades vendidas se reintegrarán al inventario.`
            : ''
        }
        confirmLabel={
          confirmState?.type === 'delete_cake' ? 'Sí, eliminar' : 'Sí, anular venta'
        }
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          if (!confirmState) return;
          if (confirmState.type === 'delete_cake') {
            deleteCake(confirmState.cake.id);
          } else {
            cancelSale(confirmState.sale.id);
          }
          setConfirmState(null);
        }}
      />
    </div>
  );
}
