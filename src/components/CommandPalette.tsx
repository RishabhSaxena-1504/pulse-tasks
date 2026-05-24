import { Command } from 'cmdk';
import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { List, LayoutGrid, BarChart3, LifeBuoy, Siren, Sparkles, Wrench, Workflow, Focus, CheckSquare, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import { PRIORITY_META, PRIORITY_ORDER } from '../lib/types';

const TYPE_ICON = { bug: LifeBuoy, incident: Siren, change: Workflow, feature: Sparkles, maintenance: Wrench } as const;

export function CommandPalette() {
  const open = useStore((s) => s.paletteOpen);
  const setOpen = useStore((s) => s.setPaletteOpen);
  const tasks = useStore((s) => s.tasks);
  const setView = useStore((s) => s.setView);
  const setFocusTask = useStore((s) => s.setFocusTask);
  const toggleComplete = useStore((s) => s.toggleComplete);
  const setPriority = useStore((s) => s.setPriority);

  const openTasks = useMemo(() => tasks.filter((t) => t.status !== 'done').slice(0, 30), [tasks]);

  const close = () => setOpen(false);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/40 backdrop-blur-sm"
          onClick={close}
        >
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-bg-surface border border-border rounded-xl shadow-2xl overflow-hidden"
          >
            <Command label="Command palette" className="bg-transparent">
              <div className="flex items-center px-4 border-b border-border-subtle">
                <Command.Input
                  autoFocus
                  placeholder="Type a command or search tasks..."
                  className="w-full bg-transparent py-3.5 text-sm focus:outline-none placeholder:text-text-muted"
                />
                <span className="kbd">esc</span>
              </div>
              <Command.List className="max-h-[360px] overflow-y-auto p-2">
                <Command.Empty className="text-center text-xs text-text-muted py-8">
                  No results found.
                </Command.Empty>

                <Command.Group heading="Views" className="text-[10px] uppercase tracking-wider text-text-muted px-2 pt-1 pb-1">
                  <PaletteItem
                    icon={<List size={14} />}
                    label="Go to List"
                    hint="L"
                    onSelect={() => {
                      setView({ mode: 'list' });
                      close();
                    }}
                  />
                  <PaletteItem
                    icon={<LayoutGrid size={14} />}
                    label="Go to Board"
                    hint="B"
                    onSelect={() => {
                      setView({ mode: 'board' });
                      close();
                    }}
                  />
                  <PaletteItem
                    icon={<BarChart3 size={14} />}
                    label="Go to Stats"
                    hint="S"
                    onSelect={() => {
                      setView({ mode: 'stats' });
                      close();
                    }}
                  />
                </Command.Group>

                <Command.Group heading="Actions">
                  {PRIORITY_ORDER.map((p) => (
                    <PaletteItem
                      key={p}
                      icon={<Zap size={14} />}
                      label={`Set next open task to ${PRIORITY_META[p].label}`}
                      keywords={['priority', p]}
                      onSelect={() => {
                        const first = openTasks[0];
                        if (first) setPriority(first.id, p);
                        close();
                      }}
                    />
                  ))}
                </Command.Group>

                <Command.Group heading="Tasks">
                  {openTasks.map((t) => {
                    const Icon = TYPE_ICON[t.type];
                    return (
                      <PaletteItem
                        key={t.id}
                        icon={<Icon size={14} />}
                        label={t.title}
                        keywords={[t.type, t.priority, ...t.tags]}
                        onSelect={() => {
                          setFocusTask(t.id);
                          close();
                        }}
                        actions={
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleComplete(t.id);
                                close();
                              }}
                              className="p-1 rounded hover:bg-bg-elevated"
                              title="Complete"
                            >
                              <CheckSquare size={12} className="text-text-muted" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setFocusTask(t.id);
                                close();
                              }}
                              className="p-1 rounded hover:bg-bg-elevated"
                              title="Focus"
                            >
                              <Focus size={12} className="text-text-muted" />
                            </button>
                          </>
                        }
                      />
                    );
                  })}
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PaletteItem({
  icon,
  label,
  hint,
  keywords,
  actions,
  onSelect,
}: {
  icon: React.ReactNode;
  label: string;
  hint?: string;
  keywords?: string[];
  actions?: React.ReactNode;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      value={[label, ...(keywords ?? [])].join(' ')}
      onSelect={onSelect}
      className="group flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm text-text-secondary aria-selected:bg-bg-hover aria-selected:text-text-primary cursor-pointer transition-colors"
    >
      <span className="text-text-muted">{icon}</span>
      <span className="flex-1 truncate">{label}</span>
      {actions && <div className="flex items-center gap-1">{actions}</div>}
      {hint && <span className="kbd">{hint}</span>}
    </Command.Item>
  );
}
