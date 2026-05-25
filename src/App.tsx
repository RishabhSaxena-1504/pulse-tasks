import { useEffect } from 'react';
import { Toaster } from 'sonner';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ListView } from './views/ListView';
import { BoardView } from './views/BoardView';
import { StatsView } from './views/StatsView';
import { QuickAdd } from './components/QuickAdd';
import { CommandPalette } from './components/CommandPalette';
import { FocusMode } from './components/FocusMode';
import { Onboarding } from './components/Onboarding';
import { ShortcutsModal } from './components/ShortcutsModal';
import { TaskDetailPanel } from './components/TaskDetailPanel';
import { useStore } from './store/useStore';
import { useShortcuts } from './hooks/useShortcuts';

export default function App() {
  const view = useStore((s) => s.view.mode);
  const focusId = useStore((s) => s.focusTaskId);
  const hasOnboarded = useStore((s) => s.settings.hasOnboarded);

  useShortcuts();

  // Welcome touch — set the document title with task count
  const taskCount = useStore((s) => s.tasks.filter((t) => t.status !== 'done').length);
  useEffect(() => {
    document.title = taskCount > 0 ? `(${taskCount}) Pulse` : 'Pulse';
  }, [taskCount]);

  return (
    <div className="h-screen w-screen flex bg-bg-base text-text-primary overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0">
        <Header />
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="p-4 md:p-6 max-w-6xl mx-auto"
            >
              {view === 'list' && <ListView />}
              {view === 'board' && <BoardView />}
              {view === 'stats' && <StatsView />}
            </motion.div>
          </AnimatePresence>
        </div>
        {view === 'list' && <QuickAdd />}
      </main>

      <CommandPalette />
      <ShortcutsModal />
      <TaskDetailPanel />
      {focusId && <FocusMode />}
      {!hasOnboarded && <Onboarding />}

      <Toaster
        theme="dark"
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#161618',
            border: '1px solid rgba(255,255,255,0.09)',
            color: '#f5f5f7',
          },
        }}
      />
    </div>
  );
}
