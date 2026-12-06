import { useCallback, useEffect, useRef } from 'react';
import type { Task, TaskFilter } from '../types/task';
import { TaskItem } from './TaskItem';

export interface TaskListProps {
  tasks: readonly Task[];
  totalCount: number;
  filter: TaskFilter;
  onToggleTask: (id: string) => void;
  onEditTask: (id: string, title: string) => boolean;
  onDeleteTask: (id: string) => void;
  onListEmptyFocus?: () => void;
}

function getEmptyMessage(totalCount: number, filter: TaskFilter): string {
  if (totalCount === 0) {
    return 'No tasks yet. Add your first task above to get started.';
  }

  switch (filter) {
    case 'active':
      return 'No active tasks remaining. Nice work!';
    case 'completed':
      return 'No completed tasks yet. Check off a task to see it here.';
    case 'all':
      return 'No tasks to display.';
  }
}

export function TaskList({
  tasks,
  totalCount,
  filter,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onListEmptyFocus,
}: TaskListProps) {
  const checkboxRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const pendingFocusTargetRef = useRef<string | 'EMPTY' | null>(null);

  const registerCheckboxRef = useCallback(
    (id: string, node: HTMLInputElement | null) => {
      if (node) {
        checkboxRefs.current.set(id, node);
      } else {
        checkboxRefs.current.delete(id);
      }
    },
    [],
  );

  const handleDeleteTask = useCallback(
    (id: string) => {
      const index = tasks.findIndex((task) => task.id === id);
      if (index !== -1) {
        if (tasks.length <= 1) {
          pendingFocusTargetRef.current = 'EMPTY';
        } else if (index < tasks.length - 1) {
          pendingFocusTargetRef.current = tasks[index + 1].id;
        } else {
          pendingFocusTargetRef.current = tasks[index - 1].id;
        }
      }
      onDeleteTask(id);
    },
    [tasks, onDeleteTask],
  );

  useEffect(() => {
    const target = pendingFocusTargetRef.current;
    if (target === null) {
      return;
    }

    if (target === 'EMPTY') {
      if (tasks.length === 0) {
        pendingFocusTargetRef.current = null;
        onListEmptyFocus?.();
      }
      return;
    }

    if (tasks.some((task) => task.id === target)) {
      pendingFocusTargetRef.current = null;
      checkboxRefs.current.get(target)?.focus();
    }
  }, [tasks, onListEmptyFocus]);

  if (tasks.length === 0) {
    return (
      <div className="empty-state" role="status">
        <p>{getEmptyMessage(totalCount, filter)}</p>
      </div>
    );
  }

  return (
    <ul className="task-list" aria-label="Tasks">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggleTask}
          onEdit={onEditTask}
          onDelete={handleDeleteTask}
          registerCheckboxRef={registerCheckboxRef}
        />
      ))}
    </ul>
  );
}
