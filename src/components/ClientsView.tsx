import { Plus, Search } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { ClientRecord, ClientSegment, SaleRecord, ShopSettings } from '../types/bakery';
import { formatCurrency } from '../utils/formatters';

interface ClientsViewProps {
  clients: ClientRecord[];
  sales: SaleRecord[];
  settings: ShopSettings;
  onAddClient: (input: Omit<ClientRecord, 'id' | 'createdAt'>) => void;
}

export function ClientsView({
  clients,
  sales,
  settings,
  onAddClient,
}: ClientsViewProps) {
  const [search, setSearch] = useState('');
  const [segmentFilter, setSegmentFilter] = useState<'Todos' | ClientSegment>('Todos');
  const [creating, setCreating] = useState(false);

  const [name, setName] = useState('');
  const [segment, setSegment] = useState<ClientSegment>('Particular');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [nextEventNote, setNextEventNote] = useState('');

  const clientStats = useMemo(() => {
    const map = new Map<string, { orders: number; spent: number }>();
    for (const s of sales) {
      if (s.status !== 'completada') continue;
      const key = s.clientId || s.customerName.toLowerCase();
      const prev = map.get(key) ?? { orders: 0, spent: 0 };
      prev.orders += 1;
      prev.spent += s.total;
      map.set(key, prev);
    }
    return map;
  }, [sales]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      const matchesSeg = segmentFilter === 'Todos' || c.segment === segmentFilter;
      const matchesQ =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.nextEventNote ?? '').toLowerCase().includes(q);
      return matchesSeg && matchesQ;
    });
  }, [clients, segmentFilter, search]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddClient({
      name: name.trim(),
      segment,
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      nextEventNote: nextEventNote.trim() || undefined,
    });
    setCreating(false);
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setNextEventNote('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            Clientes y Eventos
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Directorio de clientes frecuentes, organizadores de eventos y empresas de catering.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{creating ? 'Cerrar formulario' : 'Nuevo cliente'}</span>
        </button>
      </div>

      {creating && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Registrar Cliente o Empresa
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Nombre completo / Empresa
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Segmento
              </label>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value as ClientSegment)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                <option value="Particular">Particular</option>
                <option value="Eventos">Eventos / Bodas</option>
                <option value="Empresa">Empresa</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Teléfono
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Correo electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Dirección de entrega
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Próximo evento / Fecha clave
              </label>
              <input
                type="text"
                value={nextEventNote}
                onChange={(e) => setNextEventNote(e.target.value)}
                placeholder="Ej. Cumpleaños hijo - 25 Oct"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
            >
              Guardar Cliente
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
            placeholder="Buscar cliente, teléfono o evento..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {(['Todos', 'Particular', 'Eventos', 'Empresa'] as const).map((seg) => (
            <button
              key={seg}
              type="button"
              onClick={() => setSegmentFilter(seg)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                segmentFilter === seg
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {seg}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Segmento</th>
                <th className="py-3 px-4">Contacto</th>
                <th className="py-3 px-4">Próximo Evento / Nota</th>
                <th className="py-3 px-4 text-right">Compras</th>
                <th className="py-3 px-4 text-right">Total Histórico</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filtered.map((client) => {
                const stat =
                  clientStats.get(client.id) ??
                  clientStats.get(client.name.toLowerCase()) ?? {
                    orders: 0,
                    spent: 0,
                  };
                return (
                  <tr
                    key={client.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {client.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {client.address || 'Sin dirección'}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-sky-600 dark:text-sky-400 whitespace-nowrap">
                      {client.segment}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      <p className="font-mono">{client.phone || '-'}</p>
                      <p className="text-slate-400">{client.email || '-'}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 max-w-xs truncate">
                      {client.nextEventNote || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                      {stat.orders}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-sm font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                      {formatCurrency(stat.spent, settings.currencySymbol)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
