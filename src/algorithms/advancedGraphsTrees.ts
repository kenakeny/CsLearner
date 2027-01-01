import { AlgorithmModule, AlgorithmStep, DpTableVisual, GraphEdge, GraphNode, ItemState, TreeNode } from '../core/types';
import { makeArrayVisual, parseNumberArray } from './helpers';

export const fastSlowCycle: AlgorithmModule = {
  id: 'fast-slow-cycle',
  name: "Fast & Slow Pointers (Floyd's Cycle)",
  category: 'graphs-trees',
  visualizerType: 'linear',
  summary: 'Detects a cycle in O(1) space by advancing slow by 1 step and fast by 2 steps until they collide.',
  inputPlaceholder: '1, 2, 3, 4, 5 | 2',
  inputHelp: 'Format: node values | cycle target index (-1 for no cycle)',
  presets: [
    { label: 'Has Cycle (tail → idx 2)', input: '1, 2, 3, 4, 5 | 2' },
    { label: 'No Cycle (tail → NULL)', input: '1, 2, 3, 4, 5 | -1' },
  ],
  pseudocode: [
    'slow = fast = head',
    'while fast and fast.next:',
    '    slow = slow.next',
    '    fast = fast.next.next',
    '    if slow == fast: return True  # cycle!',
    'return False',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(1)',
    explanation: 'Once both pointers enter a cycle of length C, fast closes the gap by 1 node per step and meets slow in at most C steps.',
  },
  interviewPrep: {
    pattern: "Fast & Slow Pointers (Floyd's Tortoise & Hare)",
    gotcha: 'To find the exact cycle ENTRY node (LC 142): after collision, reset `slow = head` and move both by 1 step, they meet at the cycle start!',
    classicProblems: ['Linked List Cycle (LC 141)', 'Linked List Cycle II (LC 142)', 'Middle of the Linked List', 'Find the Duplicate Number'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: values | cycle_idx (e.g. 1, 2, 3, 4, 5 | 2)' };
    const parsed = parseNumberArray(parts[0], 3, 8);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const cycleIdx = Number(parts[1].trim());
    if (!Number.isInteger(cycleIdx) || cycleIdx < -1 || cycleIdx >= parsed.values.length) {
      return { steps: [], error: `cycle_idx must be -1 or 0..${parsed.values.length - 1}.` };
    }

    const vals = parsed.values;
    const n = vals.length;
    const nextIdx = (idx: number): number | null => (idx + 1 < n ? idx + 1 : cycleIdx >= 0 ? cycleIdx : null);
    const steps: AlgorithmStep[] = [];
    let slow: number | null = 0;
    let fast: number | null = 0;

    const renderList = (s: number | null, f: number | null, collided: boolean) => ({
      kind: 'linear' as const,
      structure: 'linked-list' as const,
      items: vals.map((v, idx) => ({
        id: `n-${idx}`,
        value: String(v),
        state: (collided && idx === s ? 'found' : idx === s && idx === f ? 'active' : idx === s ? 'sorted' : idx === f ? 'comparing' : 'default') as ItemState,
        pointer: idx === s && idx === f ? 'slow+fast' : idx === s ? 'slow' : idx === f ? 'fast' : idx === cycleIdx ? 'cycle_in' : undefined,
      })),
      note: cycleIdx >= 0 ? `Tail (${vals[n - 1]}) loops back to index ${cycleIdx} (val ${vals[cycleIdx]})` : 'Acyclic list (tail → NULL)',
    });

    steps.push({
      visual: renderList(slow, fast, false),
      codeLine: 0,
      variables: { slow: 0, fast: 0, cycle_target: cycleIdx },
      ioTrace: { input: rawInput, currentOutput: 'Running...', log: 'Init slow=0, fast=0' },
      explanation: 'Initialize both slow and fast pointers at head (index 0).',
    });

    for (let iter = 1; iter <= n * 2 + 2; iter++) {
      const firstHop = fast !== null ? nextIdx(fast) : null;
      if (fast === null || firstHop === null) {
        steps.push({
          visual: renderList(slow, fast, false),
          codeLine: 5,
          variables: { slow: slow ?? 'NULL', fast: 'NULL', hasCycle: 'False' },
          ioTrace: { input: rawInput, currentOutput: 'False (No Cycle)', log: 'fast reached NULL → return False' },
          explanation: 'fast reached NULL, proving there is no cycle.',
        });
        return { steps };
      }
      const nextSlow: number | null = slow !== null ? nextIdx(slow) : null;
      const nextFast: number | null = nextIdx(firstHop);
      if (nextSlow === null || nextFast === null) {
        steps.push({
          visual: renderList(nextSlow, nextFast, false),
          codeLine: 5,
          variables: { slow: nextSlow ?? 'NULL', fast: 'NULL', hasCycle: 'False' },
          ioTrace: { input: rawInput, currentOutput: 'False (No Cycle)', log: 'fast reached NULL → return False' },
          explanation: 'fast reached NULL, proving there is no cycle.',
        });
        return { steps };
      }
      slow = nextSlow;
      fast = nextFast;
      const hit = nextSlow === nextFast;

      steps.push({
        visual: renderList(nextSlow, nextFast, hit),
        codeLine: hit ? 4 : 3,
        variables: { step: iter, slow: `idx ${nextSlow} (${vals[nextSlow]})`, fast: `idx ${nextFast} (${vals[nextFast]})` },
        ioTrace: { input: rawInput, currentOutput: hit ? 'True (Cycle!)' : 'Running...', log: `slow→${nextSlow}, fast→${nextFast}${hit ? ' COLLISION!' : ''}` },
        explanation: hit
          ? `Collision at index ${nextSlow} (value ${vals[nextSlow]})! Cycle confirmed → return True.`
          : `Moved slow +1 to index ${nextSlow} and fast +2 to index ${nextFast}.`,
        challenge:
          iter === 1 && !hit
            ? {
                type: 'predict',
                prompt: 'In each loop iteration, how many steps does `fast` move compared to `slow`?',
                options: ['fast moves 2, slow moves 1', 'fast moves 3, slow moves 1', 'both move 1'],
                expectedAnswer: 'fast moves 2, slow moves 1',
                hint: 'fast = fast.next.next; slow = slow.next.',
                explanation: 'Speed difference of 1 guarantees fast never "jumps over" slow inside a cycle.',
              }
            : undefined,
      });
      if (hit) return { steps };
    }
    return { steps };
  },
};

export const multiSourceGridBfs: AlgorithmModule = {
  id: 'grid-bfs',
  name: 'Multi-Source Grid BFS (Rotting Oranges)',
  category: 'graphs-trees',
  visualizerType: 'dp-table',
  summary: 'Seeds a queue with ALL rotten oranges at t=0 and expands level-by-level in 4 directions to find minimum minutes to rot all fresh oranges.',
  inputPlaceholder: '211,110,012',
  inputHelp: 'Rows separated by commas (2=rotten, 1=fresh, 0=empty)',
  presets: [
    { label: 'Two Sources (Wave)', input: '211,110,012' },
    { label: 'Classic LC 994', input: '211,110,011' },
  ],
  pseudocode: [
    'q = deque((r,c) for all cells == 2); minutes = 0',
    'while q and fresh > 0:',
    '    for _ in range(len(q)):  # one wave',
    '        r, c = q.popleft()',
    '        for nr, nc in neighbors4(r, c):',
    '            if grid[nr][nc] == 1: rot & q.append((nr,nc))',
    '    minutes += 1',
  ],
  complexity: {
    timeBest: 'O(R · C)',
    timeAverage: 'O(R · C)',
    timeWorst: 'O(R · C)',
    space: 'O(R · C)',
    explanation: 'Each grid cell is enqueued and rotted at most once.',
  },
  interviewPrep: {
    pattern: 'Multi-Source BFS (Simultaneous Level-Order Wave)',
    gotcha: 'Push ALL initial sources into the queue BEFORE starting BFS, and process `len(q)` nodes per minute so all sources expand simultaneously!',
    classicProblems: ['Rotting Oranges (LC 994)', '01 Matrix (LC 542)', 'Walls and Gates (LC 286)'],
  },
  generateSteps(rawInput) {
    const rows = rawInput.split(',').map((s) => s.trim()).filter(Boolean);
    if (rows.length < 2 || rows.length > 5 || rows.some((r) => r.length !== rows[0].length || /[^012]/.test(r))) {
      return { steps: [], error: 'Enter 2-5 equal-length rows of 0, 1, 2 (e.g. 211,110,012).' };
    }
    const R = rows.length;
    const C = rows[0].length;
    const grid = rows.map((r) => r.split('').map(Number));
    let q: [number, number][] = [];
    let fresh = 0;
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        if (grid[r][c] === 2) q.push([r, c]);
        if (grid[r][c] === 1) fresh++;
      }
    }

    const render = (wave: [number, number][], formula: string): DpTableVisual => ({
      kind: 'dp-table',
      rowHeaders: Array.from({ length: R }, (_, r) => `r=${r}`),
      colHeaders: Array.from({ length: C }, (_, c) => `c=${c}`),
      cells: grid.map((row, r) =>
        row.map((val, c) => {
          const inWave = wave.some(([wr, wc]) => wr === r && wc === c);
          const state: ItemState = val === 0 ? 'dimmed' : inWave ? 'active' : val === 2 ? 'swapping' : 'sorted';
          return { id: `${r}-${c}`, value: val === 2 ? 'R' : val === 1 ? 'F' : '·', state };
        })
      ),
      formula,
    });

    const steps: AlgorithmStep[] = [];
    let minutes = 0;
    steps.push({
      visual: render(q, `t=0: ${q.length} rotten source(s), ${fresh} fresh orange(s)`),
      codeLine: 0,
      variables: { minutes: 0, fresh, queue_size: q.length },
      ioTrace: { input: rawInput, currentOutput: `minutes=0, fresh=${fresh}`, log: `Seeded ${q.length} sources at t=0` },
      explanation: `All ${q.length} rotten cells (R) start in the BFS queue simultaneously.`,
    });

    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (q.length > 0 && fresh > 0) {
      const nextQ: [number, number][] = [];
      for (const [r, c] of q) {
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] === 1) {
            grid[nr][nc] = 2;
            fresh--;
            nextQ.push([nr, nc]);
          }
        }
      }
      if (nextQ.length === 0) break;
      minutes++;
      q = nextQ;
      steps.push({
        visual: render(nextQ, `Minute ${minutes}: rotted ${nextQ.length} fresh neighbor(s), ${fresh} remaining`),
        codeLine: 6,
        variables: { minutes, rotted_this_wave: nextQ.length, fresh_left: fresh },
        ioTrace: { input: rawInput, currentOutput: `minutes=${minutes}, fresh=${fresh}`, log: `Wave ${minutes}: rotted ${nextQ.map(([r, c]) => `(${r},${c})`).join(', ')}` },
        explanation: `Minute ${minutes}: wave expanded to ${nextQ.length} fresh orange(s). ${fresh} fresh remaining.`,
        challenge:
          minutes === 1
            ? {
                type: 'predict',
                prompt: 'Why do we enqueue ALL initial rotten oranges at t=0 instead of running separate BFS per orange?',
                options: ['So all waves expand simultaneously in O(R·C)', 'Because Python deque only allows one BFS', 'To sort the grid'],
                expectedAnswer: 'So all waves expand simultaneously in O(R·C)',
                hint: 'Multi-source BFS models parallel diffusion in a single pass.',
                explanation: 'Seeding all sources at level 0 computes the shortest distance from the NEAREST source to every cell in one O(R·C) pass.',
              }
            : undefined,
      });
    }

    steps.push({
      visual: render([], fresh === 0 ? `All oranges rotted in ${minutes} minute(s)!` : `Impossible! ${fresh} fresh unreachable → -1`),
      codeLine: 6,
      variables: { result: fresh === 0 ? minutes : -1 },
      ioTrace: { input: rawInput, currentOutput: String(fresh === 0 ? minutes : -1), log: `Final answer = ${fresh === 0 ? minutes : -1}` },
      explanation: fresh === 0 ? `All fresh oranges rotted in ${minutes} minute(s).` : `${fresh} fresh orange(s) cannot be reached → return -1.`,
    });
    return { steps };
  },
};

export const stateSpaceBfs: AlgorithmModule = {
  id: 'state-space-bfs',
  name: 'State-Space BFS ((r, c, k) Obstacles)',
  category: 'graphs-trees',
  visualizerType: 'dp-table',
  summary: 'Shortest path in a grid where you can break up to k walls, visited state tracks `(r, c, k_left)` instead of just `(r, c)`.',
  inputPlaceholder: '010,010,000 | 1',
  inputHelp: 'Format: 0/1 grid rows (1=wall) | k wall breaks allowed',
  presets: [
    { label: 'Break 1 Wall Shortcut (LC 1293)', input: '010,010,000 | 1' },
    { label: '0 Breaks (Detour)', input: '010,010,000 | 0' },
  ],
  pseudocode: [
    'q = deque([(0, 0, k, 0)])  # r, c, k_left, dist',
    'visited = {(0, 0, k)}',
    'while q:',
    '    r, c, rem, d = q.popleft()',
    '    if (r, c) == (R-1, C-1): return d',
    '    for nr, nc in neighbors4(r, c):',
    '        nk = rem - grid[nr][nc]',
    '        if nk >= 0 and (nr, nc, nk) not in visited: enqueue',
  ],
  complexity: {
    timeBest: 'O(R · C · k)',
    timeAverage: 'O(R · C · k)',
    timeWorst: 'O(R · C · k)',
    space: 'O(R · C · k)',
    explanation: 'Each cell can be visited with up to k+1 distinct remaining-break budgets.',
  },
  interviewPrep: {
    pattern: 'State-Space BFS (Augmented Visited Key)',
    gotcha: 'Classic mistake: using `visited.add((r, c))`! Arriving at `(r, c)` with MORE remaining breaks `k` is a strictly better state and must be allowed.',
    classicProblems: ['Shortest Path in a Grid with Obstacles Elimination (LC 1293)', 'Shortest Path to Get All Keys (LC 864)'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: 010,010,000 | 1' };
    const rows = parts[0].split(',').map((s) => s.trim()).filter(Boolean);
    const k = Number(parts[1].trim());
    if (rows.length < 2 || rows.length > 4 || rows.some((r) => r.length !== rows[0].length || /[^01]/.test(r)) || Number.isNaN(k) || k < 0) {
      return { steps: [], error: 'Enter 2-4 equal-length 0/1 rows and k ≥ 0.' };
    }
    const R = rows.length;
    const C = rows[0].length;
    const grid = rows.map((r) => r.split('').map(Number));
    const q: [number, number, number, number][] = [[0, 0, k, 0]];
    const visited = new Set<string>([`0,0,${k}`]);
    const steps: AlgorithmStep[] = [];
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];

    const render = (cr: number, cc: number, rem: number, d: number, note: string): DpTableVisual => ({
      kind: 'dp-table',
      rowHeaders: Array.from({ length: R }, (_, r) => `r=${r}`),
      colHeaders: Array.from({ length: C }, (_, c) => `c=${c}`),
      cells: grid.map((row, r) =>
        row.map((val, c) => ({
          id: `${r}-${c}`,
          value: r === cr && c === cc ? `★(k=${rem})` : val === 1 ? '█' : r === R - 1 && c === C - 1 ? 'END' : '·',
          state: (r === cr && c === cc ? 'found' : val === 1 ? 'dimmed' : r === R - 1 && c === C - 1 ? 'comparing' : 'default') as ItemState,
        }))
      ),
      formula: `${note} | dist=${d}`,
    });

    while (q.length > 0 && steps.length < 18) {
      const [r, c, rem, d] = q.shift()!;
      const reached = r === R - 1 && c === C - 1;
      steps.push({
        visual: render(r, c, rem, d, `Popped state (${r}, ${c}, k_left=${rem})`),
        codeLine: reached ? 4 : 3,
        variables: { r, c, k_left: rem, dist: d, visited_states: visited.size },
        ioTrace: { input: rawInput, currentOutput: reached ? `Shortest dist = ${d}` : `Exploring d=${d}`, log: `State (${r},${c},k=${rem}) d=${d}` },
        explanation: reached
          ? `Reached target (${R - 1}, ${C - 1}) in ${d} steps with ${rem} wall break(s) to spare!`
          : `Expanding state (${r}, ${c}) with ${rem} wall break(s) remaining at distance ${d}.`,
        challenge:
          steps.length === 1
            ? {
                type: 'predict',
                prompt: 'What MUST be stored in the `visited` set for obstacle-elimination BFS?',
                options: ['(r, c, k_left)', '(r, c) only', '(r, c, dist)'],
                expectedAnswer: '(r, c, k_left)',
                hint: 'Reaching the same cell with different remaining wall breaks leads to different future paths.',
                explanation: 'Storing `(r, c, k_left)` avoids revisiting identical states while allowing paths that arrive with more wall-break budget.',
              }
            : undefined,
      });
      if (reached) return { steps };

      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < R && nc >= 0 && nc < C) {
          const nk = rem - grid[nr][nc];
          const key = `${nr},${nc},${nk}`;
          if (nk >= 0 && !visited.has(key)) {
            visited.add(key);
            q.push([nr, nc, nk, d + 1]);
          }
        }
      }
    }
    return { steps };
  },
};

export const topoSortKahns: AlgorithmModule = {
  id: 'topo-sort-kahns',
  name: "Topological Sort (Kahn's Queue)",
  category: 'graphs-trees',
  visualizerType: 'graph',
  summary: 'Orders a DAG by repeatedly dequeuing nodes with `in_degree == 0` and decrementing neighbors, also detects cycles if output < V.',
  inputPlaceholder: 'A->B, A->C, B->D, C->D, D->E',
  inputHelp: 'Directed prerequisite edges: U->V separated by commas',
  presets: [
    { label: 'Course Schedule DAG', input: 'A->B, A->C, B->D, C->D, D->E' },
    { label: 'Cycle Detected!', input: 'A->B, B->C, C->A' },
  ],
  pseudocode: [
    'q = deque(u for u in nodes if in_deg[u] == 0)',
    'order = []',
    'while q:',
    '    u = q.popleft(); order.append(u)',
    '    for v in adj[u]:',
    '        in_deg[v] -= 1',
    '        if in_deg[v] == 0: q.append(v)',
    'return order if len(order) == V else "CYCLE!"',
  ],
  complexity: {
    timeBest: 'O(V + E)',
    timeAverage: 'O(V + E)',
    timeWorst: 'O(V + E)',
    space: 'O(V + E)',
    explanation: 'Every vertex enters the queue at most once and every edge decrements in_degree once.',
  },
  interviewPrep: {
    pattern: "Kahn's Algorithm (BFS Topological Sort + Cycle Check)",
    gotcha: 'If `len(order) < num_nodes` at the end, the graph has a cycle (impossible to finish all courses)!',
    classicProblems: ['Course Schedule (LC 207)', 'Course Schedule II (LC 210)', 'Alien Dictionary (LC 269)'],
  },
  generateSteps(rawInput) {
    const tokens = rawInput.split(',').map((s) => s.trim()).filter(Boolean);
    const nodesSet = new Set<string>();
    const edges: [string, string][] = [];
    const adj: Record<string, string[]> = {};
    const inDeg: Record<string, number> = {};

    for (const t of tokens) {
      const [u, v] = t.split('->').map((s) => s.trim().toUpperCase());
      if (!u || !v) return { steps: [], error: `Invalid directed edge "${t}". Use U->V.` };
      nodesSet.add(u);
      nodesSet.add(v);
      edges.push([u, v]);
      adj[u] = adj[u] ?? [];
      adj[u].push(v);
      inDeg[u] = inDeg[u] ?? 0;
      inDeg[v] = (inDeg[v] ?? 0) + 1;
    }

    const nodes = Array.from(nodesSet).sort();
    const layout = (states: Record<string, ItemState>): GraphNode[] =>
      nodes.map((id, i) => ({
        id,
        label: id,
        x: 15 + (i / Math.max(1, nodes.length - 1)) * 70,
        y: i % 2 === 0 ? 34 : 68,
        state: states[id] ?? 'default',
        badge: `in=${inDeg[id]}`,
      }));
    const gEdges: GraphEdge[] = edges.map(([from, to]) => ({ from, to, state: 'default' }));

    const q = nodes.filter((u) => inDeg[u] === 0);
    const order: string[] = [];
    const steps: AlgorithmStep[] = [];

    steps.push({
      visual: { kind: 'graph', nodes: layout(Object.fromEntries(q.map((u) => [u, 'active']))), edges: gEdges, auxLabel: 'Zero In-Degree Queue', auxItems: [...q] },
      codeLine: 0,
      variables: { queue: `[${q.join(', ')}]`, order: '[]' },
      ioTrace: { input: rawInput, currentOutput: '[]', log: `Initial in_deg==0: [${q.join(', ')}]` },
      explanation: `Nodes with 0 prerequisites enter the queue: [${q.join(', ') || 'none'}].`,
    });

    while (q.length > 0) {
      const nextU = q[0];
      if (order.length === 1) {
        steps.push({
          visual: { kind: 'graph', nodes: layout(Object.fromEntries(order.map((x) => [x, 'sorted']))), edges: gEdges, auxLabel: 'Zero In-Degree Queue', auxItems: [...q] },
          codeLine: 3,
          variables: { queue: `[${q.join(', ')}]`, order: `[${order.join(', ')}]` },
          ioTrace: { input: rawInput, currentOutput: order.join(' → '), log: `Pick next 0-in-degree node` },
          explanation: `Choose a ready node (in_deg == 0) from the front of the queue.`,
          challenge: {
            type: 'direct',
            prompt: `Click the next node with in_deg=0 that Kahn's queue will dequeue (${q.join(', ')}).`,
            expectedIds: [nextU],
            hint: 'Look for the node at the front of the Zero In-Degree Queue.',
            explanation: `${nextU} has in_deg == 0 and is at the front of the queue.`,
          },
        });
      }

      const u = q.shift()!;
      order.push(u);
      for (const v of adj[u] ?? []) {
        inDeg[v]--;
        if (inDeg[v] === 0) q.push(v);
      }

      const states: Record<string, ItemState> = {};
      order.forEach((x) => (states[x] = 'sorted'));
      states[u] = 'found';
      steps.push({
        visual: { kind: 'graph', nodes: layout(states), edges: gEdges, auxLabel: 'Zero In-Degree Queue', auxItems: [...q] },
        codeLine: 6,
        variables: { dequeued: u, queue: `[${q.join(', ')}]`, order: order.join(' → ') },
        ioTrace: { input: rawInput, currentOutput: order.join(' → '), log: `Output ${u}, decremented neighbor in-degrees` },
        explanation: `Dequeued ${u} and decremented in_degree of its outgoing neighbors.`,
      });
    }

    const hasCycle = order.length < nodes.length;
    steps.push({
      visual: { kind: 'graph', nodes: layout(Object.fromEntries(order.map((x) => [x, 'sorted']))), edges: gEdges, auxLabel: 'Result', auxItems: [hasCycle ? 'CYCLE DETECTED!' : order.join(' → ')] },
      codeLine: 7,
      variables: { processed: order.length, total: nodes.length, hasCycle: String(hasCycle) },
      ioTrace: { input: rawInput, currentOutput: hasCycle ? 'CYCLE DETECTED' : order.join(' → '), log: hasCycle ? 'Queue empty before all nodes processed → Cycle!' : `Valid order: ${order.join(' → ')}` },
      explanation: hasCycle
        ? `Only ${order.length}/${nodes.length} nodes processed, remaining nodes form a cycle!`
        : `Valid topological ordering: ${order.join(' → ')}.`,
    });
    return { steps };
  },
};

export const unionFindDsu: AlgorithmModule = {
  id: 'union-find-dsu',
  name: 'Union-Find / DSU (Path Compression)',
  category: 'graphs-trees',
  visualizerType: 'graph',
  summary: 'Tracks connected components in nearly O(1) amortized time (`O(α(n))`) using path compression and union by rank.',
  inputPlaceholder: '0-1, 1-2, 3-4, 2-4, 0-3',
  inputHelp: 'Edges to union sequentially (detects redundant cycle edge!)',
  presets: [
    { label: 'Redundant Connection (LC 684)', input: '0-1, 1-2, 3-4, 2-4, 0-3' },
    { label: '2 Components', input: '0-1, 1-2, 3-4' },
  ],
  pseudocode: [
    'parent = list(range(n)); rank = [0] * n',
    'def find(x):',
    '    if parent[x] != x: parent[x] = find(parent[x])',
    '    return parent[x]',
    'def union(u, v):',
    '    ru, rv = find(u), find(v)',
    '    if ru == rv: return False  # cycle!',
    '    attach smaller rank root under larger rank root',
  ],
  complexity: {
    timeBest: 'O(α(n)) ≈ O(1)',
    timeAverage: 'O(α(n)) ≈ O(1)',
    timeWorst: 'O(α(n)) ≈ O(1)',
    space: 'O(n)',
    explanation: 'Inverse Ackermann α(n) is ≤ 4 for all practical inputs up to 10⁶⁰⁰.',
  },
  interviewPrep: {
    pattern: 'Disjoint Set Union (Dynamic Connectivity & Kruskal MST)',
    gotcha: 'If `find(u) == find(v)` BEFORE union, adding edge `(u, v)` creates a cycle! Essential for Kruskal MST and Redundant Connection.',
    classicProblems: ['Redundant Connection (LC 684)', 'Number of Connected Components', 'Accounts Merge (LC 721)'],
  },
  generateSteps(rawInput) {
    const tokens = rawInput.split(',').map((s) => s.trim()).filter(Boolean);
    const edges: [number, number][] = [];
    let maxNode = 0;
    for (const t of tokens) {
      const [a, b] = t.split('-').map((x) => Number(x.trim()));
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0) return { steps: [], error: `Invalid edge "${t}". Use 0-1.` };
      edges.push([a, b]);
      maxNode = Math.max(maxNode, a, b);
    }
    const n = maxNode + 1;
    if (n > 8 || edges.length === 0) return { steps: [], error: 'Use node IDs 0..7 with at least 1 edge.' };

    const parent = Array.from({ length: n }, (_, i) => i);
    const rank = Array(n).fill(0);
    const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    const activeEdges: GraphEdge[] = [];
    const steps: AlgorithmStep[] = [];

    const makeNodes = (hl: number[] = [], state: ItemState = 'active'): GraphNode[] =>
      Array.from({ length: n }, (_, i) => {
        const angle = (2 * Math.PI * i) / n - Math.PI / 2;
        return {
          id: String(i),
          label: String(i),
          x: 50 + 35 * Math.cos(angle),
          y: 50 + 35 * Math.sin(angle),
          state: hl.includes(i) ? state : 'default',
          badge: `p=${parent[i]}`,
        };
      });

    for (let idx = 0; idx < edges.length; idx++) {
      const [u, v] = edges[idx];
      const ru = find(u);
      const rv = find(v);
      const isCycle = ru === rv;

      if (!isCycle) {
        if (rank[ru] < rank[rv]) parent[ru] = rv;
        else if (rank[ru] > rank[rv]) parent[rv] = ru;
        else {
          parent[rv] = ru;
          rank[ru]++;
        }
        activeEdges.push({ from: String(u), to: String(v), state: 'visited' });
      } else {
        activeEdges.push({ from: String(u), to: String(v), state: 'active' });
      }

      steps.push({
        visual: {
          kind: 'graph',
          nodes: makeNodes([u, v], isCycle ? 'swapping' : 'found'),
          edges: [...activeEdges],
          auxLabel: 'parent[]',
          auxItems: parent.map((p, i) => `${i}→${p}`),
        },
        codeLine: isCycle ? 6 : 7,
        variables: { edge: `${u}-${v}`, 'find(u)': ru, 'find(v)': rv, cycle: String(isCycle) },
        ioTrace: { input: rawInput, currentOutput: isCycle ? `Cycle edge: ${u}-${v}` : `Merged ${u}-${v}`, log: isCycle ? `${u} & ${v} share root ${ru} → CYCLE!` : `Union(${u}, ${v}) merged roots ${ru} & ${rv}` },
        explanation: isCycle
          ? `find(${u}) == find(${v}) == ${ru}! They are already connected, edge ${u}-${v} forms a cycle!`
          : `Merged component root ${ru} and root ${rv} via union by rank.`,
        challenge:
          isCycle
            ? {
                type: 'predict',
                prompt: `Before union(${u}, ${v}), find(${u})=${ru} and find(${v})=${rv}. What does that mean?`,
                options: ['Edge forms a cycle!', 'They are in different components'],
                expectedAnswer: 'Edge forms a cycle!',
                hint: 'Same root = already connected in the same component.',
                explanation: `Since find(${u}) == find(${v}), adding ${u}-${v} creates a cycle.`,
              }
            : undefined,
      });
    }
    return { steps };
  },
};

export const aStarSearch: AlgorithmModule = {
  id: 'astar-search',
  name: 'A* Search (f = g + h vs Dijkstra)',
  category: 'graphs-trees',
  visualizerType: 'graph',
  summary: 'Guides Dijkstra toward the goal using an admissible heuristic `f(n) = g(n) + h(n)` so fewer irrelevant nodes are expanded.',
  inputPlaceholder: 'A-B:2, A-C:2, B-D:2, C-E:5, D-G:2, E-G:2 | A->G',
  inputHelp: 'Weighted edges | Start->Goal (nodes ranked alphabetically toward goal)',
  presets: [
    { label: 'Heuristic Shortcut (A → G)', input: 'A-B:2, A-C:2, B-D:2, C-E:5, D-G:2, E-G:2 | A->G' },
  ],
  pseudocode: [
    'pq = [(h(start), 0, start)]  # (f=g+h, g, node)',
    'while pq:',
    '    f, g, u = heappop(pq)',
    '    if u == goal: return g',
    '    for v, w in adj[u]:',
    '        if g + w < best_g[v]:',
    '            heappush(pq, (g + w + h(v), g + w, v))',
  ],
  complexity: {
    timeBest: 'O(E)',
    timeAverage: 'O(E log V)',
    timeWorst: 'O(E log V)',
    space: 'O(V)',
    explanation: 'When h(n) = 0, A* reduces identically to Dijkstra. An admissible heuristic (never overestimates) guarantees optimality while pruning off-direction branches.',
  },
  interviewPrep: {
    pattern: 'Heuristic Best-First Search (A* = Dijkstra + Admissible h)',
    gotcha: 'A* is ONLY guaranteed optimal if heuristic h(n) is admissible (h(n) ≤ true remaining distance). On 4-way grids, Manhattan distance is admissible.',
    classicProblems: ['Shortest Path in Binary Matrix', 'Sliding Puzzle (LC 773)', 'Open the Lock'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    const edgeStr = parts[0] ?? '';
    const [startRaw, goalRaw] = (parts[1] ?? 'A->G').split('->').map((s) => s.trim().toUpperCase());
    const adj: Record<string, { to: string; w: number }[]> = {};
    const nodeSet = new Set<string>();
    const rawEdges: { from: string; to: string; w: number }[] = [];

    for (const tok of edgeStr.split(',').map((s) => s.trim()).filter(Boolean)) {
      const [pair, wStr] = tok.split(':');
      const [u, v] = pair.split('-').map((s) => s.trim().toUpperCase());
      const w = Number(wStr ?? 1);
      if (!u || !v || Number.isNaN(w)) return { steps: [], error: `Invalid edge "${tok}".` };
      nodeSet.add(u);
      nodeSet.add(v);
      rawEdges.push({ from: u, to: v, w });
      adj[u] = adj[u] ?? [];
      adj[v] = adj[v] ?? [];
      adj[u].push({ to: v, w });
      adj[v].push({ to: u, w });
    }
    const nodes = Array.from(nodeSet).sort();
    const start = nodeSet.has(startRaw) ? startRaw : nodes[0];
    const goal = nodeSet.has(goalRaw) ? goalRaw : nodes[nodes.length - 1];
    const h = (id: string) => Math.max(0, goal.charCodeAt(0) - id.charCodeAt(0));

    const gScore: Record<string, number> = {};
    nodes.forEach((n) => (gScore[n] = Infinity));
    gScore[start] = 0;
    const closed = new Set<string>();
    const open: { id: string; f: number; g: number }[] = [{ id: start, f: h(start), g: 0 }];
    const steps: AlgorithmStep[] = [];

    const makeNodes = (curr?: string): GraphNode[] =>
      nodes.map((id, i) => ({
        id,
        label: id,
        x: 12 + (i / Math.max(1, nodes.length - 1)) * 76,
        y: i % 2 === 0 ? 35 : 68,
        state: id === curr ? 'active' : id === goal && closed.has(goal) ? 'found' : closed.has(id) ? 'sorted' : 'default',
        badge: `g=${gScore[id] === Infinity ? '∞' : gScore[id]},h=${h(id)}`,
      }));
    const gEdges: GraphEdge[] = rawEdges.map((e) => ({ from: e.from, to: e.to, weight: e.w, state: 'default' }));

    while (open.length > 0) {
      open.sort((a, b) => a.f - b.f);
      const curr = open.shift()!;
      if (closed.has(curr.id)) continue;
      closed.add(curr.id);

      steps.push({
        visual: {
          kind: 'graph',
          nodes: makeNodes(curr.id),
          edges: gEdges,
          auxLabel: 'Priority Queue (f=g+h)',
          auxItems: open.map((o) => `${o.id}(f=${o.f})`),
        },
        codeLine: curr.id === goal ? 3 : 2,
        variables: { u: curr.id, g: curr.g, h: h(curr.id), f: curr.f },
        ioTrace: { input: `${start} → ${goal}`, currentOutput: curr.id === goal ? `Optimal cost = ${curr.g}` : `Expanded ${curr.id}`, log: `Pop ${curr.id}: f=${curr.f} (g=${curr.g} + h=${h(curr.id)})` },
        explanation:
          curr.id === goal
            ? `Reached goal ${goal} with optimal path cost g = ${curr.g}!`
            : `Popped ${curr.id} (lowest f = g + h = ${curr.g} + ${h(curr.id)} = ${curr.f}).`,
        challenge:
          steps.length === 1 && open.length > 0
            ? {
                type: 'predict',
                prompt: 'How does A* differ from Dijkstra when ordering its min-heap priority queue?',
                options: ['Orders by f = g + h (adds heuristic)', 'Uses a max-heap', 'Allows negative weights'],
                expectedAnswer: 'Orders by f = g + h (adds heuristic)',
                hint: 'Dijkstra only uses g(n); A* adds h(n).',
                explanation: 'A* prioritizes f(n) = g(n) + h(n), steering search toward the goal.',
              }
            : undefined,
      });

      if (curr.id === goal) return { steps };
      for (const edge of adj[curr.id] ?? []) {
        const ng = curr.g + edge.w;
        if (ng < gScore[edge.to]) {
          gScore[edge.to] = ng;
          open.push({ id: edge.to, g: ng, f: ng + h(edge.to) });
        }
      }
    }
    return { steps };
  },
};

export const bellmanFord: AlgorithmModule = {
  id: 'bellman-ford',
  name: 'Bellman-Ford (Negative Weights)',
  category: 'graphs-trees',
  visualizerType: 'graph',
  summary: 'Relaxes ALL edges V-1 times to handle negative edge weights, then runs one extra pass to detect negative cycles.',
  inputPlaceholder: 'A->B:4, A->C:5, B->C:-3, C->D:2 | A',
  inputHelp: 'Directed weighted edges (negatives allowed!) | start node',
  presets: [
    { label: 'Negative Edge Shortcut', input: 'A->B:4, A->C:5, B->C:-3, C->D:2 | A' },
    { label: 'Negative Cycle!', input: 'A->B:1, B->C:-2, C->A:-2 | A' },
  ],
  pseudocode: [
    'dist = {v: inf}; dist[start] = 0',
    'for _ in range(V - 1):',
    '    for u, v, w in edges:',
    '        if dist[u] + w < dist[v]: dist[v] = dist[u] + w',
    'for u, v, w in edges:  # V-th pass',
    '    if dist[u] + w < dist[v]: return "NEGATIVE CYCLE"',
  ],
  complexity: {
    timeBest: 'O(V · E)',
    timeAverage: 'O(V · E)',
    timeWorst: 'O(V · E)',
    space: 'O(V)',
    explanation: 'Any simple shortest path has at most V-1 edges, so V-1 full edge passes guarantee convergence unless a negative cycle exists.',
  },
  interviewPrep: {
    pattern: 'Dynamic Programming on Shortest Paths (Bellman-Ford)',
    gotcha: 'For "Cheapest Flights Within K Stops", copy `prev_dist = dist[:]` each round so each pass uses at most 1 additional edge!',
    classicProblems: ['Cheapest Flights Within K Stops (LC 787)', 'Network Delay Time'],
  },
  generateSteps(rawInput) {
    const [ePart, sPart] = rawInput.split('|');
    const edges: { from: string; to: string; w: number }[] = [];
    const nodeSet = new Set<string>();
    for (const tok of (ePart ?? '').split(',').map((s) => s.trim()).filter(Boolean)) {
      const [pair, wStr] = tok.split(':');
      const [u, v] = pair.split('->').map((s) => s.trim().toUpperCase());
      const w = Number(wStr);
      if (!u || !v || Number.isNaN(w)) return { steps: [], error: `Invalid edge "${tok}". Use A->B:-3.` };
      nodeSet.add(u);
      nodeSet.add(v);
      edges.push({ from: u, to: v, w });
    }
    const nodes = Array.from(nodeSet).sort();
    if (nodes.length < 2) return { steps: [], error: 'Provide at least 2 nodes.' };
    const start = (sPart ?? nodes[0]).trim().toUpperCase();
    const dist: Record<string, number> = {};
    nodes.forEach((n) => (dist[n] = Infinity));
    dist[nodes.includes(start) ? start : nodes[0]] = 0;

    const layout = (active?: string): GraphNode[] =>
      nodes.map((id, i) => ({
        id,
        label: id,
        x: 15 + (i / Math.max(1, nodes.length - 1)) * 70,
        y: i % 2 === 0 ? 35 : 68,
        state: id === active ? 'active' : dist[id] < Infinity ? 'sorted' : 'default',
        badge: `d=${dist[id] === Infinity ? '∞' : dist[id]}`,
      }));
    const gEdges: GraphEdge[] = edges.map((e) => ({ from: e.from, to: e.to, weight: e.w, state: 'default' }));
    const steps: AlgorithmStep[] = [];

    for (let pass = 1; pass <= nodes.length - 1; pass++) {
      let updated = false;
      for (const e of edges) {
        if (dist[e.from] !== Infinity && dist[e.from] + e.w < dist[e.to]) {
          dist[e.to] = dist[e.from] + e.w;
          updated = true;
        }
      }
      steps.push({
        visual: { kind: 'graph', nodes: layout(), edges: gEdges, auxLabel: `Pass ${pass}/${nodes.length - 1}`, auxItems: nodes.map((n) => `${n}:${dist[n] === Infinity ? '∞' : dist[n]}`) },
        codeLine: 3,
        variables: { pass, updated: String(updated) },
        ioTrace: { input: rawInput, currentOutput: nodes.map((n) => `${n}=${dist[n]}`).join(', '), log: `Completed pass ${pass}` },
        explanation: `Pass ${pass} of ${nodes.length - 1}: relaxed all ${edges.length} edges.`,
      });
      if (!updated) break;
    }

    let negCycle = false;
    for (const e of edges) {
      if (dist[e.from] !== Infinity && dist[e.from] + e.w < dist[e.to]) negCycle = true;
    }
    steps.push({
      visual: { kind: 'graph', nodes: layout(), edges: gEdges, auxLabel: 'Cycle Check', auxItems: [negCycle ? 'NEGATIVE CYCLE!' : 'No negative cycle'] },
      codeLine: 5,
      variables: { negative_cycle: String(negCycle) },
      ioTrace: { input: rawInput, currentOutput: negCycle ? 'NEGATIVE CYCLE' : nodes.map((n) => `${n}=${dist[n]}`).join(', '), log: negCycle ? 'V-th pass still relaxed an edge → Negative Cycle!' : 'Converged cleanly!' },
      explanation: negCycle
        ? 'An edge still relaxed on the V-th pass, proving a negative-weight cycle exists!'
        : 'No edge relaxed on the V-th pass, shortest paths are final.',
      challenge: {
        type: 'predict',
        prompt: 'Why does Bellman-Ford run V - 1 relaxation passes before checking for a negative cycle?',
        options: ['Any simple path has at most V - 1 edges', 'There are V - 1 edges in every graph', 'To sort the vertices'],
        expectedAnswer: 'Any simple path has at most V - 1 edges',
        hint: 'A path visiting all V nodes without repeating any node uses V - 1 edges.',
        explanation: 'If a distance still improves on pass V, the path must have V edges and therefore contains a negative cycle.',
      },
    });
    return { steps };
  },
};

export const tarjanBridges: AlgorithmModule = {
  id: 'tarjan-bridges',
  name: "Tarjan's Bridges (disc[] & low[])",
  category: 'graphs-trees',
  visualizerType: 'graph',
  summary: 'Finds critical edges (bridges) in O(V + E) DFS by comparing `low[v] > disc[u]`, if a subtree has no back-edge above `u`, edge `(u, v)` is a bridge.',
  inputPlaceholder: '0-1, 1-2, 2-0, 1-3, 3-4',
  inputHelp: 'Undirected edges with node IDs 0..7 (e.g. 0-1, 1-2, 2-0, 1-3)',
  presets: [
    { label: 'Critical Connections (LC 1192)', input: '0-1, 1-2, 2-0, 1-3, 3-4' },
    { label: 'Two Triangles + Bridge', input: '0-1, 1-2, 2-0, 2-3, 3-4, 4-5, 5-3' },
  ],
  pseudocode: [
    'disc[u] = low[u] = timer; timer += 1',
    'for v in adj[u]:',
    '    if v == parent: continue',
    '    if disc[v] == -1:  # tree edge',
    '        dfs(v, u); low[u] = min(low[u], low[v])',
    '        if low[v] > disc[u]: bridges.append((u, v))',
    '    else: low[u] = min(low[u], disc[v])  # back-edge',
  ],
  complexity: {
    timeBest: 'O(V + E)',
    timeAverage: 'O(V + E)',
    timeWorst: 'O(V + E)',
    space: 'O(V + E)',
    explanation: 'Single DFS pass computes discovery time `disc[]` and lowest reachable ancestor `low[]`.',
  },
  interviewPrep: {
    pattern: "Tarjan's Algorithm (Bridges & SCCs)",
    gotcha: 'The bridge condition is STRICTLY GREATER: `low[v] > disc[u]`! If `low[v] == disc[u]`, there is a back-edge to `u`, so removing `(u, v)` does NOT disconnect the graph.',
    classicProblems: ['Critical Connections in a Network (LC 1192)'],
  },
  generateSteps(rawInput) {
    const tokens = rawInput.split(',').map((s) => s.trim()).filter(Boolean);
    const adj: Record<number, number[]> = {};
    const edges: [number, number][] = [];
    const presentNodes = new Set<number>();
    let maxN = 0;
    for (const t of tokens) {
      const [a, b] = t.split('-').map((x) => Number(x.trim()));
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a > 9 || b > 9) {
        return { steps: [], error: `Invalid edge "${t}". Use node IDs 0..9 (e.g. 0-1).` };
      }
      maxN = Math.max(maxN, a, b);
      presentNodes.add(a);
      presentNodes.add(b);
      edges.push([a, b]);
      adj[a] = adj[a] ?? [];
      adj[b] = adj[b] ?? [];
      adj[a].push(b);
      adj[b].push(a);
    }
    if (edges.length === 0) return { steps: [], error: 'Provide at least one undirected edge (e.g. 0-1, 1-2).' };
    const n = maxN + 1;
    const disc = Array(n).fill(-1);
    const low = Array(n).fill(-1);
    let timer = 0;
    const bridges: [number, number][] = [];
    const steps: AlgorithmStep[] = [];

    const makeNodes = (curr?: number): GraphNode[] =>
      Array.from({ length: n }, (_, i) => {
        const angle = (2 * Math.PI * i) / n - Math.PI / 2;
        return {
          id: String(i),
          label: String(i),
          x: 50 + 35 * Math.cos(angle),
          y: 50 + 35 * Math.sin(angle),
          state: i === curr ? 'active' : disc[i] !== -1 ? 'sorted' : 'default',
          badge: disc[i] === -1 ? 'unvis' : `${disc[i]}/${low[i]}`,
        };
      });

    const makeEdges = (): GraphEdge[] =>
      edges.map(([u, v]) => {
        const isBridge = bridges.some(([a, b]) => (a === u && b === v) || (a === v && b === u));
        return { from: String(u), to: String(v), state: isBridge ? 'active' : 'default' };
      });

    function dfs(u: number, parent: number) {
      disc[u] = low[u] = timer++;
      steps.push({
        visual: { kind: 'graph', nodes: makeNodes(u), edges: makeEdges(), auxLabel: 'Bridges', auxItems: bridges.map(([a, b]) => `${a}-${b}`) },
        codeLine: 0,
        variables: { u, 'disc[u]': disc[u], 'low[u]': low[u] },
        ioTrace: { input: rawInput, currentOutput: bridges.map(([a, b]) => `${a}-${b}`).join(', ') || 'None yet', log: `Visit ${u}: disc=${disc[u]}, low=${low[u]}` },
        explanation: `Discovered node ${u} at timer=${disc[u]}. Badge shows disc/low.`,
      });

      for (const v of adj[u] ?? []) {
        if (v === parent) continue;
        if (disc[v] === -1) {
          dfs(v, u);
          low[u] = Math.min(low[u], low[v]);
          if (low[v] > disc[u]) {
            bridges.push([u, v]);
            steps.push({
              visual: { kind: 'graph', nodes: makeNodes(u), edges: makeEdges(), auxLabel: 'Bridges', auxItems: bridges.map(([a, b]) => `${a}-${b}`) },
              codeLine: 5,
              variables: { u, v, 'disc[u]': disc[u], 'low[v]': low[v] },
              ioTrace: { input: rawInput, currentOutput: bridges.map(([a, b]) => `${a}-${b}`).join(', '), log: `BRIDGE FOUND: ${u}-${v} (low[${v}]=${low[v]} > disc[${u}]=${disc[u]})` },
              explanation: `low[${v}] (${low[v]}) > disc[${u}] (${disc[u]}): no back-edge from ${v}'s subtree reaches ${u} or above, edge (${u}, ${v}) is a BRIDGE!`,
              challenge:
                bridges.length === 1
                  ? {
                      type: 'predict',
                      prompt: `In Tarjan's algorithm, what condition proves tree edge (u, v) is a bridge?`,
                      options: ['low[v] > disc[u]', 'low[v] == disc[u]', 'low[v] < disc[u]'],
                      expectedAnswer: 'low[v] > disc[u]',
                      hint: 'Strict inequality means v cannot reach u or any ancestor of u via a back-edge.',
                      explanation: 'When low[v] > disc[u], removing (u, v) disconnects v from u and the rest of the graph.',
                    }
                  : undefined,
            });
          }
        } else {
          low[u] = Math.min(low[u], disc[v]);
        }
      }
    }

    for (const node of Array.from(presentNodes).sort((a, b) => a - b)) {
      if (disc[node] === -1) dfs(node, -1);
    }
    return { steps };
  },
};

export const triePrefixTree: AlgorithmModule = {
  id: 'trie-prefix-tree',
  name: 'Trie (Prefix Tree)',
  category: 'graphs-trees',
  visualizerType: 'tree',
  summary: 'Stores strings character-by-character in a prefix tree for O(L) insert, exact search, and prefix autocomplete.',
  inputPlaceholder: 'cat, car, dog | car',
  inputHelp: 'Format: words to insert | query word',
  presets: [
    { label: 'Shared Prefix (cat, car)', input: 'cat, car, dog | car' },
    { label: 'Prefix Not Word', input: 'apple, app | ap' },
  ],
  pseudocode: [
    'node = root',
    'for ch in word:',
    '    if ch not in node.children: node.children[ch] = TrieNode()',
    '    node = node.children[ch]',
    'node.is_end = True',
  ],
  complexity: {
    timeBest: 'O(L)',
    timeAverage: 'O(L)',
    timeWorst: 'O(L)',
    space: 'O(N · L)',
    explanation: 'Lookup and insertion depend ONLY on word length L, independent of how many words are stored!',
  },
  interviewPrep: {
    pattern: 'Trie / Prefix Tree',
    gotcha: 'Do not forget `node.is_end`! Otherwise searching for `"ap"` when only `"app"` was inserted would falsely return True.',
    classicProblems: ['Implement Trie (LC 208)', 'Word Search II (LC 212)', 'Design Add and Search Words'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    const words = (parts[0] ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).slice(0, 4);
    const query = (parts[1] ?? words[0] ?? '').trim().toLowerCase();
    if (words.length === 0) return { steps: [], error: 'Enter words like: cat, car, dog | car' };

    interface TNode { id: string; label: string; isEnd: boolean; children: Record<string, TNode>; }
    const root: TNode = { id: 'root', label: 'ROOT', isEnd: false, children: {} };
    const steps: AlgorithmStep[] = [];

    const layoutTrie = (activeId?: string): TreeNode[] => {
      const out: TreeNode[] = [];
      function walk(node: TNode, depth: number, xMin: number, xMax: number, parentId?: string) {
        const x = (xMin + xMax) / 2;
        const y = 14 + depth * 22;
        out.push({
          id: node.id,
          label: node.label,
          x,
          y: Math.min(y, 90),
          parentId,
          state: node.id === activeId ? 'active' : node.isEnd ? 'found' : 'default',
          badge: node.isEnd ? 'END' : undefined,
        });
        const keys = Object.keys(node.children).sort();
        const span = (xMax - xMin) / Math.max(1, keys.length);
        keys.forEach((k, idx) => walk(node.children[k], depth + 1, xMin + idx * span, xMin + (idx + 1) * span, node.id));
      }
      walk(root, 0, 5, 95);
      return out;
    };

    for (const w of words) {
      let curr = root;
      for (const ch of w) {
        if (!curr.children[ch]) {
          curr.children[ch] = { id: `${curr.id}-${ch}`, label: ch, isEnd: false, children: {} };
        }
        curr = curr.children[ch];
      }
      curr.isEnd = true;
      steps.push({
        visual: { kind: 'tree', nodes: layoutTrie(curr.id), auxLabel: 'Inserted Words', auxItems: words },
        codeLine: 4,
        variables: { inserted: w, is_end: 'True' },
        ioTrace: { input: rawInput, currentOutput: `Inserted "${w}"`, log: `Inserted "${w}" and marked END` },
        explanation: `Inserted "${w}" along path ${w.split('').join('→')} and set is_end = True.`,
      });
    }

    // Search query
    let curr: TNode | undefined = root;
    for (const ch of query) {
      curr = curr?.children[ch];
      if (!curr) break;
    }
    const foundExact = Boolean(curr && curr.isEnd);
    steps.push({
      visual: { kind: 'tree', nodes: layoutTrie(curr?.id), auxLabel: `Search("${query}")`, auxItems: [foundExact ? 'EXACT MATCH' : curr ? 'PREFIX ONLY (is_end=False)' : 'NOT FOUND'] },
      codeLine: 4,
      variables: { query, foundExact: String(foundExact), isPrefix: String(Boolean(curr)) },
      ioTrace: { input: rawInput, currentOutput: `search("${query}") → ${foundExact}`, log: `Query "${query}": exact=${foundExact}` },
      explanation: foundExact
        ? `"${query}" exists in the Trie with is_end = True!`
        : curr
        ? `"${query}" is a valid prefix, but is_end is False, not a complete inserted word.`
        : `"${query}" is not in the Trie.`,
      challenge: {
        type: 'predict',
        prompt: `What is the time complexity to search a word of length L in a Trie containing 1,000,000 words?`,
        options: ['O(L)', 'O(log N)', 'O(N · L)'],
        expectedAnswer: 'O(L)',
        hint: 'Each step follows one character edge regardless of total dictionary size.',
        explanation: 'Trie lookup takes O(L) time, completely independent of the number of stored words N.',
      },
    });
    return { steps };
  },
};

export const fenwickBit: AlgorithmModule = {
  id: 'fenwick-bit',
  name: 'Fenwick Tree / BIT (Prefix Sums)',
  category: 'graphs-trees',
  visualizerType: 'array',
  summary: 'Supports both point updates and prefix-sum queries in O(log n) using the lowbit trick `i += i & -i` and `i -= i & -i`.',
  inputPlaceholder: '3, 2, -1, 6, 5, 4 | 5',
  inputHelp: 'Format: array values | query prefix_sum(1..idx) (1-indexed)',
  presets: [
    { label: 'Prefix Sum Query (idx 5)', input: '3, 2, -1, 6, 5, 4 | 5' },
    { label: 'Prefix Sum Query (idx 6)', input: '1, 4, 2, 7, 3, 5 | 6' },
  ],
  pseudocode: [
    'def update(i, delta):',
    '    while i <= n: bit[i] += delta; i += i & -i',
    'def query(i):  # sum of 1..i',
    '    s = 0',
    '    while i > 0: s += bit[i]; i -= i & -i',
    '    return s',
  ],
  complexity: {
    timeBest: 'O(log n)',
    timeAverage: 'O(log n)',
    timeWorst: 'O(log n)',
    space: 'O(n)',
    explanation: 'Each `i -= i & -i` strips the lowest set bit of i, so at most log₂(n) buckets are summed.',
  },
  interviewPrep: {
    pattern: 'Binary Indexed Tree (Fenwick) / Segment Tree',
    gotcha: 'Fenwick Trees are ALWAYS 1-indexed! Index 0 would cause an infinite loop because `0 & -0 == 0`.',
    classicProblems: ['Range Sum Query - Mutable (LC 307)', 'Count of Smaller Numbers After Self (LC 315)'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    const parsed = parseNumberArray(parts[0] ?? '', 3, 8);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const arr = parsed.values;
    const n = arr.length;
    const qIdx = Number((parts[1] ?? String(n)).trim());
    if (!Number.isInteger(qIdx) || qIdx < 1 || qIdx > n) return { steps: [], error: `Query index must be 1..${n}.` };

    const bit = Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      let x = i;
      while (x <= n) {
        bit[x] += arr[i - 1];
        x += x & -x;
      }
    }

    const steps: AlgorithmStep[] = [];
    const bitDisplay = bit.slice(1);
    steps.push({
      visual: makeArrayVisual(bitDisplay, {}, {}, `Built 1-indexed BIT from [${arr.join(', ')}]. Ready to query prefix_sum(1..${qIdx}).`),
      codeLine: 2,
      variables: { query_idx: qIdx, 'bit[1..n]': `[${bitDisplay.join(', ')}]` },
      ioTrace: { input: rawInput, currentOutput: 's = 0', log: `Built BIT: [${bitDisplay.join(', ')}]` },
      explanation: `Each BIT cell stores a power-of-2 block sum. Now querying sum(1..${qIdx}) by stripping lowest set bit.`,
    });

    let i = qIdx;
    let sum = 0;
    while (i > 0) {
      const lowbit = i & -i;
      sum += bit[i];
      const nextI = i - lowbit;
      steps.push({
        visual: makeArrayVisual(bitDisplay, { [i - 1]: 'found' }, { [i - 1]: `i=${i}` }, `Add bit[${i}] (${bit[i]}) → sum=${sum}. Next i = ${i} - (${i}&-${i}) = ${nextI}`),
        codeLine: 4,
        variables: { i, 'i & -i': lowbit, 'bit[i]': bit[i], sum, next_i: nextI },
        ioTrace: { input: rawInput, currentOutput: `sum = ${sum}`, log: `i=${i}: +${bit[i]} (sum=${sum}), jump → ${nextI}` },
        explanation: `Added bit[${i}] = ${bit[i]} (running sum = ${sum}), then stripped lowbit ${lowbit} to jump to i = ${nextI}.`,
        challenge:
          i === qIdx
            ? {
                type: 'predict',
                prompt: `At 1-indexed i=${i}, lowbit (i & -i) is ${lowbit}. What is the next index visited in query(i)?`,
                expectedAnswer: String(nextI),
                hint: `Subtract the lowest set bit: ${i} - ${lowbit}.`,
                explanation: `i -= i & -i gives ${i} - ${lowbit} = ${nextI}.`,
              }
            : undefined,
      });
      i = nextI;
    }

    return { steps };
  },
};
