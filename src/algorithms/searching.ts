import { AlgorithmModule, AlgorithmStep, ItemState } from '../core/types';
import { makeArrayVisual, parseNumberArray } from './helpers';

function parseSearchInput(raw: string): { arr?: number[]; target?: number; error?: string } {
  const parts = raw.split('|');
  if (parts.length !== 2) {
    return { error: 'Use format: numbers | target (e.g. 2, 5, 8, 12, 16 | 12)' };
  }
  const parsed = parseNumberArray(parts[0], 2, 12);
  if (parsed.error || !parsed.values) return { error: parsed.error };
  const target = Number(parts[1].trim());
  if (Number.isNaN(target)) return { error: 'Target after "|" must be a valid number.' };
  return { arr: parsed.values, target };
}

export const linearSearch: AlgorithmModule = {
  id: 'linear-search',
  name: 'Linear Search',
  category: 'core-linear',
  visualizerType: 'array',
  summary: 'Scans each element from left to right until the target value is found or the array ends.',
  inputPlaceholder: '4, 9, 2, 7, 5, 1 | 7',
  inputHelp: 'Format: array | target (e.g. 4, 9, 2, 7, 5, 1 | 7)',
  presets: [
    { label: 'Target Found', input: '4, 9, 2, 7, 5, 1 | 7' },
    { label: 'Best Case (First)', input: '7, 9, 2, 4, 5 | 7' },
    { label: 'Not Found (Worst)', input: '4, 9, 2, 7, 5 | 99' },
  ],
  pseudocode: [
    'for i = 0 to n - 1:',
    '  if arr[i] == target:',
    '    return i',
    'return -1',
  ],
  complexity: {
    timeBest: 'O(1)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(1)',
    explanation: 'Linear Search works on unsorted data with O(1) space, checking up to n elements in the worst case.',
  },
  interviewPrep: {
    pattern: 'Baseline Brute Force Scan',
    gotcha: 'Always state the O(n) linear scan baseline first in interviews, then ask if sorting or a HashMap can optimize repeated lookups to O(log n) or O(1).',
    classicProblems: ['Two Sum (HashMap optimization)', 'Find First and Last Position'],
  },
  generateSteps(rawInput) {
    const { arr, target, error } = parseSearchInput(rawInput);
    if (error || !arr || target === undefined) return { steps: [], error };
    const inputStr = `arr=[${arr.join(', ')}], target=${target}`;
    const steps: AlgorithmStep[] = [];

    for (let i = 0; i < arr.length; i++) {
      const states: Record<number, ItemState> = {};
      for (let k = 0; k < i; k++) states[k] = 'dimmed';
      states[i] = arr[i] === target ? 'found' : 'comparing';

      const isMatch = arr[i] === target;
      steps.push({
        visual: makeArrayVisual(arr, states, { [i]: 'i' }, `Searching for target = ${target}`),
        codeLine: isMatch ? 2 : 1,
        variables: { i, 'arr[i]': arr[i], target },
        ioTrace: {
          input: inputStr,
          currentOutput: isMatch ? `Found at index ${i}` : 'Searching...',
          log: `Check arr[${i}] = ${arr[i]} ${isMatch ? '==' : '!='} ${target}`,
        },
        explanation: isMatch
          ? `Match! arr[${i}] equals ${target}. Return index ${i}.`
          : `arr[${i}] (${arr[i]}) ≠ ${target}. Move to next index.`,
        challenge:
          i === 0 && !isMatch && arr.length > 1
            ? {
                type: 'direct',
                prompt: `arr[0] (${arr[0]}) ≠ ${target}. Click the next index Linear Search will inspect.`,
                expectedIds: ['idx-1'],
                hint: 'Linear Search checks indices sequentially: 0, 1, 2, ...',
                explanation: 'After checking index 0, Linear Search moves directly to index 1.',
              }
            : undefined,
      });
      if (isMatch) return { steps };
    }

    const dimmed: Record<number, ItemState> = {};
    arr.forEach((_, idx) => (dimmed[idx] = 'dimmed'));
    steps.push({
      visual: makeArrayVisual(arr, dimmed, {}, `Target ${target} not found`),
      codeLine: 3,
      variables: { target, result: -1 },
      ioTrace: { input: inputStr, currentOutput: '-1 (not found)', log: 'Reached end of array -> return -1' },
      explanation: `Scanned all ${arr.length} elements; ${target} is not in the array. Return -1.`,
    });
    return { steps };
  },
};

export const binarySearch: AlgorithmModule = {
  id: 'binary-search',
  name: 'Binary Search',
  category: 'core-linear',
  visualizerType: 'array',
  summary: 'Halves the search interval on a sorted array at every step by comparing the middle element to the target.',
  inputPlaceholder: '2, 5, 8, 12, 16, 23, 38, 56 | 23',
  inputHelp: 'Format: sorted array | target (auto-sorted if needed)',
  presets: [
    { label: 'Target Found', input: '2, 5, 8, 12, 16, 23, 38, 56 | 23' },
    { label: 'Best Case (Mid)', input: '2, 5, 8, 12, 16, 23, 38 | 12' },
    { label: 'Not Found', input: '1, 4, 7, 10, 15, 20 | 13' },
  ],
  pseudocode: [
    'low = 0, high = n - 1',
    'while low <= high:',
    '  mid = floor((low + high) / 2)',
    '  if arr[mid] == target: return mid',
    '  else if arr[mid] < target: low = mid + 1',
    '  else: high = mid - 1',
    'return -1',
  ],
  complexity: {
    timeBest: 'O(1)',
    timeAverage: 'O(log n)',
    timeWorst: 'O(log n)',
    space: 'O(1)',
    explanation: 'Each comparison eliminates half of the remaining elements, finding any target in at most ⌊log₂(n)⌋ + 1 steps.',
  },
  interviewPrep: {
    pattern: 'Binary Search / Search on Answer Space',
    gotcha: 'Avoid integer overflow with mid = low + floor((high - low) / 2), and carefully verify loop termination (low <= high vs low < high) to avoid infinite loops!',
    classicProblems: ['Search in Rotated Sorted Array', 'Koko Eating Bananas', 'Find Minimum in Rotated Sorted Array'],
  },
  generateSteps(rawInput) {
    const parsed = parseSearchInput(rawInput);
    if (parsed.error || !parsed.arr || parsed.target === undefined) return { steps: [], error: parsed.error };
    const arr = [...parsed.arr].sort((a, b) => a - b);
    const target = parsed.target;
    const inputStr = `sorted=[${arr.join(', ')}], target=${target}`;
    const steps: AlgorithmStep[] = [];

    let low = 0;
    let high = arr.length - 1;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const states: Record<number, ItemState> = {};
      for (let i = 0; i < arr.length; i++) {
        if (i < low || i > high) states[i] = 'dimmed';
      }

      steps.push({
        visual: makeArrayVisual(arr, states, { [low]: 'low', [high]: 'high' }, `Search range [${low}..${high}] for target = ${target}`),
        codeLine: 2,
        variables: { low, high, mid: '?', target },
        ioTrace: { input: inputStr, currentOutput: 'Searching...', log: `Range [${low}..${high}]` },
        explanation: `Current search window is indices ${low} to ${high}. Compute mid = floor((${low} + ${high}) / 2) = ${mid}.`,
        challenge: {
          type: 'direct',
          prompt: `Range is [${low}..${high}]. Click the midpoint index (mid) Binary Search will check next.`,
          expectedIds: [`idx-${mid}`],
          hint: `mid = floor((${low} + ${high}) / 2).`,
          explanation: `floor((${low} + ${high}) / 2) = ${mid}, where arr[${mid}] = ${arr[mid]}.`,
        },
      });

      const found = arr[mid] === target;
      const cmpStates = { ...states, [mid]: (found ? 'found' : 'comparing') as ItemState };
      const direction = found ? 'Found!' : arr[mid] < target ? 'Search Right (low = mid + 1)' : 'Search Left (high = mid - 1)';

      steps.push({
        visual: makeArrayVisual(arr, cmpStates, { [low]: 'low', [mid]: 'mid', [high]: 'high' }, `arr[${mid}] = ${arr[mid]} vs target = ${target}`),
        codeLine: found ? 3 : arr[mid] < target ? 4 : 5,
        variables: { low, mid, high, 'arr[mid]': arr[mid], target },
        ioTrace: {
          input: inputStr,
          currentOutput: found ? `Found at index ${mid}` : 'Searching...',
          log: `arr[${mid}]=${arr[mid]} vs ${target} -> ${direction}`,
        },
        explanation: found
          ? `Found target ${target} at index ${mid}!`
          : arr[mid] < target
          ? `${arr[mid]} < ${target}, so discard left half [${low}..${mid}] and set low = ${mid + 1}.`
          : `${arr[mid]} > ${target}, so discard right half [${mid}..${high}] and set high = ${mid - 1}.`,
        challenge: !found
          ? {
              type: 'predict',
              prompt: `arr[${mid}] is ${arr[mid]}, target is ${target}. Which half should we keep?`,
              options: ['Left half', 'Right half'],
              expectedAnswer: arr[mid] < target ? 'Right half' : 'Left half',
              hint: `Because the array is sorted, if ${target} is larger than ${arr[mid]}, it can only be to the right.`,
              explanation:
                arr[mid] < target
                  ? `Since ${target} > ${arr[mid]}, keep the right half [${mid + 1}..${high}].`
                  : `Since ${target} < ${arr[mid]}, keep the left half [${low}..${mid - 1}].`,
            }
          : undefined,
      });

      if (found) return { steps };
      if (arr[mid] < target) low = mid + 1;
      else high = mid - 1;
    }

    const dimmed: Record<number, ItemState> = {};
    arr.forEach((_, idx) => (dimmed[idx] = 'dimmed'));
    steps.push({
      visual: makeArrayVisual(arr, dimmed, {}, `Target ${target} not found`),
      codeLine: 6,
      variables: { low, high, result: -1 },
      ioTrace: { input: inputStr, currentOutput: '-1 (not found)', log: 'low > high -> return -1' },
      explanation: `Search interval is empty (low > high). Target ${target} is not in the array.`,
    });
    return { steps };
  },
};
