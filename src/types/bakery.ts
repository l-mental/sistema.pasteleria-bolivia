export type CakeCategory = 'Clásicas' | 'Especiales' | 'Frutales' | 'Porciones' | 'Eventos';

export type StorageLocation =
  | 'Vitrina Principal'
  | 'Cámara Fría 1'
  | 'Cámara Fría 2'
  | 'Obrador';

export type StockStatus = 'normal' | 'low' | 'out';

export type PaymentMethod = 'Efectivo' | 'Tarjeta' | 'Transferencia';

export type MovementType =
  | 'entrada'
  | 'venta'
  | 'merma'
  | 'ajuste'
  | 'traspaso'
  | 'anulacion';

export type ActiveView =
  | 'tablero'
  | 'pos'
  | 'cotizaciones'
  | 'catalogo'
  | 'kardex'
  | 'compras'
  | 'ventas'
  | 'clientes'
  | 'finanzas'
  | 'equipo'
  | 'auditoria';

export type DashboardPeriod =
  | 'Día'
  | 'Semana'
  | 'Mes'
  | 'Bimestre'
  | 'Trimestre'
  | 'Año';

export interface CakeProduct {
  id: string;
  sku: string;
  name: string;
  category: CakeCategory;
  line: string;
  location: StorageLocation;
  portions: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  imageUrl?: string;
  accentColor: string;
  active: boolean;
  updatedAt: string;
}

export interface CartItem {
  cakeId: string;
  sku: string;
  name: string;
  unitPrice: number;
  unitCost: number;
  quantity: number;
  maxStock: number;
  imageUrl?: string;
}

export interface SaleLineItem {
  cakeId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  subtotal: number;
}

export interface SaleRecord {
  id: string;
  folio: string;
  createdAt: string;
  clientId?: string;
  customerName: string;
  paymentMethod: PaymentMethod;
  discount: number;
  subtotal: number;
  tax: number;
  total: number;
  totalCost: number;
  items: SaleLineItem[];
  notes?: string;
  operatorName: string;
  status: 'completada' | 'anulada';
}

export type QuoteStatus = 'pendiente' | 'aprobada' | 'convertida' | 'rechazada';

export interface QuoteRecord {
  id: string;
  folio: string;
  createdAt: string;
  validUntil: string;
  eventDate: string;
  clientId?: string;
  clientName: string;
  clientPhone: string;
  eventType: string;
  items: SaleLineItem[];
  discount: number;
  subtotal: number;
  total: number;
  notes?: string;
  status: QuoteStatus;
  convertedSaleFolio?: string;
}

export interface InventoryMovement {
  id: string;
  createdAt: string;
  cakeId: string;
  cakeName: string;
  sku: string;
  type: MovementType;
  quantityDelta: number;
  previousStock: number;
  newStock: number;
  fromLocation?: StorageLocation;
  toLocation?: StorageLocation;
  reason: string;
  operatorName: string;
}

export interface PurchaseItem {
  name: string;
  unit: string;
  quantity: number;
  unitCost: number;
  subtotal: number;
}

export interface PurchaseRecord {
  id: string;
  folio: string;
  createdAt: string;
  supplierName: string;
  category: 'Ingredientes' | 'Empaques y Cajas' | 'Decoración' | 'Equipamiento';
  paymentMethod: PaymentMethod;
  invoiceNumber: string;
  items: PurchaseItem[];
  total: number;
  notes?: string;
  status: 'pagada' | 'pendiente';
}

export type ClientSegment = 'Particular' | 'Empresa' | 'Eventos';

export interface ClientRecord {
  id: string;
  name: string;
  segment: ClientSegment;
  phone: string;
  email: string;
  address: string;
  nextEventNote?: string;
  createdAt: string;
}

export type TeamRole = 'Admin' | 'Cajero' | 'Pastelero' | 'Entregas';

export interface TeamMember {
  id: string;
  name: string;
  role: TeamRole;
  email: string;
  shift: string;
  active: boolean;
}

export interface AuditEntry {
  id: string;
  createdAt: string;
  actorName: string;
  actorRole: TeamRole;
  module: string;
  action: string;
  detail: string;
}

export interface ShopSettings {
  shopName: string;
  shopSubtitle: string;
  currencyCode: string;
  currencySymbol: string;
  secondaryCurrencySymbol: string;
  exchangeRate: number;
  taxRatePercent: number;
  receiptFooter: string;
}
