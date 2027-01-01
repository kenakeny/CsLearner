import { AlgorithmModule, AlgorithmStep, GraphEdge, GraphNode, ItemState } from '../core/types';

interface ParsedGraph {
  nodes: string[];
  edges: { from: string; to: string; weight: number }[];
  start: string;
  adj: Record<string, { to: string; weight: number }[]>;
}

function parseGraphInput(raw: string): { graph?: ParsedGraph; error?: string } {
  const parts = raw.split('|');
  const edgesPart = parts[0]?.trim();
  const start = (parts[1] ?? '').trim().toUpperCase();
  if (!edgesPart) return { error: 'Provide edges like: A-B:2, A-C:4, B-D:1 | A' };

  const nodeSet = new Set<string>();
  const edges: { from: string; to: string; weight: number }[] = [];
  const adj: Record<string, { to: string; weight: number }[]> = {};

  for (const token of edgesPart.split(',').map((s) => s.trim()).filter(Boolean)) {
    const [pair, wStr] = token.split(':');
    const [uRaw, vRaw] = pair.split('-').map((s) => s.trim().toUpperCase());
    if (!uRaw || !vRaw) return { error: `Invalid edge "${token}". Use format A-B or A-B:3.` };
    const weight = wStr !== undefined ? Number(wStr.trim()) : 1;
    if (Number.isNaN(weight) || weight < 0) return { error: `Invalid weight in "${token}".` };
    nodeSet.add(uRaw);
    nodeSet.add(vRaw);
    edges.push({ from: uRaw, to: vRaw, weight });
    adj[uRaw] = adj[uRaw] ?? [];
    adj[vRaw] = adj[vRaw] ?? [];
    adj[uRaw].push({ to: vRaw, weight });
    adj[vRaw].push({ to: uRaw, weight });
  }

  const nodes = Array.from(nodeSet).sort();
  if (nodes.length < 2 || nodes.length > 10) {
    return { error: 'Graph must have between 2 and 10 nodes.' };
  }
  const startNode = start && nodeSet.has(start) ? start : nodes[0];
  nodes.forEach((n) => adj[n]?.sort((a, b) => a.to.localeCompare(b.to)));

  return { graph: { nodes, edges, start: startNode, adj } };
}

function layoutGraphNodes(
  nodeIds: string[],
  states: Record<string, ItemState>,
  badges: Record<string, string> = {}
): GraphNode[] {
  const n = nodeIds.length;
  return nodeIds.map((id, idx) => {
    const angle = (2 * Math.PI * idx) / n - Math.PI / 2;
    const x = 50 + 36 * Math.cos(angle);
    const y = 50 + 36 * Math.sin(angle);
    return {
      id,
      label: id,
      x,
      y,
      state: states[id] ?? 'default',
      badge: badges[id],
    };
  });
}

function buildEdges(
  rawEdges: { from: string; to: string; weight: number }[],
  showWeights: boolean,
  activeEdge?: [string, string],
  visitedEdges?: Set<string>
): GraphEdge[] {
  return rawEdges.map((e) => {
    const key1 = `${e.from}-${e.to}`;
    const key2 = `${e.to}-${e.from}`;
    const isActive =
      activeEdge &&
      ((activeEdge[0] === e.from && activeEdge[1] === e.to) ||
        (activeEdge[0] === e.to && activeEdge[1] === e.from));
    const isVisited = visitedEdges?.has(key1) || visitedEdges?.has(key2);
    return {
      from: e.from,
      to: e.to,
      weight: showWeights ? e.weight : undefined,
      state: isActive ? 'active' : isVisited ? 'visited' : 'default',
    };
  });
}

export const bfsGraph: AlgorithmModule = {
  id: 'bfs',
  name: 'Breadth-First Search (BFS)',
  category: 'graphs-trees',
  visualizerType: 'graph',
  summary: 'Explores a graph level by level using a FIFO Queue, guaranteeing shortest path in unweighted graphs.',
  inputPlaceholder: 'A-B, A-C, B-D, B-E, C-F, E-F | A',
  inputHelp: 'Format: undirected edges | start node (e.g. A-B, A-C, B-D | A)',
  presets: [
    { label: 'Branching Graph', input: 'A-B, A-C, B-D, B-E, C-F, E-F | A' },
    { label: 'Cycle Graph', input: 'A-B, B-C, C-D, D-E, E-A, A-C | A' },
    { label: 'Line Graph', input: 'A-B, B-C, C-D, D-E | A' },
  ],
  pseudocode: [
    'queue = [start], visited = {start}',
    'while queue is not empty:',
    '  curr = queue.dequeue()',
    '  output.append(curr)',
    '  for neighbor of curr:',
    '    if neighbor not in visited:',
    '      visited.add(neighbor); queue.enqueue(neighbor)',
  ],
  complexity: {
    timeBest: 'O(V + E)',
    timeAverage: 'O(V + E)',
    timeWorst: 'O(V + E)',
    space: 'O(V)',
    explanation: 'Every vertex and edge is visited at most once, with the queue and visited set holding up to V vertices.',
  },
  interviewPrep: {
    pattern: 'Shortest Path in Unweighted Graph / Level-Order',
    gotcha: 'Mark nodes visited WHEN ENQUEUING (not when dequeuing) so the same node is never added to the queue multiple times!',
    classicProblems: ['Rotting Oranges', 'Word Ladder', 'Shortest Path in Binary Matrix', 'Number of Islands'],
  },
  generateSteps(rawInput) {
    const { graph, error } = parseGraphInput(rawInput);
    if (error || !graph) return { steps: [], error };

    const visited = new Set<string>([graph.start]);
    const queue: string[] = [graph.start];
    const order: string[] = [];
    const visitedEdges = new Set<string>();
    const steps: AlgorithmStep[] = [];

    const makeStates = (curr?: string, neighbor?: string) => {
      const s: Record<string, ItemState> = {};
      visited.forEach((v) => (s[v] = 'sorted'));
      if (curr) s[curr] = 'active';
      if (neighbor) s[neighbor] = 'comparing';
      return s;
    };

    steps.push({
      visual: {
        kind: 'graph',
        nodes: layoutGraphNodes(graph.nodes, makeStates(graph.start)),
        edges: buildEdges(graph.edges, false),
        auxLabel: 'Queue (FIFO)',
        auxItems: [...queue],
      },
      codeLine: 0,
      variables: { start: graph.start, queue: `[${queue.join(', ')}]`, visited: `{${Array.from(visited).join(', ')}}` },
      ioTrace: { input: `Start: ${graph.start}`, currentOutput: '[]', log: `Initialize queue with ${graph.start}` },
      explanation: `Start BFS at ${graph.start}. Add ${graph.start} to the queue and mark it visited.`,
    });

    while (queue.length > 0) {
      const nextNode = queue[0];
      if (order.length > 0) {
        steps.push({
          visual: {
            kind: 'graph',
            nodes: layoutGraphNodes(graph.nodes, makeStates()),
            edges: buildEdges(graph.edges, false, undefined, visitedEdges),
            auxLabel: 'Queue (FIFO)',
            auxItems: [...queue],
          },
          codeLine: 2,
          variables: { queue: `[${queue.join(', ')}]`, order: `[${order.join(', ')}]` },
          ioTrace: { input: `Start: ${graph.start}`, currentOutput: `[${order.join(' → ')}]`, log: `Queue front is ${nextNode}` },
          explanation: `Queue contains [${queue.join(', ')}]. Next node to dequeue is ${nextNode}.`,
          challenge: {
            type: 'direct',
            prompt: `Queue is [${queue.join(', ')}]. Click the next node BFS will dequeue and visit.`,
            expectedIds: [nextNode],
            hint: 'BFS uses a FIFO (First-In, First-Out) queue, dequeue from the front.',
            explanation: `${nextNode} is at the front of the queue, so BFS visits ${nextNode} next.`,
          },
        });
      }

      const curr = queue.shift()!;
      order.push(curr);
      steps.push({
        visual: {
          kind: 'graph',
          nodes: layoutGraphNodes(graph.nodes, makeStates(curr)),
          edges: buildEdges(graph.edges, false, undefined, visitedEdges),
          auxLabel: 'Queue (FIFO)',
          auxItems: [...queue],
        },
        codeLine: 3,
        variables: { curr, queue: `[${queue.join(', ')}]`, order: `[${order.join(', ')}]` },
        ioTrace: { input: `Start: ${graph.start}`, currentOutput: `[${order.join(' → ')}]`, log: `Dequeued & visited ${curr}` },
        explanation: `Dequeued ${curr} and appended it to the traversal output.`,
      });

      for (const edge of graph.adj[curr] ?? []) {
        if (!visited.has(edge.to)) {
          visited.add(edge.to);
          visitedEdges.add(`${curr}-${edge.to}`);
          queue.push(edge.to);
          steps.push({
            visual: {
              kind: 'graph',
              nodes: layoutGraphNodes(graph.nodes, makeStates(curr, edge.to)),
              edges: buildEdges(graph.edges, false, [curr, edge.to], visitedEdges),
              auxLabel: 'Queue (FIFO)',
              auxItems: [...queue],
            },
            codeLine: 6,
            variables: { curr, neighbor: edge.to, queue: `[${queue.join(', ')}]` },
            ioTrace: { input: `Start: ${graph.start}`, currentOutput: `[${order.join(' → ')}]`, log: `Discovered ${edge.to}, enqueued` },
            explanation: `Discovered unvisited neighbor ${edge.to} from ${curr}. Marked visited and enqueued.`,
          });
        }
      }
    }

    steps.push({
      visual: {
        kind: 'graph',
        nodes: layoutGraphNodes(graph.nodes, makeStates()),
        edges: buildEdges(graph.edges, false, undefined, visitedEdges),
        auxLabel: 'Queue (FIFO)',
        auxItems: [],
      },
      codeLine: 1,
      variables: { status: 'Done', visitedCount: order.length },
      ioTrace: { input: `Start: ${graph.start}`, currentOutput: order.join(' → '), log: `BFS Order: ${order.join(' → ')}` },
      explanation: `BFS complete! Traversal order: ${order.join(' → ')}.`,
    });

    return { steps };
  },
};

export const dfsGraph: AlgorithmModule = {
  id: 'dfs',
  name: 'Depth-First Search (DFS)',
  category: 'graphs-trees',
  visualizerType: 'graph',
  summary: 'Explores as deep as possible along each branch using a LIFO Stack before backtracking.',
  inputPlaceholder: 'A-B, A-C, B-D, B-E, C-F, E-F | A',
  inputHelp: 'Format: undirected edges | start node (e.g. A-B, A-C, B-D | A)',
  presets: [
    { label: 'Branching Graph', input: 'A-B, A-C, B-D, B-E, C-F, E-F | A' },
    { label: 'Tree-like Graph', input: 'A-B, A-C, B-D, C-E, C-F | A' },
  ],
  pseudocode: [
    'stack = [start], visited = {}',
    'while stack is not empty:',
    '  curr = stack.pop()',
    '  if curr in visited: continue',
    '  visited.add(curr); output.append(curr)',
    '  for neighbor of curr (reverse order):',
    '    if neighbor not in visited: stack.push(neighbor)',
  ],
  complexity: {
    timeBest: 'O(V + E)',
    timeAverage: 'O(V + E)',
    timeWorst: 'O(V + E)',
    space: 'O(V)',
    explanation: 'DFS visits every vertex and edge once, using O(V) stack space in the worst case.',
  },
  interviewPrep: {
    pattern: 'Graph Traversal / Cycle Detection / Backtracking',
    gotcha: 'For directed cycle detection (e.g., Course Schedule), use 3 states (unvisited, visiting-in-current-path, visited) rather than a single visited set.',
    classicProblems: ['Clone Graph', 'Course Schedule', 'Pacific Atlantic Water Flow'],
  },
  generateSteps(rawInput) {
    const { graph, error } = parseGraphInput(rawInput);
    if (error || !graph) return { steps: [], error };

    const visited = new Set<string>();
    const stack: string[] = [graph.start];
    const order: string[] = [];
    const visitedEdges = new Set<string>();
    const steps: AlgorithmStep[] = [];

    const makeStates = (curr?: string) => {
      const s: Record<string, ItemState> = {};
      visited.forEach((v) => (s[v] = 'sorted'));
      if (curr) s[curr] = 'active';
      return s;
    };

    steps.push({
      visual: {
        kind: 'graph',
        nodes: layoutGraphNodes(graph.nodes, makeStates()),
        edges: buildEdges(graph.edges, false),
        auxLabel: 'Stack (LIFO, top on right)',
        auxItems: [...stack],
      },
      codeLine: 0,
      variables: { start: graph.start, stack: `[${stack.join(', ')}]` },
      ioTrace: { input: `Start: ${graph.start}`, currentOutput: '[]', log: `Push ${graph.start} onto stack` },
      explanation: `Initialize DFS stack with start node ${graph.start}.`,
    });

    while (stack.length > 0) {
      const top = stack[stack.length - 1];
      if (order.length > 0 && !visited.has(top)) {
        steps.push({
          visual: {
            kind: 'graph',
            nodes: layoutGraphNodes(graph.nodes, makeStates()),
            edges: buildEdges(graph.edges, false, undefined, visitedEdges),
            auxLabel: 'Stack (LIFO, top on right)',
            auxItems: [...stack],
          },
          codeLine: 2,
          variables: { stack: `[${stack.join(', ')}]`, order: `[${order.join(', ')}]` },
          ioTrace: { input: `Start: ${graph.start}`, currentOutput: order.join(' → '), log: `Top of stack is ${top}` },
          explanation: `Stack is [${stack.join(', ')}]. DFS pops from the top (${top}).`,
          challenge: {
            type: 'direct',
            prompt: `Stack is [${stack.join(', ')}] (top is rightmost). Click the next node DFS will pop and visit.`,
            expectedIds: [top],
            hint: 'DFS uses a LIFO (Last-In, First-Out) stack, pop the rightmost/top element.',
            explanation: `${top} is at the top of the stack, so DFS explores ${top} next.`,
          },
        });
      }

      const curr = stack.pop()!;
      if (visited.has(curr)) continue;
      visited.add(curr);
      order.push(curr);

      const neighbors = [...(graph.adj[curr] ?? [])].reverse();
      for (const n of neighbors) {
        if (!visited.has(n.to)) {
          stack.push(n.to);
          visitedEdges.add(`${curr}-${n.to}`);
        }
      }

      steps.push({
        visual: {
          kind: 'graph',
          nodes: layoutGraphNodes(graph.nodes, makeStates(curr)),
          edges: buildEdges(graph.edges, false, undefined, visitedEdges),
          auxLabel: 'Stack (LIFO, top on right)',
          auxItems: [...stack],
        },
        codeLine: 6,
        variables: { curr, stack: `[${stack.join(', ')}]`, order: `[${order.join(', ')}]` },
        ioTrace: { input: `Start: ${graph.start}`, currentOutput: order.join(' → '), log: `Visited ${curr}, pushed unvisited neighbors` },
        explanation: `Visited ${curr} and pushed its unvisited neighbors onto the stack.`,
      });
    }

    steps.push({
      visual: {
        kind: 'graph',
        nodes: layoutGraphNodes(graph.nodes, makeStates()),
        edges: buildEdges(graph.edges, false, undefined, visitedEdges),
        auxLabel: 'Stack (LIFO)',
        auxItems: [],
      },
      codeLine: 1,
      variables: { status: 'Done' },
      ioTrace: { input: `Start: ${graph.start}`, currentOutput: order.join(' → '), log: `DFS Order: ${order.join(' → ')}` },
      explanation: `DFS complete! Traversal order: ${order.join(' → ')}.`,
    });

    return { steps };
  },
};

export const dijkstraGraph: AlgorithmModule = {
  id: 'dijkstra',
  name: "Dijkstra's Shortest Path",
  category: 'graphs-trees',
  visualizerType: 'graph',
  summary: 'Finds the shortest weighted distance from a start node to all reachable nodes by greedily expanding the closest unvisited node.',
  inputPlaceholder: 'A-B:4, A-C:2, B-C:1, B-D:5, C-D:8, C-E:10, D-E:2 | A',
  inputHelp: 'Format: weighted edges (U-V:weight) | start node',
  presets: [
    { label: 'Classic Weighted', input: 'A-B:4, A-C:2, B-C:1, B-D:5, C-D:8, C-E:10, D-E:2 | A' },
    { label: 'Shortcut Trap', input: 'A-B:1, B-C:1, C-D:1, A-D:10 | A' },
  ],
  pseudocode: [
    'dist[all] = ∞, dist[start] = 0',
    'while unvisited nodes remain:',
    '  u = unvisited node with smallest dist[u]',
    '  mark u settled',
    '  for each (v, weight) of u:',
    '    if dist[u] + weight < dist[v]:',
    '      dist[v] = dist[u] + weight',
  ],
  complexity: {
    timeBest: 'O((V + E) log V)',
    timeAverage: 'O((V + E) log V)',
    timeWorst: 'O((V + E) log V)',
    space: 'O(V)',
    explanation: 'Using a binary min-heap priority queue, Dijkstra extracts the minimum-distance node in O(log V) and relaxes each edge once. Requires non-negative edge weights.',
  },
  interviewPrep: {
    pattern: 'Weighted Shortest Path (Min-Heap Greedy)',
    gotcha: 'Dijkstra FAILS with negative edge weights (use Bellman-Ford instead). With a min-heap, skip stale entries where poppedDist > dist[u].',
    classicProblems: ['Network Delay Time', 'Cheapest Flights Within K Stops', 'Path With Minimum Effort'],
  },
  generateSteps(rawInput) {
    const { graph, error } = parseGraphInput(rawInput);
    if (error || !graph) return { steps: [], error };

    const dist: Record<string, number> = {};
    graph.nodes.forEach((n) => (dist[n] = Infinity));
    dist[graph.start] = 0;

    const settled = new Set<string>();
    const visitedEdges = new Set<string>();
    const steps: AlgorithmStep[] = [];

    const badges = () => {
      const b: Record<string, string> = {};
      graph.nodes.forEach((n) => (b[n] = dist[n] === Infinity ? '∞' : `d=${dist[n]}`));
      return b;
    };

    const distSummary = () =>
      graph.nodes.map((n) => `${n}:${dist[n] === Infinity ? '∞' : dist[n]}`).join(', ');

    const makeStates = (curr?: string, relax?: string) => {
      const s: Record<string, ItemState> = {};
      settled.forEach((v) => (s[v] = 'sorted'));
      if (curr) s[curr] = 'active';
      if (relax) s[relax] = 'comparing';
      return s;
    };

    steps.push({
      visual: {
        kind: 'graph',
        nodes: layoutGraphNodes(graph.nodes, makeStates(graph.start), badges()),
        edges: buildEdges(graph.edges, true),
        auxLabel: 'Distances',
        auxItems: graph.nodes.map((n) => `${n}=${dist[n] === Infinity ? '∞' : dist[n]}`),
      },
      codeLine: 0,
      variables: { start: graph.start, settled: '{}' },
      ioTrace: { input: `Start: ${graph.start}`, currentOutput: distSummary(), log: `Set dist[${graph.start}] = 0, others = ∞` },
      explanation: `Initialize distance to ${graph.start} as 0 and all other nodes as ∞.`,
    });

    while (settled.size < graph.nodes.length) {
      let u: string | null = null;
      let best = Infinity;
      for (const n of graph.nodes) {
        if (!settled.has(n) && dist[n] < best) {
          best = dist[n];
          u = n;
        }
      }
      if (!u) break;

      if (settled.size > 0) {
        steps.push({
          visual: {
            kind: 'graph',
            nodes: layoutGraphNodes(graph.nodes, makeStates(), badges()),
            edges: buildEdges(graph.edges, true, undefined, visitedEdges),
            auxLabel: 'Unsettled Candidates',
            auxItems: graph.nodes
              .filter((n) => !settled.has(n))
              .map((n) => `${n}:${dist[n] === Infinity ? '∞' : dist[n]}`),
          },
          codeLine: 2,
          variables: { settled: `{${Array.from(settled).join(', ')}}` },
          ioTrace: { input: `Start: ${graph.start}`, currentOutput: distSummary(), log: `Pick closest unsettled node` },
          explanation: `Pick the unsettled node with the smallest tentative distance.`,
          challenge: {
            type: 'direct',
            prompt: `Click the unsettled node with the smallest current distance that Dijkstra will settle next.`,
            expectedIds: [u],
            hint: 'Look at the d=... badges above unsettled (non-green) nodes and pick the minimum.',
            explanation: `Node ${u} has the smallest tentative distance (${dist[u]}) among all unsettled nodes.`,
          },
        });
      }

      settled.add(u);
      steps.push({
        visual: {
          kind: 'graph',
          nodes: layoutGraphNodes(graph.nodes, makeStates(u), badges()),
          edges: buildEdges(graph.edges, true, undefined, visitedEdges),
          auxLabel: 'Settled',
          auxItems: Array.from(settled),
        },
        codeLine: 3,
        variables: { u, 'dist[u]': dist[u] },
        ioTrace: { input: `Start: ${graph.start}`, currentOutput: distSummary(), log: `Settled ${u} with shortest distance ${dist[u]}` },
        explanation: `Node ${u} is settled with guaranteed shortest distance ${dist[u]}. Now relaxing its neighbors.`,
      });

      for (const edge of graph.adj[u] ?? []) {
        if (settled.has(edge.to)) continue;
        const cand = dist[u] + edge.weight;
        if (cand < dist[edge.to]) {
          const old = dist[edge.to] === Infinity ? '∞' : String(dist[edge.to]);
          dist[edge.to] = cand;
          visitedEdges.add(`${u}-${edge.to}`);
          steps.push({
            visual: {
              kind: 'graph',
              nodes: layoutGraphNodes(graph.nodes, makeStates(u, edge.to), badges()),
              edges: buildEdges(graph.edges, true, [u, edge.to], visitedEdges),
              auxLabel: 'Distances',
              auxItems: graph.nodes.map((n) => `${n}=${dist[n] === Infinity ? '∞' : dist[n]}`),
            },
            codeLine: 6,
            variables: { u, v: edge.to, weight: edge.weight, newDist: cand },
            ioTrace: { input: `Start: ${graph.start}`, currentOutput: distSummary(), log: `Relaxed ${u}→${edge.to}: ${old} → ${cand}` },
            explanation: `Found shorter path to ${edge.to} via ${u}: ${dist[u]} + ${edge.weight} = ${cand} (was ${old}).`,
          });
        }
      }
    }

    steps.push({
      visual: {
        kind: 'graph',
        nodes: layoutGraphNodes(graph.nodes, makeStates(), badges()),
        edges: buildEdges(graph.edges, true, undefined, visitedEdges),
        auxLabel: 'Final Shortest Distances',
        auxItems: graph.nodes.map((n) => `${n}=${dist[n] === Infinity ? '∞' : dist[n]}`),
      },
      codeLine: 1,
      variables: { status: 'Done' },
      ioTrace: { input: `Start: ${graph.start}`, currentOutput: distSummary(), log: `Done: ${distSummary()}` },
      explanation: `Dijkstra's algorithm complete! Shortest distances from ${graph.start}: ${distSummary()}.`,
    });

    return { steps };
  },
};
