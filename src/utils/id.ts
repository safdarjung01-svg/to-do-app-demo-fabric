let fallbackCounter = 0;

export function generateTaskId(): string {
  if (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return globalThis.crypto.randomUUID();
  }

  fallbackCounter += 1;
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `task-${timestamp}-${fallbackCounter.toString(36)}-${randomPart}`;
}
