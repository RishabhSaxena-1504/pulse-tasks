import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ChevronDown,
  Check,
  Trash2,
  Focus,
  LifeBuoy,
  Siren,
  Sparkles,
  Wrench,
  Workflow,
  Zap,
  Calendar,
  Hash,
  Clock,
  Plus,
  AlarmClock,
  AlarmClockOff,
  CheckCircle2,
} from 'lucide-react';
import clsx from 'clsx';
import { toast } from 'sonner';
import { useStore } from '../store/useStore';
import {
  PRIORITY_META,
  PRIORITY_ORDER,
  STATUS_META,
  TYPE_META,
  TYPE_ORDER,
} from '../lib/types';
import type { Priority, Status, Subtask, TaskType } from '../lib/types';
import { formatRelative, getSlaStatus, SLA_PRESETS } from '../lib/time';
import { useNow } from '../hooks/useNow';

const TYPE_ICON = {
  bug: LifeBuoy,
  incident: Siren,
  change: Workflow,
  feature: Sparkles,
  maintenance: Wrench,
} as const;

const STATUS_ORDER: Status[] = ['backlog', 'in_progress', 'review', 'done'];

const DATE_PRESETS: { label: string; value: () => string | undefined }[] = [
  { label: 'No due date', value: () => undefined },
  { label: 'Today', value: () => new Date().toISOString() },
  {
    label: 'Tomorrow',
    value: () => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      return d.toISOString();
    },
  },
  {
    label: 'Next week',
    value: () => {
      const d = new Date();
      d.setDate(d.getDate() + 7);
      return d.toISOString();
    },
  },
];

export function TaskDetailPanel() {
  const selectedId = useStore((s) => s.selectedTaskId);
  const task = useStore((s) => s.tasks.find((t) => t.id === selectedId));
  const setSelected = useStore((s) => s.setSelectedTask);

  return (
    <AnimatePresence>
      {selectedId && task && <Panel key={task.id} task={task} onClose={() => setSelected(null)} />}
    </AnimatePresence>
  );
}

function Panel({ task, onClose }: { task: ReturnType<typeof useStore.getState>['tasks'][number]; onClose: () => void }) {
  const updateTask = useStore((s) => s.updateTask);
  const deleteTask = useStore((s) => s.deleteTask);
  const restoreTask = useStore((s) => s.restoreTask);
  const setFocusTask = useStore((s) => s.setFocusTask);
  const addSubtask = useStore((s) => s.addSubtask);
  const toggleSubtask = useStore((s) => s.toggleSubtask);
  const removeSubtask = useStore((s) => s.removeSubtask);
  const startSla = useStore((s) => s.startSla);
  const clearSla = useStore((s) => s.clearSla);

  const [openMenu, setOpenMenu] = useState<'type' | 'priority' | 'status' | 'due' | 'sla' | null>(null);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [newSubtask, setNewSubtask] = useState('');
  const [tagInput, setTagInput] = useState('');

  const now = useNow(1000); // tight tick for SLA countdown

  // Sync local edit state if the task changes underneath us (e.g., undo)
  useEffect(() => {
    setTitle(task.title);
    setDescription(task.description ?? '');
  }, [task.id, task.title, task.description]);

  // Esc to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !openMenu) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, openMenu]);

  const commitTitle = () => {
    const trimmed = title.trim();
    if (trimmed && trimmed !== task.title) updateTask(task.id, { title: trimmed });
    else if (!trimmed) setTitle(task.title);
  };

  const commitDescription = () => {
    if (description !== (task.description ?? '')) {
      updateTask(task.id, { description: description.trim() || undefined });
    }
  };

  const handleAddSubtask = () => {
    const t = newSubtask.trim();
    if (!t) return;
    addSubtask(task.id, t);
    setNewSubtask('');
  };

  const handleAddTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/^#/, '');
    if (!t) return;
    if (task.tags.includes(t)) {
      setTagInput('');
      return;
    }
    updateTask(task.id, { tags: [...task.tags, t] });
    setTagInput('');
  };

  const removeTag = (tag: string) => {
    updateTask(task.id, { tags: task.tags.filter((t) => t !== tag) });
  };

  const TypeIcon = TYPE_ICON[task.type];
  const subtasks: Subtask[] = task.subtasks ?? [];
  const subDone = subtasks.filter((st) => st.done).length;

  const slaActive = !!task.slaStartedAt && !!task.slaDurationMinutes;
  const sla =
    slaActive && task.slaStartedAt && task.slaDurationMinutes
      ? getSlaStatus(task.slaStartedAt, task.slaDurationMinutes, now)
      : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 380, damping: 36 }}
        onClick={(e) => e.stopPropagation()}
        className={clsx(
          'absolute right-0 top-0 bottom-0 w-full sm:w-[460px] bg-bg-surface border-l border-border-subtle shadow-2xl overflow-y-auto',
          'flex flex-col'
        )}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-bg-surface/95 backdrop-blur-md border-b border-border-subtle px-4 py-3 flex items-center gap-2">
          <TypeIcon
            size={14}
            className={clsx(
              task.type === 'bug' && 'text-type-bug',
              task.type === 'incident' && 'text-type-incident',
              task.type === 'change' && 'text-type-change',
              task.type === 'feature' && 'text-type-feature',
              task.type === 'maintenance' && 'text-type-maintenance'
            )}
          />
          <span className="text-xs text-text-muted">{TYPE_META[task.type].label}</span>
          <div className="flex-1" />
          <button
            onClick={() => {
              setFocusTask(task.id);
              onClose();
            }}
            className="p-1.5 rounded text-text-muted hover:text-text-primary hover:bg-bg-hover transition-colors"
            title="Focus this task"
          >
            <Focus size={14} />
          </button>
          <button
            onClick={() => {
              const removed = deleteTask(task.id);
              onClose();
              if (removed) {
                toast('Task deleted', {
                  action: { label: 'Undo', onClick: () => restoreTask(removed) },
                });
              }
            }}
            className="p-1.5 rounded text-text-muted hover:text-priority-high hover:bg-bg-hover transition-colors"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded text-text-muted hover:text-text-primary hover:bg-bg-hover transition-colors"
            title="Close (esc)"
          >
            <X size={14} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 px-5 py-4 space-y-5">
          {/* Title */}
          <textarea
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                (e.currentTarget as HTMLTextAreaElement).blur();
              }
            }}
            rows={2}
            className="w-full bg-transparent text-lg font-semibold tracking-tight focus:outline-none resize-none placeholder:text-text-muted"
            placeholder="Untitled task"
          />

          {/* SLA badge / banner if active */}
          {sla && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className={clsx(
                'rounded-md border px-3 py-2 flex items-center gap-2 text-sm',
                sla.level === 'safe' && 'border-emerald-500/30 bg-emerald-500/5 text-emerald-300',
                sla.level === 'warn' && 'border-amber-500/40 bg-amber-500/5 text-amber-300',
                sla.level === 'breach' && 'border-priority-high/40 bg-priority-high/10 text-priority-high'
              )}
            >
              {sla.breached ? <AlarmClockOff size={14} /> : <AlarmClock size={14} />}
              <span className="flex-1 font-medium">{sla.text}</span>
              <button
                onClick={() => clearSla(task.id)}
                className="text-[11px] underline-offset-2 hover:underline opacity-80 hover:opacity-100"
              >
                Stop timer
              </button>
            </motion.div>
          )}

          {/* Field grid */}
          <div className="grid grid-cols-2 gap-2">
            <FieldRow label="Type">
              <FieldMenu
                open={openMenu === 'type'}
                onOpenChange={(o) => setOpenMenu(o ? 'type' : null)}
                trigger={
                  <>
                    <TypeIcon
                      size={11}
                      className={clsx(
                        task.type === 'bug' && 'text-type-bug',
                        task.type === 'incident' && 'text-type-incident',
                        task.type === 'change' && 'text-type-change',
                        task.type === 'feature' && 'text-type-feature',
                        task.type === 'maintenance' && 'text-type-maintenance'
                      )}
                    />
                    {TYPE_META[task.type].label}
                  </>
                }
              >
                {TYPE_ORDER.map((t) => {
                  const Icon = TYPE_ICON[t];
                  return (
                    <MenuItem
                      key={t}
                      active={task.type === t}
                      onClick={() => {
                        updateTask(task.id, { type: t as TaskType });
                        setOpenMenu(null);
                      }}
                    >
                      <Icon
                        size={12}
                        className={clsx(
                          t === 'bug' && 'text-type-bug',
                          t === 'incident' && 'text-type-incident',
                          t === 'change' && 'text-type-change',
                          t === 'feature' && 'text-type-feature',
                          t === 'maintenance' && 'text-type-maintenance'
                        )}
                      />
                      {TYPE_META[t].label}
                    </MenuItem>
                  );
                })}
              </FieldMenu>
            </FieldRow>

            <FieldRow label="Priority">
              <FieldMenu
                open={openMenu === 'priority'}
                onOpenChange={(o) => setOpenMenu(o ? 'priority' : null)}
                trigger={
                  <>
                    <Zap size={11} className={PRIORITY_META[task.priority].color} />
                    {PRIORITY_META[task.priority].label}
                  </>
                }
              >
                {PRIORITY_ORDER.map((p) => (
                  <MenuItem
                    key={p}
                    active={task.priority === p}
                    onClick={() => {
                      updateTask(task.id, { priority: p as Priority });
                      setOpenMenu(null);
                    }}
                  >
                    <span
                      className={clsx(
                        'w-1.5 h-1.5 rounded-full',
                        p === 'high' && 'bg-priority-high',
                        p === 'moderate' && 'bg-priority-moderate',
                        p === 'low' && 'bg-priority-low'
                      )}
                    />
                    {PRIORITY_META[p].label}
                  </MenuItem>
                ))}
              </FieldMenu>
            </FieldRow>

            <FieldRow label="Status">
              <FieldMenu
                open={openMenu === 'status'}
                onOpenChange={(o) => setOpenMenu(o ? 'status' : null)}
                trigger={<>{STATUS_META[task.status].label}</>}
              >
                {STATUS_ORDER.map((s) => (
                  <MenuItem
                    key={s}
                    active={task.status === s}
                    onClick={() => {
                      updateTask(task.id, {
                        status: s,
                        completedAt: s === 'done' ? new Date().toISOString() : undefined,
                      });
                      setOpenMenu(null);
                    }}
                  >
                    {STATUS_META[s].label}
                  </MenuItem>
                ))}
              </FieldMenu>
            </FieldRow>

            <FieldRow label="Due">
              <FieldMenu
                open={openMenu === 'due'}
                onOpenChange={(o) => setOpenMenu(o ? 'due' : null)}
                trigger={
                  <>
                    <Calendar
                      size={11}
                      className={task.dueDate ? 'text-accent' : 'text-text-muted'}
                    />
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })
                      : 'No due date'}
                  </>
                }
              >
                {DATE_PRESETS.map((p) => (
                  <MenuItem
                    key={p.label}
                    onClick={() => {
                      updateTask(task.id, { dueDate: p.value() });
                      setOpenMenu(null);
                    }}
                  >
                    {p.label}
                  </MenuItem>
                ))}
              </FieldMenu>
              {task.dueDate && (
                <div className="text-[10px] text-text-muted mt-1 px-1">
                  {formatRelative(task.dueDate, now)}
                </div>
              )}
            </FieldRow>
          </div>

          {/* SLA controls (only for High priority and not yet started) */}
          {task.priority === 'high' && !slaActive && (
            <div>
              <Label>SLA timer</Label>
              <div className="relative">
                <button
                  onClick={() => setOpenMenu(openMenu === 'sla' ? null : 'sla')}
                  className="w-full text-sm flex items-center gap-2 px-3 py-2 rounded-md bg-bg-elevated border border-border-subtle hover:border-border transition-colors text-text-secondary"
                >
                  <AlarmClock size={13} className="text-text-muted" />
                  Start an SLA timer...
                  <ChevronDown size={11} className="ml-auto text-text-muted" />
                </button>
                <AnimatePresence>
                  {openMenu === 'sla' && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.12 }}
                      className="absolute top-full mt-1 left-0 right-0 z-20 bg-bg-elevated border border-border rounded-lg shadow-2xl py-1"
                    >
                      {SLA_PRESETS.map((p) => (
                        <MenuItem
                          key={p.minutes}
                          onClick={() => {
                            startSla(task.id, p.minutes);
                            setOpenMenu(null);
                            toast.success(`SLA timer started: ${p.label}`);
                          }}
                        >
                          {p.label}
                        </MenuItem>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="text-[11px] text-text-muted mt-1.5 leading-relaxed">
                Tracks how long until this task breaches its service-level agreement. Visible on the row.
              </div>
            </div>
          )}

          {task.priority !== 'high' && (
            <div className="text-[11px] text-text-muted leading-relaxed">
              <Clock size={11} className="inline mr-1 -mt-0.5" />
              SLA timers are available for <span className="text-text-secondary">High Priority</span> tasks.
            </div>
          )}

          {/* Description */}
          <div>
            <Label>Notes</Label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={commitDescription}
              rows={3}
              placeholder="Add any context or details..."
              className="w-full text-sm bg-bg-elevated border border-border-subtle rounded-md p-2.5 focus:outline-none focus:border-accent/50 placeholder:text-text-muted resize-y"
            />
          </div>

          {/* Subtasks */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Subtasks {subtasks.length > 0 && <span className="text-text-muted normal-case tracking-normal ml-1">· {subDone}/{subtasks.length}</span>}</Label>
              {subtasks.length > 0 && (
                <div className="flex-1 mx-3 h-1 bg-bg-elevated rounded-full overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${(subDone / subtasks.length) * 100}%` }}
                    transition={{ duration: 0.3 }}
                    className="h-full bg-gradient-to-r from-accent/60 to-accent"
                  />
                </div>
              )}
            </div>
            <div className="space-y-1">
              {subtasks.map((st) => (
                <SubtaskRow
                  key={st.id}
                  subtask={st}
                  onToggle={() => toggleSubtask(task.id, st.id)}
                  onRemove={() => removeSubtask(task.id, st.id)}
                />
              ))}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Plus size={12} className="text-text-muted" />
              <input
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                placeholder="Add a subtask and press Enter"
                className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-text-muted"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <Label>Tags</Label>
            <div className="flex flex-wrap items-center gap-1.5">
              {task.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-bg-elevated border border-border-subtle text-text-secondary"
                >
                  <Hash size={9} className="text-text-muted" />
                  {tag}
                  <button
                    onClick={() => removeTag(tag)}
                    className="ml-0.5 text-text-muted hover:text-text-primary"
                  >
                    <X size={9} />
                  </button>
                </span>
              ))}
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                onBlur={handleAddTag}
                placeholder="Add tag..."
                className="bg-transparent text-[11px] focus:outline-none placeholder:text-text-muted min-w-[80px]"
              />
            </div>
          </div>

          {/* Metadata footer */}
          <div className="pt-3 border-t border-border-subtle text-[11px] text-text-muted space-y-1">
            <div className="flex items-center gap-1.5">
              <Clock size={10} />
              Created {formatRelative(task.createdAt, now)}
            </div>
            {task.completedAt && (
              <div className="flex items-center gap-1.5">
                <CheckCircle2 size={10} className="text-emerald-400" />
                Resolved {formatRelative(task.completedAt, now)}
              </div>
            )}
          </div>
        </div>
      </motion.aside>
    </motion.div>
  );
}

// ---------- small inner components ----------

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] uppercase tracking-wider text-text-muted font-semibold mb-1.5 flex items-center">
      {children}
    </div>
  );
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function FieldMenu({
  open,
  onOpenChange,
  trigger,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOpenChange(false);
    };
    setTimeout(() => window.addEventListener('mousedown', h), 0);
    return () => window.removeEventListener('mousedown', h);
  }, [open, onOpenChange]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => onOpenChange(!open)}
        className={clsx(
          'w-full inline-flex items-center gap-1.5 text-sm px-2.5 py-1.5 rounded-md border transition-all',
          open
            ? 'bg-bg-hover border-border'
            : 'bg-bg-elevated border-border-subtle hover:border-border text-text-secondary hover:text-text-primary'
        )}
      >
        {trigger}
        <ChevronDown size={11} className="ml-auto text-text-muted" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full mt-1 left-0 z-20 min-w-full bg-bg-elevated border border-border rounded-lg shadow-2xl py-1"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuItem({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left px-3 py-1.5 text-sm flex items-center gap-2 hover:bg-bg-hover transition-colors text-text-secondary hover:text-text-primary"
    >
      <div className="flex-1 flex items-center gap-2">{children}</div>
      {active && <Check size={13} className="text-accent shrink-0" />}
    </button>
  );
}

function SubtaskRow({
  subtask,
  onToggle,
  onRemove,
}: {
  subtask: Subtask;
  onToggle: () => void;
  onRemove: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -4 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 4 }}
      transition={{ duration: 0.15 }}
      className="group flex items-center gap-2 px-1 py-1 rounded hover:bg-bg-hover/50"
    >
      <button
        onClick={onToggle}
        className={clsx(
          'shrink-0 w-4 h-4 rounded-[4px] border-2 flex items-center justify-center transition-all',
          subtask.done
            ? 'bg-accent border-accent'
            : 'border-border-strong hover:border-accent'
        )}
      >
        {subtask.done && <Check size={10} className="text-white" strokeWidth={3} />}
      </button>
      <span
        className={clsx(
          'flex-1 text-sm',
          subtask.done ? 'text-text-muted line-through' : 'text-text-primary'
        )}
      >
        {subtask.title}
      </span>
      <button
        onClick={onRemove}
        className="opacity-0 group-hover:opacity-100 p-1 rounded text-text-muted hover:text-priority-high hover:bg-bg-elevated transition-all"
      >
        <X size={11} />
      </button>
    </motion.div>
  );
}
