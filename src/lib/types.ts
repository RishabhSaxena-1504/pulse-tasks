export type TaskType = 'bug' | 'incident' | 'change' | 'feature' | 'maintenance';
export type Priority = 'high' | 'moderate' | 'low';
export type Status = 'backlog' | 'in_progress' | 'review' | 'done';

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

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
  subtasks?: Subtask[];
  slaStartedAt?: string; // ISO — when the user opted in to an SLA timer
  slaDurationMinutes?: number; // total SLA window in minutes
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
  change: { label: 'Change Request', color: 'text-type-change', icon: 'Workflow' },
  feature: { label: 'New Feature', color: 'text-type-feature', icon: 'Sparkles' },
  maintenance: { label: 'Maintenance', color: 'text-type-maintenance', icon: 'Wrench' },
};

export const TYPE_ORDER: TaskType[] = ['incident', 'bug', 'change', 'feature', 'maintenance'];

export const PRIORITY_META: Record<Priority, { label: string; color: string }> = {
  high: { label: 'High Priority', color: 'text-priority-high' },
  moderate: { label: 'Moderate Priority', color: 'text-priority-moderate' },
  low: { label: 'Low Priority', color: 'text-priority-low' },
};

export const PRIORITY_ORDER: Priority[] = ['high', 'moderate', 'low'];

export const STATUS_META: Record<Status, { label: string }> = {
  backlog: { label: 'Backlog' },
  in_progress: { label: 'In Progress' },
  review: { label: 'In Review' },
  done: { label: 'Resolved' },
};
