import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Calendar,
  Hash,
  Zap,
  LifeBuoy,
  Siren,
  Sparkles,
  Wrench,
  Workflow,
  ChevronDown,
  Check,
  X,
} from 'lucide-react';
import clsx from 'clsx';
import { toast } from 'sonner';
import { parseInput } from '../lib/parse';
import { useStore } from '../store/useStore';
import { PRIORITY_META, PRIORITY_ORDER, TYPE_META, TYPE_ORDER } from '../lib/types';
import type { TaskType, Priority } from '../lib/types';

const TYPE_ICON = { bug: LifeBuoy, incident: Siren, change: Workflow, feature: Sparkles, maintenance: Wrench } as const;

const DATE_PRESETS: { label: string; value: () => Date | null }[] = [
  { label: 'No due date', value: () => null },
  { label: 'Today', value: () => new Date() },
  {
    label: 'Tomorrow',
    value: () => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      return d;
    },
  },
  {
    label: 'Next Monday',
    value: () => {
      const d = new Date();
      const day = d.getDay();
      const delta = ((1 - day + 7) % 7) || 7;
      d.setDate(d.getDate() + delta);
      return d;
    },
  },
  {
    label: 'Next week',
    value: () => {
      const d = new Date();
      d.setDate(d.getDate() + 7);
      return d;
    },
  },
];

interface DropdownProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  align?: 'left' | 'right';
}

function Dropdown({ open, onClose, children, align = 'left' }: DropdownProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    setTimeout(() => {
      window.addEventListener('mousedown', handler);
      window.addEventListener('keydown', esc);
    }, 0);
    return () => {
      window.removeEventListener('mousedown', handler);
      window.removeEventListener('keydown', esc);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4, scale: 0.98 }}
          transition={{ duration: 0.12, ease: 'easeOut' }}
          className={clsx(
            'absolute bottom-full mb-1.5 z-30 min-w-[180px] bg-bg-elevated border border-border rounded-lg shadow-2xl py-1',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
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
      className={clsx(
        'w-full text-left px-3 py-1.5 text-sm flex items-center gap-2 hover:bg-bg-hover transition-colors',
        active ? 'text-text-primary' : 'text-text-secondary'
      )}
    >
      <div className="flex-1">{children}</div>
      {active && <Check size={13} className="text-accent shrink-0" />}
    </button>
  );
}

export function QuickAdd() {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const [manualType, setManualType] = useState<TaskType | null>(null);
  const [manualPriority, setManualPriority] = useState<Priority | null>(null);
  const [manualDate, setManualDate] = useState<Date | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [openMenu, setOpenMenu] = useState<'type' | 'priority' | 'date' | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const addTask = useStore((s) => s.addTask);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'c' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = (document.activeElement?.tagName ?? '').toLowerCase();
        if (tag === 'input' || tag === 'textarea') return;
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Parse the raw input to fill defaults / show preview chips
  const parsed = value.trim() ? parseInput(value) : null;
  const effectiveType: TaskType = manualType ?? parsed?.type ?? 'incident';
  const effectivePriority: Priority = manualPriority ?? parsed?.priority ?? 'moderate';
  const effectiveDate: Date | null =
    manualDate ?? (parsed?.dueDate ? new Date(parsed.dueDate) : null);
  const effectiveTags = [...new Set([...(parsed?.tags ?? []), ...tags])];

  const TypeIcon = TYPE_ICON[effectiveType];

  const reset = () => {
    setValue('');
    setManualType(null);
    setManualPriority(null);
    setManualDate(null);
    setTags([]);
    setOpenMenu(null);
  };

  const submit = () => {
    const title = parsed?.title?.trim() || value.trim();
    if (!title) return;
    addTask({
      title,
      type: effectiveType,
      priority: effectivePriority,
      dueDate: effectiveDate ? effectiveDate.toISOString() : undefined,
      tags: effectiveTags,
    });
    toast.success('Task added');
    reset();
  };

  const formatDate = (d: Date) =>
    d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div className="px-4 md:px-6 pb-4 md:pb-5 pt-3 border-t border-border-subtle bg-bg-base/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto">
        {/* Selector row (above the input for prominence) */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-2.5 px-0.5">
          {/* Type selector */}
          <div className="relative flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">Select task type</span>
            <SelectorButton
              onClick={() => setOpenMenu(openMenu === 'type' ? null : 'type')}
              active={!!manualType}
            >
              <TypeIcon
                size={11}
                className={clsx(
                  effectiveType === 'bug' && 'text-type-bug',
                  effectiveType === 'incident' && 'text-type-incident',
                  effectiveType === 'change' && 'text-type-change',
                  effectiveType === 'feature' && 'text-type-feature',
                  effectiveType === 'maintenance' && 'text-type-maintenance'
                )}
              />
              {TYPE_META[effectiveType].label}
              <ChevronDown size={10} className="text-text-muted" />
            </SelectorButton>
            <Dropdown open={openMenu === 'type'} onClose={() => setOpenMenu(null)}>
              {TYPE_ORDER.map((t) => {
                const Icon = TYPE_ICON[t];
                return (
                  <MenuItem
                    key={t}
                    active={effectiveType === t}
                    onClick={() => {
                      setManualType(t);
                      setOpenMenu(null);
                    }}
                  >
                    <div className="flex items-center gap-2">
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
                    </div>
                  </MenuItem>
                );
              })}
            </Dropdown>
          </div>

          {/* Priority selector */}
          <div className="relative flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">Select priority</span>
            <SelectorButton
              onClick={() =>
                setOpenMenu(openMenu === 'priority' ? null : 'priority')
              }
              active={!!manualPriority}
            >
              <Zap size={11} className={PRIORITY_META[effectivePriority].color} />
              {PRIORITY_META[effectivePriority].label}
              <ChevronDown size={10} className="text-text-muted" />
            </SelectorButton>
            <Dropdown
              open={openMenu === 'priority'}
              onClose={() => setOpenMenu(null)}
            >
              {PRIORITY_ORDER.map((p) => (
                <MenuItem
                  key={p}
                  active={effectivePriority === p}
                  onClick={() => {
                    setManualPriority(p);
                    setOpenMenu(null);
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={clsx(
                        'w-1.5 h-1.5 rounded-full',
                        p === 'high' && 'bg-priority-high',
                        p === 'moderate' && 'bg-priority-moderate',
                        p === 'low' && 'bg-priority-low'
                      )}
                    />
                    {PRIORITY_META[p].label}
                  </div>
                </MenuItem>
              ))}
            </Dropdown>
          </div>

          {/* Date selector */}
          <div className="relative flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">Select due date</span>
            <SelectorButton
              onClick={() => setOpenMenu(openMenu === 'date' ? null : 'date')}
              active={!!manualDate}
            >
              <Calendar
                size={11}
                className={effectiveDate ? 'text-accent' : 'text-text-muted'}
              />
              {effectiveDate ? formatDate(effectiveDate) : 'No due date'}
              <ChevronDown size={10} className="text-text-muted" />
            </SelectorButton>
            <Dropdown open={openMenu === 'date'} onClose={() => setOpenMenu(null)}>
              {DATE_PRESETS.map((preset) => {
                const presetVal = preset.value();
                const active =
                  (effectiveDate === null && presetVal === null) ||
                  (effectiveDate &&
                    presetVal &&
                    effectiveDate.toDateString() === presetVal.toDateString());
                return (
                  <MenuItem
                    key={preset.label}
                    active={!!active}
                    onClick={() => {
                      setManualDate(presetVal);
                      setOpenMenu(null);
                    }}
                  >
                    {preset.label}
                  </MenuItem>
                );
              })}
            </Dropdown>
          </div>

          {/* Tags from parsed input */}
          {effectiveTags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-md bg-bg-elevated border border-border-subtle text-text-secondary"
            >
              <Hash size={10} className="text-text-muted" />
              {tag}
            </span>
          ))}

          <div className="flex-1" />

          {(value || manualType || manualPriority || manualDate) && (
            <button
              onClick={reset}
              className="inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded text-text-muted hover:text-text-secondary hover:bg-bg-hover"
            >
              <X size={11} /> Clear
            </button>
          )}
        </div>

        {/* Input row */}
        <div
          className={clsx(
            'flex items-center gap-3 px-3.5 py-2.5 rounded-lg bg-bg-surface border transition-all',
            focused
              ? 'border-accent/50 shadow-[0_0_0_3px] shadow-accent/10'
              : 'border-border-subtle'
          )}
        >
          <Plus
            size={16}
            className={clsx(
              'shrink-0 transition-colors',
              focused ? 'text-accent' : 'text-text-muted'
            )}
          />
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                submit();
              } else if (e.key === 'Escape') {
                reset();
                inputRef.current?.blur();
              }
            }}
            placeholder="What needs doing?"
            className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-text-muted"
          />
          <span className="kbd shrink-0">↵</span>
        </div>
      </div>
    </div>
  );
}

function SelectorButton({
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
      className={clsx(
        'inline-flex items-center gap-1.5 text-[11px] px-2 py-1 rounded-md border transition-all',
        active
          ? 'bg-accent-subtle border-accent/40 text-text-primary'
          : 'bg-bg-elevated border-border-subtle text-text-secondary hover:border-border hover:text-text-primary'
      )}
    >
      {children}
    </button>
  );
}
