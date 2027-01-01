import { AlgorithmModule, AlgorithmStep, ItemState } from '../core/types';
import { makeArrayVisual, parseNumberArray } from './helpers';

export const hashmapFreq: AlgorithmModule = {
  id: 'hashmap-freq',
  name: 'HashMap / Two Sum & Frequency',
  category: 'core-linear',
  visualizerType: 'array',
  summary: 'Uses an O(1) Python dict to trade space for time, finding complements (Two Sum) or counting frequencies in a single pass.',
  inputPlaceholder: '2, 7, 11, 15, 3, 6 | 9',
  inputHelp: 'Format: numbers | target sum (Two Sum via HashMap)',
  presets: [
    { label: 'Two Sum Match', input: '2, 7, 11, 15, 3, 6 | 9' },
    { label: 'Later Pair', input: '3, 8, 1, 4, 6 | 10' },
  ],
  pseudocode: [
    'seen = {}  # val -> index',
    'for i, x in enumerate(nums):',
    '    need = target - x',
    '    if need in seen:',
    '        return [seen[need], i]',
    '    seen[x] = i',
  ],
  complexity: {
    timeBest: 'O(1)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(n)',
    explanation: 'Python dict lookup (`need in seen`) is O(1) average, eliminating the O(n²) nested loop.',
  },
  interviewPrep: {
    pattern: 'HashMap Complement Lookup / Frequency Counter',
    gotcha: 'Check `need in seen` BEFORE inserting `seen[x] = i` so an element is never paired with itself (e.g., target=6, x=3).',
    classicProblems: ['Two Sum', 'Group Anagrams', 'Top K Frequent Elements', 'Longest Consecutive Sequence'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: numbers | target (e.g. 2, 7, 11, 15 | 9)' };
    const parsed = parseNumberArray(parts[0], 2, 10);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const target = Number(parts[1].trim());
    if (Number.isNaN(target)) return { steps: [], error: 'Target must be a number.' };

    const nums = parsed.values;
    const seen = new Map<number, number>();
    const steps: AlgorithmStep[] = [];
    const inputStr = `nums=[${nums.join(', ')}], target=${target}`;

    for (let i = 0; i < nums.length; i++) {
      const x = nums[i];
      const need = target - x;
      const hit = seen.has(need);
      const states: Record<number, ItemState> = {};
      seen.forEach((idx) => (states[idx] = 'sorted'));
      states[i] = hit ? 'found' : 'active';
      if (hit) states[seen.get(need)!] = 'found';

      steps.push({
        visual: makeArrayVisual(nums, states, { [i]: 'i' }, `seen = {${Array.from(seen.entries()).map(([k, v]) => `${k}:${v}`).join(', ')}}`),
        codeLine: hit ? 4 : 2,
        variables: { i, x, need, in_seen: String(hit) },
        ioTrace: {
          input: inputStr,
          currentOutput: hit ? `[${seen.get(need)}, ${i}]` : 'Searching...',
          log: `i=${i}, x=${x}, need=${need} -> ${hit ? `FOUND at [${seen.get(need)}, ${i}]` : `store seen[${x}]=${i}`}`,
        },
        explanation: hit
          ? `Complement ${need} is in seen at index ${seen.get(need)}! Return [${seen.get(need)}, ${i}].`
          : `Need ${need} = ${target} - ${x}. Not in seen yet, so store seen[${x}] = ${i}.`,
        challenge:
          i === 1 && !hit
            ? {
                type: 'predict',
                prompt: `At x=${x} with target=${target}, what complement value do we look up in seen?`,
                expectedAnswer: String(need),
                hint: 'need = target - x',
                explanation: `target - x = ${target} - ${x} = ${need}.`,
              }
            : undefined,
      });

      if (hit) return { steps };
      seen.set(x, i);
    }

    steps.push({
      visual: makeArrayVisual(nums, {}, {}, 'No pair found'),
      codeLine: 5,
      variables: { result: 'None' },
      ioTrace: { input: inputStr, currentOutput: 'None', log: 'Finished pass, no pair sums to target' },
      explanation: 'Scanned entire array without finding a matching pair.',
    });
    return { steps };
  },
};

export const twoPointers: AlgorithmModule = {
  id: 'two-pointers',
  name: 'Two Pointers (Opposite Ends)',
  category: 'core-linear',
  visualizerType: 'array',
  summary: 'Converges left and right pointers on a sorted array to find a target sum in O(n) time and O(1) space.',
  inputPlaceholder: '1, 2, 4, 6, 8, 9, 14 | 13',
  inputHelp: 'Format: sorted array | target sum',
  presets: [
    { label: 'Sorted Pair Found', input: '1, 2, 4, 6, 8, 9, 14 | 13' },
    { label: 'Edge Ends', input: '2, 5, 7, 11, 15 | 17' },
  ],
  pseudocode: [
    'l, r = 0, len(nums) - 1',
    'while l < r:',
    '    s = nums[l] + nums[r]',
    '    if s == target: return [l, r]',
    '    elif s < target: l += 1',
    '    else: r -= 1',
  ],
  complexity: {
    timeBest: 'O(1)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(1)',
    explanation: 'Each step eliminates either the leftmost or rightmost element, moving pointers at most n times total with zero extra memory.',
  },
  interviewPrep: {
    pattern: 'Two Pointers (Opposite Ends / Slow-Fast)',
    gotcha: 'Opposite-end pointers require sorted order! For 3Sum, sort first, fix one index, then run Two Pointers while skipping duplicate values.',
    classicProblems: ['Two Sum II', '3Sum', 'Container With Most Water', 'Remove Duplicates from Sorted Array'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: numbers | target (e.g. 1, 2, 4, 6, 8 | 10)' };
    const parsed = parseNumberArray(parts[0], 2, 10);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const target = Number(parts[1].trim());
    if (Number.isNaN(target)) return { steps: [], error: 'Target must be a number.' };

    const nums = [...parsed.values].sort((a, b) => a - b);
    const steps: AlgorithmStep[] = [];
    const inputStr = `sorted=[${nums.join(', ')}], target=${target}`;
    let l = 0;
    let r = nums.length - 1;

    while (l < r) {
      const s = nums[l] + nums[r];
      const states: Record<number, ItemState> = {};
      for (let i = 0; i < nums.length; i++) if (i < l || i > r) states[i] = 'dimmed';
      states[l] = s === target ? 'found' : 'comparing';
      states[r] = s === target ? 'found' : 'comparing';

      steps.push({
        visual: makeArrayVisual(nums, states, { [l]: 'l', [r]: 'r' }, `nums[l] + nums[r] = ${nums[l]} + ${nums[r]} = ${s} (target ${target})`),
        codeLine: s === target ? 3 : s < target ? 4 : 5,
        variables: { l, r, sum: s, target },
        ioTrace: { input: inputStr, currentOutput: s === target ? `[${l}, ${r}]` : 'Searching...', log: `l=${l}, r=${r}, sum=${s}` },
        explanation:
          s === target
            ? `Exact match! nums[${l}] + nums[${r}] = ${target}.`
            : s < target
            ? `${s} < ${target}: sum is too small, increment l to increase sum.`
            : `${s} > ${target}: sum is too large, decrement r to decrease sum.`,
        challenge:
          s !== target
            ? {
                type: 'predict',
                prompt: `Current sum is ${s}, target is ${target}. Which pointer moves?`,
                options: ['l += 1', 'r -= 1'],
                expectedAnswer: s < target ? 'l += 1' : 'r -= 1',
                hint: 'Array is sorted: moving l right increases sum; moving r left decreases sum.',
                explanation: s < target ? `${s} < ${target}, so move l right (l += 1).` : `${s} > ${target}, so move r left (r -= 1).`,
              }
            : undefined,
      });

      if (s === target) return { steps };
      if (s < target) l++;
      else r--;
    }

    steps.push({
      visual: makeArrayVisual(nums, {}, {}, 'Pointers met, no pair found'),
      codeLine: 1,
      variables: { l, r, result: 'None' },
      ioTrace: { input: inputStr, currentOutput: 'None', log: 'No pair sums to target' },
      explanation: 'Pointers met without finding target sum.',
    });
    return { steps };
  },
};

export const slidingWindow: AlgorithmModule = {
  id: 'sliding-window',
  name: 'Sliding Window (Variable Size)',
  category: 'core-linear',
  visualizerType: 'array',
  summary: 'Expands right pointer to grow window sum and shrinks left pointer while sum ≥ target to find the minimum-length subarray.',
  inputPlaceholder: '2, 3, 1, 2, 4, 3 | 7',
  inputHelp: 'Format: positive array | target sum (Min Size Subarray Sum)',
  presets: [
    { label: 'Classic LC 209', input: '2, 3, 1, 2, 4, 3 | 7' },
    { label: 'Single Element Hit', input: '1, 2, 8, 3, 2 | 7' },
  ],
  pseudocode: [
    'l = 0; curr_sum = 0; best = float("inf")',
    'for r, val in enumerate(nums):',
    '    curr_sum += val',
    '    while curr_sum >= target:',
    '        best = min(best, r - l + 1)',
    '        curr_sum -= nums[l]; l += 1',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(1)',
    explanation: 'Even though there is a while loop inside a for loop, each element is added once by r and removed at most once by l, amortized O(n)!',
  },
  interviewPrep: {
    pattern: 'Variable Sliding Window (Expand Right, Shrink Left)',
    gotcha: 'Variable sliding window only works for sum targets when all numbers are NON-NEGATIVE! If negatives exist, use Prefix Sum + HashMap instead.',
    classicProblems: ['Minimum Size Subarray Sum', 'Longest Substring Without Repeating Characters', 'Minimum Window Substring'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: positive numbers | target (e.g. 2, 3, 1, 2, 4, 3 | 7)' };
    const parsed = parseNumberArray(parts[0], 2, 10);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const target = Number(parts[1].trim());
    if (Number.isNaN(target) || target <= 0) return { steps: [], error: 'Target must be a positive number.' };

    const nums = parsed.values;
    const steps: AlgorithmStep[] = [];
    const inputStr = `nums=[${nums.join(', ')}], target=${target}`;
    let l = 0;
    let currSum = 0;
    let best = Infinity;

    for (let r = 0; r < nums.length; r++) {
      currSum += nums[r];
      const states: Record<number, ItemState> = {};
      for (let i = l; i <= r; i++) states[i] = currSum >= target ? 'found' : 'active';

      steps.push({
        visual: makeArrayVisual(nums, states, { [l]: 'l', [r]: 'r' }, `Window [${l}..${r}] sum = ${currSum} (target ≥ ${target})`),
        codeLine: 2,
        variables: { l, r, curr_sum: currSum, best: best === Infinity ? 'inf' : best },
        ioTrace: { input: inputStr, currentOutput: `best len = ${best === Infinity ? 'inf' : best}`, log: `Expand r=${r} (+${nums[r]}) -> sum=${currSum}` },
        explanation: `Expanded window right to include nums[${r}] = ${nums[r]}. Window sum is ${currSum}.`,
        challenge:
          currSum >= target && best === Infinity
            ? {
                type: 'predict',
                prompt: `Window [${l}..${r}] has sum=${currSum} (≥ ${target}). What does Sliding Window do next?`,
                options: ['Shrink from left (l += 1)', 'Expand right (r += 1)'],
                expectedAnswer: 'Shrink from left (l += 1)',
                hint: 'Once the window satisfies the condition, shrink from the left to find the shortest valid window.',
                explanation: `Record length ${r - l + 1}, then subtract nums[${l}] and advance l to try for a shorter valid window.`,
              }
            : undefined,
      });

      while (currSum >= target) {
        best = Math.min(best, r - l + 1);
        const shrinkStates: Record<number, ItemState> = {};
        for (let i = l; i <= r; i++) shrinkStates[i] = i === l ? 'swapping' : 'sorted';
        steps.push({
          visual: makeArrayVisual(nums, shrinkStates, { [l]: 'pop l', [r]: 'r' }, `Valid! len=${r - l + 1}, best=${best}. Shrinking l.`),
          codeLine: 5,
          variables: { l, r, curr_sum: currSum, best },
          ioTrace: { input: inputStr, currentOutput: `best len = ${best}`, log: `Valid len=${r - l + 1} -> shrink l (remove ${nums[l]})` },
          explanation: `Window [${l}..${r}] has sum ${currSum} ≥ ${target}. Updated best = ${best}, now removing nums[${l}] = ${nums[l]}.`,
        });
        currSum -= nums[l];
        l++;
      }
    }

    steps.push({
      visual: makeArrayVisual(nums, {}, {}, `Minimum length = ${best === Infinity ? 0 : best}`),
      codeLine: 5,
      variables: { result: best === Infinity ? 0 : best },
      ioTrace: { input: inputStr, currentOutput: String(best === Infinity ? 0 : best), log: `Done! Min length = ${best === Infinity ? 0 : best}` },
      explanation: `Sliding Window complete! Shortest subarray with sum ≥ ${target} has length ${best === Infinity ? 0 : best}.`,
    });
    return { steps };
  },
};

export const prefixSumHashmap: AlgorithmModule = {
  id: 'prefix-sum-hashmap',
  name: 'Prefix Sum + HashMap',
  category: 'core-linear',
  visualizerType: 'array',
  summary: 'Counts subarrays summing to k (even with negative numbers!) by tracking running prefix_sum frequencies in a Python dict.',
  inputPlaceholder: '1, 2, 3, -2, 2 | 3',
  inputHelp: 'Format: numbers (negatives ok!) | target k',
  presets: [
    { label: 'With Negatives (LC 560)', input: '1, 2, 3, -2, 2 | 3' },
    { label: 'All Ones', input: '1, 1, 1 | 2' },
  ],
  pseudocode: [
    'count = 0; prefix = 0; freq = {0: 1}',
    'for x in nums:',
    '    prefix += x',
    '    count += freq.get(prefix - k, 0)',
    '    freq[prefix] = freq.get(prefix, 0) + 1',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(n)',
    explanation: 'Because subarray(j..i) = prefix[i] - prefix[j-1], checking `prefix - k` in a HashMap finds all valid subarrays ending at i in O(1).',
  },
  interviewPrep: {
    pattern: 'Prefix Sum + Frequency Map',
    gotcha: 'CRITICAL: Always initialize `freq = {0: 1}`! Without it, you miss subarrays starting at index 0 whose sum equals k.',
    classicProblems: ['Subarray Sum Equals K (LC 560)', 'Contiguous Array', 'Subarray Sums Divisible by K'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: numbers | k (e.g. 1, 2, 3, -2, 2 | 3)' };
    const parsed = parseNumberArray(parts[0], 2, 10);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const k = Number(parts[1].trim());
    if (Number.isNaN(k)) return { steps: [], error: 'k must be a number.' };

    const nums = parsed.values;
    const freq = new Map<number, number>([[0, 1]]);
    let prefix = 0;
    let count = 0;
    const steps: AlgorithmStep[] = [];
    const inputStr = `nums=[${nums.join(', ')}], k=${k}`;

    steps.push({
      visual: makeArrayVisual(nums, {}, {}, 'Init freq = {0: 1}, prefix = 0, count = 0'),
      codeLine: 0,
      variables: { prefix: 0, k, count: 0, freq: '{0: 1}' },
      ioTrace: { input: inputStr, currentOutput: 'count = 0', log: 'Initialize freq={0:1}' },
      explanation: 'Initialize freq = {0: 1} to handle subarrays starting from index 0.',
    });

    for (let i = 0; i < nums.length; i++) {
      prefix += nums[i];
      const need = prefix - k;
      const hits = freq.get(need) ?? 0;
      count += hits;

      const states: Record<number, ItemState> = {};
      for (let j = 0; j < i; j++) states[j] = 'sorted';
      states[i] = hits > 0 ? 'found' : 'active';

      steps.push({
        visual: makeArrayVisual(nums, states, { [i]: `p=${prefix}` }, `prefix=${prefix}, need (prefix-k)=${need} -> +${hits} match(es)`),
        codeLine: 3,
        variables: { i, x: nums[i], prefix, 'prefix-k': need, added: hits, count },
        ioTrace: { input: inputStr, currentOutput: `count = ${count}`, log: `i=${i}: prefix=${prefix}, freq[${need}]=${hits} -> count=${count}` },
        explanation: `prefix = ${prefix}. Look up freq[${need}] = ${hits} → total count = ${count}.`,
        challenge:
          i === 1
            ? {
                type: 'predict',
                prompt: `Why do we initialize freq = {0: 1} before the loop?`,
                options: ['To count subarrays starting at index 0', 'To prevent division by zero', 'To sort the prefix sums'],
                expectedAnswer: 'To count subarrays starting at index 0',
                hint: 'If prefix == k at index i, then prefix - k == 0.',
                explanation: 'When prefix == k, prefix - k = 0; having freq[0] = 1 counts the subarray nums[0..i].',
              }
            : undefined,
      });

      freq.set(prefix, (freq.get(prefix) ?? 0) + 1);
    }

    return { steps };
  },
};

export const binarySearchOnAnswer: AlgorithmModule = {
  id: 'binary-search-answer',
  name: 'Binary Search on Answer (Koko)',
  category: 'core-linear',
  visualizerType: 'array',
  summary: 'Binary searches over a monotonic answer space [1..max(piles)] using a feasibility predicate `can_finish(speed)`.',
  inputPlaceholder: '3, 6, 7, 11 | 8',
  inputHelp: 'Format: banana piles | H hours (Koko Eating Bananas)',
  presets: [
    { label: 'Classic LC 875', input: '3, 6, 7, 11 | 8' },
    { label: 'Tight Deadline', input: '5, 10, 15, 20 | 5' },
  ],
  pseudocode: [
    'l, r = 1, max(piles)',
    'while l < r:',
    '    mid = (l + r) // 2',
    '    hours = sum(ceil(p / mid) for p in piles)',
    '    if hours <= h: r = mid',
    '    else: l = mid + 1',
    'return l',
  ],
  complexity: {
    timeBest: 'O(n log M)',
    timeAverage: 'O(n log M)',
    timeWorst: 'O(n log M)',
    space: 'O(1)',
    explanation: 'M = max(piles). Binary search runs O(log M) iterations, each checking feasibility across n piles in O(n).',
  },
  interviewPrep: {
    pattern: 'Binary Search on Monotonic Answer Space (l < r, r = mid)',
    gotcha: 'Notice `while l < r` with `r = mid` (not `mid - 1`) because `mid` might BE the minimum valid answer! Use `l = mid + 1` when `mid` fails.',
    classicProblems: ['Koko Eating Bananas', 'Capacity To Ship Packages Within D Days', 'Split Array Largest Sum'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: piles | hours (e.g. 3, 6, 7, 11 | 8)' };
    const parsed = parseNumberArray(parts[0], 2, 8);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const h = Number(parts[1].trim());
    if (Number.isNaN(h) || h < parsed.values.length) return { steps: [], error: 'Hours must be ≥ number of piles.' };

    const piles = parsed.values;
    let l = 1;
    let r = Math.max(...piles);
    const steps: AlgorithmStep[] = [];
    const inputStr = `piles=[${piles.join(', ')}], H=${h}`;

    while (l < r) {
      const mid = Math.floor((l + r) / 2);
      const hours = piles.reduce((acc, p) => acc + Math.ceil(p / mid), 0);
      const ok = hours <= h;

      steps.push({
        visual: makeArrayVisual(piles, {}, {}, `Testing speed mid = ${mid}: takes ${hours}h vs H=${h}h (${ok ? 'FEASIBLE' : 'TOO SLOW'})`),
        codeLine: ok ? 4 : 5,
        variables: { l, r, mid_speed: mid, hours_needed: hours, H: h },
        ioTrace: { input: inputStr, currentOutput: `Range [${l}..${r}]`, log: `speed=${mid} -> ${hours}h (${ok ? 'r=mid' : 'l=mid+1'})` },
        explanation: ok
          ? `Speed ${mid} takes ${hours}h ≤ ${h}h, feasible! Keep mid and search slower speeds: r = ${mid}.`
          : `Speed ${mid} takes ${hours}h > ${h}h, too slow! Discard mid and search faster: l = ${mid + 1}.`,
        challenge: {
          type: 'predict',
          prompt: `Speed mid=${mid} needs ${hours}h (limit H=${h}h). How do we update [l, r]?`,
          options: ['r = mid', 'l = mid + 1'],
          expectedAnswer: ok ? 'r = mid' : 'l = mid + 1',
          hint: 'If feasible, mid might be the minimum answer so keep it (r = mid). If too slow, mid cannot work (l = mid + 1).',
          explanation: ok ? `${hours} ≤ ${h} works, so set r = mid (${mid}).` : `${hours} > ${h} fails, so set l = mid + 1 (${mid + 1}).`,
        },
      });

      if (ok) r = mid;
      else l = mid + 1;
    }

    const doneStates: Record<number, ItemState> = {};
    piles.forEach((_, idx) => (doneStates[idx] = 'sorted'));
    steps.push({
      visual: makeArrayVisual(piles, doneStates, {}, `Minimum valid eating speed = ${l}`),
      codeLine: 6,
      variables: { min_speed: l },
      ioTrace: { input: inputStr, currentOutput: `Min speed = ${l}`, log: `Converged at l = r = ${l}` },
      explanation: `Converged at l = r = ${l}. Minimum eating speed is ${l} bananas/hour.`,
    });
    return { steps };
  },
};

export const quickselectAlgo: AlgorithmModule = {
  id: 'quickselect',
  name: 'Quickselect (Kth Smallest)',
  category: 'core-linear',
  visualizerType: 'array',
  summary: 'Finds the kth smallest element in O(n) average time by partitioning like QuickSort and recursing into ONLY one side.',
  inputPlaceholder: '7, 10, 4, 3, 20, 15 | 3',
  inputHelp: 'Format: numbers | k (1-indexed kth smallest)',
  presets: [
    { label: '3rd Smallest', input: '7, 10, 4, 3, 20, 15 | 3' },
    { label: '2nd Smallest', input: '9, 2, 8, 1, 5, 6 | 2' },
  ],
  pseudocode: [
    'target = k - 1  # 0-indexed',
    'while l <= r:',
    '    p = partition(nums, l, r)',
    '    if p == target: return nums[p]',
    '    elif p < target: l = p + 1',
    '    else: r = p - 1',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n²)',
    space: 'O(1)',
    explanation: 'Work is n + n/2 + n/4 + ... = 2n = O(n) average! Randomizing the pivot prevents worst-case O(n²).',
  },
  interviewPrep: {
    pattern: 'Quickselect / Lomuto Partition',
    gotcha: 'For "Kth Largest", convert to 0-indexed target = len(nums) - k! Always mention randomized pivot selection.',
    classicProblems: ['Kth Largest Element in an Array', 'K Closest Points to Origin', 'Top K Frequent Elements'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: numbers | k (e.g. 7, 10, 4, 3, 20, 15 | 3)' };
    const parsed = parseNumberArray(parts[0], 2, 10);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const k = Number(parts[1].trim());
    if (!Number.isInteger(k) || k < 1 || k > parsed.values.length) {
      return { steps: [], error: `k must be between 1 and ${parsed.values.length}.` };
    }

    const nums = [...parsed.values];
    const target = k - 1;
    let l = 0;
    let r = nums.length - 1;
    const steps: AlgorithmStep[] = [];
    const inputStr = `nums=[${nums.join(', ')}], k=${k} (target idx ${target})`;

    while (l <= r) {
      const pivot = nums[r];
      let i = l;
      for (let j = l; j < r; j++) {
        if (nums[j] <= pivot) {
          [nums[i], nums[j]] = [nums[j], nums[i]];
          i++;
        }
      }
      [nums[i], nums[r]] = [nums[r], nums[i]];
      const p = i;

      const states: Record<number, ItemState> = {};
      for (let idx = 0; idx < nums.length; idx++) if (idx < l || idx > r) states[idx] = 'dimmed';
      states[p] = p === target ? 'found' : 'active';

      steps.push({
        visual: makeArrayVisual(nums, states, { [p]: `p=${p}` }, `Partitioned around pivot ${pivot} -> landed at p=${p} (target idx=${target})`),
        codeLine: p === target ? 3 : p < target ? 4 : 5,
        variables: { l, r, pivot, p, target },
        ioTrace: {
          input: inputStr,
          currentOutput: p === target ? `Found: ${nums[p]}` : `Searching [${l}..${r}]`,
          log: `Pivot ${pivot} at p=${p} vs target=${target}`,
        },
        explanation:
          p === target
            ? `p == target (${target})! The ${k}th smallest element is ${nums[p]}.`
            : p < target
            ? `p (${p}) < target (${target}): discard left half, search [${p + 1}..${r}].`
            : `p (${p}) > target (${target}): discard right half, search [${l}..${p - 1}].`,
        challenge:
          p !== target
            ? {
                type: 'predict',
                prompt: `Pivot landed at index ${p}, target index is ${target}. Which side do we recurse into?`,
                options: ['Right (l = p + 1)', 'Left (r = p - 1)'],
                expectedAnswer: p < target ? 'Right (l = p + 1)' : 'Left (r = p - 1)',
                hint: 'Compare p with target index.',
                explanation: p < target ? `Target ${target} is to the right of ${p}.` : `Target ${target} is to the left of ${p}.`,
              }
            : undefined,
      });

      if (p === target) return { steps };
      if (p < target) l = p + 1;
      else r = p - 1;
    }

    return { steps };
  },
};

export const kmpLps: AlgorithmModule = {
  id: 'kmp-lps',
  name: 'KMP String Matching (LPS Array)',
  category: 'core-linear',
  visualizerType: 'dp-table',
  summary: 'Builds the Longest Proper Prefix-Suffix (LPS) table so KMP never re-scans matched characters in the text (O(n + m)).',
  inputPlaceholder: 'ABABAC',
  inputHelp: 'Pattern string (3-10 uppercase letters) to build KMP LPS array',
  presets: [
    { label: 'Classic ABABAC', input: 'ABABAC' },
    { label: 'Repeating AABAACAABAA', input: 'AABAACAA' },
  ],
  pseudocode: [
    'lps = [0] * len(pat); length = 0; i = 1',
    'while i < len(pat):',
    '    if pat[i] == pat[length]:',
    '        length += 1; lps[i] = length; i += 1',
    '    elif length != 0: length = lps[length - 1]',
    '    else: lps[i] = 0; i += 1',
  ],
  complexity: {
    timeBest: 'O(n + m)',
    timeAverage: 'O(n + m)',
    timeWorst: 'O(n + m)',
    space: 'O(m)',
    explanation: 'Building LPS takes O(m) because `length` increases at most m times and decreases by at least 1 on fallback. Search then runs in O(n).',
  },
  interviewPrep: {
    pattern: 'KMP Prefix Function (LPS Table)',
    gotcha: 'On mismatch when `length != 0`, DO NOT increment `i`, fall back `length = lps[length - 1]` and re-compare pat[i]!',
    classicProblems: ['Find the Index of the First Occurrence in a String', 'Shortest Palindrome', 'Repeated Substring Pattern'],
  },
  generateSteps(rawInput) {
    const pat = rawInput.trim().toUpperCase();
    if (pat.length < 3 || pat.length > 10) return { steps: [], error: 'Enter a pattern of 3-10 characters (e.g. ABABAC).' };

    const lps = Array(pat.length).fill(0);
    const steps: AlgorithmStep[] = [];
    let length = 0;
    let i = 1;

    const makeTable = (activeI: number, cmpLen: number, formula: string) => ({
      kind: 'dp-table' as const,
      rowHeaders: ['char', 'lps[i]'],
      colHeaders: pat.split('').map((_, idx) => `${idx}`),
      cells: [
        pat.split('').map((ch, idx) => ({
          id: `c-${idx}`,
          value: ch,
          state: (idx === activeI ? 'active' : idx === cmpLen ? 'comparing' : 'default') as ItemState,
        })),
        lps.map((val, idx) => ({
          id: `l-${idx}`,
          value: val,
          state: (idx === activeI ? 'found' : idx < activeI ? 'sorted' : 'dimmed') as ItemState,
        })),
      ],
      formula,
    });

    while (i < pat.length) {
      const match = pat[i] === pat[length];
      if (match) {
        length++;
        lps[i] = length;
        steps.push({
          visual: makeTable(i, length - 1, `pat[${i}]=='${pat[i]}' matches pat[${length - 1}] → lps[${i}] = ${length}`),
          codeLine: 3,
          variables: { i, length, 'pat[i]': pat[i], [`lps[${i}]`]: length },
          ioTrace: { input: pat, currentOutput: `[${lps.join(', ')}]`, log: `Match! lps[${i}] = ${length}` },
          explanation: `pat[${i}] ('${pat[i]}') == pat[${length - 1}] ('${pat[length - 1]}'). Extend prefix length to ${length}.`,
        });
        i++;
      } else if (length !== 0) {
        const prevLen = length;
        length = lps[length - 1];
        steps.push({
          visual: makeTable(i, prevLen, `Mismatch '${pat[i]}' != '${pat[prevLen]}' → fallback length = lps[${prevLen - 1}] = ${length}`),
          codeLine: 4,
          variables: { i, old_length: prevLen, new_length: length },
          ioTrace: { input: pat, currentOutput: `[${lps.join(', ')}]`, log: `Fallback length ${prevLen} → ${length} (keep i=${i})` },
          explanation: `Mismatch! Do NOT advance i; fall back length = lps[${prevLen - 1}] = ${length}.`,
          challenge: {
            type: 'predict',
            prompt: `On mismatch when length=${prevLen} (>0), do we advance i or fall back length = lps[length - 1]?`,
            options: ['Fall back length (keep i)', 'Advance i += 1'],
            expectedAnswer: 'Fall back length (keep i)',
            hint: 'A shorter proper prefix might still match pat[i]!',
            explanation: 'We keep i fixed and try the next shorter prefix border at lps[length - 1].',
          },
        });
      } else {
        lps[i] = 0;
        steps.push({
          visual: makeTable(i, 0, `Mismatch with length=0 → lps[${i}] = 0, i += 1`),
          codeLine: 5,
          variables: { i, length: 0, [`lps[${i}]`]: 0 },
          ioTrace: { input: pat, currentOutput: `[${lps.join(', ')}]`, log: `No prefix match -> lps[${i}] = 0` },
          explanation: `pat[${i}] ('${pat[i]}') != pat[0] ('${pat[0]}') and length is 0, so lps[${i}] = 0.`,
        });
        i++;
      }
    }

    return { steps };
  },
};
