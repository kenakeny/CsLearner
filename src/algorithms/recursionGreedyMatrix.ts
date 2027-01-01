import { AlgorithmModule, AlgorithmStep, DpTableVisual, ItemState, TreeNode } from '../core/types';
import { makeArrayVisual, parseNumberArray } from './helpers';

export const backtrackingSubsets: AlgorithmModule = {
  id: 'backtracking-subsets',
  name: 'Backtracking (Subsets Decision Tree)',
  category: 'recursion-dp-greedy',
  visualizerType: 'tree',
  summary: 'Explores include/exclude decisions recursively with `path.append()`, recurse, and `path.pop()`, saving snapshots via `path[:]`.',
  inputPlaceholder: '1, 2, 3',
  inputHelp: '2-3 numbers to generate all 2ⁿ subsets',
  presets: [
    { label: 'Classic [1, 2, 3] (LC 78)', input: '1, 2, 3' },
    { label: 'Small [4, 7]', input: '4, 7' },
  ],
  pseudocode: [
    'res = []; path = []',
    'def dfs(i):',
    '    if i == len(nums): res.append(path[:]); return',
    '    path.append(nums[i]); dfs(i + 1)  # include',
    '    path.pop(); dfs(i + 1)            # exclude',
  ],
  complexity: {
    timeBest: 'O(n · 2ⁿ)',
    timeAverage: 'O(n · 2ⁿ)',
    timeWorst: 'O(n · 2ⁿ)',
    space: 'O(n) call stack',
    explanation: 'There are 2ⁿ subsets, and copying each subset with `path[:]` takes O(n) time.',
  },
  interviewPrep: {
    pattern: 'Backtracking (Choose → Explore → Unchoose)',
    gotcha: 'CRITICAL PYTHON BUG: Always append a COPY `res.append(path[:])` (or `path.copy()`), NEVER `res.append(path)`, otherwise all entries mutate to `[]`!',
    classicProblems: ['Subsets (LC 78)', 'Permutations (LC 46)', 'Combination Sum (LC 39)', 'N-Queens (LC 51)'],
  },
  generateSteps(rawInput) {
    const parsed = parseNumberArray(rawInput, 2, 3);
    if (parsed.error || !parsed.values) return { steps: [], error: 'Enter 2 or 3 numbers (e.g. 1, 2, 3).' };
    const nums = parsed.values;
    const steps: AlgorithmStep[] = [];
    const nodes: TreeNode[] = [];
    const res: string[] = [];

    function dfs(i: number, path: number[], id: string, xMin: number, xMax: number, parentId?: string) {
      const x = (xMin + xMax) / 2;
      const y = 14 + i * 24;
      const label = `[${path.join(',')}]`;
      const isLeaf = i === nums.length;
      nodes.push({ id, label, x, y, parentId, state: isLeaf ? 'found' : 'active' });

      if (isLeaf) {
        res.push(label);
        steps.push({
          visual: {
            kind: 'tree',
            nodes: nodes.map((n) => ({ ...n, state: n.id === id ? 'found' : n.state === 'active' ? 'sorted' : n.state })),
            auxLabel: 'Collected Subsets (res)',
            auxItems: [...res],
          },
          codeLine: 2,
          variables: { i, path: label, total_subsets: res.length },
          ioTrace: { input: `[${nums.join(', ')}]`, currentOutput: res.join(', '), log: `Leaf! res.append(${label})` },
          explanation: `Reached leaf (i == ${nums.length}). Saved snapshot path[:] = ${label}.`,
          challenge:
            res.length === 1
              ? {
                  type: 'predict',
                  prompt: 'In Python backtracking, why MUST we write `res.append(path[:])` instead of `res.append(path)`?',
                  options: ['path is mutated later by pop(); slicing saves a copy', 'path[:] sorts the list', 'Python forbids appending lists'],
                  expectedAnswer: 'path is mutated later by pop(); slicing saves a copy',
                  hint: 'Lists in Python are mutable references.',
                  explanation: 'Without slicing `path[:]`, every entry in `res` points to the same list object, which ends up empty `[]` after backtracking finishes!',
                }
              : undefined,
        });
        return;
      }

      steps.push({
        visual: {
          kind: 'tree',
          nodes: nodes.map((n) => ({ ...n, state: n.id === id ? 'active' : n.state === 'active' ? 'sorted' : n.state })),
          auxLabel: 'Collected Subsets (res)',
          auxItems: [...res],
        },
        codeLine: 3,
        variables: { i, choice: nums[i], path: label },
        ioTrace: { input: `[${nums.join(', ')}]`, currentOutput: res.join(', ') || '[]', log: `At ${label}: branch include/exclude ${nums[i]}` },
        explanation: `At path ${label}: decide whether to include or exclude ${nums[i]}.`,
      });

      const mid = (xMin + xMax) / 2;
      dfs(i + 1, [...path, nums[i]], `${id}-in`, xMin, mid, id);
      dfs(i + 1, [...path], `${id}-ex`, mid, xMax, id);
    }

    dfs(0, [], 'r', 4, 96);
    return { steps };
  },
};

export const coinChangeDp: AlgorithmModule = {
  id: 'coin-change-dp',
  name: '1D DP: Coin Change (Min Coins)',
  category: 'recursion-dp-greedy',
  visualizerType: 'dp-table',
  summary: 'Computes the fewest coins needed to make each amount 0..target by relaxing `dp[a] = min(dp[a], 1 + dp[a - coin])`.',
  inputPlaceholder: '1, 3, 4 | 6',
  inputHelp: 'Format: coin denominations | target amount (2-9)',
  presets: [
    { label: 'Greedy Fails! (1,3,4 → 6)', input: '1, 3, 4 | 6' },
    { label: 'Classic LC 322 (1,2,5 → 7)', input: '1, 2, 5 | 7' },
  ],
  pseudocode: [
    'dp = [inf] * (amount + 1); dp[0] = 0',
    'for a in range(1, amount + 1):',
    '    for c in coins:',
    '        if a - c >= 0:',
    '            dp[a] = min(dp[a], 1 + dp[a - c])',
    'return dp[amount] if dp[amount] != inf else -1',
  ],
  complexity: {
    timeBest: 'O(amount · coins)',
    timeAverage: 'O(amount · coins)',
    timeWorst: 'O(amount · coins)',
    space: 'O(amount)',
    explanation: 'Greedy fails on coins [1, 3, 4] for amount 6 (greedy picks 4+1+1 = 3 coins, DP finds 3+3 = 2 coins!).',
  },
  interviewPrep: {
    pattern: 'Unbounded Knapsack / 1D Bottom-Up DP',
    gotcha: 'Always verify whether Greedy works with a counterexample like coins=[1,3,4], target=6! That justifies DP immediately to your interviewer.',
    classicProblems: ['Coin Change (LC 322)', 'House Robber (LC 198)', 'Climbing Stairs (LC 70)'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: coins | amount (e.g. 1, 3, 4 | 6)' };
    const parsed = parseNumberArray(parts[0], 2, 5);
    if (parsed.error || !parsed.values || parsed.values.some((c) => c <= 0)) return { steps: [], error: 'Provide 2-5 positive coins.' };
    const amount = Number(parts[1].trim());
    if (!Number.isInteger(amount) || amount < 2 || amount > 9) return { steps: [], error: 'Amount must be 2..9.' };

    const coins = parsed.values;
    const dp = Array(amount + 1).fill(Infinity);
    dp[0] = 0;
    const steps: AlgorithmStep[] = [];

    const render = (activeA: number, formula: string): DpTableVisual => ({
      kind: 'dp-table',
      rowHeaders: ['min coins'],
      colHeaders: Array.from({ length: amount + 1 }, (_, a) => `a=${a}`),
      cells: [
        dp.map((v, a) => ({
          id: `0-${a}`,
          value: v === Infinity ? '∞' : v,
          state: (a === activeA ? 'active' : a < activeA ? 'sorted' : 'dimmed') as ItemState,
        })),
      ],
      formula,
    });

    for (let a = 1; a <= amount; a++) {
      for (const c of coins) {
        if (a - c >= 0 && dp[a - c] + 1 < dp[a]) {
          dp[a] = dp[a - c] + 1;
        }
      }
      steps.push({
        visual: render(a, `dp[${a}] = min(1 + dp[${a} - c]) = ${dp[a] === Infinity ? '∞' : dp[a]}`),
        codeLine: 4,
        variables: { amount: a, coins: `[${coins.join(',')}]`, [`dp[${a}]`]: dp[a] === Infinity ? '∞' : dp[a] },
        ioTrace: { input: rawInput, currentOutput: `dp[${a}] = ${dp[a] === Infinity ? '∞' : dp[a]}`, log: `Computed dp[${a}] = ${dp[a] === Infinity ? '∞' : dp[a]}` },
        explanation: `Minimum coins to make ${a} using [${coins.join(', ')}] is ${dp[a] === Infinity ? 'impossible' : dp[a]}.`,
        challenge:
          a === amount
            ? {
                type: 'predict',
                prompt: `For coins [${coins.join(', ')}] and target ${amount}, what is the minimum number of coins?`,
                expectedAnswer: String(dp[amount] === Infinity ? -1 : dp[amount]),
                hint: `Try every coin c and check 1 + dp[${amount} - c].`,
                explanation: `Optimal dp[${amount}] = ${dp[amount] === Infinity ? -1 : dp[amount]}.`,
              }
            : undefined,
      });
    }
    return { steps };
  },
};

export const editDistanceDp: AlgorithmModule = {
  id: 'edit-distance-dp',
  name: '2D DP: Edit Distance (Levenshtein)',
  category: 'recursion-dp-greedy',
  visualizerType: 'dp-table',
  summary: 'Computes the minimum Insert, Delete, or Replace operations to convert word1 into word2.',
  inputPlaceholder: 'HORSE | ROS',
  inputHelp: 'Format: word1 | word2 (2-5 chars each)',
  presets: [
    { label: 'Classic LC 72 (HORSE → ROS)', input: 'HORSE | ROS' },
    { label: 'CAT → CUT', input: 'CAT | CUT' },
  ],
  pseudocode: [
    'dp[i][0] = i; dp[0][j] = j  # base deletes/inserts',
    'for i in range(1, m+1):',
    '    for j in range(1, n+1):',
    '        if w1[i-1] == w2[j-1]: dp[i][j] = dp[i-1][j-1]',
    '        else: dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])',
  ],
  complexity: {
    timeBest: 'O(m · n)',
    timeAverage: 'O(m · n)',
    timeWorst: 'O(m · n)',
    space: 'O(m · n) or O(min(m, n))',
    explanation: 'Each cell compares delete (top), insert (left), and replace (diagonal) in O(1).',
  },
  interviewPrep: {
    pattern: '2D String Transformation DP',
    gotcha: 'Remember the 3 neighbors: top = DELETE, left = INSERT, diagonal = REPLACE (or free match if chars are equal)!',
    classicProblems: ['Edit Distance (LC 72)', 'Delete Operation for Two Strings', 'Interleaving String'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|').map((s) => s.trim().toUpperCase());
    if (parts.length !== 2 || parts[0].length > 5 || parts[1].length > 5 || !parts[0] || !parts[1]) {
      return { steps: [], error: 'Use format: WORD1 | WORD2 (1-5 chars each).' };
    }
    const [w1, w2] = parts;
    const m = w1.length;
    const n = w2.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    const steps: AlgorithmStep[] = [];
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const match = w1[i - 1] === w2[j - 1];
        dp[i][j] = match ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
      steps.push({
        visual: {
          kind: 'dp-table',
          rowHeaders: ['∅', ...w1.split('')],
          colHeaders: ['∅', ...w2.split('')],
          cells: dp.map((row, r) =>
            row.map((val, c) => ({
              id: `${r}-${c}`,
              value: r <= i ? val : '·',
              state: (r === i ? 'active' : r < i ? 'sorted' : 'dimmed') as ItemState,
            }))
          ),
          formula: `Completed row ${i} ('${w1[i - 1]}'): match → diag, mismatch → 1 + min(top, left, diag)`,
        },
        codeLine: 4,
        variables: { row: i, char: w1[i - 1], current_end: dp[i][n] },
        ioTrace: { input: `${w1} → ${w2}`, currentOutput: `Distance so far: ${dp[i][n]}`, log: `Row ${i} ('${w1[i - 1]}') filled` },
        explanation: `Computed edit distances for prefix "${w1.slice(0, i)}" against all prefixes of "${w2}".`,
        challenge:
          i === m
            ? {
                type: 'predict',
                prompt: `Final edit distance from "${w1}" to "${w2}" is dp[${m}][${n}]. What is it?`,
                expectedAnswer: String(dp[m][n]),
                hint: 'Check the bottom-right cell.',
                explanation: `Minimum edits to transform "${w1}" → "${w2}" is ${dp[m][n]}.`,
              }
            : undefined,
      });
    }
    return { steps };
  },
};

export const greedyJumpGame: AlgorithmModule = {
  id: 'greedy-jump-game',
  name: 'Greedy: Jump Game (Max Reach)',
  category: 'recursion-dp-greedy',
  visualizerType: 'array',
  summary: 'Tracks the farthest reachable index `max_reach` in one O(n) pass, fails immediately if `i > max_reach`.',
  inputPlaceholder: '2, 3, 1, 1, 4',
  inputHelp: 'Non-negative jump lengths (3-10 elements)',
  presets: [
    { label: 'Reachable (LC 55)', input: '2, 3, 1, 1, 4' },
    { label: 'Stuck at Zero!', input: '3, 2, 1, 0, 4' },
  ],
  pseudocode: [
    'max_reach = 0',
    'for i, jump in enumerate(nums):',
    '    if i > max_reach: return False',
    '    max_reach = max(max_reach, i + jump)',
    'return True',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(1)',
    explanation: 'Greedy beats O(n²) DP by maintaining a single invariant: the farthest index reachable so far.',
  },
  interviewPrep: {
    pattern: 'Greedy Reachability / Farthest Jump',
    gotcha: 'For Jump Game II (minimum jumps), use an implicit BFS window `[cur_end]` and increment jumps whenever `i == cur_end`!',
    classicProblems: ['Jump Game (LC 55)', 'Jump Game II (LC 45)', 'Gas Station (LC 134)', 'Task Scheduler (LC 621)'],
  },
  generateSteps(rawInput) {
    const parsed = parseNumberArray(rawInput, 3, 10);
    if (parsed.error || !parsed.values || parsed.values.some((x) => x < 0)) return { steps: [], error: 'Enter 3-10 non-negative integers.' };
    const nums = parsed.values;
    let maxReach = 0;
    const steps: AlgorithmStep[] = [];

    for (let i = 0; i < nums.length; i++) {
      if (i > maxReach) {
        steps.push({
          visual: makeArrayVisual(nums, { [i]: 'swapping' }, { [i]: 'STUCK' }, `i=${i} > max_reach=${maxReach} → Unreachable!`),
          codeLine: 2,
          variables: { i, max_reach: maxReach, result: 'False' },
          ioTrace: { input: rawInput, currentOutput: 'False', log: `Cannot reach index ${i}!` },
          explanation: `Index ${i} exceeds max_reach (${maxReach}), so we cannot jump past the zero wall. Return False.`,
        });
        return { steps };
      }
      const prevReach = maxReach;
      maxReach = Math.max(prevReach, i + nums[i]);
      const states: Record<number, ItemState> = {};
      for (let k = 0; k <= Math.min(maxReach, nums.length - 1); k++) states[k] = 'sorted';
      states[i] = 'active';
      steps.push({
        visual: makeArrayVisual(nums, states, { [i]: 'i' }, `At i=${i} (jump=${nums[i]}): max_reach = max(${prevReach}, ${i}+${nums[i]}) = ${maxReach}`),
        codeLine: 3,
        variables: { i, jump: nums[i], max_reach: maxReach },
        ioTrace: { input: rawInput, currentOutput: maxReach >= nums.length - 1 ? 'True (Reachable!)' : `max_reach=${maxReach}`, log: `i=${i} → max_reach=${maxReach}` },
        explanation: `From index ${i}, can jump up to ${i + nums[i]}. Farthest reachable index is now ${maxReach}.`,
        challenge:
          i === 1
            ? {
                type: 'predict',
                prompt: `At index ${i} with jump=${nums[i]}, what is the farthest index reachable directly from here (i + nums[i])?`,
                expectedAnswer: String(i + nums[i]),
                hint: `Compute i + nums[i] = ${i} + ${nums[i]}.`,
                explanation: `From index ${i}, you can jump up to index ${i + nums[i]}.`,
              }
            : undefined,
      });
    }
    return { steps };
  },
};

export const matrixSpiral: AlgorithmModule = {
  id: 'matrix-spiral',
  name: 'Matrix Traversal (Spiral Order)',
  category: 'recursion-dp-greedy',
  visualizerType: 'dp-table',
  summary: 'Peels a 2D matrix layer-by-layer using four shrinking boundaries: `top`, `bottom`, `left`, `right`.',
  inputPlaceholder: '3x4',
  inputHelp: 'Grid dimensions RxC (e.g. 3x4, max 4x4)',
  presets: [
    { label: '3×4 Matrix (LC 54)', input: '3x4' },
    { label: '4×4 Square', input: '4x4' },
  ],
  pseudocode: [
    'top, bottom, left, right = 0, R-1, 0, C-1',
    'while top <= bottom and left <= right:',
    '    walk right along top; top += 1',
    '    walk down along right; right -= 1',
    '    if top <= bottom: walk left along bottom; bottom -= 1',
    '    if left <= right: walk up along left; left += 1',
  ],
  complexity: {
    timeBest: 'O(R · C)',
    timeAverage: 'O(R · C)',
    timeWorst: 'O(R · C)',
    space: 'O(1) extra',
    explanation: 'Every cell is visited exactly once with four boundary integers.',
  },
  interviewPrep: {
    pattern: 'Matrix Boundary Simulation',
    gotcha: 'CRITICAL: Always re-check `if top <= bottom` before walking left and `if left <= right` before walking up, or rectangular matrices duplicate the middle row/column!',
    classicProblems: ['Spiral Matrix (LC 54)', 'Rotate Image (LC 48, Transpose + Reverse)', 'Set Matrix Zeroes (LC 73)'],
  },
  generateSteps(rawInput) {
    const m = rawInput.trim().toLowerCase().match(/^(\d+)x(\d+)$/);
    if (!m) return { steps: [], error: 'Use format RxC (e.g. 3x4, max 4x4).' };
    const R = Number(m[1]);
    const C = Number(m[2]);
    if (R < 2 || R > 4 || C < 2 || C > 4) return { steps: [], error: 'Rows and cols must be 2..4.' };

    const grid = Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => r * C + c + 1));
    const visited = new Set<string>();
    const out: number[] = [];
    const steps: AlgorithmStep[] = [];

    let top = 0, bottom = R - 1, left = 0, right = C - 1;
    const snap = (dir: string, line: number, newly: [number, number][]) => {
      steps.push({
        visual: {
          kind: 'dp-table',
          rowHeaders: Array.from({ length: R }, (_, r) => `r=${r}`),
          colHeaders: Array.from({ length: C }, (_, c) => `c=${c}`),
          cells: grid.map((row, r) =>
            row.map((val, c) => ({
              id: `${r}-${c}`,
              value: val,
              state: (newly.some(([nr, nc]) => nr === r && nc === c) ? 'active' : visited.has(`${r}-${c}`) ? 'sorted' : 'default') as ItemState,
            }))
          ),
          formula: `${dir} | bounds: top=${top}, bottom=${bottom}, left=${left}, right=${right}`,
        },
        codeLine: line,
        variables: { top, bottom, left, right, collected: out.length },
        ioTrace: { input: `${R}×${C}`, currentOutput: `[${out.join(', ')}]`, log: `${dir}: added [${newly.map(([r, c]) => grid[r][c]).join(', ')}]` },
        explanation: `${dir}. Updated shrinking matrix boundaries.`,
        challenge:
          steps.length === 1
            ? {
                type: 'predict',
                prompt: 'Why must Spiral Matrix re-check `if top <= bottom` before walking left along the bottom row?',
                options: ['To avoid re-visiting the middle row in rectangular matrices', 'To prevent negative indices', 'To sort the output'],
                expectedAnswer: 'To avoid re-visiting the middle row in rectangular matrices',
                hint: 'After walking right along top, `top += 1` may have crossed `bottom`!',
                explanation: 'On an odd-row rectangular matrix like 3x4, the last horizontal pass walks right and increments `top` past `bottom`, so walking left without checking would duplicate that row.',
              }
            : undefined,
      });
    };

    while (top <= bottom && left <= right) {
      const a: [number, number][] = [];
      for (let c = left; c <= right; c++) { visited.add(`${top}-${c}`); out.push(grid[top][c]); a.push([top, c]); }
      top++;
      snap('Walk RIGHT along top', 2, a);

      const b: [number, number][] = [];
      for (let r = top; r <= bottom; r++) { visited.add(`${r}-${right}`); out.push(grid[r][right]); b.push([r, right]); }
      right--;
      if (b.length) snap('Walk DOWN along right', 3, b);

      if (top <= bottom) {
        const d: [number, number][] = [];
        for (let c = right; c >= left; c--) { visited.add(`${bottom}-${c}`); out.push(grid[bottom][c]); d.push([bottom, c]); }
        bottom--;
        if (d.length) snap('Walk LEFT along bottom', 4, d);
      }
      if (left <= right) {
        const u: [number, number][] = [];
        for (let r = bottom; r >= top; r--) { visited.add(`${r}-${left}`); out.push(grid[r][left]); u.push([r, left]); }
        left++;
        if (u.length) snap('Walk UP along left', 5, u);
      }
    }
    return { steps };
  },
};
