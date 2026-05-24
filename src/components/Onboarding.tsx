import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Command, Zap, Focus, BarChart3, ArrowRight, ArrowLeft, Check } from 'lucide-react';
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
    copy: "Most task apps are checklists. This one's wired for IT teams that ship — incidents, sprints, and shipping work, in one place. Three keys, and you're 80% of the way there.",
    icon: Zap,
    accent: 'from-violet-500 to-fuchsia-500',
  },
  {
    title: 'Type the task. We figure out the rest.',
    copy: "Try: bug Login fails on Safari tomorrow !! #frontend. Pulse parses the type, due date, priority, and tags as you type. Less clicking. More shipping.",
    hint: { keys: ['↵'], label: 'to add' },
    icon: Zap,
    accent: 'from-blue-500 to-cyan-500',
  },
  {
    title: 'Everything is a keystroke away.',
    copy: "Cmd+K opens a search and action menu — jump to any view, run any action, find any task. The fewer clicks between you and the work, the better.",
    hint: { keys: ['⌘', 'K'], label: 'try it' },
    icon: Command,
    accent: 'from-emerald-500 to-teal-500',
  },
  {
    title: 'Focus mode is your secret weapon.',
    copy: "Pick one task, press F, and everything else fades away. 25 minutes, a calm timer, no notifications. This is where the real work happens.",
    hint: { keys: ['F'], label: 'try it later' },
    icon: Focus,
    accent: 'from-orange-500 to-rose-500',
  },
  {
    title: "You're ready. Now go ship.",
    copy: "Press ? anytime to see all shortcuts. Your data lives in this browser — no signup, no tracking. Press the button and let's go.",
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
