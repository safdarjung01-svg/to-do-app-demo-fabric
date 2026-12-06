import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { TASKS_STORAGE_KEY } from './storage/localStorageTaskStorage';

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('adds tasks via Enter key and via submit button, clearing the input each time', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText(/add a new task/i);
    const submitButton = screen.getByRole('button', { name: /add task/i });

    await user.type(input, '  Buy milk  {Enter}');
    expect(input).toHaveValue('');
    expect(screen.getByText('Buy milk')).toBeInTheDocument();

    await user.type(input, 'Write README');
    await user.click(submitButton);
    expect(input).toHaveValue('');
    expect(screen.getByText('Write README')).toBeInTheDocument();

    expect(screen.getByText('2 active tasks remaining')).toBeInTheDocument();
  });

  it('rejects empty and whitespace-only submissions without adding a task', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText(/add a new task/i);
    await user.type(input, '   {Enter}');

    expect(screen.getByRole('alert')).toHaveTextContent(
      /please enter a task title/i,
    );
    expect(screen.queryByRole('list', { name: /tasks/i })).not.toBeInTheDocument();
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
  });

  it('toggles task completion and updates checkbox state and active counter', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText(/add a new task/i);
    await user.type(input, 'Task one{Enter}');
    await user.type(input, 'Task two{Enter}');

    expect(screen.getByText('2 active tasks remaining')).toBeInTheDocument();

    const firstCheckbox = screen.getByRole('checkbox', { name: /task one/i });
    expect(firstCheckbox).not.toBeChecked();

    await user.click(firstCheckbox);
    expect(firstCheckbox).toBeChecked();
    expect(screen.getByText('1 active task remaining')).toBeInTheDocument();

    await user.click(firstCheckbox);
    expect(firstCheckbox).not.toBeChecked();
    expect(screen.getByText('2 active tasks remaining')).toBeInTheDocument();
  });

  it('supports inline editing with focus management, Enter to save, Escape to cancel, and blank revert', async () => {
    const user = userEvent.setup();
    render(<App />);

    const addInput = screen.getByLabelText(/add a new task/i);
    await user.type(addInput, 'Draft spec{Enter}');

    const editButton = screen.getByRole('button', {
      name: /edit "draft spec"/i,
    });
    await user.click(editButton);

    const editInput = screen.getByLabelText(/edit task "draft spec"/i);
    expect(editInput).toHaveFocus();
    expect(editInput).toHaveValue('Draft spec');

    // Escape cancels without saving and restores focus to Edit button
    await user.clear(editInput);
    await user.type(editInput, 'Temporary title{Escape}');
    expect(screen.getByText('Draft spec')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /edit "draft spec"/i }),
    ).toHaveFocus();

    // Submitting whitespace reverts without corrupting or deleting the task
    await user.click(screen.getByRole('button', { name: /edit "draft spec"/i }));
    const blankEditInput = screen.getByLabelText(/edit task "draft spec"/i);
    await user.clear(blankEditInput);
    await user.type(blankEditInput, '   {Enter}');
    expect(screen.getByText('Draft spec')).toBeInTheDocument();

    // Enter saves trimmed changes and restores focus to Edit button
    await user.click(screen.getByRole('button', { name: /edit "draft spec"/i }));
    const activeEditInput = screen.getByLabelText(/edit task "draft spec"/i);
    await user.clear(activeEditInput);
    await user.type(activeEditInput, '  Finalize spec  {Enter}');

    expect(screen.getByText('Finalize spec')).toBeInTheDocument();
    expect(screen.queryByText('Draft spec')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /edit "finalize spec"/i }),
    ).toHaveFocus();
  });

  it('deletes a task from the DOM and manages focus sensibly', async () => {
    const user = userEvent.setup();
    render(<App />);

    const addInput = screen.getByLabelText(/add a new task/i);
    await user.type(addInput, 'First task{Enter}');
    await user.type(addInput, 'Second task{Enter}');

    await user.click(
      screen.getByRole('button', { name: /delete "first task"/i }),
    );

    expect(screen.queryByText('First task')).not.toBeInTheDocument();
    expect(screen.getByText('Second task')).toBeInTheDocument();
    expect(
      screen.getByRole('checkbox', { name: /second task/i }),
    ).toHaveFocus();

    await user.click(
      screen.getByRole('button', { name: /delete "second task"/i }),
    );
    expect(screen.queryByText('Second task')).not.toBeInTheDocument();
    expect(addInput).toHaveFocus();
  });

  it('filters between All, Active, and Completed views and shows appropriate empty states', async () => {
    const user = userEvent.setup();
    render(<App />);

    const allFilter = screen.getByRole('button', { name: /^all$/i });
    const activeFilter = screen.getByRole('button', { name: /^active$/i });
    const completedFilter = screen.getByRole('button', {
      name: /^completed$/i,
    });

    expect(allFilter).toHaveAttribute('aria-pressed', 'true');
    expect(activeFilter).toHaveAttribute('aria-pressed', 'false');
    expect(completedFilter).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();

    const addInput = screen.getByLabelText(/add a new task/i);
    await user.type(addInput, 'Open task{Enter}');
    await user.type(addInput, 'Done task{Enter}');

    // Before completing any task, Completed filter shows its empty state
    await user.click(completedFilter);
    expect(completedFilter).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/no completed tasks yet/i)).toBeInTheDocument();

    // Return to All and complete one task
    await user.click(allFilter);
    await user.click(screen.getByRole('checkbox', { name: /done task/i }));

    await user.click(activeFilter);
    expect(activeFilter).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Open task')).toBeInTheDocument();
    expect(screen.queryByText('Done task')).not.toBeInTheDocument();

    await user.click(completedFilter);
    expect(screen.getByText('Done task')).toBeInTheDocument();
    expect(screen.queryByText('Open task')).not.toBeInTheDocument();

    // Completing all tasks shows the Active empty state
    await user.click(allFilter);
    await user.click(screen.getByRole('checkbox', { name: /open task/i }));
    await user.click(activeFilter);
    expect(screen.getByText(/no active tasks remaining/i)).toBeInTheDocument();
  });

  it('persists tasks across unmount and remount using localStorage', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    const addInput = screen.getByLabelText(/add a new task/i);
    await user.type(addInput, 'Persisted task{Enter}');
    await user.click(
      screen.getByRole('checkbox', { name: /persisted task/i }),
    );

    expect(window.localStorage.getItem(TASKS_STORAGE_KEY)).toContain(
      'Persisted task',
    );

    unmount();

    render(<App />);
    expect(screen.getByText('Persisted task')).toBeInTheDocument();
    expect(
      screen.getByRole('checkbox', { name: /persisted task/i }),
    ).toBeChecked();
  });

  it('exposes semantic structure and accessible roles/names for form and per-task controls', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: /to-do list/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: /filter tasks by status/i }),
    ).toBeInTheDocument();

    const addInput = screen.getByRole('textbox', { name: /add a new task/i });
    await user.type(addInput, 'Accessible task{Enter}');

    const list = screen.getByRole('list', { name: /tasks/i });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(1);

    const item = items[0];
    expect(
      within(item).getByRole('checkbox', {
        name: 'Mark "Accessible task" as completed',
      }),
    ).toBeInTheDocument();
    expect(
      within(item).getByRole('button', { name: 'Edit "Accessible task"' }),
    ).toBeInTheDocument();
    expect(
      within(item).getByRole('button', { name: 'Delete "Accessible task"' }),
    ).toBeInTheDocument();
  });
});
