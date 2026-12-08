import { Plus, Search, UserCheck } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { AuditEntry, TeamMember, TeamRole } from '../types/bakery';
import { formatDateTime } from '../utils/formatters';

interface TeamViewProps {
  team: TeamMember[];
  activeUser: TeamMember;
  onSelectActiveUser: (id: string) => void;
  onAddMember: (input: Omit<TeamMember, 'id'>) => void;
  onToggleActive: (id: string) => void;
}

const ROLE_PERMISSIONS: Record<TeamRole, string> = {
  Admin: 'Acceso total: precios, finanzas, compras, anulaciones y auditoría',
  Cajero: 'POS Mostrador, cotizaciones, clientes y cobros diarios',
  Pastelero: 'Catálogo, registro de horneados, mermas y traspasos de cámara',
  Entregas: 'Consulta de pedidos, cotizaciones aprobadas y rutas de entrega',
};

export function TeamView({
  team,
  activeUser,
  onSelectActiveUser,
  onAddMember,
  onToggleActive,
}: TeamViewProps) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState<TeamRole>('Cajero');
  const [email, setEmail] = useState('');
  const [shift, setShift] = useState('Turno Mañana (08:00 - 16:00)');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMember({
      name: name.trim(),
      role,
      email: email.trim() || 'equipo@obradordulce.com',
      shift: shift.trim(),
      active: true,
    });
    setCreating(false);
    setName('');
    setEmail('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
            Equipo y Roles Operativos
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Operador activo actual:{' '}
            <strong className="text-rose-600 dark:text-rose-400">
              {activeUser.name} ({activeUser.role})
            </strong>{' '}
            · Todas las ventas y movimientos quedan firmados con este usuario.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{creating ? 'Cerrar formulario' : 'Agregar integrante'}</span>
        </button>
      </div>

      {creating && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Nombre completo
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
              Rol asignado
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as TeamRole)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            >
              <option value="Admin">Admin</option>
              <option value="Cajero">Cajero</option>
              <option value="Pastelero">Pastelero</option>
              <option value="Entregas">Entregas</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Horario / Turno
            </label>
            <input
              type="text"
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
          >
            Guardar Integrante
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {team.map((member) => {
          const isCurrent = member.id === activeUser.id;
          return (
            <div
              key={member.id}
              className={`bg-white dark:bg-slate-900 border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                isCurrent
                  ? 'border-rose-500'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {member.name}
                    </h2>
                    <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                      {member.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {member.email} · {member.shift}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
                    {ROLE_PERMISSIONS[member.role]}
                  </p>
                </div>

                <span
                  className={`text-xs font-medium shrink-0 ${
                    member.active
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-400'
                  }`}
                >
                  {member.active ? 'Activo' : 'Inactivo'}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onToggleActive(member.id)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  {member.active ? 'Desactivar acceso' : 'Reactivar acceso'}
                </button>

                {isCurrent ? (
                  <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 inline-flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>En sesión</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!member.active}
                    onClick={() => onSelectActiveUser(member.id)}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 rounded-lg disabled:opacity-40"
                  >
                    Cambiar a este operador
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface AuditViewProps {
  logs: AuditEntry[];
}

export function AuditView({ logs }: AuditViewProps) {
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('Todos');

  const modules = useMemo(() => {
    const set = new Set(logs.map((l) => l.module));
    return ['Todos', ...Array.from(set)];
  }, [logs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((entry) => {
      const matchesMod = moduleFilter === 'Todos' || entry.module === moduleFilter;
      const matchesQ =
        !q ||
        entry.actorName.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.detail.toLowerCase().includes(q);
      return matchesMod && matchesQ;
    });
  }, [logs, moduleFilter, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
          Registro de Auditoría del Sistema
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Bitácora cronológica de operaciones realizadas por el equipo en inventario, ventas, cotizaciones y compras.
        </p>
      </div>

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
            placeholder="Buscar operador, acción o detalle..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          />
        </div>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          aria-label="Filtrar por módulo"
          className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200"
        >
          {modules.map((m) => (
            <option key={m} value={m}>
              {m === 'Todos' ? 'Todos los módulos' : m}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Fecha y Hora</th>
                <th className="py-3 px-4">Operador</th>
                <th className="py-3 px-4">Módulo</th>
                <th className="py-3 px-4">Acción</th>
                <th className="py-3 px-4">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filtered.map((entry) => (
                <tr
                  key={entry.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {formatDateTime(entry.createdAt)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {entry.actorName}
                    </span>
                    <span className="text-xs text-rose-600 dark:text-rose-400 ml-1.5">
                      · {entry.actorRole}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {entry.module}
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {entry.action}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 min-w-[240px]">
                    {entry.detail}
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
