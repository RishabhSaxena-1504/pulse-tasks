import { useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  CheckCircle2,
  Clock,
  AlertOctagon,
  Sparkles,
  ChevronDown,
  Check,
  BarChart3,
  CalendarDays,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import type { TaskType } from '../lib/types';
import { TYPE_META } from '../lib/types';
import clsx from 'clsx';

type ActivityView = 'bars14' | 'heatmap90';

function pastDays(n: number): string[] {
  const arr: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    arr.push(d.toISOString().slice(0, 10));
  }
  return arr;
}

export function StatsView() {
  const tasks = useStore((s) => s.tasks);
  const settings = useStore((s) => s.settings);
  const [activityView, setActivityView] = useState<ActivityView>('bars14');

  const stats = useMemo(() => {
    const open = tasks.filter((t) => t.status !== 'done');
    const done = tasks.filter((t) => t.status === 'done');
    const incidents = open.filter((t) => t.type === 'incident').length;
    const days14 = pastDays(14);
    const counts14 = days14.map((d) => settings.completionsByDate[d] ?? 0);
    const max14 = Math.max(1, ...counts14);

    const byType: Record<TaskType, number> = {
      bug: 0,
      incident: 0,
      change: 0,
      feature: 0,
      maintenance: 0,
    };
    for (const t of tasks) byType[t.type]++;

    return {
      open: open.length,
      done: done.length,
      incidents,
      streak: settings.streak,
      days14,
      counts14,
      max14,
      byType,
      total: tasks.length,
      completionRate: tasks.length ? Math.round((done.length / tasks.length) * 100) : 0,
    };
  }, [tasks, settings]);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-text-muted mb-1">This week</div>
        <h2 className="text-2xl font-semibold tracking-tight">
          You're {stats.streak > 0 ? `on a ${stats.streak}-day streak` : 'just getting started'}.
        </h2>
        <p className="text-sm text-text-secondary mt-1">
          {stats.done} tasks completed all-time · {stats.completionRate}% completion rate.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={Flame} label="Streak" value={stats.streak} unit="days" tint="text-orange-400" />
        <StatCard icon={CheckCircle2} label="Completed" value={stats.done} tint="text-emerald-400" />
        <StatCard icon={Clock} label="Open" value={stats.open} tint="text-blue-400" />
        <StatCard icon={AlertOctagon} label="Incidents" value={stats.incidents} tint="text-red-400" />
      </div>

      {/* Activity chart with toggle */}
      <Card
        title="Activity"
        headerRight={<ActivityToggle value={activityView} onChange={setActivityView} />}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {activityView === 'bars14' ? (
            <motion.div
              key="bars14"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              <BarsChart days={stats.days14} counts={stats.counts14} max={stats.max14} />
            </motion.div>
          ) : (
            <motion.div
              key="heatmap90"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              <Heatmap90 completionsByDate={settings.completionsByDate} />
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Type breakdown */}
      <Card title="Workload by type">
        <div className="space-y-2 mt-2">
          {(Object.keys(stats.byType) as TaskType[]).map((type) => {
            const v = stats.byType[type];
            const pct = stats.total ? (v / stats.total) * 100 : 0;
            return (
              <div key={type} className="flex items-center gap-3">
                <div className="w-28 text-xs text-text-secondary">{TYPE_META[type].label}</div>
                <div className="flex-1 h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className={clsx(
                      'h-full rounded-full',
                      type === 'bug' && 'bg-type-bug',
                      type === 'incident' && 'bg-type-incident',
                      type === 'change' && 'bg-type-change',
                      type === 'feature' && 'bg-type-feature',
                      type === 'maintenance' && 'bg-type-maintenance'
                    )}
                  />
                </div>
                <div className="w-8 text-right text-xs tabular-nums text-text-muted">{v}</div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="Pulse review">
        <div className="flex items-start gap-3 mt-2">
          <Sparkles size={14} className="text-accent shrink-0 mt-0.5" />
          <p className="text-sm text-text-secondary leading-relaxed">{generateInsight(stats)}</p>
        </div>
      </Card>
    </div>
  );
}

// ---------- Bar chart (14 days) ----------

function BarsChart({ days, counts, max }: { days: string[]; counts: number[]; max: number }) {
  return (
    <div className="flex items-end gap-1 h-32 px-1 mt-3">
      {days.map((d, i) => {
        const h = (counts[i] / max) * 100;
        return (
          <div key={d} className="flex-1 flex flex-col items-center gap-1.5">
            <div className="w-full flex-1 flex items-end">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ duration: 0.5, delay: i * 0.03, ease: 'easeOut' }}
                className={clsx(
                  'w-full rounded-sm',
                  counts[i] > 0
                    ? 'bg-gradient-to-t from-accent/40 to-accent'
                    : 'bg-bg-elevated'
                )}
                style={{ minHeight: counts[i] > 0 ? 4 : 2 }}
                title={`${d}: ${counts[i]} completed`}
              />
            </div>
            <div className="text-[9px] text-text-muted">
              {new Date(d).toLocaleDateString(undefined, { weekday: 'narrow' })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------- Heatmap (90 days, GitHub-style) ----------

function Heatmap90({ completionsByDate }: { completionsByDate: Record<string, number> }) {
  const grid = useMemo(() => {
    // Build a grid of weeks (cols) x days (rows, Sun=0..Sat=6) covering ~13 weeks.
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // Walk back to the most recent Saturday so the last column is the current week.
    const end = new Date(today);
    end.setDate(end.getDate() + (6 - end.getDay()));
    const weeks: { date: Date | null; key: string; count: number }[][] = [];
    const WEEKS = 13;
    for (let w = WEEKS - 1; w >= 0; w--) {
      const colStart = new Date(end);
      colStart.setDate(end.getDate() - w * 7 - 6); // Sunday of that week
      const col: { date: Date | null; key: string; count: number }[] = [];
      for (let d = 0; d < 7; d++) {
        const cellDate = new Date(colStart);
        cellDate.setDate(colStart.getDate() + d);
        const isFuture = cellDate.getTime() > today.getTime();
        const key = cellDate.toISOString().slice(0, 10);
        col.push({
          date: isFuture ? null : cellDate,
          key,
          count: completionsByDate[key] ?? 0,
        });
      }
      weeks.push(col);
    }
    return weeks;
  }, [completionsByDate]);

  // Determine total + max for the legend
  const stats = useMemo(() => {
    let total = 0;
    let max = 0;
    let activeDays = 0;
    for (const col of grid) {
      for (const cell of col) {
        if (cell.date) {
          total += cell.count;
          if (cell.count > max) max = cell.count;
          if (cell.count > 0) activeDays++;
        }
      }
    }
    return { total, max, activeDays };
  }, [grid]);

  // Show month labels above the grid
  const monthLabels = useMemo(() => {
    const labels: { col: number; label: string }[] = [];
    let lastMonth = -1;
    grid.forEach((col, i) => {
      // First non-future day in this column
      const first = col.find((c) => c.date);
      if (!first || !first.date) return;
      const m = first.date.getMonth();
      if (m !== lastMonth) {
        labels.push({
          col: i,
          label: first.date.toLocaleDateString(undefined, { month: 'short' }),
        });
        lastMonth = m;
      }
    });
    return labels;
  }, [grid]);

  return (
    <div className="mt-3">
      {/* Month labels */}
      <div
        className="grid gap-[3px] mb-1 ml-6"
        style={{ gridTemplateColumns: `repeat(${grid.length}, 1fr)` }}
      >
        {grid.map((_, i) => {
          const lbl = monthLabels.find((m) => m.col === i);
          return (
            <div key={i} className="text-[9px] text-text-muted h-3">
              {lbl?.label ?? ''}
            </div>
          );
        })}
      </div>

      <div className="flex gap-1.5">
        {/* Day labels */}
        <div className="flex flex-col gap-[3px] text-[9px] text-text-muted pr-1 pt-[1px]">
          <span className="h-3"></span>
          <span className="h-3">Mon</span>
          <span className="h-3"></span>
          <span className="h-3">Wed</span>
          <span className="h-3"></span>
          <span className="h-3">Fri</span>
          <span className="h-3"></span>
        </div>

        {/* Grid */}
        <div
          className="flex-1 grid gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${grid.length}, 1fr)` }}
        >
          {grid.map((col, ci) => (
            <div key={ci} className="grid grid-rows-7 gap-[3px]">
              {col.map((cell, ri) => (
                <HeatCell key={cell.key} cell={cell} delay={(ci * 7 + ri) * 0.005} />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Footer: total + legend */}
      <div className="flex items-center justify-between mt-3">
        <div className="text-[11px] text-text-muted">
          <span className="text-text-primary font-medium">{stats.total}</span> task
          {stats.total === 1 ? '' : 's'} resolved · {stats.activeDays} active day
          {stats.activeDays === 1 ? '' : 's'}
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-text-muted">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <div
              key={level}
              className={clsx('w-2.5 h-2.5 rounded-[2px]', levelClass(level))}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

function HeatCell({
  cell,
  delay,
}: {
  cell: { date: Date | null; key: string; count: number };
  delay: number;
}) {
  if (!cell.date) {
    return <div className="h-3 rounded-[2px] bg-transparent" />;
  }
  const level = countToLevel(cell.count);
  const titleText = `${cell.date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })}: ${cell.count} completed`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, delay }}
      whileHover={{ scale: 1.25 }}
      title={titleText}
      className={clsx(
        'h-3 rounded-[2px] cursor-default ring-1 ring-inset',
        levelClass(level),
        level === 0 ? 'ring-border-subtle' : 'ring-black/30'
      )}
    />
  );
}

function countToLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
}

function levelClass(level: number): string {
  switch (level) {
    case 0:
      return 'bg-bg-elevated';
    case 1:
      return 'bg-accent/25';
    case 2:
      return 'bg-accent/50';
    case 3:
      return 'bg-accent/75';
    case 4:
    default:
      return 'bg-accent shadow-[0_0_6px_-1px] shadow-accent/60';
  }
}

// ---------- Activity-view toggle ----------

function ActivityToggle({
  value,
  onChange,
}: {
  value: ActivityView;
  onChange: (v: ActivityView) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    setTimeout(() => window.addEventListener('mousedown', h), 0);
    return () => window.removeEventListener('mousedown', h);
  }, [open]);

  const OPTIONS: { value: ActivityView; label: string; icon: any }[] = [
    { value: 'bars14', label: 'Last 14 days', icon: BarChart3 },
    { value: 'heatmap90', label: 'Last 90 days', icon: CalendarDays },
  ];
  const current = OPTIONS.find((o) => o.value === value)!;
  const Icon = current.icon;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={clsx(
          'inline-flex items-center gap-1.5 text-[11px] px-2 py-1 rounded-md border transition-all',
          open
            ? 'bg-bg-hover border-border text-text-primary'
            : 'bg-bg-elevated border-border-subtle text-text-secondary hover:border-border hover:text-text-primary'
        )}
      >
        <Icon size={11} className="text-text-muted" />
        {current.label}
        <ChevronDown size={10} className="text-text-muted" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full mt-1 right-0 z-20 min-w-[160px] bg-bg-elevated border border-border rounded-lg shadow-2xl py-1"
          >
            {OPTIONS.map((o) => {
              const OptIcon = o.icon;
              return (
                <button
                  key={o.value}
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 text-sm flex items-center gap-2 hover:bg-bg-hover text-text-secondary hover:text-text-primary transition-colors"
                >
                  <OptIcon size={12} className="text-text-muted" />
                  <span className="flex-1">{o.label}</span>
                  {o.value === value && <Check size={12} className="text-accent" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------- Shared bits ----------

function StatCard({
  icon: Icon,
  label,
  value,
  unit,
  tint,
}: {
  icon: any;
  label: string;
  value: number;
  unit?: string;
  tint?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="bg-bg-surface border border-border-subtle rounded-lg p-4"
    >
      <div className="flex items-center gap-2 text-text-muted text-[11px] uppercase tracking-wider">
        <Icon size={12} className={tint} />
        {label}
      </div>
      <div className="mt-1.5 flex items-baseline gap-1.5">
        <span className="text-2xl font-semibold tabular-nums">{value}</span>
        {unit && <span className="text-xs text-text-muted">{unit}</span>}
      </div>
    </motion.div>
  );
}

function Card({
  title,
  headerRight,
  children,
}: {
  title: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-bg-surface border border-border-subtle rounded-lg p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] uppercase tracking-wider text-text-muted font-semibold">
          {title}
        </div>
        {headerRight}
      </div>
      {children}
    </div>
  );
}

function generateInsight(s: ReturnType<typeof Object> extends never ? any : any): string {
  if (s.incidents > 0) {
    return `${s.incidents} open ${s.incidents === 1 ? 'incident needs' : 'incidents need'} attention. Consider triaging before picking up backlog work.`;
  }
  if (s.streak >= 3) {
    return `Consistent execution is the strongest signal of a healthy team. ${s.streak} days running — keep the cadence.`;
  }
  if (s.open === 0) {
    return `Inbox zero. Now's the time to plan, not push. Press C to capture the next thing.`;
  }
  return `${s.open} task${s.open === 1 ? '' : 's'} open. Press F on any task to start a focused 25-min session.`;
}
