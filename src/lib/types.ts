export type TaskType = 'bug' | 'incident' | 'feature' | 'maintenance';
export type Priority = 'p0' | 'p1' | 'p2' | 'p3';
export type Status = 'backlog' | 'in_progress' | 'review' | 'done';

export interface Task {
  id: string;
  title: string;
  description?: string;
  type: TaskType;
  priority: Priority;
  status: Status;
  tags: string[];
  dueDate?: string; // ISO
  createdAt: string;
  completedAt?: string;
  assignee?: string;
}

export interface Settings {
  hasOnboarded: boolean;
  streak: number;
  lastCompletionDate?: string; // YYYY-MM-DD
  completionsByDate: Record<string, number>; // YYYY-MM-DD -> count
}

export const TYPE_META: Record<TaskType, { label: string; color: string; icon: string }> = {
  bug: { label: 'Service Request', color: 'text-type-bug', icon: 'LifeBuoy' },
  incident: { label: 'Incident', color: 'text-type-incident', icon: 'Siren' },
  feature: { label: 'New Feature', color: 'text-type-feature', icon: 'Sparkles' },
  maintenance: { label: 'Maintenance', color: 'text-type-maintenance', icon: 'Wrench' },
};

export const TYPE_ORDER: TaskType[] = ['incident', 'bug', 'feature', 'maintenance'];

export const PRIORITY_META: Record<Priority, { label: string; color: string }> = {
  p0: { label: 'P0 · Critical', color: 'text-priority-p0' },
  p1: { label: 'P1 · High', color: 'text-priority-p1' },
  p2: { label: 'P2 · Medium', color: 'text-priority-p2' },
  p3: { label: 'P3 · Low', color: 'text-priority-p3' },
};

export const STATUS_META: Record<Status, { label: string }> = {
  backlog: { label: 'Backlog' },
  in_progress: { label: 'In Progress' },
  review: { label: 'In Review' },
  done: { label: 'Done' },
};
