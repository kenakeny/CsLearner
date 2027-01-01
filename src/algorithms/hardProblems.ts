import { AlgorithmModule, AlgorithmStep, DpTableVisual, GraphEdge, GraphNode, ItemState } from '../core/types';
import { makeArrayVisual, parseNumberArray } from './helpers';

export const medianTwoSorted: AlgorithmModule = {
  id: 'median-two-sorted',
  name: 'Median of Two Sorted Arrays (LC 4)',
  category: 'core-linear',
  visualizerType: 'dp-table',
  difficulty: 'Hard',
  summary: 'Binary searches the partition cut `i` on the smaller array so `leftA ≤ rightB` and `leftB ≤ rightA`, finding the median in O(log(min(m, n))).',
  inputPlaceholder: '1, 3, 8 | 7, 9, 10, 11',
  inputHelp: 'Format: sorted A | sorted B (e.g. 1, 3, 8 | 7, 9, 10, 11)',
  presets: [
    { label: 'Odd Total (LC 4)', input: '1, 3, 8 | 7, 9, 10, 11' },
    { label: 'Even Total', input: '1, 2 | 3, 4' },
  ],
  pseudocode: [
    'if len(A) > len(B): A, B = B, A  # search smaller!',
    'half = (len(A) + len(B) + 1) // 2; l, r = 0, len(A)',
    'while l <= r:',
    '    i = (l + r) // 2; j = half - i',
    '    A_l, A_r = A[i-1]/-inf, A[i]/+inf; B_l, B_r = B[j-1]/-inf, B[j]/+inf',
    '    if A_l <= B_r and B_l <= A_r: return median!',
    '    elif A_l > B_r: r = i - 1',
    '    else: l = i + 1',
  ],
  complexity: {
    timeBest: 'O(log(min(m, n)))',
    timeAverage: 'O(log(min(m, n)))',
    timeWorst: 'O(log(min(m, n)))',
    space: 'O(1)',
    explanation: 'Binary searching only the smaller array guarantees valid `j = half - i` indices and strictly logarithmic time.',
  },
  interviewPrep: {
    pattern: 'Binary Search on Partition Cut (FAANG Hard)',
    gotcha: 'ALWAYS ensure `len(A) <= len(B)` before binary searching, and use `-inf` / `+inf` sentinels when a partition sits at index 0 or `len`!',
    classicProblems: ['Median of Two Sorted Arrays (LC 4)', 'Kth Element of Two Sorted Arrays'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: sorted A | sorted B' };
    const pA = parseNumberArray(parts[0], 1, 7);
    const pB = parseNumberArray(parts[1], 1, 7);
    if (pA.error || pB.error || !pA.values || !pB.values) return { steps: [], error: pA.error ?? pB.error };

    let A = [...pA.values].sort((a, b) => a - b);
    let B = [...pB.values].sort((a, b) => a - b);
    if (A.length > B.length) [A, B] = [B, A];

    const total = A.length + B.length;
    const half = Math.floor((total + 1) / 2);
    let l = 0;
    let r = A.length;
    const steps: AlgorithmStep[] = [];
    const maxCols = Math.max(A.length, B.length);

    while (l <= r) {
      const i = Math.floor((l + r) / 2);
      const j = half - i;
      const aL = i > 0 ? A[i - 1] : -Infinity;
      const aR = i < A.length ? A[i] : Infinity;
      const bL = j > 0 ? B[j - 1] : -Infinity;
      const bR = j < B.length ? B[j] : Infinity;
      const valid = aL <= bR && bL <= aR;
      const median =
        total % 2 === 1
          ? Math.max(aL, bL)
          : (Math.max(aL, bL) + Math.min(aR, bR)) / 2;

      const cells = [
        Array.from({ length: maxCols }, (_, c) => ({
          id: `A-${c}`,
          value: c < A.length ? A[c] : '·',
          state: (c >= A.length ? 'dimmed' : c < i ? (valid ? 'found' : 'active') : 'default') as ItemState,
        })),
        Array.from({ length: maxCols }, (_, c) => ({
          id: `B-${c}`,
          value: c < B.length ? B[c] : '·',
          state: (c >= B.length ? 'dimmed' : c < j ? (valid ? 'found' : 'comparing') : 'default') as ItemState,
        })),
      ];

      steps.push({
        visual: {
          kind: 'dp-table',
          rowHeaders: [`A (cut=${i})`, `B (cut=${j})`],
          colHeaders: Array.from({ length: maxCols }, (_, c) => `[${c}]`),
          cells,
          formula: `A_l=${aL === -Infinity ? '-∞' : aL} ≤ B_r=${bR === Infinity ? '+∞' : bR} & B_l=${bL === -Infinity ? '-∞' : bL} ≤ A_r=${aR === Infinity ? '+∞' : aR} → ${valid ? `VALID! Median=${median}` : aL > bR ? 'A_l too big → r = i - 1' : 'B_l too big → l = i + 1'}`,
        },
        codeLine: valid ? 5 : aL > bR ? 6 : 7,
        variables: { l, r, i, j, A_l: aL === -Infinity ? '-∞' : aL, B_r: bR === Infinity ? '+∞' : bR, B_l: bL === -Infinity ? '-∞' : bL, A_r: aR === Infinity ? '+∞' : aR },
        ioTrace: { input: `A=[${A.join(',')}] B=[${B.join(',')}]`, currentOutput: valid ? `Median = ${median}` : `Cut i=${i}, j=${j}`, log: valid ? `Valid partition! Median = ${median}` : aL > bR ? 'A_l > B_r → move cut left' : 'B_l > A_r → move cut right' },
        explanation: valid
          ? `Cross-comparison holds! Left partition max is ${Math.max(aL, bL)}${total % 2 === 0 ? `, right min is ${Math.min(aR, bR)}` : ''} → Median = ${median}.`
          : aL > bR
          ? `A_l (${aL}) > B_r (${bR}): too many large elements in A's left half → shrink r = ${i - 1}.`
          : `B_l (${bL}) > A_r (${aR}): need more elements from A → advance l = ${i + 1}.`,
        challenge: !valid
          ? {
              type: 'predict',
              prompt: `Partition i=${i}: A_l=${aL === -Infinity ? '-∞' : aL}, B_r=${bR === Infinity ? '+∞' : bR}, B_l=${bL === -Infinity ? '-∞' : bL}, A_r=${aR === Infinity ? '+∞' : aR}. Which way do we move cut i?`,
              options: ['Move cut left (r = i - 1)', 'Move cut right (l = i + 1)'],
              expectedAnswer: aL > bR ? 'Move cut left (r = i - 1)' : 'Move cut right (l = i + 1)',
              hint: 'If A_l > B_r, A took too many elements; otherwise A took too few.',
              explanation: aL > bR ? `A_l > B_r means move i left (r = i - 1).` : `B_l > A_r means move i right (l = i + 1).`,
            }
          : undefined,
      });

      if (valid) return { steps };
      if (aL > bR) r = i - 1;
      else l = i + 1;
    }
    return { steps };
  },
};

export const minWindowSubstring: AlgorithmModule = {
  id: 'min-window-substring',
  name: 'Minimum Window Substring (LC 76)',
  category: 'core-linear',
  visualizerType: 'dp-table',
  difficulty: 'Hard',
  summary: 'Expands right until all target characters are satisfied (`have == need`), then greedily shrinks left to find the shortest covering window in O(n).',
  inputPlaceholder: 'ADOBECODEBANC | ABC',
  inputHelp: 'Format: source string (≤14 chars) | target chars',
  presets: [
    { label: 'Classic LC 76', input: 'ADOBECODEBANC | ABC' },
    { label: 'Tight Duplicate (AABC)', input: 'BANCABCA | AABC' },
  ],
  pseudocode: [
    'need = Counter(t); win = {}; have, req = 0, len(need)',
    'for r, ch in enumerate(s):',
    '    win[ch] = win.get(ch, 0) + 1',
    '    if ch in need and win[ch] == need[ch]: have += 1',
    '    while have == req:',
    '        update best window [l..r]; shrink l',
  ],
  complexity: {
    timeBest: 'O(|s| + |t|)',
    timeAverage: 'O(|s| + |t|)',
    timeWorst: 'O(|s| + |t|)',
    space: 'O(|Σ|)',
    explanation: 'Tracking `have == len(need)` checks window validity in O(1) instead of rescanning the frequency map!',
  },
  interviewPrep: {
    pattern: 'Sliding Window + Frequency Counter (`have == need`)',
    gotcha: 'Increment `have` ONLY when `win[ch] == need[ch]` (exact equality), NOT `>=`, otherwise duplicate occurrences over-count `have`!',
    classicProblems: ['Minimum Window Substring (LC 76)', 'Substring with Concatenation of All Words (LC 30)'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|').map((s) => s.trim().toUpperCase());
    if (parts.length !== 2 || !parts[0] || !parts[1] || parts[0].length > 14) {
      return { steps: [], error: 'Use format: SOURCE (≤14 chars) | TARGET (e.g. ADOBECODEBANC | ABC)' };
    }
    const [s, t] = parts;
    const need: Record<string, number> = {};
    for (const c of t) need[c] = (need[c] ?? 0) + 1;
    const req = Object.keys(need).length;
    const win: Record<string, number> = {};
    let have = 0;
    let l = 0;
    let best = '';
    const steps: AlgorithmStep[] = [];

    const snap = (r: number, line: number, note: string, addChallenge = false) => {
      steps.push({
        visual: {
          kind: 'dp-table',
          rowHeaders: ['s[i]'],
          colHeaders: s.split('').map((_, idx) => `${idx}`),
          cells: [
            s.split('').map((ch, idx) => ({
              id: `0-${idx}`,
              value: ch,
              state: (idx >= l && idx <= r ? (have === req ? 'found' : 'active') : 'dimmed') as ItemState,
            })),
          ],
          formula: `${note} | best="${best || 'none'}"`,
        },
        codeLine: line,
        variables: { l, r, have: `${have}/${req}`, window: s.slice(l, r + 1), best: best || '-' },
        ioTrace: { input: `${s} | ${t}`, currentOutput: best || 'Searching...', log: note },
        explanation: note,
        challenge: addChallenge
          ? {
              type: 'predict',
              prompt: `Why do we increment \`have += 1\` only when \`win[ch] == need[ch]\` instead of \`win[ch] >= need[ch]\`?`,
              options: ['So extra copies of the same char do not over-count satisfied unique chars', 'Because Python dicts disallow >=', 'To shrink the window faster'],
              expectedAnswer: 'So extra copies of the same char do not over-count satisfied unique chars',
              hint: '`req` is the number of DISTINCT characters needed.',
              explanation: 'Each distinct required character should contribute to `have` at most once, right when its count hits `need[ch]`.',
            }
          : undefined,
      });
    };

    let asked = false;
    for (let r = 0; r < s.length; r++) {
      const ch = s[r];
      win[ch] = (win[ch] ?? 0) + 1;
      if (need[ch] && win[ch] === need[ch]) have++;

      if (have === req) {
        while (have === req) {
          const cand = s.slice(l, r + 1);
          if (!best || cand.length < best.length) best = cand;
          snap(r, 5, `Valid window "${cand}" (len=${cand.length})! Shrinking left from l=${l}.`, !asked);
          asked = true;
          const leftCh = s[l];
          win[leftCh]--;
          if (need[leftCh] && win[leftCh] < need[leftCh]) have--;
          l++;
        }
      } else if (r % 2 === 0 || r === s.length - 1) {
        snap(r, 3, `Expanded r=${r} ('${ch}'): have ${have}/${req} required chars.`);
      }
    }
    return { steps };
  },
};

export const largestRectHistogram: AlgorithmModule = {
  id: 'largest-rect-histogram',
  name: 'Largest Rectangle in Histogram (LC 84)',
  category: 'stack-heap-intervals',
  visualizerType: 'array',
  difficulty: 'Hard',
  summary: 'Maintains a monotonic increasing stack of `(start_idx, height)` pairs, whenever a shorter bar arrives, pops taller bars and computes their max rectangle area in O(n).',
  inputPlaceholder: '2, 1, 5, 6, 2, 3',
  inputHelp: 'Non-negative bar heights (3-10 bars)',
  presets: [
    { label: 'Classic LC 84 (Ans = 10)', input: '2, 1, 5, 6, 2, 3' },
    { label: 'Ascending Bars', input: '1, 2, 3, 4, 5' },
  ],
  pseudocode: [
    'stack = []  # (start_idx, height); max_area = 0',
    'for i, h in enumerate(heights + [0]):  # sentinel 0!',
    '    start = i',
    '    while stack and stack[-1][1] > h:',
    '        idx, height = stack.pop()',
    '        max_area = max(max_area, height * (i - idx))',
    '        start = idx  # extend left boundary!',
    '    stack.append((start, h))',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(n)',
    explanation: 'Every bar is pushed once and popped once; appending a sentinel `0` flushes remaining bars cleanly at the end.',
  },
  interviewPrep: {
    pattern: 'Monotonic Increasing Stack + Left-Boundary Extension (LC 84)',
    gotcha: 'Two classic tricks: (1) append a trailing `0` height to flush the stack, and (2) set `start = idx` when popping so the new shorter bar inherits how far LEFT it can extend!',
    classicProblems: ['Largest Rectangle in Histogram (LC 84)', 'Maximal Rectangle (LC 85)'],
  },
  generateSteps(rawInput) {
    const parsed = parseNumberArray(rawInput, 3, 10);
    if (parsed.error || !parsed.values || parsed.values.some((x) => x < 0)) {
      return { steps: [], error: 'Enter 3-10 non-negative bar heights.' };
    }
    const heights = parsed.values;
    const ext = [...heights, 0];
    const stack: [number, number][] = [];
    let maxArea = 0;
    const steps: AlgorithmStep[] = [];

    for (let i = 0; i < ext.length; i++) {
      const h = ext[i];
      let start = i;
      while (stack.length > 0 && stack[stack.length - 1][1] > h) {
        const [idx, height] = stack.pop()!;
        const width = i - idx;
        const area = height * width;
        maxArea = Math.max(maxArea, area);
        start = idx;

        const states: Record<number, ItemState> = {};
        for (let k = idx; k < Math.min(i, heights.length); k++) states[k] = area === maxArea ? 'found' : 'comparing';
        if (i < heights.length) states[i] = 'swapping';

        steps.push({
          visual: makeArrayVisual(heights, states, i < heights.length ? { [i]: 'shorter' } : {}, `Popped h=${height} (start=${idx}) × width=${width} = area ${area} | max_area=${maxArea}`),
          codeLine: 5,
          variables: { i, popped_h: height, width, area, max_area: maxArea, new_start: start },
          ioTrace: { input: `[${heights.join(', ')}]`, currentOutput: `max_area = ${maxArea}`, log: `Popped (idx=${idx}, h=${height}): area=${area}, max=${maxArea}` },
          explanation: `Bar at i=${i} (h=${h}) ended rectangle of height ${height} spanning [${idx}..${i - 1}] → area = ${height} × ${width} = ${area}.`,
          challenge:
            steps.length === 1
              ? {
                  type: 'predict',
                  prompt: `Popped height=${height} starting at idx=${idx} when reaching i=${i}. What is its rectangle area?`,
                  expectedAnswer: String(area),
                  hint: `area = height × (i - idx) = ${height} × (${i} - ${idx}).`,
                  explanation: `${height} × (${i} - ${idx}) = ${area}.`,
                }
              : undefined,
        });
      }
      stack.push([start, h]);
    }
    return { steps };
  },
};

export const mergeKLists: AlgorithmModule = {
  id: 'merge-k-lists',
  name: 'Merge K Sorted Lists (LC 23)',
  category: 'stack-heap-intervals',
  visualizerType: 'dp-table',
  difficulty: 'Hard',
  summary: 'Pushes the head of each of the K sorted lists into a size-K Min-Heap (`heapq`), always popping the global minimum and pushing its next node in O(N log k).',
  inputPlaceholder: '1,4,5 | 1,3,4 | 2,6',
  inputHelp: '2-4 sorted lists separated by "|" (e.g. 1,4,5 | 1,3,4 | 2,6)',
  presets: [
    { label: 'Classic LC 23 (3 Lists)', input: '1,4,5 | 1,3,4 | 2,6' },
    { label: '4 Lists Interleaved', input: '1,9 | 2,8 | 3,7 | 4,6' },
  ],
  pseudocode: [
    'heap = [(lst[0], i, 0) for i, lst in enumerate(lists) if lst]',
    'heapq.heapify(heap); out = []',
    'while heap:',
    '    val, list_i, elem_j = heapq.heappop(heap)',
    '    out.append(val)',
    '    if elem_j + 1 < len(lists[list_i]):',
    '        heapq.heappush(heap, (lists[list_i][elem_j+1], list_i, elem_j+1))',
  ],
  complexity: {
    timeBest: 'O(N log k)',
    timeAverage: 'O(N log k)',
    timeWorst: 'O(N log k)',
    space: 'O(k) heap',
    explanation: 'Heap size never exceeds K (one frontier node per list), so each of the N total nodes costs O(log k).',
  },
  interviewPrep: {
    pattern: 'K-Way Merge with Min-Heap (`heapq`)',
    gotcha: 'PYTHON GOTCHA: In `heapq.heappush(heap, (node.val, i, node))`, ALWAYS include a tie-breaker `i` between `node.val` and `node`! Otherwise Python crashes with `TypeError: "<" not supported between instances of ListNode` on equal values.',
    classicProblems: ['Merge K Sorted Lists (LC 23)', 'Smallest Range Covering Elements from K Lists (LC 632)'],
  },
  generateSteps(rawInput) {
    const lists = rawInput
      .split('|')
      .map((part) => part.split(',').map((x) => Number(x.trim())).filter((n) => !Number.isNaN(n)).sort((a, b) => a - b))
      .filter((l) => l.length > 0);
    if (lists.length < 2 || lists.length > 4) return { steps: [], error: 'Provide 2-4 sorted lists separated by "|".' };

    const ptrs = lists.map(() => 0);
    const maxLen = Math.max(...lists.map((l) => l.length));
    const out: number[] = [];
    const steps: AlgorithmStep[] = [];

    while (ptrs.some((p, i) => p < lists[i].length)) {
      let bestList = -1;
      let bestVal = Infinity;
      for (let i = 0; i < lists.length; i++) {
        if (ptrs[i] < lists[i].length && lists[i][ptrs[i]] < bestVal) {
          bestVal = lists[i][ptrs[i]];
          bestList = i;
        }
      }
      const chosenIdx = ptrs[bestList];
      const heapSnap = lists
        .map((l, i) => (ptrs[i] < l.length ? `L${i}:${l[ptrs[i]]}` : null))
        .filter(Boolean);

      const cells = lists.map((l, r) =>
        Array.from({ length: maxLen }, (_, c) => ({
          id: `${r}-${c}`,
          value: c < l.length ? l[c] : '·',
          state: (c >= l.length ? 'dimmed' : r === bestList && c === chosenIdx ? 'found' : c === ptrs[r] ? 'comparing' : c < ptrs[r] ? 'sorted' : 'default') as ItemState,
        }))
      );

      out.push(bestVal);
      ptrs[bestList]++;

      steps.push({
        visual: {
          kind: 'dp-table',
          rowHeaders: lists.map((_, i) => `List ${i}`),
          colHeaders: Array.from({ length: maxLen }, (_, c) => `[${c}]`),
          cells,
          formula: `Min-Heap frontier: [${heapSnap.join(', ')}] → popped ${bestVal} from List ${bestList}`,
        },
        codeLine: 4,
        variables: { popped: bestVal, from_list: `L${bestList}`, heap_size: heapSnap.length },
        ioTrace: { input: rawInput, currentOutput: `[${out.join(', ')}]`, log: `heappop → ${bestVal} (from List ${bestList})` },
        explanation: `Popped smallest frontier value ${bestVal} from List ${bestList} and advanced its pointer.`,
        challenge:
          steps.length === 1
            ? {
                type: 'predict',
                prompt: 'In Python `heapq`, why do we push `(node.val, idx, node)` instead of `(node.val, node)`?',
                options: ['Tie-breaker prevents TypeError comparing ListNode objects', 'heapq requires 3-tuples', 'It makes heapify O(1)'],
                expectedAnswer: 'Tie-breaker prevents TypeError comparing ListNode objects',
                hint: 'What happens when two nodes have the exact same `.val`?',
                explanation: 'On equal values, Python compares the next tuple element; `idx` breaks ties cleanly so Python never tries `node1 < node2`.',
              }
            : undefined,
      });
    }
    return { steps };
  },
};

export const wordLadderHard: AlgorithmModule = {
  id: 'word-ladder',
  name: 'Word Ladder Shortest Path (LC 127)',
  category: 'graphs-trees',
  visualizerType: 'graph',
  difficulty: 'Hard',
  summary: 'Finds the shortest 1-letter transformation sequence from `beginWord` to `endWord` using BFS over wildcard pattern buckets (`h*t`, `*ot`).',
  inputPlaceholder: 'hit -> cog | hot, dot, dog, lot, log, cog',
  inputHelp: 'Format: begin -> end | comma-separated dictionary words',
  presets: [
    { label: 'Classic LC 127 (Len = 5)', input: 'hit -> cog | hot, dot, dog, lot, log, cog' },
  ],
  pseudocode: [
    'patterns = defaultdict(list)  # "h*t" -> ["hit", "hot"]',
    'q = deque([(beginWord, 1)]); visited = {beginWord}',
    'while q:',
    '    word, dist = q.popleft()',
    '    if word == endWord: return dist',
    '    for nxt in wildcard_neighbors(word):',
    '        if nxt not in visited: visited.add(nxt); q.append((nxt, dist + 1))',
  ],
  complexity: {
    timeBest: 'O(N · L²)',
    timeAverage: 'O(N · L²)',
    timeWorst: 'O(N · L²)',
    space: 'O(N · L²)',
    explanation: 'Wildcard buckets avoid O(N²·L) pairwise comparisons; bidirectional BFS speeds this up even further in interviews!',
  },
  interviewPrep: {
    pattern: 'Implicit Graph BFS + Wildcard Adjacency Buckets',
    gotcha: 'Mention **Bidirectional BFS** (expanding from both `beginWord` and `endWord` simultaneously) as the Google follow-up optimization!',
    classicProblems: ['Word Ladder (LC 127)', 'Word Ladder II (LC 126)', 'Minimum Genetic Mutation'],
  },
  generateSteps(rawInput) {
    const [pair, dictPart] = rawInput.split('|');
    const [begin, end] = (pair ?? 'hit -> cog').split('->').map((s) => s.trim().toLowerCase());
    const dict = (dictPart ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (!begin || !end || dict.length < 2) return { steps: [], error: 'Use format: hit -> cog | hot, dot, dog, lot, log, cog' };

    const allWords = Array.from(new Set([begin, ...dict]));
    const oneDiff = (a: string, b: string) => {
      if (a.length !== b.length) return false;
      let d = 0;
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
      return d === 1;
    };

    const edges: GraphEdge[] = [];
    const adj: Record<string, string[]> = {};
    allWords.forEach((w) => (adj[w] = []));
    for (let i = 0; i < allWords.length; i++) {
      for (let j = i + 1; j < allWords.length; j++) {
        if (oneDiff(allWords[i], allWords[j])) {
          adj[allWords[i]].push(allWords[j]);
          adj[allWords[j]].push(allWords[i]);
          edges.push({ from: allWords[i], to: allWords[j], state: 'default' });
        }
      }
    }

    const q: [string, number][] = [[begin, 1]];
    const visited = new Set<string>([begin]);
    const steps: AlgorithmStep[] = [];

    const makeNodes = (curr: string): GraphNode[] =>
      allWords.map((w, i) => {
        const angle = (2 * Math.PI * i) / allWords.length - Math.PI / 2;
        return {
          id: w,
          label: w,
          x: 50 + 36 * Math.cos(angle),
          y: 50 + 36 * Math.sin(angle),
          state: w === curr ? (w === end ? 'found' : 'active') : visited.has(w) ? 'sorted' : 'default',
          badge: w === begin ? 'START' : w === end ? 'END' : undefined,
        };
      });

    while (q.length > 0) {
      const [word, dist] = q.shift()!;
      const hit = word === end;
      steps.push({
        visual: {
          kind: 'graph',
          nodes: makeNodes(word),
          edges,
          auxLabel: `BFS Level (dist=${dist})`,
          auxItems: q.map(([w, d]) => `${w}(${d})`),
        },
        codeLine: hit ? 4 : 3,
        variables: { word, dist, visited_count: visited.size },
        ioTrace: { input: `${begin} → ${end}`, currentOutput: hit ? `Shortest length = ${dist}` : `Exploring "${word}"`, log: `Level ${dist}: visited "${word}"` },
        explanation: hit
          ? `Reached "${end}" in ${dist} words (minimum possible via BFS)!`
          : `Expanding "${word}" (distance ${dist}) to all 1-letter neighbors: [${adj[word].join(', ')}].`,
        challenge:
          dist === 2 && !hit && adj[word].length > 0
            ? {
                type: 'predict',
                prompt: 'How can we optimize Word Ladder BFS further when the dictionary has 50,000 words?',
                options: ['Bidirectional BFS from beginWord and endWord', 'Switch to DFS', 'Sort the dictionary first'],
                expectedAnswer: 'Bidirectional BFS from beginWord and endWord',
                hint: 'Expanding from both ends cuts the branching factor from b^d to 2·b^(d/2).',
                explanation: 'Bidirectional BFS meets in the middle, exponentially reducing explored nodes.',
              }
            : undefined,
      });
      if (hit) return { steps };
      for (const nxt of adj[word]) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          q.push([nxt, dist + 1]);
        }
      }
    }
    return { steps };
  },
};

export const alienDictionary: AlgorithmModule = {
  id: 'alien-dictionary',
  name: 'Alien Dictionary (LC 269)',
  category: 'graphs-trees',
  visualizerType: 'graph',
  difficulty: 'Hard',
  summary: 'Infers character precedence edges from the first differing letter of adjacent sorted alien words, then runs Kahn’s Topological Sort.',
  inputPlaceholder: 'wrt, wrf, er, ett, rftt',
  inputHelp: 'Comma-separated alien words in lexicographical order',
  presets: [
    { label: 'Classic LC 269 (wertf)', input: 'wrt, wrf, er, ett, rftt' },
    { label: 'Invalid Prefix Trap', input: 'abc, ab' },
  ],
  pseudocode: [
    'for w1, w2 in zip(words, words[1:]):',
    '    if len(w1) > len(w2) and w1.startswith(w2): return ""  # invalid!',
    '    for c1, c2 in zip(w1, w2):',
    '        if c1 != c2: add edge c1 -> c2; break  # ONLY first diff!',
    'return kahns_topological_sort(graph)',
  ],
  complexity: {
    timeBest: 'O(C)',
    timeAverage: 'O(C)',
    timeWorst: 'O(C)',
    space: 'O(U + min(U², N))',
    explanation: 'C is total characters across all words; U is unique characters (≤ 26).',
  },
  interviewPrep: {
    pattern: 'Implicit DAG Extraction + Kahn’s Topological Sort (LC 269)',
    gotcha: 'TWO famous edge cases: (1) `break` after the FIRST differing character in `(w1, w2)`, and (2) `["abc", "ab"]` is INVALID because a longer word cannot precede its own prefix!',
    classicProblems: ['Alien Dictionary (LC 269)', 'Sequence Reconstruction (LC 444)'],
  },
  generateSteps(rawInput) {
    const words = rawInput.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (words.length < 2) return { steps: [], error: 'Provide at least 2 words separated by commas.' };

    const chars = Array.from(new Set(words.join('').split(''))).sort();
    const adj: Record<string, Set<string>> = {};
    const inDeg: Record<string, number> = {};
    chars.forEach((c) => {
      adj[c] = new Set();
      inDeg[c] = 0;
    });

    const steps: AlgorithmStep[] = [];
    const edges: GraphEdge[] = [];

    const layout = (active: string[] = []): GraphNode[] =>
      chars.map((c, i) => ({
        id: c,
        label: c,
        x: 14 + (i / Math.max(1, chars.length - 1)) * 72,
        y: i % 2 === 0 ? 35 : 68,
        state: active.includes(c) ? 'active' : 'default',
        badge: `in=${inDeg[c]}`,
      }));

    for (let i = 0; i < words.length - 1; i++) {
      const w1 = words[i];
      const w2 = words[i + 1];
      if (w1.length > w2.length && w1.startsWith(w2)) {
        steps.push({
          visual: { kind: 'graph', nodes: layout(), edges, auxLabel: 'Error', auxItems: [`"${w1}" before prefix "${w2}" → INVALID ""`] },
          codeLine: 1,
          variables: { w1, w2, result: '""' },
          ioTrace: { input: rawInput, currentOutput: '"" (Invalid order)', log: `Prefix violation: "${w1}" > "${w2}"` },
          explanation: `Invalid dictionary! "${w1}" cannot appear before its own prefix "${w2}". Return "".`,
        });
        return { steps };
      }
      for (let k = 0; k < Math.min(w1.length, w2.length); k++) {
        if (w1[k] !== w2[k]) {
          const u = w1[k];
          const v = w2[k];
          if (!adj[u].has(v)) {
            adj[u].add(v);
            inDeg[v]++;
            edges.push({ from: u, to: v, state: 'active' });
          }
          steps.push({
            visual: { kind: 'graph', nodes: layout([u, v]), edges: [...edges], auxLabel: 'Inferred Rules', auxItems: edges.map((e) => `${e.from}→${e.to}`) },
            codeLine: 3,
            variables: { compare: `${w1} vs ${w2}`, first_diff: `${u} → ${v}` },
            ioTrace: { input: rawInput, currentOutput: edges.map((e) => `${e.from}→${e.to}`).join(', '), log: `"${w1}" < "${w2}" gives rule ${u} → ${v}` },
            explanation: `First mismatch between "${w1}" and "${w2}" is '${u}' vs '${v}', so '${u}' must come before '${v}'. Break immediately!`,
          });
          break;
        }
      }
    }

    // Kahn's topo sort
    const q = chars.filter((c) => inDeg[c] === 0);
    const out: string[] = [];
    while (q.length > 0) {
      const u = q.shift()!;
      out.push(u);
      for (const v of adj[u]) {
        inDeg[v]--;
        if (inDeg[v] === 0) q.push(v);
      }
    }
    const valid = out.length === chars.length;
    steps.push({
      visual: { kind: 'graph', nodes: layout(out), edges, auxLabel: 'Alien Alphabet', auxItems: [valid ? out.join('') : 'CYCLE → ""'] },
      codeLine: 4,
      variables: { alphabet: valid ? out.join('') : '""' },
      ioTrace: { input: rawInput, currentOutput: valid ? `"${out.join('')}"` : '"" (Cycle)', log: `Topo sort result: "${valid ? out.join('') : ''}"` },
      explanation: valid ? `Kahn's Topological Sort yields valid alien alphabet: "${out.join('')}".` : 'Cycle detected, no valid alphabet exists.',
      challenge: {
        type: 'predict',
        prompt: 'Why is `["abc", "ab"]` an invalid alien dictionary order?',
        options: ['A longer word can never come before its own prefix', 'It has too few words', 'a must come after b'],
        expectedAnswer: 'A longer word can never come before its own prefix',
        hint: 'In any lexicographical order, shorter prefixes always come first.',
        explanation: 'Prefix rule: if `len(w1) > len(w2)` and `w1.startswith(w2)`, return `""` immediately.',
      },
    });
    return { steps };
  },
};

export const nQueensHard: AlgorithmModule = {
  id: 'n-queens',
  name: 'N-Queens Backtracking (LC 51)',
  category: 'recursion-dp-greedy',
  visualizerType: 'dp-table',
  difficulty: 'Hard',
  summary: 'Places N queens row-by-row on an N×N board using O(1) conflict sets `cols`, `diag1 (r - c)`, and `diag2 (r + c)` with immediate backtracking on dead ends.',
  inputPlaceholder: '4',
  inputHelp: 'Board size N (4 or 5)',
  presets: [
    { label: '4-Queens (Classic)', input: '4' },
    { label: '5-Queens', input: '5' },
  ],
  pseudocode: [
    'cols, diag1, diag2 = set(), set(), set()',
    'def backtrack(r):',
    '    if r == n: save_board(); return',
    '    for c in range(n):',
    '        if c in cols or (r-c) in diag1 or (r+c) in diag2: continue',
    '        place(r, c); backtrack(r + 1); remove(r, c)',
  ],
  complexity: {
    timeBest: 'O(N!)',
    timeAverage: 'O(N!)',
    timeWorst: 'O(N!)',
    space: 'O(N)',
    explanation: 'Row-by-row placement with O(1) diagonal hash sets prunes invalid branches immediately.',
  },
  interviewPrep: {
    pattern: 'Constraint Backtracking with O(1) Diagonal Sets (LC 51)',
    gotcha: 'All cells on the same main diagonal share `(r - c)` and all cells on the same anti-diagonal share `(r + c)`, O(1) conflict checks!',
    classicProblems: ['N-Queens (LC 51)', 'N-Queens II (LC 52)', 'Sudoku Solver (LC 37)'],
  },
  generateSteps(rawInput) {
    const n = Number(rawInput.trim());
    if (n !== 4 && n !== 5) return { steps: [], error: 'Enter N = 4 or 5.' };

    const cols = new Set<number>();
    const d1 = new Set<number>();
    const d2 = new Set<number>();
    const queens: number[] = [];
    const steps: AlgorithmStep[] = [];
    let solved = false;

    const snap = (row: number, tryCol: number, status: string, line: number, found = false) => {
      const cells = Array.from({ length: n }, (_, r) =>
        Array.from({ length: n }, (_, c) => {
          const hasQ = queens[r] === c;
          const isTry = r === row && c === tryCol;
          const attacked = !hasQ && (cols.has(c) || d1.has(r - c) || d2.has(r + c));
          const state: ItemState = found && hasQ ? 'found' : hasQ ? 'sorted' : isTry ? 'active' : attacked ? 'dimmed' : 'default';
          return { id: `${r}-${c}`, value: hasQ ? '♛' : isTry ? '?' : '·', state };
        })
      );
      steps.push({
        visual: {
          kind: 'dp-table',
          rowHeaders: Array.from({ length: n }, (_, r) => `r=${r}`),
          colHeaders: Array.from({ length: n }, (_, c) => `c=${c}`),
          cells,
          formula: status,
        },
        codeLine: line,
        variables: { row, cols: `{${Array.from(cols).join(',')}}`, diag1: `{${Array.from(d1).join(',')}}`, diag2: `{${Array.from(d2).join(',')}}` },
        ioTrace: { input: `${n}×${n} board`, currentOutput: found ? 'VALID SOLUTION!' : `${queens.length}/${n} queens placed`, log: status },
        explanation: status,
        challenge:
          steps.length === 2
            ? {
                type: 'predict',
                prompt: 'Which two formulas identify the main diagonal and anti-diagonal of cell `(r, c)` in O(1)?',
                options: ['(r - c) and (r + c)', '(r * c) and (r / c)', 'r only and c only'],
                expectedAnswer: '(r - c) and (r + c)',
                hint: 'Moving down-right increments both r and c by +1, keeping their difference constant!',
                explanation: 'Main diagonals keep `r - c` constant; anti-diagonals keep `r + c` constant.',
              }
            : undefined,
      });
    };

    function dfs(r: number) {
      if (solved || steps.length > 22) return;
      if (r === n) {
        solved = true;
        snap(r, -1, `Placed all ${n} queens with zero conflicts!`, 2, true);
        return;
      }
      for (let c = 0; c < n; c++) {
        if (solved) return;
        if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;
        cols.add(c);
        d1.add(r - c);
        d2.add(r + c);
        queens.push(c);
        snap(r, c, `Placed Queen at (${r}, ${c}), recursing to row ${r + 1}`, 5);
        dfs(r + 1);
        if (!solved) {
          queens.pop();
          cols.delete(c);
          d1.delete(r - c);
          d2.delete(r + c);
          snap(r, c, `Dead end! Backtracked & removed Queen from (${r}, ${c})`, 5);
        }
      }
    }

    dfs(0);
    return { steps };
  },
};

export const burstBalloonsDp: AlgorithmModule = {
  id: 'burst-balloons',
  name: 'Burst Balloons, Interval DP (LC 312)',
  category: 'recursion-dp-greedy',
  visualizerType: 'dp-table',
  difficulty: 'Hard',
  summary: 'Solves the classic Interval DP by thinking in REVERSE: pick balloon `k` as the LAST balloon burst in `(l, r)` so left and right subproblems become completely independent!',
  inputPlaceholder: '3, 1, 5, 8',
  inputHelp: '2-4 balloon values (padded with 1 on both ends)',
  presets: [
    { label: 'Classic LC 312 (Ans = 167)', input: '3, 1, 5, 8' },
    { label: 'Small [3, 1, 5]', input: '3, 1, 5' },
  ],
  pseudocode: [
    'nums = [1] + nums + [1]; n = len(nums)',
    'for length in range(2, n):',
    '    for l in range(0, n - length):',
    '        r = l + length',
    '        for k in range(l + 1, r):  # k is LAST burst!',
    '            dp[l][r] = max(dp[l][r], dp[l][k] + dp[k][r] + nums[l]*nums[k]*nums[r])',
  ],
  complexity: {
    timeBest: 'O(n³)',
    timeAverage: 'O(n³)',
    timeWorst: 'O(n³)',
    space: 'O(n²)',
    explanation: 'O(n²) intervals × O(n) choices for the last balloon k = O(n³).',
  },
  interviewPrep: {
    pattern: 'Interval DP (Reverse-Order Subproblem Independence)',
    gotcha: 'If you pick the FIRST balloon to burst, its neighbors merge and subproblems depend on each other! Picking the LAST balloon `k` to burst in `(l, r)` keeps `nums[l]` and `nums[r]` fixed as its final neighbors.',
    classicProblems: ['Burst Balloons (LC 312)', 'Minimum Cost to Cut a Stick (LC 1547)', 'Matrix Chain Multiplication'],
  },
  generateSteps(rawInput) {
    const parsed = parseNumberArray(rawInput, 2, 4);
    if (parsed.error || !parsed.values) return { steps: [], error: 'Enter 2-4 positive balloon values.' };
    const nums = [1, ...parsed.values, 1];
    const n = nums.length;
    const dp = Array.from({ length: n }, () => Array(n).fill(0));
    const steps: AlgorithmStep[] = [];

    for (let len = 2; len < n; len++) {
      for (let l = 0; l < n - len; l++) {
        const r = l + len;
        let bestK = l + 1;
        for (let k = l + 1; k < r; k++) {
          const coins = dp[l][k] + dp[k][r] + nums[l] * nums[k] * nums[r];
          if (coins > dp[l][r]) {
            dp[l][r] = coins;
            bestK = k;
          }
        }
        const cells = dp.map((row, ri) =>
          row.map((val, ci) => ({
            id: `${ri}-${ci}`,
            value: ci <= ri + 1 ? '·' : val,
            state: (ri === l && ci === r ? 'found' : ci > ri + 1 && val > 0 ? 'sorted' : 'dimmed') as ItemState,
          }))
        );
        steps.push({
          visual: {
            kind: 'dp-table',
            rowHeaders: nums.map((v, i) => `l=${i}(${v})`),
            colHeaders: nums.map((v, i) => `r=${i}(${v})`),
            cells,
            formula: `Interval (${l}, ${r}): best LAST balloon k=${bestK} (val ${nums[bestK]}) → dp[${l}][${r}] = ${dp[l][r]}`,
          },
          codeLine: 5,
          variables: { l, r, best_last_k: bestK, coins: dp[l][r] },
          ioTrace: { input: `[${parsed.values.join(', ')}]`, currentOutput: `Max coins so far: ${dp[0][n - 1] || dp[l][r]}`, log: `dp[${l}][${r}] = ${dp[l][r]} (last k=${bestK})` },
          explanation: `For open interval (${l}, ${r}), bursting balloon k=${bestK} (value ${nums[bestK]}) LAST maximizes coins to ${dp[l][r]}.`,
          challenge:
            l === 0 && r === n - 1
              ? {
                  type: 'predict',
                  prompt: 'Why do we choose balloon `k` as the LAST balloon to burst in `(l, r)` instead of the FIRST?',
                  options: ['So left (l,k) and right (k,r) subproblems become independent', 'Because the last balloon always has value 1', 'To make it O(n)'],
                  expectedAnswer: 'So left (l,k) and right (k,r) subproblems become independent',
                  hint: 'Bursting the first balloon causes its left and right neighbors to become adjacent!',
                  explanation: 'Bursting k LAST guarantees its final neighbors are fixed as nums[l] and nums[r], decoupling (l, k) and (k, r).',
                }
              : undefined,
        });
      }
    }
    return { steps };
  },
};
