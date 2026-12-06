import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Task } from '../types/task';
import {
  LocalStorageTaskStorage,
  TASKS_STORAGE_KEY,
} from './localStorageTaskStorage';

describe('LocalStorageTaskStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('returns an empty array when storage is empty', () => {
    const storage = new LocalStorageTaskStorage();
    expect(storage.load()).toEqual([]);
  });

  it('round-trips valid tasks through save and load under the versioned key', () => {
    const storage = new LocalStorageTaskStorage();
    const tasks: Task[] = [
      {
        id: 'task-1',
        title: 'Write unit tests',
        completed: false,
        createdAt: '2026-01-10T12:00:00.000Z',
      },
      {
        id: 'task-2',
        title: 'Ship MVP',
        completed: true,
        createdAt: '2026-01-10T12:05:00.000Z',
      },
    ];

    storage.save(tasks);

    expect(window.localStorage.getItem(TASKS_STORAGE_KEY)).not.toBeNull();
    expect(storage.load()).toEqual(tasks);
  });

  it('recovers cleanly from corrupted JSON', () => {
    window.localStorage.setItem(TASKS_STORAGE_KEY, '{not valid json');
    const storage = new LocalStorageTaskStorage();

    expect(storage.load()).toEqual([]);
  });

  it('recovers cleanly from non-array JSON payloads', () => {
    const storage = new LocalStorageTaskStorage();

    for (const payload of ['{}', 'null', '42', '"hello"', 'true']) {
      window.localStorage.setItem(TASKS_STORAGE_KEY, payload);
      expect(storage.load()).toEqual([]);
    }
  });

  it('filters out malformed task entries while preserving valid tasks', () => {
    const validTask: Task = {
      id: 'valid-1',
      title: 'Keep me',
      completed: false,
      createdAt: '2026-01-10T12:00:00.000Z',
    };

    const mixedPayload = [
      validTask,
      null,
      'string-entry',
      { id: '', title: 'Empty ID', completed: false, createdAt: '2026-01-10T12:00:00.000Z' },
      { id: 'bad-title', title: '   ', completed: false, createdAt: '2026-01-10T12:00:00.000Z' },
      { id: 'bad-completed', title: 'Wrong type', completed: 'no', createdAt: '2026-01-10T12:00:00.000Z' },
      { id: 'bad-date', title: 'Bad date', completed: false, createdAt: 'not-a-timestamp' },
      { id: 'missing-fields', title: 'Incomplete' },
    ];

    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(mixedPayload));
    const storage = new LocalStorageTaskStorage();

    expect(storage.load()).toEqual([validTask]);
  });

  it('does not throw when localStorage.getItem throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    const storage = new LocalStorageTaskStorage();
    expect(() => storage.load()).not.toThrow();
    expect(storage.load()).toEqual([]);
  });

  it('does not throw when localStorage.setItem throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    const storage = new LocalStorageTaskStorage();
    const tasks: Task[] = [
      {
        id: 'task-1',
        title: 'Handle quota error',
        completed: false,
        createdAt: '2026-01-10T12:00:00.000Z',
      },
    ];

    expect(() => storage.save(tasks)).not.toThrow();
  });
});
