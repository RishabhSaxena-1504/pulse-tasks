import { AnimatePresence, motion } from 'framer-motion';
import { Inbox } from 'lucide-react';
import { useMemo } from 'react';
import { TaskRow } from '../components/TaskRow';
import { useStore } from '../store/useStore';
import type { Task } from '../lib/types';

function groupByStatus(tasks: Task[]) {
  const groups: { key: string; label: string; items: Task[] }[] = [
    { key: 'incident', label: 'Incidents', items: [] },
    { key: 'in_progress', label: 'In Progress', items: [] },
    { key: 'backlog', label: 'Backlog', items: [] },
    { key: 'review', label: 'In Review', items: [] },
    { key: 'done', label: 'Resolved', items: [] },
  ];
  for (const t of tasks) {
    if (t.type === 'incident' && t.status !== 'done') groups[0].items.push(t);
    else if (t.status === 'in_progress') groups[1].items.push(t);
    else if (t.status === 'backlog') groups[2].items.push(t);
    else if (t.status === 'review') groups[3].items.push(t);
    else if (t.status === 'done') groups[4].items.push(t);
  }
  return groups.filter((g) => g.items.length > 0);
}

export function ListView() {
  const tasks = useStore((s) => s.tasks);
  const view = useStore((s) => s.view);

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (view.filterType !== 'all' && t.type !== view.filterType) return false;
      if (view.filterPriority !== 'all' && t.priority !== view.filterPriority) return false;
      if (view.search) {
        const q = view.search.toLowerCase();
        if (!t.title.toLowerCase().includes(q) && !t.tags.some((tag) => tag.includes(q))) {
          return false;
        }
      }
      return true;
    });
  }, [tasks, view.filterType, view.filterPriority, view.search]);

  const groups = useMemo(() => groupByStatus(filtered), [filtered]);

  if (filtered.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-24 text-center"
      >
        <div className="w-12 h-12 rounded-full bg-bg-surface border border-border-subtle flex items-center justify-center mb-4">
          <Inbox size={20} className="text-text-muted" />
        </div>
        <div className="text-sm font-medium text-text-primary">All clear</div>
        <div className="text-xs text-text-muted mt-1">
          Press <span className="kbd">C</span> to create a task, or <span className="kbd">⌘K</span> to search.
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.key}>
          <div className="flex items-center gap-2 mb-2 px-1">
            <h2 className="text-[11px] uppercase tracking-wider text-text-muted font-semibold">
              {group.label}
            </h2>
            <span className="text-[11px] text-text-muted">{group.items.length}</span>
            <div className="flex-1 h-px bg-border-subtle ml-2" />
          </div>
          <div className="space-y-1">
            <AnimatePresence initial={false}>
              {group.items.map((task, i) => (
                <TaskRow key={task.id} task={task} index={i} />
              ))}
            </AnimatePresence>
          </div>
        </section>
      ))}
    </div>
  );
}
