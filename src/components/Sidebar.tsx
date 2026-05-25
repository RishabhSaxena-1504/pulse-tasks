import { motion, AnimatePresence } from 'framer-motion';
import { List, LayoutGrid, BarChart3, Flame, Keyboard, Command, Sparkles, X } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../store/useStore';
import { useMediaQuery } from '../hooks/useMediaQuery';
import clsx from 'clsx';

const NavItem = ({
  active,
  onClick,
  icon: Icon,
  label,
  hint,
}: {
  active: boolean;
  onClick: () => void;
  icon: any;
  label: string;
  hint?: string;
}) => (
  <button
    onClick={onClick}
    className={clsx(
      'group w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-sm transition-all relative',
      active
        ? 'bg-bg-elevated text-text-primary'
        : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
    )}
  >
    {active && (
      <motion.div
        layoutId="sidebar-active"
        className="absolute inset-0 rounded-md ring-1 ring-border-strong"
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      />
    )}
    <Icon size={15} className="relative z-10 shrink-0" />
    <span className="relative z-10 flex-1 text-left">{label}</span>
    {hint && <span className="kbd relative z-10">{hint}</span>}
  </button>
);

export function Sidebar() {
  const view = useStore((s) => s.view.mode);
  const setView = useStore((s) => s.setView);
  const setPalette = useStore((s) => s.setPaletteOpen);
  const setShortcuts = useStore((s) => s.setShortcutsOpen);
  const streak = useStore((s) => s.settings.streak);
  const hasDemoTasks = useStore((s) => s.tasks.some((t) => t.id.startsWith('seed-')));
  const clearDemoTasks = useStore((s) => s.clearDemoTasks);
  const mobileOpen = useStore((s) => s.mobileSidebarOpen);
  const setMobileOpen = useStore((s) => s.setMobileSidebarOpen);
  const isDesktop = useMediaQuery('(min-width: 768px)');

  // Tap a nav item on mobile -> close drawer
  const onNavClick = (cb: () => void) => () => {
    cb();
    setMobileOpen(false);
  };

  // On mobile: inline transform controls drawer position
  // On desktop: no transform, sidebar sits in flex layout
  const sidebarStyle: React.CSSProperties | undefined = isDesktop
    ? undefined
    : { transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)' };

  return (
    <>
      {/* Backdrop for mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="md:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        style={sidebarStyle}
        className={clsx(
          'bg-bg-surface/95 md:bg-bg-surface/60 border-r border-border-subtle flex flex-col backdrop-blur-xl',
          // Mobile: fixed drawer, transitions controlled inline
          'fixed inset-y-0 left-0 z-50 w-[260px] transition-transform duration-200 ease-out',
          // Desktop: static sidebar
          'md:relative md:w-[220px] md:shrink-0 md:h-full'
        )}
      >
      <div className="px-4 py-4 flex items-center gap-2 border-b border-border-subtle">
        <div className="w-7 h-7 rounded-md bg-accent flex items-center justify-center shadow-[0_0_24px_-4px] shadow-accent/60">
          <svg viewBox="0 0 32 32" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 16h4l3-7 6 14 3-7h4" />
          </svg>
        </div>
        <div className="flex-1">
          <div className="text-sm font-semibold tracking-tight">Pulse</div>
          <div className="text-[10px] text-text-muted uppercase tracking-wider">IT Operations</div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="md:hidden p-1 rounded text-text-muted hover:text-text-primary hover:bg-bg-hover"
          aria-label="Close menu"
        >
          <X size={16} />
        </button>
      </div>

      <div className="p-2 space-y-0.5">
        <button
          onClick={onNavClick(() => setPalette(true))}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-sm text-text-secondary hover:bg-bg-hover hover:text-text-primary transition-all"
        >
          <Command size={15} />
          <span className="flex-1 text-left">Search...</span>
          <span className="kbd">⌘K</span>
        </button>
      </div>

      <div className="px-2 pt-1">
        <div className="text-[10px] uppercase tracking-wider text-text-muted px-2.5 py-1.5">Views</div>
        <div className="space-y-0.5">
          <NavItem active={view === 'list'} onClick={onNavClick(() => setView({ mode: 'list' }))} icon={List} label="List" hint="L" />
          <NavItem active={view === 'board'} onClick={onNavClick(() => setView({ mode: 'board' }))} icon={LayoutGrid} label="Board" hint="B" />
          <NavItem active={view === 'stats'} onClick={onNavClick(() => setView({ mode: 'stats' }))} icon={BarChart3} label="Stats" hint="S" />
        </div>
      </div>

      <div className="flex-1" />

      <div className="p-3 border-t border-border-subtle space-y-2">
        <motion.div
          initial={{ scale: 0.98, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex items-center gap-2.5 px-2.5 py-2 rounded-md bg-bg-elevated border border-border-subtle"
        >
          <Flame size={16} className="text-orange-400" />
          <div className="flex-1">
            <div className="text-xs font-medium">{streak} day streak</div>
            <div className="text-[10px] text-text-muted">Keep it going.</div>
          </div>
        </motion.div>

        <AnimatePresence>
          {hasDemoTasks && (
            <motion.button
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => {
                const removed = clearDemoTasks();
                toast.success(`Cleared ${removed} sample task${removed === 1 ? '' : 's'}`);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-text-muted hover:bg-bg-hover hover:text-text-secondary transition-all overflow-hidden"
            >
              <Sparkles size={13} />
              <span className="flex-1 text-left">Clear sample data</span>
            </motion.button>
          )}
        </AnimatePresence>

        <button
          onClick={onNavClick(() => setShortcuts(true))}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-text-muted hover:bg-bg-hover hover:text-text-secondary transition-all"
        >
          <Keyboard size={13} />
          <span className="flex-1 text-left">Shortcuts</span>
          <span className="kbd">?</span>
        </button>
      </div>
      </aside>
    </>
  );
}
