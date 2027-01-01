import { AlgorithmModule, AlgorithmStep, ItemState } from '../core/types';
import { makeArrayVisual, parseNumberArray } from './helpers';

export const bubbleSort: AlgorithmModule = {
  id: 'bubble-sort',
  name: 'Bubble Sort',
  category: 'core-linear',
  visualizerType: 'array',
  summary: 'Repeatedly compares adjacent elements and swaps them if they are out of order, bubbling the largest values to the end.',
  inputPlaceholder: '5, 3, 8, 4, 2',
  inputHelp: 'Comma-separated numbers (2-12 items)',
  presets: [
    { label: 'Unsorted', input: '5, 3, 8, 4, 2', description: 'Typical average case' },
    { label: 'Reverse (Worst)', input: '9, 7, 5, 3, 1', description: 'Maximum swaps O(n²)' },
    { label: 'Already Sorted (Best)', input: '1, 2, 3, 4, 5', description: 'Early exit in O(n)' },
  ],
  pseudocode: [
    'for i = 0 to n - 2:',
    '  swapped = false',
    '  for j = 0 to n - 2 - i:',
    '    if arr[j] > arr[j + 1]:',
    '      swap(arr[j], arr[j + 1])',
    '      swapped = true',
    '  if not swapped: break',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n²)',
    timeWorst: 'O(n²)',
    space: 'O(1)',
    explanation: 'Bubble Sort sorts in-place (O(1) extra space). With an early-exit swapped flag, an already-sorted array finishes in one pass O(n), while reversed input needs ~n²/2 comparisons and swaps.',
  },
  interviewPrep: {
    pattern: 'Adjacent Swaps & Inversions',
    gotcha: 'Rarely used in production, but interviewers ask about its stability (Yes, stable) and how the early-exit swapped flag improves best case to O(n).',
    classicProblems: ['Sort Colors (Dutch National Flag)', 'Count Inversions'],
  },
  generateSteps(rawInput) {
    const parsed = parseNumberArray(rawInput);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const arr = [...parsed.values];
    const n = arr.length;
    const inputStr = `[${arr.join(', ')}]`;
    const steps: AlgorithmStep[] = [];
    const sortedIndices = new Set<number>();

    const statesFor = (extra: Record<number, ItemState> = {}) => {
      const s: Record<number, ItemState> = {};
      sortedIndices.forEach((idx) => (s[idx] = 'sorted'));
      return { ...s, ...extra };
    };

    steps.push({
      visual: makeArrayVisual(arr, {}, {}, 'Initial unsorted array'),
      codeLine: 0,
      variables: { n, i: 0, j: '-', swapped: 'false' },
      ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: 'Start Bubble Sort' },
      explanation: `Starting Bubble Sort on ${n} elements.`,
    });

    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - 1 - i; j++) {
        const shouldSwap = arr[j] > arr[j + 1];
        steps.push({
          visual: makeArrayVisual(arr, statesFor({ [j]: 'comparing', [j + 1]: 'comparing' }), { [j]: 'j', [j + 1]: 'j+1' }),
          codeLine: 3,
          variables: { i, j, 'arr[j]': arr[j], 'arr[j+1]': arr[j + 1], swapped: String(swapped) },
          ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Compare arr[${j}]=${arr[j]} and arr[${j + 1}]=${arr[j + 1]}` },
          explanation: `Comparing arr[${j}] (${arr[j]}) with arr[${j + 1}] (${arr[j + 1]}).`,
          challenge: {
            type: 'predict',
            prompt: `Comparing ${arr[j]} and ${arr[j + 1]}: will Bubble Sort swap them?`,
            options: ['Swap', 'Keep'],
            expectedAnswer: shouldSwap ? 'Swap' : 'Keep',
            hint: 'Bubble Sort swaps adjacent elements when the left value is strictly greater than the right value.',
            explanation: shouldSwap
              ? `Yes! ${arr[j]} > ${arr[j + 1]}, so they are out of order and must be swapped.`
              : `No. ${arr[j]} ≤ ${arr[j + 1]}, so they are already in ascending order.`,
          },
        });

        if (shouldSwap) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swapped = true;
          steps.push({
            visual: makeArrayVisual(arr, statesFor({ [j]: 'swapping', [j + 1]: 'swapping' }), { [j]: 'j', [j + 1]: 'j+1' }),
            codeLine: 4,
            variables: { i, j, 'arr[j]': arr[j], 'arr[j+1]': arr[j + 1], swapped: 'true' },
            ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Swapped -> [${arr.join(', ')}]` },
            explanation: `Swapped elements at indices ${j} and ${j + 1}.`,
          });
        }
      }
      sortedIndices.add(n - 1 - i);
      if (!swapped) {
        for (let k = 0; k < n; k++) sortedIndices.add(k);
        steps.push({
          visual: makeArrayVisual(arr, statesFor(), {}, 'No swaps in this pass, array is sorted!'),
          codeLine: 6,
          variables: { i, swapped: 'false' },
          ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: 'Early exit: already sorted' },
          explanation: 'No swaps occurred during this pass, so the array is completely sorted.',
        });
        break;
      }
    }

    for (let k = 0; k < n; k++) sortedIndices.add(k);
    steps.push({
      visual: makeArrayVisual(arr, statesFor(), {}, 'Sorted!'),
      codeLine: 6,
      variables: { status: 'Done' },
      ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Final output: [${arr.join(', ')}]` },
      explanation: `Bubble Sort finished! Output: [${arr.join(', ')}].`,
    });
    return { steps };
  },
};

export const insertionSort: AlgorithmModule = {
  id: 'insertion-sort',
  name: 'Insertion Sort',
  category: 'core-linear',
  visualizerType: 'array',
  summary: 'Builds a sorted prefix one element at a time by shifting larger elements right and inserting the key into place.',
  inputPlaceholder: '7, 2, 6, 4, 1',
  inputHelp: 'Comma-separated numbers (2-12 items)',
  presets: [
    { label: 'Unsorted', input: '7, 2, 6, 4, 1' },
    { label: 'Nearly Sorted (Best)', input: '1, 2, 4, 3, 5' },
    { label: 'Reverse (Worst)', input: '8, 6, 4, 2, 0' },
  ],
  pseudocode: [
    'for i = 1 to n - 1:',
    '  key = arr[i]',
    '  j = i - 1',
    '  while j >= 0 and arr[j] > key:',
    '    arr[j + 1] = arr[j]',
    '    j = j - 1',
    '  arr[j + 1] = key',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n²)',
    timeWorst: 'O(n²)',
    space: 'O(1)',
    explanation: 'Insertion Sort is very fast on small or nearly sorted arrays (O(n) best case) and operates in-place with O(1) memory.',
  },
  interviewPrep: {
    pattern: 'Incremental Sorted Prefix / Hybrid Sorting',
    gotcha: 'Real-world Timsort (Python/Java) switches to Insertion Sort for small subarrays (<32 elements) because of low constant overhead and cache locality.',
    classicProblems: ['Insertion Sort List', 'Sort a Nearly Sorted (K-Sorted) Array'],
  },
  generateSteps(rawInput) {
    const parsed = parseNumberArray(rawInput);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const arr = [...parsed.values];
    const n = arr.length;
    const inputStr = `[${arr.join(', ')}]`;
    const steps: AlgorithmStep[] = [];

    steps.push({
      visual: makeArrayVisual(arr, { 0: 'sorted' }, { 0: 'sorted' }),
      codeLine: 0,
      variables: { n, i: 1, key: arr[1] },
      ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: 'Start Insertion Sort' },
      explanation: `Index 0 (${arr[0]}) is trivially sorted. We will insert remaining elements one by one.`,
    });

    for (let i = 1; i < n; i++) {
      const key = arr[i];
      let j = i - 1;
      const sortedPrefix: Record<number, ItemState> = {};
      for (let s = 0; s < i; s++) sortedPrefix[s] = 'sorted';

      // Compute final insertion index for challenge
      let targetIdx = i;
      while (targetIdx > 0 && arr[targetIdx - 1] > key) targetIdx--;

      steps.push({
        visual: makeArrayVisual(arr, { ...sortedPrefix, [i]: 'active' }, { [i]: 'key' }, `Inserting key = ${key}`),
        codeLine: 1,
        variables: { i, key, j },
        ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Pick key = ${key} at index ${i}` },
        explanation: `Selected key = ${key}. Ready to find its correct spot in indices 0..${i}.`,
        challenge: {
          type: 'direct',
          prompt: `Click the index where key (${key}) will be placed in the sorted prefix 0..${i}.`,
          expectedIds: [`idx-${targetIdx}`],
          hint: `Scan left from index ${i}: every element greater than ${key} shifts right by 1.`,
          explanation: `${key} belongs at index ${targetIdx} so the prefix 0..${i} stays sorted.`,
        },
      });

      while (j >= 0 && arr[j] > key) {
        arr[j + 1] = arr[j];
        steps.push({
          visual: makeArrayVisual(arr, { ...sortedPrefix, [j]: 'comparing', [j + 1]: 'swapping' }, { [j]: 'j', [j + 1]: 'shift' }),
          codeLine: 4,
          variables: { i, key, j },
          ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Shift ${arr[j]} right to index ${j + 1}` },
          explanation: `Since ${arr[j]} > ${key}, shift ${arr[j]} right to index ${j + 1}.`,
        });
        j--;
      }

      arr[j + 1] = key;
      const nextSorted: Record<number, ItemState> = {};
      for (let s = 0; s <= i; s++) nextSorted[s] = 'sorted';
      steps.push({
        visual: makeArrayVisual(arr, { ...nextSorted, [j + 1]: 'found' }, { [j + 1]: 'placed' }),
        codeLine: 6,
        variables: { i, key, placedAt: j + 1 },
        ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Inserted ${key} at index ${j + 1}` },
        explanation: `Placed key = ${key} at index ${j + 1}. Indices 0..${i} are now sorted.`,
      });
    }

    const allSorted: Record<number, ItemState> = {};
    arr.forEach((_, idx) => (allSorted[idx] = 'sorted'));
    steps.push({
      visual: makeArrayVisual(arr, allSorted, {}, 'Sorted!'),
      codeLine: 6,
      variables: { status: 'Done' },
      ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Final output: [${arr.join(', ')}]` },
      explanation: `Insertion Sort complete! Output: [${arr.join(', ')}].`,
    });
    return { steps };
  },
};

export const mergeSort: AlgorithmModule = {
  id: 'merge-sort',
  name: 'Merge Sort',
  category: 'core-linear',
  visualizerType: 'array',
  summary: 'Divide-and-conquer algorithm that splits the array in half, recursively sorts each half, and merges them in sorted order.',
  inputPlaceholder: '6, 2, 9, 1, 5, 3',
  inputHelp: 'Comma-separated numbers (2-12 items)',
  presets: [
    { label: 'Balanced', input: '6, 2, 9, 1, 5, 3' },
    { label: 'Reverse', input: '8, 7, 6, 5, 4, 3' },
    { label: 'Duplicates', input: '4, 1, 4, 2, 1, 3' },
  ],
  pseudocode: [
    'function mergeSort(arr, left, right):',
    '  if left >= right: return',
    '  mid = floor((left + right) / 2)',
    '  mergeSort(arr, left, mid)',
    '  mergeSort(arr, mid + 1, right)',
    '  merge(arr, left, mid, right)',
  ],
  complexity: {
    timeBest: 'O(n log n)',
    timeAverage: 'O(n log n)',
    timeWorst: 'O(n log n)',
    space: 'O(n)',
    explanation: 'Merge Sort always divides the array log₂(n) times and performs O(n) merging work per level, guaranteeing O(n log n) time with O(n) auxiliary space.',
  },
  interviewPrep: {
    pattern: 'Divide & Conquer / Two-Pointer Merge',
    gotcha: 'Merge Sort is stable and ideal for Linked Lists (O(1) extra space for list merging) and external sorting of datasets too large for RAM.',
    classicProblems: ['Sort List', 'Merge K Sorted Lists', 'Count of Smaller Numbers After Self'],
  },
  generateSteps(rawInput) {
    const parsed = parseNumberArray(rawInput);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const arr = [...parsed.values];
    const inputStr = `[${arr.join(', ')}]`;
    const steps: AlgorithmStep[] = [];

    steps.push({
      visual: makeArrayVisual(arr, {}, {}, 'Initial array'),
      codeLine: 0,
      variables: { left: 0, right: arr.length - 1 },
      ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: 'Start Merge Sort' },
      explanation: `Begin Merge Sort on [${arr.join(', ')}].`,
    });

    function sort(left: number, right: number) {
      if (left >= right) return;
      const mid = Math.floor((left + right) / 2);
      const splitStates: Record<number, ItemState> = {};
      for (let i = left; i <= right; i++) splitStates[i] = i <= mid ? 'active' : 'comparing';

      steps.push({
        visual: makeArrayVisual(arr, splitStates, { [left]: 'L', [mid]: 'mid', [right]: 'R' }, `Split [${left}..${right}] at mid=${mid}`),
        codeLine: 2,
        variables: { left, mid, right },
        ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Split [${left}..${mid}] and [${mid + 1}..${right}]` },
        explanation: `Dividing subarray [${left}..${right}] into [${left}..${mid}] and [${mid + 1}..${right}].`,
      });

      sort(left, mid);
      sort(mid + 1, right);

      const leftArr = arr.slice(left, mid + 1);
      const rightArr = arr.slice(mid + 1, right + 1);
      const merged: number[] = [];
      let i = 0;
      let j = 0;

      const firstPick = leftArr[0] <= rightArr[0] ? leftArr[0] : rightArr[0];
      const mergeRangeStates: Record<number, ItemState> = {};
      for (let k = left; k <= right; k++) mergeRangeStates[k] = 'comparing';

      steps.push({
        visual: makeArrayVisual(arr, mergeRangeStates, { [left]: 'L', [right]: 'R' }, `Merging [${leftArr.join(', ')}] & [${rightArr.join(', ')}]`),
        codeLine: 5,
        variables: { leftHalf: `[${leftArr.join(',')}]`, rightHalf: `[${rightArr.join(',')}]` },
        ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Merge [${leftArr.join(',')}] + [${rightArr.join(',')}]` },
        explanation: `Ready to merge sorted halves [${leftArr.join(', ')}] and [${rightArr.join(', ')}].`,
        challenge: {
          type: 'predict',
          prompt: `Merging [${leftArr.join(', ')}] and [${rightArr.join(', ')}]: which value is placed first?`,
          options: Array.from(new Set([String(leftArr[0]), String(rightArr[0])])),
          expectedAnswer: String(firstPick),
          hint: 'Compare the first elements of the two sorted halves and pick the smaller one.',
          explanation: `Comparing ${leftArr[0]} and ${rightArr[0]}: ${firstPick} is smaller, so it comes first in the merged result.`,
        },
      });

      while (i < leftArr.length && j < rightArr.length) {
        if (leftArr[i] <= rightArr[j]) merged.push(leftArr[i++]);
        else merged.push(rightArr[j++]);
      }
      while (i < leftArr.length) merged.push(leftArr[i++]);
      while (j < rightArr.length) merged.push(rightArr[j++]);

      for (let k = 0; k < merged.length; k++) arr[left + k] = merged[k];
      const mergedStates: Record<number, ItemState> = {};
      for (let k = left; k <= right; k++) mergedStates[k] = 'sorted';

      steps.push({
        visual: makeArrayVisual(arr, mergedStates, { [left]: 'L', [right]: 'R' }, `Merged [${left}..${right}]`),
        codeLine: 5,
        variables: { merged: `[${merged.join(', ')}]` },
        ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Merged -> [${merged.join(', ')}]` },
        explanation: `Merged into sorted segment [${merged.join(', ')}] at indices ${left}..${right}.`,
      });
    }

    sort(0, arr.length - 1);
    const allSorted: Record<number, ItemState> = {};
    arr.forEach((_, idx) => (allSorted[idx] = 'sorted'));
    steps.push({
      visual: makeArrayVisual(arr, allSorted, {}, 'Sorted!'),
      codeLine: 5,
      variables: { status: 'Done' },
      ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Final output: [${arr.join(', ')}]` },
      explanation: `Merge Sort complete! Output: [${arr.join(', ')}].`,
    });

    return { steps };
  },
};

export const quickSort: AlgorithmModule = {
  id: 'quick-sort',
  name: 'Quick Sort',
  category: 'core-linear',
  visualizerType: 'array',
  summary: 'Picks a pivot element, partitions smaller elements to its left and larger to its right, then recursively sorts both sides.',
  inputPlaceholder: '7, 2, 1, 6, 8, 5, 3, 4',
  inputHelp: 'Comma-separated numbers (2-12 items)',
  presets: [
    { label: 'Average Case', input: '7, 2, 1, 6, 8, 5, 3, 4' },
    { label: 'Already Sorted (Worst)', input: '1, 2, 3, 4, 5, 6' },
    { label: 'Small Unsorted', input: '9, 4, 7, 2, 5' },
  ],
  pseudocode: [
    'function quickSort(arr, low, high):',
    '  if low < high:',
    '    p = partition(arr, low, high)',
    '    quickSort(arr, low, p - 1)',
    '    quickSort(arr, p + 1, high)',
    'partition: pivot = arr[high]; move <= pivot left',
  ],
  complexity: {
    timeBest: 'O(n log n)',
    timeAverage: 'O(n log n)',
    timeWorst: 'O(n²)',
    space: 'O(log n)',
    explanation: 'Quick Sort is fast in practice with O(log n) recursion stack space, though poor pivot choices (like already-sorted input with last-element pivot) degrade to O(n²).',
  },
  interviewPrep: {
    pattern: 'Partitioning / Quickselect',
    gotcha: 'Mention randomized pivot selection to avoid O(n²) on sorted inputs. The partition step alone gives O(n) average Quickselect for Kth Largest!',
    classicProblems: ['Kth Largest Element in an Array (Quickselect)', 'K Closest Points to Origin', 'Sort Colors'],
  },
  generateSteps(rawInput) {
    const parsed = parseNumberArray(rawInput);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const arr = [...parsed.values];
    const inputStr = `[${arr.join(', ')}]`;
    const steps: AlgorithmStep[] = [];
    const fixedPivots = new Set<number>();

    const statesFor = (extra: Record<number, ItemState> = {}) => {
      const s: Record<number, ItemState> = {};
      fixedPivots.forEach((idx) => (s[idx] = 'sorted'));
      return { ...s, ...extra };
    };

    steps.push({
      visual: makeArrayVisual(arr, {}, {}, 'Initial array'),
      codeLine: 0,
      variables: { low: 0, high: arr.length - 1 },
      ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: 'Start Quick Sort' },
      explanation: `Begin Quick Sort (Lomuto partition using last element as pivot).`,
    });

    function qs(low: number, high: number) {
      if (low >= high) {
        if (low === high) fixedPivots.add(low);
        return;
      }
      const pivot = arr[high];
      // Pre-compute final pivot index for direct click challenge
      let expectedPivotIdx = low;
      for (let k = low; k < high; k++) {
        if (arr[k] <= pivot) expectedPivotIdx++;
      }

      steps.push({
        visual: makeArrayVisual(arr, statesFor({ [high]: 'active' }), { [low]: 'low', [high]: 'pivot' }, `Partitioning [${low}..${high}] around pivot = ${pivot}`),
        codeLine: 5,
        variables: { low, high, pivot },
        ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Choose pivot = ${pivot} at index ${high}` },
        explanation: `Selected pivot = ${pivot}. Elements ≤ ${pivot} will move to its left.`,
        challenge: {
          type: 'direct',
          prompt: `After partitioning [${low}..${high}] with pivot ${pivot}, click the final index where ${pivot} will land.`,
          expectedIds: [`idx-${expectedPivotIdx}`],
          hint: `Count how many elements in [${low}..${high - 1}] are ≤ ${pivot}, then add that count to low (${low}).`,
          explanation: `There are ${expectedPivotIdx - low} element(s) ≤ ${pivot} in [${low}..${high - 1}], so the pivot lands at index ${expectedPivotIdx}.`,
        },
      });

      let i = low - 1;
      for (let j = low; j < high; j++) {
        if (arr[j] <= pivot) {
          i++;
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            steps.push({
              visual: makeArrayVisual(arr, statesFor({ [i]: 'swapping', [j]: 'swapping', [high]: 'active' }), { [i]: 'i', [j]: 'j', [high]: 'pivot' }),
              codeLine: 5,
              variables: { low, high, pivot, i, j },
              ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Swap arr[${i}] and arr[${j}]` },
              explanation: `Moved ${arr[i]} (≤ ${pivot}) to the left partition at index ${i}.`,
            });
          }
        }
      }
      const p = i + 1;
      [arr[p], arr[high]] = [arr[high], arr[p]];
      fixedPivots.add(p);

      steps.push({
        visual: makeArrayVisual(arr, statesFor({ [p]: 'found' }), { [p]: 'pivot' }),
        codeLine: 2,
        variables: { pivot, pivotIndex: p },
        ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Pivot ${pivot} locked at index ${p}` },
        explanation: `Placed pivot ${pivot} at its final sorted position: index ${p}.`,
      });

      qs(low, p - 1);
      qs(p + 1, high);
    }

    qs(0, arr.length - 1);
    const allSorted: Record<number, ItemState> = {};
    arr.forEach((_, idx) => (allSorted[idx] = 'sorted'));
    steps.push({
      visual: makeArrayVisual(arr, allSorted, {}, 'Sorted!'),
      codeLine: 4,
      variables: { status: 'Done' },
      ioTrace: { input: inputStr, currentOutput: `[${arr.join(', ')}]`, log: `Final output: [${arr.join(', ')}]` },
      explanation: `Quick Sort finished! Output: [${arr.join(', ')}].`,
    });
    return { steps };
  },
};
