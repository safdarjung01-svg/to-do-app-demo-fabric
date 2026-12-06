import type { Task, TaskFilter } from '../types/task';
import { generateTaskId } from '../utils/id';

export interface TaskState {
  tasks: Task[];
  filter: TaskFilter;
}

export type TaskAction =
  | { type: 'ADD_TASK'; title: string; id?: string; createdAt?: string }
  | { type: 'EDIT_TASK'; id: string; title: string }
  | { type: 'TOGGLE_TASK'; id: string }
  | { type: 'DELETE_TASK'; id: string }
  | { type: 'SET_FILTER'; filter: TaskFilter };

export function normalizeTaskTitle(rawTitle: string): string | null {
  const trimmed = rawTitle.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function addTask(
  tasks: readonly Task[],
  rawTitle: string,
  options?: { id?: string; createdAt?: string },
): Task[] {
  const title = normalizeTaskTitle(rawTitle);
  if (!title) {
    return [...tasks];
  }

  const newTask: Task = {
    id: options?.id ?? generateTaskId(),
    title,
    completed: false,
    createdAt: options?.createdAt ?? new Date().toISOString(),
  };

  return [...tasks, newTask];
}

export function editTask(
  tasks: readonly Task[],
  id: string,
  rawTitle: string,
): Task[] {
  const title = normalizeTaskTitle(rawTitle);
  if (!title) {
    return [...tasks];
  }

  return tasks.map((task) =>
    task.id === id ? { ...task, title } : task,
  );
}

export function toggleTask(tasks: readonly Task[], id: string): Task[] {
  return tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task,
  );
}

export function deleteTask(tasks: readonly Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}

export function filterTasks(
  tasks: readonly Task[],
  filter: TaskFilter,
): Task[] {
  switch (filter) {
    case 'active':
      return tasks.filter((task) => !task.completed);
    case 'completed':
      return tasks.filter((task) => task.completed);
    case 'all':
      return [...tasks];
  }
}

export function countActiveTasks(tasks: readonly Task[]): number {
  return tasks.reduce((count, task) => count + (task.completed ? 0 : 1), 0);
}

export function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'ADD_TASK': {
      const title = normalizeTaskTitle(action.title);
      if (!title) {
        return state;
      }
      return {
        ...state,
        tasks: addTask(state.tasks, title, {
          id: action.id,
          createdAt: action.createdAt,
        }),
      };
    }
    case 'EDIT_TASK': {
      const title = normalizeTaskTitle(action.title);
      if (!title) {
        return state;
      }
      const target = state.tasks.find((task) => task.id === action.id);
      if (!target || target.title === title) {
        return state;
      }
      return {
        ...state,
        tasks: editTask(state.tasks, action.id, title),
      };
    }
    case 'TOGGLE_TASK': {
      const exists = state.tasks.some((task) => task.id === action.id);
      if (!exists) {
        return state;
      }
      return {
        ...state,
        tasks: toggleTask(state.tasks, action.id),
      };
    }
    case 'DELETE_TASK': {
      const nextTasks = deleteTask(state.tasks, action.id);
      if (nextTasks.length === state.tasks.length) {
        return state;
      }
      return {
        ...state,
        tasks: nextTasks,
      };
    }
    case 'SET_FILTER':
      return state.filter === action.filter
        ? state
        : { ...state, filter: action.filter };
  }
}
