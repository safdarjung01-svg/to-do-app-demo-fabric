import { useCallback, useRef } from 'react';
import { AddTaskForm } from './components/AddTaskForm';
import { FilterBar } from './components/FilterBar';
import { TaskList } from './components/TaskList';
import { useTasks } from './hooks/useTasks';
import { LocalStorageTaskStorage } from './storage/localStorageTaskStorage';
import type { TaskStorage } from './storage/taskStorage';

const defaultTaskStorage: TaskStorage = new LocalStorageTaskStorage();

export interface AppProps {
  storage?: TaskStorage;
}

export function App({ storage = defaultTaskStorage }: AppProps) {
  const addInputRef = useRef<HTMLInputElement | null>(null);
  const {
    visibleTasks,
    filter,
    activeCount,
    totalCount,
    addTask,
    editTask,
    toggleTask,
    deleteTask,
    setFilter,
  } = useTasks(storage);

  const handleFocusAddInput = useCallback(() => {
    addInputRef.current?.focus();
  }, []);

  return (
    <main className="app-shell">
      <section className="todo-card" aria-labelledby="app-heading">
        <header className="app-header">
          <h1 id="app-heading" className="app-title">
            To-Do List
          </h1>
          <p className="app-subtitle">
            Organize your tasks simply and stay focused.
          </p>
        </header>

        <AddTaskForm onAddTask={addTask} inputRef={addInputRef} />

        <FilterBar
          filter={filter}
          activeCount={activeCount}
          onFilterChange={setFilter}
        />

        <TaskList
          tasks={visibleTasks}
          totalCount={totalCount}
          filter={filter}
          onToggleTask={toggleTask}
          onEditTask={editTask}
          onDeleteTask={deleteTask}
          onListEmptyFocus={handleFocusAddInput}
        />
      </section>
    </main>
  );
}

export default App;
