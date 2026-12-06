import type { Task } from '../types/task';

/**
 * Persistence boundary for task records.
 *
 * UI components and state hooks depend only on this contract so that a
 * backend API or alternative storage engine can replace localStorage later
 * without changing UI code.
 */
export interface TaskStorage {
  load(): Task[];
  save(tasks: Task[]): void;
}
