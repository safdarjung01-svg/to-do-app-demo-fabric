import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import type { TaskStorage } from '../storage/taskStorage';
import {
  countActiveTasks,
  filterTasks,
  normalizeTaskTitle,
  taskReducer,
  type TaskState,
} from '../state/taskReducer';
import type { Task, TaskFilter } from '../types/task';

export interface UseTasksResult {
  tasks: Task[];
  visibleTasks: Task[];
  filter: TaskFilter;
  activeCount: number;
  totalCount: number;
  addTask: (title: string) => boolean;
  editTask: (id: string, title: string) => boolean;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  setFilter: (filter: TaskFilter) => void;
}

function createInitialState(storage: TaskStorage): TaskState {
  return {
    tasks: storage.load(),
    filter: 'all',
  };
}

export function useTasks(storage: TaskStorage): UseTasksResult {
  const [state, dispatch] = useReducer(taskReducer, storage, createInitialState);
  const lastSavedTasksRef = useRef<Task[]>(state.tasks);

  useEffect(() => {
    if (lastSavedTasksRef.current === state.tasks) {
      return;
    }
    lastSavedTasksRef.current = state.tasks;
    storage.save(state.tasks);
  }, [storage, state.tasks]);

  const handleAddTask = useCallback((title: string): boolean => {
    if (!normalizeTaskTitle(title)) {
      return false;
    }
    dispatch({ type: 'ADD_TASK', title });
    return true;
  }, []);

  const handleEditTask = useCallback((id: string, title: string): boolean => {
    if (!normalizeTaskTitle(title)) {
      return false;
    }
    dispatch({ type: 'EDIT_TASK', id, title });
    return true;
  }, []);

  const handleToggleTask = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_TASK', id });
  }, []);

  const handleDeleteTask = useCallback((id: string) => {
    dispatch({ type: 'DELETE_TASK', id });
  }, []);

  const handleSetFilter = useCallback((filter: TaskFilter) => {
    dispatch({ type: 'SET_FILTER', filter });
  }, []);

  const visibleTasks = useMemo(
    () => filterTasks(state.tasks, state.filter),
    [state.tasks, state.filter],
  );

  const activeCount = useMemo(
    () => countActiveTasks(state.tasks),
    [state.tasks],
  );

  return {
    tasks: state.tasks,
    visibleTasks,
    filter: state.filter,
    activeCount,
    totalCount: state.tasks.length,
    addTask: handleAddTask,
    editTask: handleEditTask,
    toggleTask: handleToggleTask,
    deleteTask: handleDeleteTask,
    setFilter: handleSetFilter,
  };
}
