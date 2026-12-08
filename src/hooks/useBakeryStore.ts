import { useEffect, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  INITIAL_AUDIT,
  INITIAL_CAKES,
  INITIAL_CLIENTS,
  INITIAL_MOVEMENTS,
  INITIAL_PURCHASES,
  INITIAL_QUOTES,
  INITIAL_SALES,
  INITIAL_TEAM,
} from '../data/initialCatalog';
import {
  AuditEntry,
  CakeProduct,
  CartItem,
  ClientRecord,
  InventoryMovement,
  MovementType,
  PaymentMethod,
  PurchaseRecord,
  QuoteRecord,
  QuoteStatus,
  SaleLineItem,
  SaleRecord,
  ShopSettings,
  StorageLocation,
  TeamMember,
} from '../types/bakery';

const STORAGE_KEYS = {
  cakes: 'obrador_cakes_v3',
  sales: 'obrador_sales_v3',
  quotes: 'obrador_quotes_v3',
  purchases: 'obrador_purchases_v3',
  clients: 'obrador_clients_v3',
  movements: 'obrador_movements_v3',
  team: 'obrador_team_v3',
  audit: 'obrador_audit_v3',
  settings: 'obrador_settings_v3',
  darkMode: 'obrador_dark_v3',
  activeUserId: 'obrador_active_user_v3',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useBakeryStore() {
  const [cakes, setCakes] = useState<CakeProduct[]>(() =>
    readStorage<CakeProduct[]>(STORAGE_KEYS.cakes, INITIAL_CAKES)
  );
  const [sales, setSales] = useState<SaleRecord[]>(() =>
    readStorage<SaleRecord[]>(STORAGE_KEYS.sales, INITIAL_SALES)
  );
  const [quotes, setQuotes] = useState<QuoteRecord[]>(() =>
    readStorage<QuoteRecord[]>(STORAGE_KEYS.quotes, INITIAL_QUOTES)
  );
  const [purchases, setPurchases] = useState<PurchaseRecord[]>(() =>
    readStorage<PurchaseRecord[]>(STORAGE_KEYS.purchases, INITIAL_PURCHASES)
  );
  const [clients, setClients] = useState<ClientRecord[]>(() =>
    readStorage<ClientRecord[]>(STORAGE_KEYS.clients, INITIAL_CLIENTS)
  );
  const [movements, setMovements] = useState<InventoryMovement[]>(() =>
    readStorage<InventoryMovement[]>(STORAGE_KEYS.movements, INITIAL_MOVEMENTS)
  );
  const [team, setTeam] = useState<TeamMember[]>(() =>
    readStorage<TeamMember[]>(STORAGE_KEYS.team, INITIAL_TEAM)
  );
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(() =>
    readStorage<AuditEntry[]>(STORAGE_KEYS.audit, INITIAL_AUDIT)
  );
  const [settings, setSettings] = useState<ShopSettings>(() =>
    readStorage<ShopSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.darkMode, false)
  );
  const [activeUserId, setActiveUserId] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.activeUserId, INITIAL_TEAM[0].id)
  );

  const activeUser = team.find((m) => m.id === activeUserId) ?? team[0] ?? INITIAL_TEAM[0];

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.darkMode, JSON.stringify(darkMode));
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    const pairs: [string, unknown][] = [
      [STORAGE_KEYS.cakes, cakes],
      [STORAGE_KEYS.sales, sales],
      [STORAGE_KEYS.quotes, quotes],
      [STORAGE_KEYS.purchases, purchases],
      [STORAGE_KEYS.clients, clients],
      [STORAGE_KEYS.movements, movements],
      [STORAGE_KEYS.team, team],
      [STORAGE_KEYS.audit, auditLogs],
      [STORAGE_KEYS.settings, settings],
      [STORAGE_KEYS.activeUserId, activeUserId],
    ];
    for (const [k, v] of pairs) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch {
        // ignore quota errors
      }
    }
  }, [
    cakes,
    sales,
    quotes,
    purchases,
    clients,
    movements,
    team,
    auditLogs,
    settings,
    activeUserId,
  ]);

  const logAudit = (module: string, action: string, detail: string) => {
    const entry: AuditEntry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      actorName: activeUser.name,
      actorRole: activeUser.role,
      module,
      action,
      detail,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const addCake = (
    input: Omit<CakeProduct, 'id' | 'updatedAt' | 'accentColor'> & { accentColor?: string }
  ) => {
    const nowIso = new Date().toISOString();
    const id = `cake-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newCake: CakeProduct = {
      ...input,
      id,
      accentColor: input.accentColor || '#EA580C',
      updatedAt: nowIso,
    };
    setCakes((prev) => [newCake, ...prev]);

    if (newCake.stock > 0) {
      const initialMovement: InventoryMovement = {
        id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: nowIso,
        cakeId: id,
        cakeName: newCake.name,
        sku: newCake.sku,
        type: 'entrada',
        quantityDelta: newCake.stock,
        previousStock: 0,
        newStock: newCake.stock,
        toLocation: newCake.location,
        reason: 'Inventario inicial de catálogo',
        operatorName: activeUser.name,
      };
      setMovements((prev) => [initialMovement, ...prev]);
    }

    logAudit(
      'Catálogo y Vitrina',
      'Alta de producto',
      `Registrado ${newCake.name} (${newCake.sku}) con ${newCake.stock} uds`
    );
    return newCake;
  };

  const updateCake = (
    id: string,
    updates: Partial<Omit<CakeProduct, 'id' | 'updatedAt'>>
  ) => {
    const nowIso = new Date().toISOString();
    const existing = cakes.find((c) => c.id === id);
    if (!existing) return;

    const nextStock =
      typeof updates.stock === 'number' ? Math.max(0, updates.stock) : existing.stock;

    if (nextStock !== existing.stock) {
      const mov: InventoryMovement = {
        id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: nowIso,
        cakeId: existing.id,
        cakeName: updates.name ?? existing.name,
        sku: updates.sku ?? existing.sku,
        type: 'ajuste',
        quantityDelta: nextStock - existing.stock,
        previousStock: existing.stock,
        newStock: nextStock,
        reason: 'Edición directa de ficha',
        operatorName: activeUser.name,
      };
      setMovements((m) => [mov, ...m]);
    }

    setCakes((prev) =>
      prev.map((cake) =>
        cake.id === id ? { ...cake, ...updates, stock: nextStock, updatedAt: nowIso } : cake
      )
    );

    logAudit(
      'Catálogo y Vitrina',
      'Edición de producto',
      `Actualizado ${updates.name ?? existing.name} (${updates.sku ?? existing.sku})`
    );
  };

  const deleteCake = (id: string) => {
    const target = cakes.find((c) => c.id === id);
    setCakes((prev) => prev.filter((c) => c.id !== id));
    if (target) {
      logAudit(
        'Catálogo y Vitrina',
        'Eliminación de producto',
        `Eliminado ${target.name} (${target.sku})`
      );
    }
  };

  const adjustStock = (
    cakeId: string,
    type: Extract<MovementType, 'entrada' | 'merma' | 'ajuste' | 'traspaso'>,
    quantity: number,
    reason: string,
    targetLocation?: StorageLocation
  ): { ok: boolean; error?: string } => {
    const target = cakes.find((c) => c.id === cakeId);
    if (!target) return { ok: false, error: 'Producto no encontrado.' };
    if (quantity <= 0 && type !== 'ajuste') {
      return { ok: false, error: 'La cantidad debe ser mayor a 0.' };
    }

    const nowIso = new Date().toISOString();
    let newStock = target.stock;
    let delta = 0;
    let nextLocation = target.location;

    if (type === 'entrada') {
      delta = quantity;
      newStock = target.stock + quantity;
    } else if (type === 'merma') {
      if (quantity > target.stock) {
        return { ok: false, error: 'La merma no puede superar el stock disponible.' };
      }
      delta = -quantity;
      newStock = target.stock - quantity;
    } else if (type === 'traspaso') {
      if (!targetLocation || targetLocation === target.location) {
        return { ok: false, error: 'Selecciona una ubicación destino diferente.' };
      }
      nextLocation = targetLocation;
      delta = 0;
    } else {
      if (quantity < 0) return { ok: false, error: 'El stock no puede ser negativo.' };
      delta = quantity - target.stock;
      newStock = quantity;
    }

    if (delta === 0 && type !== 'traspaso') {
      return { ok: false, error: 'El stock resultante es igual al actual.' };
    }

    setCakes((prev) =>
      prev.map((c) =>
        c.id === cakeId
          ? { ...c, stock: newStock, location: nextLocation, updatedAt: nowIso }
          : c
      )
    );

    const movement: InventoryMovement = {
      id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: nowIso,
      cakeId: target.id,
      cakeName: target.name,
      sku: target.sku,
      type,
      quantityDelta: delta,
      previousStock: target.stock,
      newStock,
      fromLocation: type === 'traspaso' ? target.location : undefined,
      toLocation: type === 'traspaso' ? targetLocation : undefined,
      reason:
        reason.trim() ||
        (type === 'traspaso'
          ? `Traspaso de ${target.location} a ${targetLocation}`
          : type === 'entrada'
          ? 'Reposición de obrador'
          : type === 'merma'
          ? 'Merma registrada'
          : 'Conteo físico'),
      operatorName: activeUser.name,
    };
    setMovements((prev) => [movement, ...prev]);

    logAudit(
      'Kardex y Traspasos',
      type === 'traspaso' ? 'Traspaso de ubicación' : `Movimiento (${type})`,
      `${target.name}: ${
        type === 'traspaso'
          ? `${target.location} → ${targetLocation}`
          : `${delta > 0 ? `+${delta}` : delta} uds`
      }`
    );

    return { ok: true };
  };

  const completeSale = (params: {
    items: CartItem[];
    customerName: string;
    clientId?: string;
    paymentMethod: PaymentMethod;
    discount: number;
    notes?: string;
  }): { ok: boolean; sale?: SaleRecord; error?: string } => {
    if (params.items.length === 0) {
      return { ok: false, error: 'Agrega al menos una torta al pedido.' };
    }

    for (const item of params.items) {
      const liveCake = cakes.find((c) => c.id === item.cakeId);
      if (!liveCake) {
        return { ok: false, error: `El producto "${item.name}" ya no existe.` };
      }
      if (item.quantity > liveCake.stock) {
        return {
          ok: false,
          error: `Stock insuficiente para "${liveCake.name}" (disponible: ${liveCake.stock}).`,
        };
      }
    }

    const nowIso = new Date().toISOString();
    const folio = `V-${String(sales.length + 1).padStart(4, '0')}`;

    const lineItems: SaleLineItem[] = params.items.map((item) => ({
      cakeId: item.cakeId,
      sku: item.sku,
      name: item.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      unitCost: item.unitCost,
      subtotal: Number((item.unitPrice * item.quantity).toFixed(2)),
    }));

    const subtotal = Number(
      lineItems.reduce((sum, li) => sum + li.subtotal, 0).toFixed(2)
    );
    const totalCost = Number(
      lineItems.reduce((sum, li) => sum + li.unitCost * li.quantity, 0).toFixed(2)
    );
    const safeDiscount = Math.min(Math.max(0, params.discount), subtotal);
    const taxableBase = Math.max(0, subtotal - safeDiscount);
    const tax = Number(((taxableBase * settings.taxRatePercent) / 100).toFixed(2));
    const total = Number((taxableBase + tax).toFixed(2));

    const newSale: SaleRecord = {
      id: `sale-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      folio,
      createdAt: nowIso,
      clientId: params.clientId,
      customerName: params.customerName.trim() || 'Cliente Mostrador',
      paymentMethod: params.paymentMethod,
      discount: safeDiscount,
      subtotal,
      tax,
      total,
      totalCost,
      items: lineItems,
      notes: params.notes?.trim() || undefined,
      operatorName: activeUser.name,
      status: 'completada',
    };

    const newMovements: InventoryMovement[] = [];
    const updatedCakes = cakes.map((cake) => {
      const bought = params.items.find((i) => i.cakeId === cake.id);
      if (!bought) return cake;
      const newStock = Math.max(0, cake.stock - bought.quantity);
      newMovements.push({
        id: `mov-${Date.now()}-${cake.id}-${Math.random().toString(36).slice(2, 5)}`,
        createdAt: nowIso,
        cakeId: cake.id,
        cakeName: cake.name,
        sku: cake.sku,
        type: 'venta',
        quantityDelta: -bought.quantity,
        previousStock: cake.stock,
        newStock,
        reason: `Venta ${folio} (${newSale.customerName})`,
        operatorName: activeUser.name,
      });
      return { ...cake, stock: newStock, updatedAt: nowIso };
    });

    setCakes(updatedCakes);
    setSales((prev) => [newSale, ...prev]);
    setMovements((prev) => [...newMovements, ...prev]);

    logAudit(
      'POS Mostrador',
      'Venta registrada',
      `Folio ${folio} · ${newSale.customerName} · ${settings.currencySymbol}${total.toFixed(2)}`
    );

    return { ok: true, sale: newSale };
  };

  const cancelSale = (saleId: string): { ok: boolean; error?: string } => {
    const targetSale = sales.find((s) => s.id === saleId);
    if (!targetSale) return { ok: false, error: 'Venta no encontrada.' };
    if (targetSale.status === 'anulada') {
      return { ok: false, error: 'Esta venta ya fue anulada.' };
    }

    const nowIso = new Date().toISOString();
    const restoredMovements: InventoryMovement[] = [];

    const updatedCakes = cakes.map((cake) => {
      const line = targetSale.items.find((i) => i.cakeId === cake.id);
      if (!line) return cake;
      const newStock = cake.stock + line.quantity;
      restoredMovements.push({
        id: `mov-${Date.now()}-${cake.id}-${Math.random().toString(36).slice(2, 5)}`,
        createdAt: nowIso,
        cakeId: cake.id,
        cakeName: cake.name,
        sku: cake.sku,
        type: 'anulacion',
        quantityDelta: line.quantity,
        previousStock: cake.stock,
        newStock,
        reason: `Anulación de ${targetSale.folio}`,
        operatorName: activeUser.name,
      });
      return { ...cake, stock: newStock, updatedAt: nowIso };
    });

    setCakes(updatedCakes);
    setSales((prev) =>
      prev.map((s) => (s.id === saleId ? { ...s, status: 'anulada' } : s))
    );
    setMovements((prev) => [...restoredMovements, ...prev]);
    logAudit(
      'Historial Ventas',
      'Anulación de venta',
      `Anulado folio ${targetSale.folio} con reintegro de stock`
    );

    return { ok: true };
  };

  // Cotizaciones PDF
  const addQuote = (input: {
    clientId?: string;
    clientName: string;
    clientPhone: string;
    eventType: string;
    eventDate: string;
    validUntil: string;
    items: SaleLineItem[];
    discount: number;
    notes?: string;
  }): QuoteRecord => {
    const folio = `COT-${String(quotes.length + 1).padStart(4, '0')}`;
    const subtotal = Number(
      input.items.reduce((s, i) => s + i.subtotal, 0).toFixed(2)
    );
    const safeDiscount = Math.min(Math.max(0, input.discount), subtotal);
    const total = Number(Math.max(0, subtotal - safeDiscount).toFixed(2));
    const quote: QuoteRecord = {
      id: `cot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      folio,
      createdAt: new Date().toISOString(),
      validUntil: input.validUntil,
      eventDate: input.eventDate,
      clientId: input.clientId,
      clientName: input.clientName.trim() || 'Cliente Mostrador',
      clientPhone: input.clientPhone.trim(),
      eventType: input.eventType.trim() || 'Pedido Especial',
      items: input.items,
      discount: safeDiscount,
      subtotal,
      total,
      notes: input.notes?.trim() || undefined,
      status: 'pendiente',
    };
    setQuotes((prev) => [quote, ...prev]);
    logAudit(
      'Cotizaciones PDF',
      'Nueva cotización',
      `Proforma ${folio} para ${quote.clientName} (${settings.currencySymbol}${total.toFixed(2)})`
    );
    return quote;
  };

  const updateQuoteStatus = (quoteId: string, status: QuoteStatus) => {
    const target = quotes.find((q) => q.id === quoteId);
    setQuotes((prev) =>
      prev.map((q) => (q.id === quoteId ? { ...q, status } : q))
    );
    if (target) {
      logAudit(
        'Cotizaciones PDF',
        'Cambio de estado',
        `${target.folio} marcada como ${status}`
      );
    }
  };

  const convertQuoteToSale = (
    quoteId: string,
    paymentMethod: PaymentMethod
  ): { ok: boolean; sale?: SaleRecord; error?: string } => {
    const quote = quotes.find((q) => q.id === quoteId);
    if (!quote) return { ok: false, error: 'Cotización no encontrada.' };
    if (quote.status === 'convertida') {
      return { ok: false, error: 'Esta cotización ya fue convertida en venta.' };
    }

    const cartItems: CartItem[] = quote.items.map((item) => {
      const cake = cakes.find((c) => c.id === item.cakeId);
      return {
        cakeId: item.cakeId,
        sku: item.sku,
        name: item.name,
        unitPrice: item.unitPrice,
        unitCost: item.unitCost,
        quantity: item.quantity,
        maxStock: cake?.stock ?? 0,
      };
    });

    const result = completeSale({
      items: cartItems,
      customerName: quote.clientName,
      clientId: quote.clientId,
      paymentMethod,
      discount: quote.discount,
      notes: `Convertida desde ${quote.folio} (${quote.eventType})`,
    });

    if (!result.ok || !result.sale) return result;

    setQuotes((prev) =>
      prev.map((q) =>
        q.id === quoteId
          ? { ...q, status: 'convertida', convertedSaleFolio: result.sale!.folio }
          : q
      )
    );
    return result;
  };

  // Compras e insumos
  const addPurchase = (
    input: Omit<PurchaseRecord, 'id' | 'folio' | 'createdAt'>
  ) => {
    const folio = `OC-${String(purchases.length + 1).padStart(4, '0')}`;
    const record: PurchaseRecord = {
      ...input,
      id: `comp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      folio,
      createdAt: new Date().toISOString(),
    };
    setPurchases((prev) => [record, ...prev]);
    logAudit(
      'Compras e Insumos',
      'Orden de compra',
      `${folio} · ${record.supplierName} (${settings.currencySymbol}${record.total.toFixed(2)})`
    );
    return record;
  };

  // Clientes
  const addClient = (input: Omit<ClientRecord, 'id' | 'createdAt'>) => {
    const client: ClientRecord = {
      ...input,
      id: `cli-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setClients((prev) => [client, ...prev]);
    logAudit('Clientes y Eventos', 'Alta de cliente', `Registrado ${client.name}`);
    return client;
  };

  const updateClient = (id: string, updates: Partial<Omit<ClientRecord, 'id' | 'createdAt'>>) => {
    setClients((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
    logAudit('Clientes y Eventos', 'Actualización de cliente', `Actualizado registro ${updates.name ?? id}`);
  };

  // Equipo
  const addTeamMember = (input: Omit<TeamMember, 'id'>) => {
    const member: TeamMember = {
      ...input,
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setTeam((prev) => [...prev, member]);
    logAudit('Equipo y Roles', 'Nuevo integrante', `Agregado ${member.name} (${member.role})`);
    return member;
  };

  const toggleTeamActive = (id: string) => {
    setTeam((prev) =>
      prev.map((m) => (m.id === id ? { ...m, active: !m.active } : m))
    );
  };

  const resetDemoData = () => {
    setCakes(INITIAL_CAKES);
    setSales(INITIAL_SALES);
    setQuotes(INITIAL_QUOTES);
    setPurchases(INITIAL_PURCHASES);
    setClients(INITIAL_CLIENTS);
    setMovements(INITIAL_MOVEMENTS);
    setTeam(INITIAL_TEAM);
    setAuditLogs(INITIAL_AUDIT);
    setSettings(DEFAULT_SETTINGS);
    setActiveUserId(INITIAL_TEAM[0].id);
  };

  return {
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
    updateClient,
    addTeamMember,
    toggleTeamActive,
    resetDemoData,
  };
}
