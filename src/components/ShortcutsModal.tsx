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

const SYNTAX = [
  { token: 'request / incident / new / patch', meaning: 'Task type, if you want to set it by typing instead of clicking. (First word only.) Or just use the Type dropdown below the input.' },
  { token: '!  !!  !!!  !!!!', meaning: 'Priority. ! = P3 (low), !! = P2 (medium), !!! = P1 (high), !!!! = P0 (critical). Or use the Priority dropdown.' },
  { token: 'tomorrow · next Monday · Friday 5pm', meaning: 'Due date. Any natural English date. Or use the Date dropdown.' },
  { token: '#tag', meaning: 'Tags. Use as many as you want, anywhere in the sentence.' },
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
            className="w-full max-w-lg bg-bg-surface border border-border rounded-xl shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle sticky top-0 bg-bg-surface z-10">
              <div className="text-sm font-semibold">Cheatsheet</div>
              <button
                onClick={() => setOpen(false)}
                className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-bg-hover"
              >
                <X size={14} />
              </button>
            </div>
            <div className="p-4 space-y-5">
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

              <div>
                <div className="text-[10px] uppercase tracking-wider text-text-muted mb-2">
                  Quick-add syntax
                </div>
                <div className="text-xs text-text-secondary mb-2 leading-relaxed">
                  You can ignore all of this and use the buttons below the input. But if you like typing fast, these shortcuts inside the task text are picked up automatically.
                </div>
                <div className="space-y-2">
                  {SYNTAX.map((s) => (
                    <div key={s.token} className="flex flex-col gap-1 py-1">
                      <code className="text-[11px] font-mono text-accent bg-bg-elevated px-1.5 py-0.5 rounded self-start">
                        {s.token}
                      </code>
                      <span className="text-xs text-text-secondary leading-relaxed">{s.meaning}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 p-2.5 rounded-md bg-bg-elevated border border-border-subtle">
                  <div className="text-[10px] uppercase tracking-wider text-text-muted mb-1">Example</div>
                  <code className="text-xs font-mono text-text-primary block">
                    request Reset password for finance team tomorrow !! #access
                  </code>
                  <div className="text-[11px] text-text-muted mt-1.5 leading-relaxed">
                    → Type: Service Request · Title: "Reset password for finance team" · Due: tomorrow · Priority: P2 · Tag: #access
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[10px] uppercase tracking-wider text-text-muted mb-2">
                  Mouse / hover tips
                </div>
                <div className="space-y-1.5 text-sm text-text-secondary">
                  <div>• Hover a task to reveal Focus and Delete buttons.</div>
                  <div>• Click the circle to complete (with confetti).</div>
                  <div>• On Board view, drag any card between columns.</div>
                  <div>• Every delete/complete shows an Undo toast for ~5 seconds.</div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
