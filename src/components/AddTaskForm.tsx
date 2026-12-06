import { useState, type FormEvent, type RefObject } from 'react';

export interface AddTaskFormProps {
  onAddTask: (title: string) => boolean;
  inputRef?: RefObject<HTMLInputElement | null>;
}

export function AddTaskForm({ onAddTask, inputRef }: AddTaskFormProps) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const added = onAddTask(title);
    if (!added) {
      setError('Please enter a task title.');
      inputRef?.current?.focus();
      return;
    }

    setTitle('');
    setError(null);
  };

  return (
    <form className="add-task-form" onSubmit={handleSubmit} noValidate>
      <label className="add-task-label" htmlFor="new-task-input">
        Add a new task
      </label>
      <div className="add-task-row">
        <input
          ref={inputRef}
          id="new-task-input"
          className="text-input"
          type="text"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (error) {
              setError(null);
            }
          }}
          placeholder="What needs to be done?"
          autoComplete="off"
          aria-invalid={error !== null}
          aria-describedby={error ? 'new-task-error' : undefined}
        />
        <button className="btn btn-primary" type="submit">
          Add task
        </button>
      </div>
      {error ? (
        <p id="new-task-error" className="form-error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
