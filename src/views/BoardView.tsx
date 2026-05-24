import { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { LifeBuoy, Siren, Sparkles, Wrench, Workflow } from 'lucide-react';
import clsx from 'clsx';
import type { Status, Task } from '../lib/types';
import { STATUS_META, TYPE_META } from '../lib/types';
import { useStore } from '../store/useStore';

const COLUMNS: Status[] = ['backlog', 'in_progress', 'review', 'done'];
const TYPE_ICON = { bug: LifeBuoy, incident: Siren, change: Workflow, feature: Sparkles, maintenance: Wrench } as const;

function Card({ task }: { task: Task }) {
  const TypeIcon = TYPE_ICON[task.type];
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { task },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="bg-bg-elevated rounded-md border border-border-subtle p-2.5 cursor-grab active:cursor-grabbing hover:border-border transition-colors group"
    >
      <div className="flex items-center gap-1.5 mb-1.5">
        <TypeIcon
          size={11}
          className={clsx(
            task.type === 'bug' && 'text-type-bug',
            task.type === 'incident' && 'text-type-incident',
            task.type === 'change' && 'text-type-change',
            task.type === 'feature' && 'text-type-feature',
            task.type === 'maintenance' && 'text-type-maintenance'
          )}
        />
        <span className="text-[10px] uppercase tracking-wider text-text-muted">{TYPE_META[task.type].label}</span>
        <div className="flex-1" />
        <span
          className={clsx(
            'w-1.5 h-1.5 rounded-full',
            task.priority === 'high' && 'bg-priority-high',
            task.priority === 'moderate' && 'bg-priority-moderate',
            task.priority === 'low' && 'bg-priority-low'
          )}
        />
      </div>
      <div className="text-sm text-text-primary leading-snug">{task.title}</div>
      {task.tags.length > 0 && (
        <div className="flex gap-1 mt-2 flex-wrap">
          {task.tags.map((tag) => (
            <span key={tag} className="text-[10px] text-text-muted bg-bg-surface px-1.5 py-0.5 rounded">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function Column({ status, tasks }: { status: Status; tasks: Task[] }) {
  return (
    <div className="flex-1 min-w-[240px] bg-bg-surface/40 rounded-lg border border-border-subtle flex flex-col">
      <div className="px-3 py-2.5 flex items-center gap-2 border-b border-border-subtle">
        <span className="text-xs font-medium uppercase tracking-wider text-text-secondary">
          {STATUS_META[status].label}
        </span>
        <span className="text-[10px] text-text-muted">{tasks.length}</span>
      </div>
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="p-2 space-y-1.5 flex-1 min-h-[100px]">
          {tasks.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
            >
              <Card task={t} />
            </motion.div>
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

export function BoardView() {
  const tasks = useStore((s) => s.tasks);
  const view = useStore((s) => s.view);
  const setStatus = useStore((s) => s.setStatus);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (view.filterType !== 'all' && t.type !== view.filterType) return false;
      if (view.filterPriority !== 'all' && t.priority !== view.filterPriority) return false;
      if (view.search && !t.title.toLowerCase().includes(view.search.toLowerCase())) return false;
      return true;
    });
  }, [tasks, view]);

  const byStatus = useMemo(() => {
    const m: Record<Status, Task[]> = { backlog: [], in_progress: [], review: [], done: [] };
    for (const t of filtered) m[t.status].push(t);
    return m;
  }, [filtered]);

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null;

  const onDragStart = (e: DragStartEvent) => setActiveId(e.active.id as string);
  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const overId = e.over?.id as string | undefined;
    if (!overId) return;
    const active = tasks.find((t) => t.id === e.active.id);
    if (!active) return;

    let targetStatus: Status | undefined;
    if (COLUMNS.includes(overId as Status)) {
      targetStatus = overId as Status;
    } else {
      const overTask = tasks.find((t) => t.id === overId);
      targetStatus = overTask?.status;
    }
    if (targetStatus && targetStatus !== active.status) {
      setStatus(active.id, targetStatus);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <div className="flex gap-3 min-h-[60vh]">
        {COLUMNS.map((status) => (
          <Column key={status} status={status} tasks={byStatus[status]} />
        ))}
      </div>
      <DragOverlay>{activeTask && <Card task={activeTask} />}</DragOverlay>
    </DndContext>
  );
}
