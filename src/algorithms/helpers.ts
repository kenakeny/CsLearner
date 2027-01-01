import { ArrayVisual, ItemState } from '../core/types';

export function parseNumberArray(raw: string, minLen = 2, maxLen = 12): { values?: number[]; error?: string } {
  const parts = raw
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length < minLen || parts.length > maxLen) {
    return { error: `Please enter between ${minLen} and ${maxLen} numbers separated by commas.` };
  }
  const values = parts.map(Number);
  if (values.some((n) => Number.isNaN(n))) {
    return { error: 'All elements must be valid numbers (e.g. 5, 3, 8, 1).' };
  }
  return { values };
}

export function makeArrayVisual(
  arr: number[],
  states: Record<number, ItemState> = {},
  pointers: Record<number, string> = {},
  note?: string
): ArrayVisual {
  return {
    kind: 'array',
    items: arr.map((value, idx) => ({
      id: `idx-${idx}`,
      value,
      state: states[idx] ?? 'default',
    })),
    pointers,
    note,
  };
}
