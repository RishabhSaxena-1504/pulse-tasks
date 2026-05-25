import { Search, Filter, Menu } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { Priority, TaskType } from '../lib/types';

const TYPES: { value: TaskType | 'all'; label: string }[] = [
  { value: 'all', label: 'All types' },
  { value: 'incident', label: 'Incident' },
  { value: 'bug', label: 'Service Request' },
  { value: 'change', label: 'Change Request' },
  { value: 'feature', label: 'New Feature' },
  { value: 'maintenance', label: 'Maintenance' },
];
const PRIORITIES: { value: Priority | 'all'; label: string }[] = [
  { value: 'all', label: 'All priorities' },
  { value: 'high', label: 'High' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'low', label: 'Low' },
];

export function Header() {
  const view = useStore((s) => s.view);
  const setView = useStore((s) => s.setView);
  const total = useStore((s) => s.tasks.length);
  const open = useStore((s) => s.tasks.filter((t) => t.status !== 'done').length);
  const setMobileSidebarOpen = useStore((s) => s.setMobileSidebarOpen);

  const titleMap: Record<typeof view.mode, string> = {
    list: 'Inbox',
    board: 'Sprint Board',
    stats: 'Weekly Pulse',
  } as const;

  return (
    <header className="h-14 border-b border-border-subtle px-4 md:px-6 flex items-center gap-2 md:gap-4 shrink-0 bg-bg-base/60 backdrop-blur-xl">
      {/* Hamburger (mobile only) */}
      <button
        onClick={() => setMobileSidebarOpen(true)}
        className="md:hidden p-1.5 -ml-1 rounded text-text-secondary hover:text-text-primary hover:bg-bg-hover"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      <div className="flex items-baseline gap-2 md:gap-3 min-w-0">
        <h1 className="text-base font-semibold tracking-tight truncate">{titleMap[view.mode]}</h1>
        <span className="hidden sm:inline text-xs text-text-muted shrink-0">
          {open} open · {total} total
        </span>
      </div>

      <div className="flex-1" />

      <div className="relative">
        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          value={view.search}
          onChange={(e) => setView({ search: e.target.value })}
          placeholder="Search..."
          className="bg-bg-surface border border-border-subtle text-sm rounded-md pl-8 pr-3 py-1.5 w-32 sm:w-56 focus-ring placeholder:text-text-muted"
        />
      </div>

      <div className="hidden md:flex items-center gap-1.5 text-xs">
        <Filter size={12} className="text-text-muted" />
        <select
          value={view.filterType}
          onChange={(e) => setView({ filterType: e.target.value as any })}
          className="bg-bg-surface border border-border-subtle rounded-md px-2 py-1 focus-ring"
        >
          {TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        <select
          value={view.filterPriority}
          onChange={(e) => setView({ filterPriority: e.target.value as any })}
          className="bg-bg-surface border border-border-subtle rounded-md px-2 py-1 focus-ring"
        >
          {PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </div>
    </header>
  );
}
