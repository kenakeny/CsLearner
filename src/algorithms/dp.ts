import { AlgorithmModule, AlgorithmStep, DpTableVisual, ItemState } from '../core/types';

export const fibonacciDp: AlgorithmModule = {
  id: 'fibonacci-dp',
  name: 'Fibonacci (Bottom-Up DP)',
  category: 'recursion-dp-greedy',
  visualizerType: 'dp-table',
  summary: 'Computes the nth Fibonacci number by filling a 1D DP table from base cases upward, avoiding exponential O(2ⁿ) recomputation.',
  inputPlaceholder: '7',
  inputHelp: 'Single integer n (2 to 10)',
  presets: [
    { label: 'n = 7', input: '7' },
    { label: 'n = 5', input: '5' },
    { label: 'n = 9', input: '9' },
  ],
  pseudocode: [
    'dp[0] = 0, dp[1] = 1',
    'for i = 2 to n:',
    '  dp[i] = dp[i - 1] + dp[i - 2]',
    'return dp[n]',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(n) table / O(1) optimized',
    explanation: 'Naive recursion is O(2ⁿ). Tabulation computes each subproblem once in O(n) time, and can be space-optimized to O(1) by tracking only the last two values.',
  },
  interviewPrep: {
    pattern: '1D Dynamic Programming',
    gotcha: 'Always mention the O(1) space optimization in interviews once you explain the O(n) DP table!',
    classicProblems: ['Climbing Stairs', 'House Robber', 'Min Cost Climbing Stairs'],
  },
  generateSteps(rawInput) {
    const n = Number(rawInput.trim());
    if (!Number.isInteger(n) || n < 2 || n > 10) {
      return { steps: [], error: 'Enter an integer n between 2 and 10.' };
    }

    const dp: (number | string)[] = Array(n + 1).fill('?');
    dp[0] = 0;
    dp[1] = 1;
    const steps: AlgorithmStep[] = [];

    const makeTable = (states: Record<number, ItemState>, formula?: string): DpTableVisual => ({
      kind: 'dp-table',
      rowHeaders: ['dp[i]'],
      colHeaders: Array.from({ length: n + 1 }, (_, i) => `i=${i}`),
      cells: [
        dp.map((v, i) => ({
          id: `0-${i}`,
          value: v,
          state: states[i] ?? (v === '?' ? 'dimmed' : 'sorted'),
        })),
      ],
      formula,
    });

    steps.push({
      visual: makeTable({ 0: 'found', 1: 'found' }, 'Base cases: dp[0] = 0, dp[1] = 1'),
      codeLine: 0,
      variables: { n, 'dp[0]': 0, 'dp[1]': 1 },
      ioTrace: { input: `n = ${n}`, currentOutput: 'Computing...', log: 'Set base cases dp[0]=0, dp[1]=1' },
      explanation: 'Initialize base cases dp[0] = 0 and dp[1] = 1.',
    });

    for (let i = 2; i <= n; i++) {
      const a = dp[i - 1] as number;
      const b = dp[i - 2] as number;
      const ans = a + b;

      steps.push({
        visual: makeTable({ [i - 1]: 'comparing', [i - 2]: 'comparing', [i]: 'active' }, `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${a} + ${b}`),
        codeLine: 2,
        variables: { i, 'dp[i-1]': a, 'dp[i-2]': b },
        ioTrace: { input: `n = ${n}`, currentOutput: `dp[${i}] = ?`, log: `Compute dp[${i}] = ${a} + ${b}` },
        explanation: `Compute dp[${i}] by summing dp[${i - 1}] (${a}) and dp[${i - 2}] (${b}).`,
        challenge:
          i <= 4 || i === n
            ? {
                type: 'predict',
                prompt: `What value goes into dp[${i}]? (dp[${i - 1}]=${a}, dp[${i - 2}]=${b})`,
                expectedAnswer: String(ans),
                hint: `Add the two previous cells: ${a} + ${b}.`,
                explanation: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${a} + ${b} = ${ans}.`,
              }
            : undefined,
      });

      dp[i] = ans;
      steps.push({
        visual: makeTable({ [i]: 'found' }, `dp[${i}] = ${ans}`),
        codeLine: 2,
        variables: { i, [`dp[${i}]`]: ans },
        ioTrace: { input: `n = ${n}`, currentOutput: `dp[${i}] = ${ans}`, log: `Filled dp[${i}] = ${ans}` },
        explanation: `Stored dp[${i}] = ${ans}.`,
      });
    }

    steps.push({
      visual: makeTable({ [n]: 'found' }, `Answer: dp[${n}] = ${dp[n]}`),
      codeLine: 3,
      variables: { n, result: dp[n] as number },
      ioTrace: { input: `n = ${n}`, currentOutput: String(dp[n]), log: `Return dp[${n}] = ${dp[n]}` },
      explanation: `Finished! The ${n}th Fibonacci number is ${dp[n]}.`,
    });

    return { steps };
  },
};

export const knapsackDp: AlgorithmModule = {
  id: 'knapsack-01',
  name: '0/1 Knapsack (2D DP)',
  category: 'recursion-dp-greedy',
  visualizerType: 'dp-table',
  summary: 'Maximizes total value within a weight capacity by deciding whether to take or skip each item.',
  inputPlaceholder: 'w:1,3,4 | v:15,20,30 | cap:4',
  inputHelp: 'Format: w:weights | v:values | cap:capacity (max 4 items, cap ≤ 6)',
  presets: [
    { label: 'Classic 3 Items', input: 'w:1,3,4 | v:15,20,30 | cap:4' },
    { label: 'Greedy Trap', input: 'w:2,3,4 | v:3,4,5 | cap:5' },
  ],
  pseudocode: [
    'dp[0..n][0..cap] = 0',
    'for i = 1 to n:',
    '  for c = 1 to cap:',
    '    if weight[i] <= c:',
    '      dp[i][c] = max(dp[i-1][c], val[i] + dp[i-1][c - weight[i]])',
    '    else: dp[i][c] = dp[i-1][c]',
  ],
  complexity: {
    timeBest: 'O(n · W)',
    timeAverage: 'O(n · W)',
    timeWorst: 'O(n · W)',
    space: 'O(n · W) or O(W)',
    explanation: 'Pseudo-polynomial time proportional to items × capacity. Can be space-optimized to a single 1D array iterated backwards.',
  },
  interviewPrep: {
    pattern: '0/1 Knapsack / Subset Sum DP',
    gotcha: 'When optimizing 0/1 Knapsack to 1D space, iterate capacity RIGHT-TO-LEFT so each item is used at most once!',
    classicProblems: ['Partition Equal Subset Sum', 'Target Sum', 'Coin Change (Unbounded Knapsack)'],
  },
  generateSteps(rawInput) {
    const match = rawInput.match(/w:\s*([^|]+?)\s*\|\s*v:\s*([^|]+?)\s*\|\s*cap:\s*(\d+)/i);
    if (!match) return { steps: [], error: 'Use format: w:1,3,4 | v:15,20,30 | cap:4' };
    const weights = match[1].split(',').map((s) => Number(s.trim()));
    const values = match[2].split(',').map((s) => Number(s.trim()));
    const cap = Number(match[3]);
    if (
      weights.length !== values.length ||
      weights.length < 1 ||
      weights.length > 4 ||
      cap < 1 ||
      cap > 6 ||
      weights.some((x) => Number.isNaN(x) || x < 1) ||
      values.some((x) => Number.isNaN(x) || x < 0)
    ) {
      return { steps: [], error: 'Provide 1-4 valid positive weights/values and capacity 1-6.' };
    }

    const n = weights.length;
    const dp: number[][] = Array.from({ length: n + 1 }, () => Array(cap + 1).fill(0));
    const filled = new Set<string>();
    for (let c = 0; c <= cap; c++) filled.add(`0-${c}`);
    for (let i = 0; i <= n; i++) filled.add(`${i}-0`);

    const makeTable = (active?: [number, number], deps: [number, number][] = [], formula?: string): DpTableVisual => ({
      kind: 'dp-table',
      rowHeaders: ['0 items', ...weights.map((w, idx) => `Item ${idx + 1} (w=${w},v=${values[idx]})`)],
      colHeaders: Array.from({ length: cap + 1 }, (_, c) => `c=${c}`),
      cells: dp.map((row, r) =>
        row.map((val, c) => {
          const id = `${r}-${c}`;
          let state: ItemState = filled.has(id) ? 'sorted' : 'dimmed';
          if (deps.some(([dr, dc]) => dr === r && dc === c)) state = 'comparing';
          if (active && active[0] === r && active[1] === c) state = 'active';
          return { id, value: filled.has(id) || (active && active[0] === r && active[1] === c) ? val : '·', state };
        })
      ),
      formula,
    });

    const steps: AlgorithmStep[] = [];
    steps.push({
      visual: makeTable(undefined, [], 'Base row & col = 0 (0 items or 0 capacity → value 0)'),
      codeLine: 0,
      variables: { items: n, capacity: cap },
      ioTrace: { input: rawInput, currentOutput: 'Max value: 0', log: 'Initialized base cases to 0' },
      explanation: 'With 0 items or 0 capacity, maximum achievable value is 0.',
    });

    for (let i = 1; i <= n; i++) {
      const w = weights[i - 1];
      const v = values[i - 1];
      for (let c = 1; c <= cap; c++) {
        const skip = dp[i - 1][c];
        const canTake = w <= c;
        const take = canTake ? v + dp[i - 1][c - w] : -1;
        const best = canTake ? Math.max(skip, take) : skip;
        const deps: [number, number][] = canTake ? [[i - 1, c], [i - 1, c - w]] : [[i - 1, c]];

        if (canTake && c === cap) {
          steps.push({
            visual: makeTable([i, c], deps, `dp[${i}][${c}] = max(skip=${skip}, take=${v}+dp[${i - 1}][${c - w}]=${take})`),
            codeLine: 4,
            variables: { item: i, w, v, c, skip, take },
            ioTrace: { input: rawInput, currentOutput: `Computing dp[${i}][${c}]...`, log: `Decide take vs skip for Item ${i} at cap=${c}` },
            explanation: `Item ${i} (w=${w}, v=${v}) fits in capacity ${c}. Compare skipping (${skip}) vs taking (${v} + ${dp[i - 1][c - w]} = ${take}).`,
            challenge: {
              type: 'predict',
              prompt: `At Item ${i} (w=${w}, v=${v}), capacity=${c}: skip=${skip}, take=${take}. What is dp[${i}][${c}]?`,
              expectedAnswer: String(best),
              hint: `Choose max(skip, take) = max(${skip}, ${take}).`,
              explanation: `Taking gives ${take} vs skipping gives ${skip}; max is ${best}.`,
            },
          });
        }

        dp[i][c] = best;
        filled.add(`${i}-${c}`);
        steps.push({
          visual: makeTable([i, c], deps, canTake ? `max(${skip}, ${v} + ${dp[i - 1][c - w]}) = ${best}` : `w=${w} > c=${c} → skip (${skip})`),
          codeLine: canTake ? 4 : 5,
          variables: { i, c, w, v, [`dp[${i}][${c}]`]: best },
          ioTrace: { input: rawInput, currentOutput: `Current best: ${dp[i][c]}`, log: `dp[${i}][${c}] = ${best}` },
          explanation: canTake
            ? `Item ${i} fits: max(skip=${skip}, take=${take}) = ${best}.`
            : `Item ${i} (w=${w}) is too heavy for capacity ${c}, so copy skip value ${skip}.`,
        });
      }
    }

    steps.push({
      visual: makeTable([n, cap], [], `Optimal Max Value = dp[${n}][${cap}] = ${dp[n][cap]}`),
      codeLine: 4,
      variables: { maxValue: dp[n][cap] },
      ioTrace: { input: rawInput, currentOutput: `Max Value = ${dp[n][cap]}`, log: `Done! Answer = ${dp[n][cap]}` },
      explanation: `0/1 Knapsack complete! Maximum value for capacity ${cap} is ${dp[n][cap]}.`,
    });

    return { steps };
  },
};

export const lcsDp: AlgorithmModule = {
  id: 'lcs-dp',
  name: 'Longest Common Subsequence',
  category: 'recursion-dp-greedy',
  visualizerType: 'dp-table',
  summary: 'Finds the length of the longest subsequence shared by two strings using a 2D DP table.',
  inputPlaceholder: 'ABCDE | ACE',
  inputHelp: 'Format: string1 | string2 (2-6 chars each)',
  presets: [
    { label: 'Classic (ABCDE / ACE)', input: 'ABCDE | ACE' },
    { label: 'DNA Match (AGGTAB / GXTXAYB)', input: 'AGGTA | GXTXA' },
  ],
  pseudocode: [
    'dp[0..m][0..n] = 0',
    'for i = 1 to m, j = 1 to n:',
    '  if s1[i-1] == s2[j-1]:',
    '    dp[i][j] = 1 + dp[i-1][j-1]',
    '  else:',
    '    dp[i][j] = max(dp[i-1][j], dp[i][j-1])',
  ],
  complexity: {
    timeBest: 'O(m · n)',
    timeAverage: 'O(m · n)',
    timeWorst: 'O(m · n)',
    space: 'O(m · n) or O(min(m, n))',
    explanation: 'Fills an (m+1) × (n+1) grid in O(m·n) time. Space can be reduced to two rows O(min(m, n)) if only length is needed.',
  },
  interviewPrep: {
    pattern: '2D String DP (Two Sequences)',
    gotcha: 'Subsequence does NOT require contiguous characters (unlike Substring). Match = diagonal + 1; mismatch = max(top, left).',
    classicProblems: ['Longest Common Subsequence', 'Edit Distance', 'Distinct Subsequences'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|').map((s) => s.trim().toUpperCase());
    if (parts.length !== 2 || parts[0].length < 1 || parts[1].length < 1 || parts[0].length > 6 || parts[1].length > 6) {
      return { steps: [], error: 'Use format: STR1 | STR2 (each 1-6 characters).' };
    }
    const [s1, s2] = parts;
    const m = s1.length;
    const n = s2.length;
    const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    const filled = new Set<string>();
    for (let i = 0; i <= m; i++) filled.add(`${i}-0`);
    for (let j = 0; j <= n; j++) filled.add(`0-${j}`);

    const makeTable = (active?: [number, number], deps: [number, number][] = [], formula?: string): DpTableVisual => ({
      kind: 'dp-table',
      rowHeaders: ['∅', ...s1.split('')],
      colHeaders: ['∅', ...s2.split('')],
      cells: dp.map((row, r) =>
        row.map((val, c) => {
          const id = `${r}-${c}`;
          let state: ItemState = filled.has(id) ? 'sorted' : 'dimmed';
          if (deps.some(([dr, dc]) => dr === r && dc === c)) state = 'comparing';
          if (active && active[0] === r && active[1] === c) state = 'active';
          return { id, value: filled.has(id) || (active && active[0] === r && active[1] === c) ? val : '·', state };
        })
      ),
      formula,
    });

    const steps: AlgorithmStep[] = [];
    steps.push({
      visual: makeTable(undefined, [], 'Empty prefix row & column = 0'),
      codeLine: 0,
      variables: { s1, s2 },
      ioTrace: { input: `${s1} vs ${s2}`, currentOutput: 'LCS length: 0', log: 'Initialized base cases to 0' },
      explanation: `Comparing "${s1}" and "${s2}". Base cases with empty prefix ∅ have LCS length 0.`,
    });

    let challengesAdded = 0;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const match = s1[i - 1] === s2[j - 1];
        const val = match ? 1 + dp[i - 1][j - 1] : Math.max(dp[i - 1][j], dp[i][j - 1]);
        const deps: [number, number][] = match ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]];

        if ((match || (i === m && j === n)) && challengesAdded < 3) {
          challengesAdded++;
          steps.push({
            visual: makeTable([i, j], deps, match ? `'${s1[i - 1]}' == '${s2[j - 1]}' → 1 + diag` : `'${s1[i - 1]}' != '${s2[j - 1]}' → max(top, left)`),
            codeLine: match ? 3 : 5,
            variables: { i, j, char1: s1[i - 1], char2: s2[j - 1] },
            ioTrace: { input: `${s1} vs ${s2}`, currentOutput: `LCS so far: ${dp[m][n]}`, log: `Compare '${s1[i - 1]}' and '${s2[j - 1]}'` },
            explanation: `Comparing '${s1[i - 1]}' and '${s2[j - 1]}' at cell (${i}, ${j}).`,
            challenge: {
              type: 'predict',
              prompt: `Comparing '${s1[i - 1]}' and '${s2[j - 1]}' at (${i},${j}): what value goes into dp[${i}][${j}]?`,
              expectedAnswer: String(val),
              hint: match
                ? `Characters match! Take 1 + diagonal cell dp[${i - 1}][${j - 1}] (${dp[i - 1][j - 1]}).`
                : `Mismatch! Take max(top=${dp[i - 1][j]}, left=${dp[i][j - 1]}).`,
              explanation: match
                ? `'${s1[i - 1]}' == '${s2[j - 1]}' → 1 + ${dp[i - 1][j - 1]} = ${val}.`
                : `'${s1[i - 1]}' != '${s2[j - 1]}' → max(${dp[i - 1][j]}, ${dp[i][j - 1]}) = ${val}.`,
            },
          });
        }

        dp[i][j] = val;
        filled.add(`${i}-${j}`);
        steps.push({
          visual: makeTable([i, j], deps, match ? `'${s1[i - 1]}'=='${s2[j - 1]}' → 1 + ${dp[i - 1][j - 1]} = ${val}` : `max(${dp[i - 1][j]}, ${dp[i][j - 1]}) = ${val}`),
          codeLine: match ? 3 : 5,
          variables: { i, j, [`dp[${i}][${j}]`]: val },
          ioTrace: { input: `${s1} vs ${s2}`, currentOutput: `LCS length: ${val}`, log: `dp[${i}][${j}] = ${val}` },
          explanation: match
            ? `Match '${s1[i - 1]}'! dp[${i}][${j}] = 1 + dp[${i - 1}][${j - 1}] = ${val}.`
            : `Mismatch ('${s1[i - 1]}' ≠ '${s2[j - 1]}'). dp[${i}][${j}] = max(top, left) = ${val}.`,
        });
      }
    }

    steps.push({
      visual: makeTable([m, n], [], `Final LCS Length = dp[${m}][${n}] = ${dp[m][n]}`),
      codeLine: 5,
      variables: { lcsLength: dp[m][n] },
      ioTrace: { input: `${s1} vs ${s2}`, currentOutput: `LCS Length = ${dp[m][n]}`, log: `Done! LCS length = ${dp[m][n]}` },
      explanation: `LCS complete! Longest common subsequence length between "${s1}" and "${s2}" is ${dp[m][n]}.`,
    });

    return { steps };
  },
};
