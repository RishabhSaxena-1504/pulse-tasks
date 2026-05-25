import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Command, Zap, Focus, BarChart3, ArrowRight, ArrowLeft, Check, Sparkles } from 'lucide-react';
import { useStore } from '../store/useStore';

interface Step {
  title: string;
  copy: string;
  hint?: { keys: string[]; label: string };
  icon: any;
  accent: string;
}

const STEPS: Step[] = [
  {
    title: 'Welcome to Pulse.',
    copy: "A calm, fast task manager built for IT teams — service requests, incidents, new features, and maintenance work, all in one place. Let's take 30 seconds.",
    icon: Zap,
    accent: 'from-violet-500 to-fuchsia-500',
  },
  {
    title: 'Adding a task is one line.',
    copy: "At the bottom of the screen you'll find selectors for task type, priority, and due date — pick the values you want, then type the task title in the input directly below them and hit Enter. No syntax to memorize.",
    hint: { keys: ['↵'], label: 'to add' },
    icon: Zap,
    accent: 'from-blue-500 to-cyan-500',
  },
  {
    title: 'Three ways to look at your work.',
    copy: "List groups tasks by status. Board is a drag-and-drop Kanban. Stats shows your streak, completion chart, and workload breakdown. Switch with the sidebar, or press L / B / S.",
    icon: BarChart3,
    accent: 'from-emerald-500 to-teal-500',
  },
  {
    title: 'Focus mode kills distractions.',
    copy: "Hover any task and click the focus icon (or just press F). The screen dims, a 25-minute timer runs, and only one task is visible. When the timer ends, confetti.",
    hint: { keys: ['F'], label: 'try it later' },
    icon: Focus,
    accent: 'from-orange-500 to-rose-500',
  },
  {
    title: 'Sample data is preloaded.',
    copy: "We've seeded the board with a handful of representative tasks so the interface isn't empty on your first visit. Whenever you're ready to use Pulse for your own work, open the sidebar and click \"Clear sample data\" — it removes every demo task in one tap and the button disappears.",
    icon: Sparkles,
    accent: 'from-amber-500 to-orange-500',
  },
  {
    title: "You're ready. Now go ship.",
    copy: "Press ? anytime to see all shortcuts and tips. Your data lives in this browser — no signup, no tracking, nothing leaves your machine.",
    icon: BarChart3,
    accent: 'from-fuchsia-500 to-violet-500',
  },
];

export function Onboarding() {
  const markOnboarded = useStore((s) => s.markOnboarded);
  const [step, setStep] = useState(0);
  const total = STEPS.length;
  const s = STEPS[step];
  const Icon = s.icon;
  const isLast = step === total - 1;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md bg-bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Animated header with gradient */}
          <div className={`h-28 bg-gradient-to-br ${s.accent} relative overflow-hidden`}>
            {/* Floating orbs for vibe */}
            <motion.div
              animate={{ y: [0, -10, 0], x: [0, 5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-4 left-8 w-16 h-16 rounded-full bg-white/15 blur-2xl"
            />
            <motion.div
              animate={{ y: [0, 8, 0], x: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute bottom-2 right-10 w-20 h-20 rounded-full bg-white/10 blur-2xl"
            />
            <motion.div
              key={step}
              initial={{ scale: 0.6, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-14 h-14 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center border border-white/20">
                <Icon size={24} className="text-white" />
              </div>
            </motion.div>
          </div>

          <div className="p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <h2 className="text-lg font-semibold tracking-tight">{s.title}</h2>
                <p className="text-sm text-text-secondary mt-2 leading-relaxed">{s.copy}</p>
                {s.hint && (
                  <div className="mt-4 inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-bg-elevated border border-border-subtle">
                    {s.hint.keys.map((k) => (
                      <span key={k} className="kbd">{k}</span>
                    ))}
                    <span className="text-xs text-text-muted">{s.hint.label}</span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Dots */}
            <div className="flex items-center gap-1.5 mt-6">
              {STEPS.map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    width: i === step ? 20 : 6,
                    backgroundColor: i === step ? '#7c5cff' : i < step ? 'rgba(124,92,255,0.4)' : 'rgba(255,255,255,0.12)',
                  }}
                  className="h-1.5 rounded-full"
                />
              ))}
              <div className="flex-1" />
              <button
                onClick={() => markOnboarded()}
                className="text-[11px] text-text-muted hover:text-text-secondary"
              >
                Skip
              </button>
            </div>

            {/* Nav */}
            <div className="flex items-center justify-between mt-4">
              <button
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
                className="btn-ghost disabled:opacity-0 disabled:pointer-events-none"
              >
                <ArrowLeft size={14} />
                Back
              </button>
              {isLast ? (
                <button onClick={() => markOnboarded()} className="btn-primary">
                  <Check size={14} />
                  Let's go
                </button>
              ) : (
                <button onClick={() => setStep((s) => Math.min(total - 1, s + 1))} className="btn-primary">
                  Next
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
