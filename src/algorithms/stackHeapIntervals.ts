import { AlgorithmModule, AlgorithmStep, ItemState } from '../core/types';
import { makeArrayVisual, parseNumberArray } from './helpers';

export const monotonicStack: AlgorithmModule = {
  id: 'monotonic-stack',
  name: 'Monotonic Stack (Daily Temps)',
  category: 'stack-heap-intervals',
  visualizerType: 'array',
  summary: 'Maintains a decreasing stack of indices to find the Next Warmer Day for every temperature in O(n) time.',
  inputPlaceholder: '73, 74, 75, 71, 69, 72, 76, 73',
  inputHelp: 'Comma-separated daily temperatures (3-10 days)',
  presets: [
    { label: 'Classic LC 739', input: '73, 74, 75, 71, 69, 72, 76, 73' },
    { label: 'Strictly Increasing', input: '60, 65, 70, 75, 80' },
  ],
  pseudocode: [
    'ans = [0] * len(temps); stack = []  # indices',
    'for i, t in enumerate(temps):',
    '    while stack and temps[stack[-1]] < t:',
    '        prev = stack.pop()',
    '        ans[prev] = i - prev',
    '    stack.append(i)',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(n)',
    explanation: 'Every index is pushed onto the stack once and popped at most once → O(n) total time.',
  },
  interviewPrep: {
    pattern: 'Monotonic Decreasing Stack (Next Greater Element)',
    gotcha: 'Store INDICES (not values) on the stack so you can compute distances `i - prev` or widths in Largest Rectangle in Histogram!',
    classicProblems: ['Daily Temperatures (LC 739)', 'Largest Rectangle in Histogram (LC 84)', 'Next Greater Element I/II'],
  },
  generateSteps(rawInput) {
    const parsed = parseNumberArray(rawInput, 3, 10);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const temps = parsed.values;
    const ans = Array(temps.length).fill(0);
    const stack: number[] = [];
    const steps: AlgorithmStep[] = [];
    const inputStr = `temps=[${temps.join(', ')}]`;

    for (let i = 0; i < temps.length; i++) {
      const t = temps[i];
      const willPop = stack.length > 0 && temps[stack[stack.length - 1]] < t;

      const states: Record<number, ItemState> = {};
      stack.forEach((idx) => (states[idx] = 'comparing'));
      states[i] = 'active';

      steps.push({
        visual: makeArrayVisual(temps, states, { [i]: `i=${i}` }, `Stack indices: [${stack.map((idx) => `${idx}(${temps[idx]}°)`).join(', ')}] | ans: [${ans.join(', ')}]`),
        codeLine: 2,
        variables: { i, temp: t, stack: `[${stack.join(',')}]`, ans: `[${ans.join(',')}]` },
        ioTrace: { input: inputStr, currentOutput: `[${ans.join(', ')}]`, log: `Day ${i} (${t}°): check stack top` },
        explanation: `Day ${i} is ${t}°. ${willPop ? `Warmer than stack top ${temps[stack[stack.length - 1]]}°, pop!` : 'Not warmer than stack top, push index.'}`,
        challenge:
          stack.length > 0 && i <= 3
            ? {
                type: 'predict',
                prompt: `Today is ${t}° and stack top is ${temps[stack[stack.length - 1]]}°. Will we pop from the monotonic stack?`,
                options: ['Pop (warmer found!)', 'Push only'],
                expectedAnswer: willPop ? 'Pop (warmer found!)' : 'Push only',
                hint: 'Pop while current temp > temps[stack[-1]].',
                explanation: willPop
                  ? `Yes! ${t} > ${temps[stack[stack.length - 1]]}, so day ${stack[stack.length - 1]} found its next warmer day.`
                  : `No. ${t} ≤ ${temps[stack[stack.length - 1]]}, so keep waiting and push index ${i}.`,
              }
            : undefined,
      });

      while (stack.length > 0 && temps[stack[stack.length - 1]] < t) {
        const prev = stack.pop()!;
        ans[prev] = i - prev;
        steps.push({
          visual: makeArrayVisual(temps, { [prev]: 'found', [i]: 'active' }, { [prev]: `+${i - prev}d`, [i]: 'i' }, `Resolved ans[${prev}] = ${i} - ${prev} = ${i - prev} | ans: [${ans.join(', ')}]`),
          codeLine: 4,
          variables: { prev, i, wait_days: i - prev, ans: `[${ans.join(',')}]` },
          ioTrace: { input: inputStr, currentOutput: `[${ans.join(', ')}]`, log: `Popped day ${prev}: ans[${prev}] = ${i - prev}` },
          explanation: `Popped day ${prev} (${temps[prev]}°): waited ${i - prev} day(s) for ${t}°.`,
        });
      }
      stack.push(i);
    }

    const done: Record<number, ItemState> = {};
    temps.forEach((_, idx) => (done[idx] = 'sorted'));
    steps.push({
      visual: makeArrayVisual(temps, done, {}, `Final wait days: [${ans.join(', ')}]`),
      codeLine: 5,
      variables: { ans: `[${ans.join(', ')}]` },
      ioTrace: { input: inputStr, currentOutput: `[${ans.join(', ')}]`, log: `Done! ans = [${ans.join(', ')}]` },
      explanation: `Complete! Wait days for each day: [${ans.join(', ')}].`,
    });
    return { steps };
  },
};

export const monotonicDeque: AlgorithmModule = {
  id: 'monotonic-deque',
  name: 'Monotonic Deque (Sliding Window Max)',
  category: 'stack-heap-intervals',
  visualizerType: 'array',
  summary: 'Maintains a decreasing `collections.deque` of indices so the front ALWAYS holds the maximum of the current window of size k in O(n).',
  inputPlaceholder: '1, 3, -1, -3, 5, 3, 6, 7 | 3',
  inputHelp: 'Format: array | window size k',
  presets: [
    { label: 'Classic LC 239', input: '1, 3, -1, -3, 5, 3, 6, 7 | 3' },
    { label: 'Decreasing Array', input: '9, 7, 5, 3, 1 | 2' },
  ],
  pseudocode: [
    'dq = deque(); res = []',
    'for i, x in enumerate(nums):',
    '    if dq and dq[0] <= i - k: dq.popleft()',
    '    while dq and nums[dq[-1]] <= x: dq.pop()',
    '    dq.append(i)',
    '    if i >= k - 1: res.append(nums[dq[0]])',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(k)',
    explanation: 'Each element enters and leaves the deque at most once, giving O(n) time vs O(n log k) with a heap.',
  },
  interviewPrep: {
    pattern: 'Monotonic Deque (Sliding Window Extremum)',
    gotcha: 'Two eviction rules: (1) popleft() expired indices `<= i - k`, (2) pop() smaller elements from the back because they can NEVER become the max while `x` is in the window.',
    classicProblems: ['Sliding Window Maximum (LC 239)', 'Shortest Subarray with Sum at Least K'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: numbers | k (e.g. 1, 3, -1, -3, 5, 3, 6, 7 | 3)' };
    const parsed = parseNumberArray(parts[0], 3, 10);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const k = Number(parts[1].trim());
    if (!Number.isInteger(k) || k < 2 || k > parsed.values.length) return { steps: [], error: `k must be 2..${parsed.values.length}.` };

    const nums = parsed.values;
    const dq: number[] = [];
    const res: number[] = [];
    const steps: AlgorithmStep[] = [];
    const inputStr = `nums=[${nums.join(', ')}], k=${k}`;

    for (let i = 0; i < nums.length; i++) {
      if (dq.length > 0 && dq[0] <= i - k) dq.shift();
      while (dq.length > 0 && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
      dq.push(i);
      if (i >= k - 1) res.push(nums[dq[0]]);

      const states: Record<number, ItemState> = {};
      const winStart = Math.max(0, i - k + 1);
      for (let idx = winStart; idx <= i; idx++) states[idx] = 'active';
      states[dq[0]] = 'found';

      steps.push({
        visual: makeArrayVisual(nums, states, { [dq[0]]: 'MAX', [i]: 'i' }, `Deque values: [${dq.map((idx) => nums[idx]).join(', ')}] | Output: [${res.join(', ')}]`),
        codeLine: i >= k - 1 ? 5 : 4,
        variables: { i, x: nums[i], deque_vals: `[${dq.map((idx) => nums[idx]).join(',')}]`, window_max: i >= k - 1 ? nums[dq[0]] : '-' },
        ioTrace: { input: inputStr, currentOutput: `[${res.join(', ')}]`, log: i >= k - 1 ? `Window [${winStart}..${i}] max = ${nums[dq[0]]}` : `Warm-up i=${i}` },
        explanation:
          i >= k - 1
            ? `Window [${winStart}..${i}]: front of deque is index ${dq[0]} (${nums[dq[0]]}), the window maximum.`
            : `Building initial window of size ${k}. Deque front is ${nums[dq[0]]}.`,
        challenge:
          i === k
            ? {
                type: 'direct',
                prompt: `Click the maximum element of the current window [${winStart}..${i}] (the front of the deque).`,
                expectedIds: [`idx-${dq[0]}`],
                hint: 'Look at the front of the monotonic decreasing deque.',
                explanation: `nums[${dq[0]}] = ${nums[dq[0]]} is at dq[0], the maximum in window [${winStart}..${i}].`,
              }
            : undefined,
      });
    }

    return { steps };
  },
};

export const trappingRainWater: AlgorithmModule = {
  id: 'trapping-rain-water',
  name: 'Trapping Rain Water (Two Pointers)',
  category: 'stack-heap-intervals',
  visualizerType: 'array',
  summary: 'Computes trapped rainwater in O(n) time and O(1) space by advancing the shorter boundary pointer (l or r).',
  inputPlaceholder: '0, 1, 0, 2, 1, 0, 1, 3, 2, 1',
  inputHelp: 'Non-negative bar heights (3-12 bars)',
  presets: [
    { label: 'Classic LC 42', input: '0, 1, 0, 2, 1, 0, 1, 3, 2, 1' },
    { label: 'Deep Valley', input: '4, 2, 0, 3, 2, 5' },
  ],
  pseudocode: [
    'l, r = 0, len(h) - 1; l_max = r_max = water = 0',
    'while l < r:',
    '    if h[l] < h[r]:',
    '        l_max = max(l_max, h[l]); water += l_max - h[l]; l += 1',
    '    else:',
    '        r_max = max(r_max, h[r]); water += r_max - h[r]; r -= 1',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(1)',
    explanation: 'Two pointers achieves O(1) space vs O(n) for prefix/suffix max arrays or monotonic stack.',
  },
  interviewPrep: {
    pattern: 'Two Pointers (Bottleneck Invariant)',
    gotcha: 'Water at any index is bounded by min(left_max, right_max). When h[l] < h[r], we KNOW right_max ≥ h[r] > h[l], so l_max is guaranteed to be the bottleneck!',
    classicProblems: ['Trapping Rain Water (LC 42)', 'Container With Most Water (LC 11)'],
  },
  generateSteps(rawInput) {
    const parsed = parseNumberArray(rawInput, 3, 12);
    if (parsed.error || !parsed.values || parsed.values.some((x) => x < 0)) {
      return { steps: [], error: 'Enter 3-12 non-negative bar heights.' };
    }
    const h = parsed.values;
    let l = 0;
    let r = h.length - 1;
    let lMax = 0;
    let rMax = 0;
    let water = 0;
    const steps: AlgorithmStep[] = [];
    const inputStr = `heights=[${h.join(', ')}]`;

    while (l < r) {
      const moveLeft = h[l] < h[r];
      const prevL = l;
      const prevR = r;
      let trapped = 0;
      if (moveLeft) {
        lMax = Math.max(lMax, h[l]);
        trapped = lMax - h[l];
        water += trapped;
      } else {
        rMax = Math.max(rMax, h[r]);
        trapped = rMax - h[r];
        water += trapped;
      }

      steps.push({
        visual: makeArrayVisual(h, { [prevL]: moveLeft ? 'found' : 'comparing', [prevR]: !moveLeft ? 'found' : 'comparing' }, { [prevL]: 'l', [prevR]: 'r' }, `l_max=${lMax}, r_max=${rMax} | +${trapped} water (total=${water})`),
        codeLine: moveLeft ? 3 : 5,
        variables: { l: prevL, r: prevR, l_max: lMax, r_max: rMax, added: trapped, water },
        ioTrace: { input: inputStr, currentOutput: `Water = ${water}`, log: `${moveLeft ? `l=${prevL}` : `r=${prevR}`}: trapped +${trapped} (total ${water})` },
        explanation: moveLeft
          ? `h[l]=${h[prevL]} < h[r]=${h[prevR]} → process left. l_max=${lMax}, trapped = ${lMax} - ${h[prevL]} = ${trapped}.`
          : `h[l]=${h[prevL]} ≥ h[r]=${h[prevR]} → process right. r_max=${rMax}, trapped = ${rMax} - ${h[prevR]} = ${trapped}.`,
        challenge:
          steps.length === 2
            ? {
                type: 'predict',
                prompt: `h[l]=${h[prevL]} vs h[r]=${h[prevR]}. Which side is guaranteed to be the bottleneck and moves inward?`,
                options: ['Left (l += 1)', 'Right (r -= 1)'],
                expectedAnswer: moveLeft ? 'Left (l += 1)' : 'Right (r -= 1)',
                hint: 'Always advance the side with the smaller height.',
                explanation: moveLeft ? `h[l] < h[r], so advance l.` : `h[r] ≤ h[l], so advance r.`,
              }
            : undefined,
      });

      if (moveLeft) l++;
      else r--;
    }

    return { steps };
  },
};

export const twoHeapsMedian: AlgorithmModule = {
  id: 'two-heaps-median',
  name: 'Two Heaps (Streaming Median)',
  category: 'stack-heap-intervals',
  visualizerType: 'array',
  summary: 'Balances a Max-Heap (lower half) and Min-Heap (upper half) so finding the median of a live stream is O(1) and insert is O(log n).',
  inputPlaceholder: '5, 15, 1, 3, 8, 7',
  inputHelp: 'Stream of numbers arriving one by one (3-10 numbers)',
  presets: [
    { label: 'Classic Stream (LC 295)', input: '5, 15, 1, 3, 8, 7' },
    { label: 'Sorted Stream', input: '1, 2, 3, 4, 5, 6' },
  ],
  pseudocode: [
    'low = []   # max-heap (negated in Python heapq)',
    'high = []  # min-heap',
    'for x in stream:',
    '    heappush(low, -x)',
    '    heappush(high, -heappop(low))',
    '    if len(high) > len(low): heappush(low, -heappop(high))',
    '    median = -low[0] if len(low)>len(high) else (-low[0]+high[0])/2',
  ],
  complexity: {
    timeBest: 'O(log n) add / O(1) median',
    timeAverage: 'O(log n) add / O(1) median',
    timeWorst: 'O(log n) add / O(1) median',
    space: 'O(n)',
    explanation: 'Each insertion performs at most 3 heap operations (O(log n)), while the median is always at the roots of the two heaps in O(1).',
  },
  interviewPrep: {
    pattern: 'Two Heaps (Max-Heap + Min-Heap Balance)',
    gotcha: 'Python `heapq` is a MIN-heap only! Negate values (`-x`) to simulate a max-heap for the lower half.',
    classicProblems: ['Find Median from Data Stream (LC 295)', 'Sliding Window Median (LC 480)', 'IPO (LC 502)'],
  },
  generateSteps(rawInput) {
    const parsed = parseNumberArray(rawInput, 3, 10);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const stream = parsed.values;
    const low: number[] = [];
    const high: number[] = [];
    const medians: number[] = [];
    const steps: AlgorithmStep[] = [];
    const inputStr = `stream=[${stream.join(', ')}]`;

    for (let i = 0; i < stream.length; i++) {
      const x = stream[i];
      low.push(x);
      low.sort((a, b) => b - a); // max-heap root at 0
      high.push(low.shift()!);
      high.sort((a, b) => a - b); // min-heap root at 0
      if (high.length > low.length) {
        low.push(high.shift()!);
        low.sort((a, b) => b - a);
      }
      const median = low.length > high.length ? low[0] : (low[0] + high[0]) / 2;
      medians.push(median);

      const combined = [...[...low].reverse(), ...high];
      const states: Record<number, ItemState> = {};
      for (let idx = 0; idx < low.length; idx++) states[idx] = 'active';
      for (let idx = low.length; idx < combined.length; idx++) states[idx] = 'comparing';
      states[low.length - 1] = 'found';
      if (low.length === high.length) states[low.length] = 'found';

      steps.push({
        visual: makeArrayVisual(combined, states, { [low.length - 1]: 'low_max' }, `MaxHeap(low)=[${low.join(',')}] | MinHeap(high)=[${high.join(',')}] → Median = ${median}`),
        codeLine: 6,
        variables: { inserted: x, 'low_top': low[0], 'high_top': high[0] ?? '-', median },
        ioTrace: { input: inputStr, currentOutput: `Medians: [${medians.join(', ')}]`, log: `Add ${x} → median = ${median}` },
        explanation: `Inserted ${x} and rebalanced heaps. Current median is ${median}.`,
        challenge:
          i === 3
            ? {
                type: 'predict',
                prompt: `low_max=${low[0]}, high_min=${high[0]} (equal sizes). What is the current median?`,
                expectedAnswer: String(median),
                hint: 'When both heaps have equal size, median = (low_top + high_top) / 2.',
                explanation: `(${low[0]} + ${high[0]}) / 2 = ${median}.`,
              }
            : undefined,
      });
    }

    return { steps };
  },
};

export const mergeIntervals: AlgorithmModule = {
  id: 'merge-intervals',
  name: 'Intervals (Merge & Sweep)',
  category: 'stack-heap-intervals',
  visualizerType: 'linear',
  summary: 'Sorts intervals by start time and greedily merges overlapping ranges in a single O(n) pass.',
  inputPlaceholder: '1-3, 8-10, 2-6, 15-18',
  inputHelp: 'Format: start-end pairs separated by commas (e.g. 1-3, 2-6, 8-10)',
  presets: [
    { label: 'Classic LC 56', input: '1-3, 8-10, 2-6, 15-18' },
    { label: 'Chain Merge', input: '1-4, 2-5, 5-7, 9-12' },
  ],
  pseudocode: [
    'intervals.sort(key=lambda x: x[0])',
    'merged = [intervals[0]]',
    'for start, end in intervals[1:]:',
    '    if start <= merged[-1][1]:',
    '        merged[-1][1] = max(merged[-1][1], end)',
    '    else: merged.append([start, end])',
  ],
  complexity: {
    timeBest: 'O(n log n)',
    timeAverage: 'O(n log n)',
    timeWorst: 'O(n log n)',
    space: 'O(n)',
    explanation: 'Sorting by start time dominates at O(n log n); the merge sweep itself is O(n).',
  },
  interviewPrep: {
    pattern: 'Sort by Start + Greedy Merge / Sweep Line',
    gotcha: 'Always use `max(merged[-1][1], end)`, an interval like [1, 10] can completely swallow [2, 5]!',
    classicProblems: ['Merge Intervals (LC 56)', 'Insert Interval (LC 57)', 'Meeting Rooms II (LC 253)'],
  },
  generateSteps(rawInput) {
    const rawPairs = rawInput.split(',').map((s) => s.trim()).filter(Boolean);
    const intervals: [number, number][] = [];
    for (const p of rawPairs) {
      const [a, b] = p.split('-').map((x) => Number(x.trim()));
      if (Number.isNaN(a) || Number.isNaN(b) || a > b) {
        return { steps: [], error: `Invalid interval "${p}". Use start-end with start ≤ end.` };
      }
      intervals.push([a, b]);
    }
    if (intervals.length < 2) return { steps: [], error: 'Provide at least 2 intervals.' };

    intervals.sort((a, b) => a[0] - b[0]);
    const merged: [number, number][] = [[...intervals[0]]];
    const steps: AlgorithmStep[] = [];
    const inputStr = intervals.map(([a, b]) => `[${a},${b}]`).join(', ');

    steps.push({
      visual: {
        kind: 'linear',
        structure: 'queue',
        items: merged.map(([a, b], idx) => ({ id: `m-${idx}`, value: `[${a}, ${b}]`, state: 'active', pointer: 'merged[-1]' })),
        note: `Sorted: ${inputStr}`,
      },
      codeLine: 1,
      variables: { sorted: inputStr },
      ioTrace: { input: inputStr, currentOutput: `[${merged[0][0]},${merged[0][1]}]`, log: 'Sorted by start time' },
      explanation: `Sorted intervals by start time. Seeded merged = [[${merged[0][0]}, ${merged[0][1]}]].`,
    });

    for (let i = 1; i < intervals.length; i++) {
      const [s, e] = intervals[i];
      const last = merged[merged.length - 1];
      const overlaps = s <= last[1];

      steps.push({
        visual: {
          kind: 'linear',
          structure: 'queue',
          items: [
            ...merged.map(([a, b], idx) => ({
              id: `m-${idx}`,
              value: `[${a}, ${b}]`,
              state: (idx === merged.length - 1 ? 'comparing' : 'sorted') as ItemState,
              pointer: idx === merged.length - 1 ? 'last' : undefined,
            })),
            { id: `curr-${i}`, value: `[${s}, ${e}]`, state: 'active', pointer: 'incoming' },
          ],
          note: `Check overlap: incoming start (${s}) <= last end (${last[1]})?`,
        },
        codeLine: overlaps ? 4 : 5,
        variables: { last: `[${last[0]},${last[1]}]`, incoming: `[${s},${e}]`, overlaps: String(overlaps) },
        ioTrace: { input: inputStr, currentOutput: merged.map(([a, b]) => `[${a},${b}]`).join(', '), log: `Compare [${s},${e}] vs [${last[0]},${last[1]}]` },
        explanation: overlaps
          ? `Overlap! ${s} ≤ ${last[1]}. Extend end to max(${last[1]}, ${e}) = ${Math.max(last[1], e)}.`
          : `No overlap (${s} > ${last[1]}). Append [${s}, ${e}] as a separate interval.`,
        challenge:
          i === 1
            ? {
                type: 'predict',
                prompt: `Last merged is [${last[0]}, ${last[1]}], incoming is [${s}, ${e}]. Do they merge?`,
                options: ['Yes, merge', 'No, append separately'],
                expectedAnswer: overlaps ? 'Yes, merge' : 'No, append separately',
                hint: 'Two sorted intervals overlap iff incoming.start <= last.end.',
                explanation: overlaps ? `${s} ≤ ${last[1]}, so they merge into [${last[0]}, ${Math.max(last[1], e)}].` : `${s} > ${last[1]}, so they stay separate.`,
              }
            : undefined,
      });

      if (overlaps) last[1] = Math.max(last[1], e);
      else merged.push([s, e]);
    }

    steps.push({
      visual: {
        kind: 'linear',
        structure: 'queue',
        items: merged.map(([a, b], idx) => ({ id: `done-${idx}`, value: `[${a}, ${b}]`, state: 'found' })),
        note: 'All intervals merged!',
      },
      codeLine: 5,
      variables: { count: merged.length },
      ioTrace: { input: inputStr, currentOutput: merged.map(([a, b]) => `[${a},${b}]`).join(', '), log: `Result: ${merged.map(([a, b]) => `[${a},${b}]`).join(', ')}` },
      explanation: `Merged into ${merged.length} non-overlapping interval(s).`,
    });

    return { steps };
  },
};
