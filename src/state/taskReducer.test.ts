import { describe, expect, it } from 'vitest';
import type { Task } from '../types/task';
import {
  addTask,
  countActiveTasks,
  deleteTask,
  editTask,
  filterTasks,
  taskReducer,
  toggleTask,
  type TaskState,
} from './taskReducer';

const sampleTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Buy groceries',
    completed: false,
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'task-2',
    title: 'Walk the dog',
    completed: true,
    createdAt: '2026-01-10T10:00:00.000Z',
  },
];

describe('task state transitions', () => {
  it('adds a valid task with trimmed title, completed=false, id, and ISO-8601 createdAt', () => {
    const result = addTask([], '   Prepare demo   ');

    expect(result).toHaveLength(1);
    const created = result[0];
    expect(created.title).toBe('Prepare demo');
    expect(created.completed).toBe(false);
    expect(typeof created.id).toBe('string');
    expect(created.id.length).toBeGreaterThan(0);
    expect(Number.isNaN(Date.parse(created.createdAt))).toBe(false);
    expect(new Date(created.createdAt).toISOString()).toBe(created.createdAt);
  });

  it('rejects blank and whitespace-only titles on add', () => {
    expect(addTask(sampleTasks, '')).toEqual(sampleTasks);
    expect(addTask(sampleTasks, '   \t\n  ')).toEqual(sampleTasks);
  });

  it('edits only the targeted task title and trims whitespace', () => {
    const result = editTask(sampleTasks, 'task-1', '  Buy organic groceries  ');

    expect(result).toEqual([
      {
        ...sampleTasks[0],
        title: 'Buy organic groceries',
      },
      sampleTasks[1],
    ]);
  });

  it('rejects blank and whitespace-only titles on edit without corrupting or deleting the task', () => {
    expect(editTask(sampleTasks, 'task-1', '')).toEqual(sampleTasks);
    expect(editTask(sampleTasks, 'task-1', '   ')).toEqual(sampleTasks);
  });

  it('toggles completed without altering other fields', () => {
    const toggledOnce = toggleTask(sampleTasks, 'task-1');
    expect(toggledOnce[0]).toEqual({
      ...sampleTasks[0],
      completed: true,
    });
    expect(toggledOnce[1]).toEqual(sampleTasks[1]);

    const toggledTwice = toggleTask(toggledOnce, 'task-1');
    expect(toggledTwice[0]).toEqual(sampleTasks[0]);
  });

  it('deletes only the targeted task', () => {
    const result = deleteTask(sampleTasks, 'task-1');
    expect(result).toEqual([sampleTasks[1]]);
  });

  it('filters accurately for all, active, and completed views', () => {
    expect(filterTasks(sampleTasks, 'all')).toEqual(sampleTasks);
    expect(filterTasks(sampleTasks, 'active')).toEqual([sampleTasks[0]]);
    expect(filterTasks(sampleTasks, 'completed')).toEqual([sampleTasks[1]]);
    expect(countActiveTasks(sampleTasks)).toBe(1);
  });
});

describe('taskReducer', () => {
  const initialState: TaskState = {
    tasks: sampleTasks,
    filter: 'all',
  };

  it('handles ADD_TASK, EDIT_TASK, TOGGLE_TASK, DELETE_TASK, and SET_FILTER', () => {
    const added = taskReducer(initialState, {
      type: 'ADD_TASK',
      title: '  Read docs  ',
      id: 'task-3',
      createdAt: '2026-01-10T11:00:00.000Z',
    });
    expect(added.tasks).toHaveLength(3);
    expect(added.tasks[2]).toEqual({
      id: 'task-3',
      title: 'Read docs',
      completed: false,
      createdAt: '2026-01-10T11:00:00.000Z',
    });

    const edited = taskReducer(added, {
      type: 'EDIT_TASK',
      id: 'task-3',
      title: '  Read Vite docs  ',
    });
    expect(edited.tasks[2].title).toBe('Read Vite docs');

    const toggled = taskReducer(edited, {
      type: 'TOGGLE_TASK',
      id: 'task-3',
    });
    expect(toggled.tasks[2].completed).toBe(true);

    const filtered = taskReducer(toggled, {
      type: 'SET_FILTER',
      filter: 'completed',
    });
    expect(filtered.filter).toBe('completed');

    const deleted = taskReducer(filtered, {
      type: 'DELETE_TASK',
      id: 'task-3',
    });
    expect(deleted.tasks).toHaveLength(2);
  });

  it('returns the same state reference for invalid blank add or edit actions', () => {
    expect(
      taskReducer(initialState, { type: 'ADD_TASK', title: '   ' }),
    ).toBe(initialState);

    expect(
      taskReducer(initialState, {
        type: 'EDIT_TASK',
        id: 'task-1',
        title: '   ',
      }),
    ).toBe(initialState);
  });
});
