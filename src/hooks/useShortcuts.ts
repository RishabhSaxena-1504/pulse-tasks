import { useEffect } from 'react';
import { useStore } from '../store/useStore';

const isTyping = () => {
  const tag = (document.activeElement?.tagName ?? '').toLowerCase();
  return tag === 'input' || tag === 'textarea' || (document.activeElement as HTMLElement)?.isContentEditable;
};

export function useShortcuts() {
  const setView = useStore((s) => s.setView);
  const setPalette = useStore((s) => s.setPaletteOpen);
  const setShortcuts = useStore((s) => s.setShortcutsOpen);
  const paletteOpen = useStore((s) => s.paletteOpen);
  const shortcutsOpen = useStore((s) => s.shortcutsOpen);
  const focusId = useStore((s) => s.focusTaskId);
  const setFocusTask = useStore((s) => s.setFocusTask);
  const tasks = useStore((s) => s.tasks);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;

      // Command palette
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette(!paletteOpen);
        return;
      }

      // Escape closes overlays
      if (e.key === 'Escape') {
        if (paletteOpen) setPalette(false);
        if (shortcutsOpen) setShortcuts(false);
        return;
      }

      if (isTyping()) return;

      // Question mark shows shortcuts
      if (e.key === '?') {
        e.preventDefault();
        setShortcuts(!shortcutsOpen);
        return;
      }

      // Single-key view switches
      if (e.key === 'l') {
        setView({ mode: 'list' });
      } else if (e.key === 'b') {
        setView({ mode: 'board' });
      } else if (e.key === 's') {
        setView({ mode: 'stats' });
      } else if (e.key === 'f' && !focusId) {
        // Focus first open task
        const next = tasks.find((t) => t.status !== 'done');
        if (next) setFocusTask(next.id);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [paletteOpen, shortcutsOpen, focusId, tasks, setView, setPalette, setShortcuts, setFocusTask]);
}
