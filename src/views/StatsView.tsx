import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Flame, CheckCircle2, Clock, AlertOctagon, Sparkles } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { TaskType } from '../lib/types';
import { TYPE_META } from '../lib/types';
import clsx from 'clsx';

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

  const stats = useMemo(() => {
    const open = tasks.filter((t) => t.status !== 'done');
    const done = tasks.filter((t) => t.status === 'done');
    const incidents = open.filter((t) => t.type === 'incident').length;
    const days = pastDays(14);
    const counts = days.map((d) => settings.completionsByDate[d] ?? 0);
    const max = Math.max(1, ...counts);

    const byType: Record<TaskType, number> = { bug: 0, incident: 0, change: 0, feature: 0, maintenance: 0 };
    for (const t of tasks) byType[t.type]++;

    return {
      open: open.length,
      done: done.length,
      incidents,
      streak: settings.streak,
      days,
      counts,
      max,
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

      {/* Completion bar chart */}
      <Card title="Last 14 days">
        <div className="flex items-end gap-1 h-32 px-1 mt-2">
          {stats.days.map((d, i) => {
            const h = (stats.counts[i] / stats.max) * 100;
            return (
              <div key={d} className="flex-1 flex flex-col items-center gap-1.5">
                <div className="w-full flex-1 flex items-end">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ duration: 0.5, delay: i * 0.03, ease: 'easeOut' }}
                    className={clsx(
                      'w-full rounded-sm',
                      stats.counts[i] > 0
                        ? 'bg-gradient-to-t from-accent/40 to-accent'
                        : 'bg-bg-elevated'
                    )}
                    style={{ minHeight: stats.counts[i] > 0 ? 4 : 2 }}
                    title={`${d}: ${stats.counts[i]} completed`}
                  />
                </div>
                <div className="text-[9px] text-text-muted">
                  {new Date(d).toLocaleDateString(undefined, { weekday: 'narrow' })}
                </div>
              </div>
            );
          })}
        </div>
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
          <p className="text-sm text-text-secondary leading-relaxed">
            {generateInsight(stats)}
          </p>
        </div>
      </Card>
    </div>
  );
}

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

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-bg-surface border border-border-subtle rounded-lg p-4">
      <div className="text-[11px] uppercase tracking-wider text-text-muted font-semibold">{title}</div>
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
