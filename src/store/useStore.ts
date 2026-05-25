import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task, Settings, Status, Priority, TaskType, Subtask } from '../lib/types';

const todayKey = () => new Date().toISOString().slice(0, 10);

const seedTasks = (): Task[] => {
  const now = new Date().toISOString();
  return [
    {
      id: 'seed-1',
      title: 'Investigate elevated 5xx rate on payments service',
      description: 'Spike started 14:02 UTC. Correlation with last deploy.',
      type: 'incident',
      priority: 'high',
      status: 'in_progress',
      tags: ['platform', 'payments'],
      createdAt: now,
    },
    {
      id: 'seed-2',
      title: 'Patch CVE-2026-1144 on staging fleet',
      type: 'maintenance',
      priority: 'high',
      status: 'backlog',
      tags: ['security'],
      createdAt: now,
      subtasks: [
        { id: 'sub-2a', title: 'Run dependency audit', done: true },
        { id: 'sub-2b', title: 'Apply patch on staging', done: false },
        { id: 'sub-2c', title: 'Smoke test critical paths', done: false },
        { id: 'sub-2d', title: 'Schedule production rollout', done: false },
      ],
    },
    {
      id: 'seed-3',
      title: 'Migrate database to Postgres 17 (planned window Sat 02:00 UTC)',
      type: 'change',
      priority: 'moderate',
      status: 'review',
      tags: ['database', 'cab-approved'],
      createdAt: now,
    },
    {
      id: 'seed-4',
      title: 'Add SSO login for the analytics dashboard',
      type: 'feature',
      priority: 'moderate',
      status: 'review',
      tags: ['auth'],
      createdAt: now,
    },
    {
      id: 'seed-5',
      title: 'Provision developer laptop for new hire (Marketing)',
      type: 'bug',
      priority: 'moderate',
      status: 'backlog',
      tags: ['onboarding'],
      createdAt: now,
    },
    {
      id: 'seed-6',
      title: 'Rotate quarterly access keys for CI runners',
      type: 'maintenance',
      priority: 'low',
      status: 'done',
      tags: ['devops'],
      createdAt: now,
      completedAt: now,
    },
  ];
};

// Migration: old p0/p1/p2/p3 priority IDs -> new high/moderate/low
const PRIORITY_MIGRATION: Record<string, string> = {
  p0: 'high',
  p1: 'high',
  p2: 'moderate',
  p3: 'low',
};

interface View {
  mode: 'list' | 'board' | 'stats';
  filterType: TaskType | 'all';
  filterPriority: Priority | 'all';
  search: string;
}

interface StoreState {
  tasks: Task[];
  settings: Settings;
  view: View;
  focusTaskId: string | null;
  shortcutsOpen: boolean;
  paletteOpen: boolean;
  selectedTaskId: string | null;
  mobileSidebarOpen: boolean;

  addTask: (t: Omit<Task, 'id' | 'createdAt' | 'status' | 'tags'> & Partial<Pick<Task, 'status' | 'tags'>>) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => Task | undefined;
  restoreTask: (t: Task) => void;
  toggleComplete: (id: string) => { wasCompleted: boolean } | null;
  setStatus: (id: string, status: Status) => void;
  setPriority: (id: string, priority: Priority) => void;

  // Subtasks
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  removeSubtask: (taskId: string, subtaskId: string) => void;
  updateSubtask: (taskId: string, subtaskId: string, title: string) => void;

  // SLA
  startSla: (taskId: string, durationMinutes: number) => void;
  clearSla: (taskId: string) => void;

  setView: (v: Partial<View>) => void;
  setFocusTask: (id: string | null) => void;
  setSelectedTask: (id: string | null) => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setShortcutsOpen: (open: boolean) => void;
  setPaletteOpen: (open: boolean) => void;
  markOnboarded: () => void;

  hasDemoTasks: () => boolean;
  clearDemoTasks: () => number;

  recordCompletionForStreak: () => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      tasks: seedTasks(),
      settings: {
        hasOnboarded: false,
        streak: 0,
        completionsByDate: {},
      },
      view: { mode: 'list', filterType: 'all', filterPriority: 'all', search: '' },
      focusTaskId: null,
      shortcutsOpen: false,
      paletteOpen: false,
      selectedTaskId: null,
      mobileSidebarOpen: false,

      addTask: (input) => {
        const t: Task = {
          id: uid(),
          createdAt: new Date().toISOString(),
          status: input.status ?? 'backlog',
          tags: input.tags ?? [],
          ...input,
        } as Task;
        set((s) => ({ tasks: [t, ...s.tasks] }));
        return t;
      },

      updateTask: (id, patch) =>
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),

      deleteTask: (id) => {
        const t = get().tasks.find((x) => x.id === id);
        set((s) => ({ tasks: s.tasks.filter((x) => x.id !== id) }));
        return t;
      },

      restoreTask: (t) => set((s) => ({ tasks: [t, ...s.tasks] })),

      toggleComplete: (id) => {
        const t = get().tasks.find((x) => x.id === id);
        if (!t) return null;
        const willComplete = t.status !== 'done';
        set((s) => ({
          tasks: s.tasks.map((x) =>
            x.id === id
              ? {
                  ...x,
                  status: willComplete ? 'done' : 'backlog',
                  completedAt: willComplete ? new Date().toISOString() : undefined,
                }
              : x
          ),
        }));
        if (willComplete) get().recordCompletionForStreak();
        return { wasCompleted: willComplete };
      },

      setStatus: (id, status) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status,
                  completedAt: status === 'done' ? new Date().toISOString() : undefined,
                }
              : t
          ),
        })),

      setPriority: (id, priority) =>
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, priority } : t)) })),

      addSubtask: (taskId, title) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? { ...t, subtasks: [...(t.subtasks ?? []), { id: uid(), title, done: false }] }
              : t
          ),
        })),

      toggleSubtask: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: (t.subtasks ?? []).map((st) =>
                    st.id === subtaskId ? { ...st, done: !st.done } : st
                  ),
                }
              : t
          ),
        })),

      removeSubtask: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? { ...t, subtasks: (t.subtasks ?? []).filter((st) => st.id !== subtaskId) }
              : t
          ),
        })),

      updateSubtask: (taskId, subtaskId, title) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: (t.subtasks ?? []).map((st) =>
                    st.id === subtaskId ? { ...st, title } : st
                  ),
                }
              : t
          ),
        })),

      startSla: (taskId, durationMinutes) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? { ...t, slaStartedAt: new Date().toISOString(), slaDurationMinutes: durationMinutes }
              : t
          ),
        })),

      clearSla: (taskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId ? { ...t, slaStartedAt: undefined, slaDurationMinutes: undefined } : t
          ),
        })),

      setView: (v) => set((s) => ({ view: { ...s.view, ...v } })),
      setFocusTask: (id) => set({ focusTaskId: id }),
      setSelectedTask: (id) => set({ selectedTaskId: id }),
      setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
      setShortcutsOpen: (open) => set({ shortcutsOpen: open }),
      setPaletteOpen: (open) => set({ paletteOpen: open }),
      markOnboarded: () =>
        set((s) => ({ settings: { ...s.settings, hasOnboarded: true } })),

      hasDemoTasks: () => get().tasks.some((t) => t.id.startsWith('seed-')),

      clearDemoTasks: () => {
        const before = get().tasks.length;
        set((s) => ({ tasks: s.tasks.filter((t) => !t.id.startsWith('seed-')) }));
        return before - get().tasks.length;
      },

      recordCompletionForStreak: () => {
        const today = todayKey();
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const { settings } = get();
        const todayCount = (settings.completionsByDate[today] ?? 0) + 1;
        let streak = settings.streak;
        if (settings.lastCompletionDate === today) {
          // Already counted today, streak doesn't change
        } else if (settings.lastCompletionDate === yesterday) {
          streak += 1;
        } else {
          streak = 1;
        }
        set({
          settings: {
            ...settings,
            streak,
            lastCompletionDate: today,
            completionsByDate: { ...settings.completionsByDate, [today]: todayCount },
          },
        });
      },
    }),
    {
      name: 'pulse-tasks-v1',
      version: 3,
      migrate: (persistedState: any, version: number) => {
        if (!persistedState) return persistedState;
        if (version < 2 && Array.isArray(persistedState.tasks)) {
          persistedState.tasks = persistedState.tasks.map((t: any) => ({
            ...t,
            priority: PRIORITY_MIGRATION[t.priority] ?? t.priority ?? 'moderate',
          }));
        }
        if (version < 3 && Array.isArray(persistedState.tasks)) {
          persistedState.tasks = persistedState.tasks.map((t: any) => ({
            ...t,
            subtasks: Array.isArray(t.subtasks) ? t.subtasks : [],
          }));
        }
        return persistedState;
      },
    }
  )
);
