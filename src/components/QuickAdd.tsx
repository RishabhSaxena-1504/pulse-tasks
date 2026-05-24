import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar, Hash, Zap, Bug, Siren, Sparkles, Wrench } from 'lucide-react';
import clsx from 'clsx';
import { toast } from 'sonner';
import { parseInput } from '../lib/parse';
import { useStore } from '../store/useStore';
import { PRIORITY_META, TYPE_META } from '../lib/types';

const TYPE_ICON = { bug: Bug, incident: Siren, feature: Sparkles, maintenance: Wrench } as const;

export function QuickAdd() {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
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

  const parsed = value.trim() ? parseInput(value) : null;
  const TypeIcon = parsed?.type ? TYPE_ICON[parsed.type] : null;

  const submit = () => {
    if (!parsed?.title) return;
    addTask({
      title: parsed.title,
      type: parsed.type ?? 'feature',
      priority: parsed.priority ?? 'p2',
      dueDate: parsed.dueDate,
      tags: parsed.tags,
    });
    toast.success('Task added');
    setValue('');
  };

  return (
    <div className="px-6 pb-6 pt-2 border-t border-border-subtle bg-bg-base/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto">
        <div
          className={clsx(
            'flex items-center gap-3 px-3.5 py-2.5 rounded-lg bg-bg-surface border transition-all',
            focused ? 'border-accent/50 shadow-[0_0_0_3px] shadow-accent/10' : 'border-border-subtle'
          )}
        >
          <Plus
            size={16}
            className={clsx('shrink-0 transition-colors', focused ? 'text-accent' : 'text-text-muted')}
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
                setValue('');
                inputRef.current?.blur();
              }
            }}
            placeholder='Add a task. Just type — or sprinkle in #tags, !priority, dates. (Press ? for syntax)'
            className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-text-muted"
          />
          <span className="kbd shrink-0">↵</span>
        </div>

        <AnimatePresence>
          {parsed && (parsed.type || parsed.priority || parsed.dueDate || parsed.tags.length > 0) && (
            <motion.div
              initial={{ opacity: 0, y: -4, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -4, height: 0 }}
              transition={{ duration: 0.18 }}
              className="flex flex-wrap gap-1.5 mt-2 px-1 overflow-hidden"
            >
              {parsed.type && TypeIcon && (
                <Chip>
                  <TypeIcon size={11} className={TYPE_META[parsed.type].color} />
                  {TYPE_META[parsed.type].label}
                </Chip>
              )}
              {parsed.priority && (
                <Chip>
                  <Zap size={11} className={PRIORITY_META[parsed.priority].color} />
                  {PRIORITY_META[parsed.priority].label}
                </Chip>
              )}
              {parsed.dueDate && (
                <Chip>
                  <Calendar size={11} className="text-accent" />
                  {new Date(parsed.dueDate).toLocaleDateString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                </Chip>
              )}
              {parsed.tags.map((tag) => (
                <Chip key={tag}>
                  <Hash size={11} className="text-text-muted" />#{tag}
                </Chip>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.15 }}
      className="inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded bg-bg-elevated border border-border-subtle text-text-secondary"
    >
      {children}
    </motion.span>
  );
}
