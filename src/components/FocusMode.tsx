import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Pause, RotateCcw, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { toast } from 'sonner';
import { useStore } from '../store/useStore';

const POMODORO_SEC = 25 * 60;

export function FocusMode() {
  const focusId = useStore((s) => s.focusTaskId);
  const task = useStore((s) => s.tasks.find((t) => t.id === focusId));
  const setFocusTask = useStore((s) => s.setFocusTask);
  const toggleComplete = useStore((s) => s.toggleComplete);

  const [secondsLeft, setSecondsLeft] = useState(POMODORO_SEC);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setSecondsLeft(POMODORO_SEC);
    setRunning(false);
  }, [focusId]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          setRunning(false);
          confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
          toast.success('Pomodoro complete. Take a 5-minute break.');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFocusTask(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setFocusTask]);

  if (!task) return null;

  const pct = ((POMODORO_SEC - secondsLeft) / POMODORO_SEC) * 100;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-black/85 backdrop-blur-2xl flex items-center justify-center"
      >
        <button
          onClick={() => setFocusTask(null)}
          className="absolute top-5 right-5 p-2 rounded-md text-text-muted hover:text-text-primary hover:bg-bg-hover transition-colors"
        >
          <X size={18} />
        </button>

        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-xl px-8"
        >
          <div className="text-[10px] uppercase tracking-[0.2em] text-text-muted mb-4">
            Focus session
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-text-primary leading-tight mb-12">
            {task.title}
          </h1>

          {/* Progress ring */}
          <div className="relative w-48 h-48 mx-auto mb-8">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="2"
              />
              <motion.circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="#7c5cff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 46}
                strokeDashoffset={2 * Math.PI * 46 * (1 - pct / 100)}
                style={{ filter: 'drop-shadow(0 0 10px rgba(124,92,255,0.4))' }}
                transition={{ duration: 1, ease: 'linear' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="font-mono text-4xl tabular-nums text-text-primary">
                {mm}:{ss}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setRunning((r) => !r)}
              className="btn-primary px-5 py-2.5"
            >
              {running ? <Pause size={14} /> : <Play size={14} />}
              {running ? 'Pause' : secondsLeft === POMODORO_SEC ? 'Start focus' : 'Resume'}
            </button>
            <button
              onClick={() => {
                setSecondsLeft(POMODORO_SEC);
                setRunning(false);
              }}
              className="btn-ghost"
              title="Reset"
            >
              <RotateCcw size={14} />
            </button>
            <button
              onClick={() => {
                const result = toggleComplete(task.id);
                if (result?.wasCompleted) {
                  confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
                  toast.success('Task complete. Crushed it.');
                }
                setFocusTask(null);
              }}
              className="btn-ghost"
            >
              <Check size={14} />
              Complete
            </button>
          </div>

          <div className="mt-12 text-xs text-text-muted">
            <span className="kbd">esc</span> to exit · Distractions hidden
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
