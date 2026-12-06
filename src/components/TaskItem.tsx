import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { normalizeTaskTitle } from '../state/taskReducer';
import type { Task } from '../types/task';

export interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (id: string, title: string) => boolean;
  onDelete: (id: string) => void;
  registerCheckboxRef?: (id: string, node: HTMLInputElement | null) => void;
}

export function TaskItem({
  task,
  onToggle,
  onEdit,
  onDelete,
  registerCheckboxRef,
}: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);

  const editInputRef = useRef<HTMLInputElement | null>(null);
  const editButtonRef = useRef<HTMLButtonElement | null>(null);
  const shouldRestoreFocusRef = useRef(false);

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    } else if (shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false;
      editButtonRef.current?.focus();
    }
  }, [isEditing]);

  const checkboxId = `task-checkbox-${task.id}`;
  const editInputId = `task-edit-input-${task.id}`;

  const handleStartEdit = () => {
    setDraftTitle(task.title);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraftTitle(task.title);
    shouldRestoreFocusRef.current = true;
    setIsEditing(false);
  };

  const handleCommitEdit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalized = normalizeTaskTitle(draftTitle);
    if (normalized) {
      onEdit(task.id, normalized);
      setDraftTitle(normalized);
    } else {
      setDraftTitle(task.title);
    }

    shouldRestoreFocusRef.current = true;
    setIsEditing(false);
  };

  const handleEditKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      handleCancelEdit();
    }
  };

  if (isEditing) {
    return (
      <li className="task-item task-item-editing">
        <form
          className="edit-task-form"
          onSubmit={handleCommitEdit}
          onKeyDown={handleEditKeyDown}
        >
          <label className="sr-only" htmlFor={editInputId}>
            {`Edit task "${task.title}"`}
          </label>
          <input
            ref={editInputRef}
            id={editInputId}
            className="text-input edit-task-input"
            type="text"
            value={draftTitle}
            onChange={(event) => setDraftTitle(event.target.value)}
            autoComplete="off"
          />
          <div className="task-actions">
            <button
              className="btn btn-primary btn-sm"
              type="submit"
              aria-label={`Save changes to "${task.title}"`}
            >
              Save
            </button>
            <button
              className="btn btn-secondary btn-sm"
              type="button"
              onClick={handleCancelEdit}
              aria-label={`Cancel editing "${task.title}"`}
            >
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`task-item${task.completed ? ' is-completed' : ''}`}>
      <div className="task-main">
        <input
          ref={(node) => registerCheckboxRef?.(task.id, node)}
          id={checkboxId}
          className="task-checkbox"
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          aria-label={`Mark "${task.title}" as ${task.completed ? 'active' : 'completed'}`}
        />
        <label className="task-title" htmlFor={checkboxId}>
          {task.title}
        </label>
      </div>
      <div className="task-actions">
        <button
          ref={editButtonRef}
          className="btn btn-secondary btn-sm"
          type="button"
          onClick={handleStartEdit}
          aria-label={`Edit "${task.title}"`}
        >
          Edit
        </button>
        <button
          className="btn btn-danger btn-sm"
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete "${task.title}"`}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
