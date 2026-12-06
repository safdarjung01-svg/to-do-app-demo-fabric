import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateTaskId } from './id';

describe('generateTaskId', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uses crypto.randomUUID when available', () => {
    const mockUuid = '123e4567-e89b-12d3-a456-426614174000';
    vi.stubGlobal('crypto', {
      randomUUID: vi.fn(() => mockUuid),
    });

    expect(generateTaskId()).toBe(mockUuid);
  });

  it('falls back to unique non-empty IDs when crypto.randomUUID is unavailable', () => {
    vi.stubGlobal('crypto', {});

    const firstId = generateTaskId();
    const secondId = generateTaskId();

    expect(firstId.length).toBeGreaterThan(0);
    expect(secondId.length).toBeGreaterThan(0);
    expect(firstId).not.toBe(secondId);
  });
});
