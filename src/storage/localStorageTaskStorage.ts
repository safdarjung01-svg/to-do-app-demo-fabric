import type { Task } from '../types/task';
import type { TaskStorage } from './taskStorage';

export const TASKS_STORAGE_KEY = 'todo-mvp:tasks:v1';

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function isValidTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.title === 'string' &&
    candidate.title.trim().length > 0 &&
    typeof candidate.completed === 'boolean' &&
    typeof candidate.createdAt === 'string' &&
    candidate.createdAt.trim().length > 0 &&
    !Number.isNaN(Date.parse(candidate.createdAt))
  );
}

export class LocalStorageTaskStorage implements TaskStorage {
  private readonly storageKey: string;
  private readonly storageOverride?: StorageLike;

  constructor(
    storageKey: string = TASKS_STORAGE_KEY,
    storageOverride?: StorageLike,
  ) {
    this.storageKey = storageKey;
    this.storageOverride = storageOverride;
  }

  private getStorage(): StorageLike | null {
    if (this.storageOverride) {
      return this.storageOverride;
    }

    try {
      if (typeof window === 'undefined') {
        return null;
      }
      return window.localStorage;
    } catch {
      return null;
    }
  }

  load(): Task[] {
    try {
      const storage = this.getStorage();
      if (!storage) {
        return [];
      }

      const raw = storage.getItem(this.storageKey);
      if (!raw) {
        return [];
      }

      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.filter(isValidTask).map((task) => ({
        id: task.id,
        title: task.title.trim(),
        completed: task.completed,
        createdAt: task.createdAt,
      }));
    } catch {
      return [];
    }
  }

  save(tasks: Task[]): void {
    try {
      const storage = this.getStorage();
      if (!storage) {
        return;
      }

      storage.setItem(this.storageKey, JSON.stringify(tasks));
    } catch {
      // Swallow quota/privacy storage errors so the application remains usable.
    }
  }
}
