import type { TaskFilter } from '../types/task';

export interface FilterBarProps {
  filter: TaskFilter;
  activeCount: number;
  onFilterChange: (filter: TaskFilter) => void;
}

const FILTER_OPTIONS: ReadonlyArray<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export function FilterBar({
  filter,
  activeCount,
  onFilterChange,
}: FilterBarProps) {
  const remainingLabel =
    activeCount === 1 ? '1 active task remaining' : `${activeCount} active tasks remaining`;

  return (
    <div className="filter-bar">
      <p className="task-counter" aria-live="polite">
        {remainingLabel}
      </p>
      <div className="filter-group" role="group" aria-label="Filter tasks by status">
        {FILTER_OPTIONS.map((option) => {
          const isActive = filter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              className={`btn btn-filter${isActive ? ' is-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => onFilterChange(option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
