import { motion } from 'framer-motion';
import {
  LifeBuoy,
  Siren,
  Sparkles,
  Wrench,
  Workflow,
  Trash2,
  Focus,
  Calendar,
  ListChecks,
  AlarmClock,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { toast } from 'sonner';
import clsx from 'clsx';
import type { Task } from '../lib/types';
import { PRIORITY_META } from '../lib/types';
import { useStore } from '../store/useStore';
import { formatRelativeCompact, getSlaStatus, isOverdue } from '../lib/time';
import { useNow } from '../hooks/useNow';

const TYPE_ICON = {
  bug: LifeBuoy,
  incident: Siren,
  change: Workflow,
  feature: Sparkles,
  maintenance: Wrench,
} as const;

function fireConfetti() {
  confetti({
    particleCount: 60,
    spread: 55,
    startVelocity: 28,
    decay: 0.9,
    scalar: 0.8,
    origin: { y: 0.7 },
    colors: ['#7c5cff', '#a78bfa', '#f0abfc', '#ffffff'],
  });
}

export function TaskRow({ task, index }: { task: Task; index: number }) {
  const toggleComplete = useStore((s) => s.toggleComplete);
  const deleteTask = useStore((s) => s.deleteTask);
  const restoreTask = useStore((s) => s.restoreTask);
  const setFocusTask = useStore((s) => s.setFocusTask);
  const setSelected = useStore((s) => s.setSelectedTask);
  const now = useNow(30_000);

  const TypeIcon = TYPE_ICON[task.type];
  const isDone = task.status === 'done';

  const subtasks = task.subtasks ?? [];
  const subDone = subtasks.filter((st) => st.done).length;
  const hasSubtasks = subtasks.length > 0;

  const slaActive = !!task.slaStartedAt && !!task.slaDurationMinutes;
  const sla =
    slaActive && task.slaStartedAt && task.slaDurationMinutes
      ? getSlaStatus(task.slaStartedAt, task.slaDurationMinutes, now)
      : null;

  const overdue = !isDone && isOverdue(task.dueDate, now);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const result = toggleComplete(task.id);
    if (result?.wasCompleted) {
      fireConfetti();
      toast.success('Nice. One down.', {
        action: { label: 'Undo', onClick: () => toggleComplete(task.id) },
      });
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    const removed = deleteTask(task.id);
    if (removed) {
      toast('Task deleted', {
        action: { label: 'Undo', onClick: () => restoreTask(removed) },
      });
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.18 } }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.02, 0.15), ease: 'easeOut' }}
      onClick={() => setSelected(task.id)}
      className={clsx(
        'group relative flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all',
        'hover:bg-bg-hover/60 cursor-pointer',
        isDone
          ? 'border-border-subtle bg-bg-surface/20 opacity-60 hover:opacity-90'
          : 'border-border-subtle bg-bg-surface/50'
      )}
    >
      {/* Checkbox */}
      <button
        onClick={handleToggle}
        className={clsx(
          'shrink-0 w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center transition-all duration-200',
          isDone
            ? 'bg-accent border-accent scale-100'
            : 'border-border-strong hover:border-accent hover:scale-110'
        )}
        aria-label={isDone ? 'Mark incomplete' : 'Complete task'}
      >
        {isDone && (
          <motion.svg
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            viewBox="0 0 16 16"
            className="w-3 h-3 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <motion.path d="M3 8.5l3 3 7-7" />
          </motion.svg>
        )}
      </button>

      {/* Type icon */}
      <TypeIcon
        size={14}
        className={clsx(
          'shrink-0',
          task.type === 'bug' && 'text-type-bug',
          task.type === 'incident' && 'text-type-incident',
          task.type === 'change' && 'text-type-change',
          task.type === 'feature' && 'text-type-feature',
          task.type === 'maintenance' && 'text-type-maintenance',
          isDone && 'opacity-40'
        )}
      />

      {/* Priority dot */}
      <span
        className={clsx(
          'shrink-0 w-1.5 h-1.5 rounded-full',
          task.priority === 'high' && 'bg-priority-high',
          task.priority === 'moderate' && 'bg-priority-moderate',
          task.priority === 'low' && 'bg-priority-low'
        )}
        title={PRIORITY_META[task.priority].label}
      />

      {/* Title + metadata */}
      <div className="flex-1 min-w-0">
        <div
          className={clsx(
            'text-sm leading-tight truncate',
            isDone ? 'text-text-muted' : 'text-text-primary'
          )}
        >
          {task.title}
        </div>
        {(task.tags.length > 0 || hasSubtasks) && (
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            {hasSubtasks && (
              <span className="inline-flex items-center gap-1 text-[10px] text-text-muted bg-bg-elevated px-1.5 py-0.5 rounded">
                <ListChecks size={9} />
                {subDone}/{subtasks.length}
              </span>
            )}
            {task.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] text-text-muted bg-bg-elevated px-1.5 py-0.5 rounded"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* SLA badge */}
      {sla && (
        <div
          className={clsx(
            'hidden sm:inline-flex items-center gap-1 text-[11px] shrink-0 px-1.5 py-0.5 rounded',
            sla.level === 'safe' && 'text-emerald-300 bg-emerald-500/10',
            sla.level === 'warn' && 'text-amber-300 bg-amber-500/10',
            sla.level === 'breach' && 'text-priority-high bg-priority-high/10'
          )}
          title="SLA timer"
        >
          <AlarmClock size={10} />
          {sla.text.replace(' left', '').replace('SLA breached ', '−').replace(' ago', '')}
        </div>
      )}

      {/* Due date */}
      {task.dueDate && (
        <div
          className={clsx(
            'hidden sm:flex items-center gap-1 text-[11px] shrink-0',
            overdue ? 'text-priority-high' : 'text-text-muted'
          )}
        >
          <Calendar size={11} />
          {formatRelativeCompact(task.dueDate, now)}
        </div>
      )}

      {/* Hover actions — desktop only; on mobile tap opens the detail panel */}
      <div className="hidden md:flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setFocusTask(task.id);
          }}
          className="p-1 rounded hover:bg-bg-elevated text-text-muted hover:text-text-primary"
          title="Focus this task (F)"
        >
          <Focus size={13} />
        </button>
        <button
          onClick={handleDelete}
          className="p-1 rounded hover:bg-bg-elevated text-text-muted hover:text-priority-high"
          title="Delete"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </motion.div>
  );
}
