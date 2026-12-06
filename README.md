# To-Do App MVP

A lightweight, single-user, browser-based to-do application built with TypeScript, Vite, and React.

## Features

- Add, inline-edit, complete/uncomplete, and delete tasks
- Filter tasks by **All**, **Active**, and **Completed** status with a live count of remaining active tasks
- Whitespace trimming and blank-input validation on add and edit
- Keyboard-accessible controls, semantic HTML, explicit accessible names, and focus management
- Automatic persistence in `window.localStorage` under a versioned key (`todo-mvp:tasks:v1`) with resilient error handling

## Prerequisites

- Node.js 18+ (Node 20+ or 22+ recommended)
- npm 9+

## Installation

```bash
npm install
```

## Available Scripts

- **Start the development server:**
  ```bash
  npm run dev
  ```
- **Build for production** (runs typecheck followed by Vite build):
  ```bash
  npm run build
  ```
- **Preview the production build locally:**
  ```bash
  npm run preview
  ```
- **Run ESLint:**
  ```bash
  npm run lint
  ```
- **Run TypeScript typechecking:**
  ```bash
  npm run typecheck
  ```
- **Run unit and component tests:**
  ```bash
  npm test
  ```
- **Run tests in watch mode:**
  ```bash
  npm run test:watch
  ```

## Persistence Boundary (`TaskStorage`)

Persistence is isolated behind the `TaskStorage` interface in `src/storage/taskStorage.ts`:

```ts
export interface TaskStorage {
  load(): Task[];
  save(tasks: Task[]): void;
}
```

By default, `App` uses `LocalStorageTaskStorage` (`src/storage/localStorageTaskStorage.ts`), which stores task records in `window.localStorage` under `todo-mvp:tasks:v1` and safely recovers from missing, malformed, or inaccessible storage. To swap in a backend API or another persistence layer later, implement `TaskStorage` (or evolve it to an async adapter inside `useTasks`) and pass it via `<App storage={customStorage} />` without rewriting UI components.
