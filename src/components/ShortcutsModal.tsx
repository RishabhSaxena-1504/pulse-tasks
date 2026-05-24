import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useStore } from '../store/useStore';

const GROUPS = [
  {
    label: 'General',
    items: [
      { keys: ['⌘', 'K'], label: 'Open command palette' },
      { keys: ['?'], label: 'Show this cheatsheet' },
      { keys: ['esc'], label: 'Close any overlay' },
    ],
  },
  {
    label: 'Navigation',
    items: [
      { keys: ['L'], label: 'List view' },
      { keys: ['B'], label: 'Board view' },
      { keys: ['S'], label: 'Stats view' },
    ],
  },
  {
    label: 'Tasks',
    items: [
      { keys: ['C'], label: 'Focus the quick-add input' },
      { keys: ['F'], label: 'Enter focus mode on the next open task' },
      { keys: ['↵'], label: 'Create task (in quick-add)' },
    ],
  },
];

export function ShortcutsModal() {
  const open = useStore((s) => s.shortcutsOpen);
  const setOpen = useStore((s) => s.setShortcutsOpen);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-bg-surface border border-border rounded-xl shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
              <div className="text-sm font-semibold">Keyboard Shortcuts</div>
              <button
                onClick={() => setOpen(false)}
                className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-bg-hover"
              >
                <X size={14} />
              </button>
            </div>
            <div className="p-4 space-y-4">
              {GROUPS.map((g) => (
                <div key={g.label}>
                  <div className="text-[10px] uppercase tracking-wider text-text-muted mb-2">
                    {g.label}
                  </div>
                  <div className="space-y-1.5">
                    {g.items.map((it) => (
                      <div
                        key={it.label}
                        className="flex items-center justify-between py-1"
                      >
                        <span className="text-sm text-text-secondary">{it.label}</span>
                        <div className="flex gap-1">
                          {it.keys.map((k) => (
                            <span key={k} className="kbd">{k}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
