import { AlgorithmModule, AlgorithmStep, ItemState, TreeNode } from '../core/types';
import { parseNumberArray } from './helpers';

interface BstNode {
  id: string;
  val: number;
  left?: BstNode;
  right?: BstNode;
}

function buildBst(values: number[]): BstNode | undefined {
  let root: BstNode | undefined;
  values.forEach((val, idx) => {
    const newNode: BstNode = { id: `n-${idx}-${val}`, val };
    if (!root) {
      root = newNode;
      return;
    }
    let curr = root;
    while (true) {
      if (val < curr.val) {
        if (!curr.left) {
          curr.left = newNode;
          break;
        }
        curr = curr.left;
      } else {
        if (!curr.right) {
          curr.right = newNode;
          break;
        }
        curr = curr.right;
      }
    }
  });
  return root;
}

function layoutBst(
  root: BstNode | undefined,
  states: Record<string, ItemState> = {},
  badges: Record<string, string> = {}
): TreeNode[] {
  const out: TreeNode[] = [];
  function walk(node: BstNode | undefined, depth: number, xMin: number, xMax: number, parentId?: string) {
    if (!node) return;
    const x = (xMin + xMax) / 2;
    const y = 14 + depth * 22;
    out.push({
      id: node.id,
      label: String(node.val),
      x,
      y: Math.min(y, 90),
      parentId,
      state: states[node.id] ?? 'default',
      badge: badges[node.id],
    });
    walk(node.left, depth + 1, xMin, x, node.id);
    walk(node.right, depth + 1, x, xMax, node.id);
  }
  walk(root, 0, 6, 94);
  return out;
}

export const bstSearchInsert: AlgorithmModule = {
  id: 'bst-search',
  name: 'BST Search & Insert',
  category: 'graphs-trees',
  visualizerType: 'tree',
  summary: 'Navigates left or right at each node using the BST invariant (left < node ≤ right) to find or insert a target value.',
  inputPlaceholder: '50, 30, 70, 20, 40, 60, 80 | 65',
  inputHelp: 'Format: tree values | value to search/insert',
  presets: [
    { label: 'Insert New Leaf', input: '50, 30, 70, 20, 40, 60, 80 | 65' },
    { label: 'Find Existing', input: '50, 30, 70, 20, 40, 60, 80 | 40' },
    { label: 'Skewed Tree (Worst)', input: '10, 20, 30, 40, 50 | 45' },
  ],
  pseudocode: [
    'curr = root',
    'while curr != null:',
    '  if target == curr.val: return FOUND',
    '  else if target < curr.val: go left',
    '  else: go right',
    'insert new Node(target) at null spot',
  ],
  complexity: {
    timeBest: 'O(1)',
    timeAverage: 'O(log n)',
    timeWorst: 'O(n)',
    space: 'O(1) iterative / O(h) recursive',
    explanation: 'Balanced BSTs halve the remaining nodes each step (O(log n)), while an unbalanced skewed BST degrades to a linked list O(n).',
  },
  interviewPrep: {
    pattern: 'Binary Search Tree Invariant',
    gotcha: 'Always clarify whether duplicate values are allowed and whether the tree is guaranteed balanced (O(h) vs O(log n)).',
    classicProblems: ['Validate Binary Search Tree', 'Lowest Common Ancestor of a BST', 'Kth Smallest Element in a BST'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: tree numbers | target (e.g. 50, 30, 70 | 65)' };
    const parsed = parseNumberArray(parts[0], 1, 10);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const target = Number(parts[1].trim());
    if (Number.isNaN(target)) return { steps: [], error: 'Target must be a valid number.' };

    const root = buildBst(parsed.values);
    const inputStr = `BST=[${parsed.values.join(', ')}], target=${target}`;
    const steps: AlgorithmStep[] = [];
    const visited = new Set<string>();

    let curr = root;
    while (curr) {
      const states: Record<string, ItemState> = {};
      visited.forEach((id) => (states[id] = 'sorted'));
      states[curr.id] = curr.val === target ? 'found' : 'active';

      const dir = curr.val === target ? 'Found!' : target < curr.val ? 'Left' : 'Right';
      steps.push({
        visual: {
          kind: 'tree',
          nodes: layoutBst(root, states, { [curr.id]: 'curr' }),
          auxLabel: 'Target',
          auxItems: [String(target)],
        },
        codeLine: curr.val === target ? 2 : target < curr.val ? 3 : 4,
        variables: { 'curr.val': curr.val, target, decision: dir },
        ioTrace: {
          input: inputStr,
          currentOutput: curr.val === target ? `Found ${target}` : 'Searching...',
          log: `Compare ${target} vs ${curr.val} -> ${dir}`,
        },
        explanation:
          curr.val === target
            ? `Found ${target} at node ${curr.val}!`
            : target < curr.val
            ? `${target} < ${curr.val}, so move to the left child.`
            : `${target} > ${curr.val}, so move to the right child.`,
        challenge:
          curr.val !== target
            ? {
                type: 'predict',
                prompt: `At node ${curr.val}, searching for ${target}. Which branch does BST take?`,
                options: ['Left', 'Right'],
                expectedAnswer: target < curr.val ? 'Left' : 'Right',
                hint: 'In a BST, smaller values go left and larger values go right.',
                explanation: `Since ${target} ${target < curr.val ? '<' : '>'} ${curr.val}, BST moves ${target < curr.val ? 'Left' : 'Right'}.`,
              }
            : undefined,
      });

      if (curr.val === target) return { steps };
      visited.add(curr.id);

      if (target < curr.val) {
        if (!curr.left) {
          curr.left = { id: `inserted-${target}`, val: target };
          const insStates: Record<string, ItemState> = {};
          visited.forEach((id) => (insStates[id] = 'sorted'));
          insStates[curr.left.id] = 'found';
          steps.push({
            visual: {
              kind: 'tree',
              nodes: layoutBst(root, insStates, { [curr.left.id]: 'new' }),
              auxLabel: 'Action',
              auxItems: [`Inserted ${target} as left child of ${curr.val}`],
            },
            codeLine: 5,
            variables: { inserted: target, parent: curr.val, side: 'left' },
            ioTrace: { input: inputStr, currentOutput: `Inserted ${target}`, log: `Inserted ${target} left of ${curr.val}` },
            explanation: `Left child of ${curr.val} was null, so we inserted ${target} there.`,
          });
          return { steps };
        }
        curr = curr.left;
      } else {
        if (!curr.right) {
          curr.right = { id: `inserted-${target}`, val: target };
          const insStates: Record<string, ItemState> = {};
          visited.forEach((id) => (insStates[id] = 'sorted'));
          insStates[curr.right.id] = 'found';
          steps.push({
            visual: {
              kind: 'tree',
              nodes: layoutBst(root, insStates, { [curr.right.id]: 'new' }),
              auxLabel: 'Action',
              auxItems: [`Inserted ${target} as right child of ${curr.val}`],
            },
            codeLine: 5,
            variables: { inserted: target, parent: curr.val, side: 'right' },
            ioTrace: { input: inputStr, currentOutput: `Inserted ${target}`, log: `Inserted ${target} right of ${curr.val}` },
            explanation: `Right child of ${curr.val} was null, so we inserted ${target} there.`,
          });
          return { steps };
        }
        curr = curr.right;
      }
    }

    return { steps };
  },
};

export const treeTraversals: AlgorithmModule = {
  id: 'tree-traversals',
  name: 'Tree Traversals (DFS)',
  category: 'graphs-trees',
  visualizerType: 'tree',
  summary: 'Walks a Binary Search Tree in Inorder (L-Root-R), Preorder (Root-L-R), or Postorder (L-R-Root) order.',
  inputPlaceholder: '40, 20, 60, 10, 30, 50, 70 | inorder',
  inputHelp: 'Format: values | inorder / preorder / postorder',
  presets: [
    { label: 'Inorder (Sorted!)', input: '40, 20, 60, 10, 30, 50, 70 | inorder' },
    { label: 'Preorder (Root First)', input: '40, 20, 60, 10, 30, 50, 70 | preorder' },
    { label: 'Postorder (Bottom-Up)', input: '40, 20, 60, 10, 30, 50, 70 | postorder' },
  ],
  pseudocode: [
    'function dfs(node, mode):',
    '  if node == null: return',
    '  if mode == PREORDER: visit(node)',
    '  dfs(node.left, mode)',
    '  if mode == INORDER: visit(node)',
    '  dfs(node.right, mode)',
    '  if mode == POSTORDER: visit(node)',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(h)',
    explanation: 'Every node is visited once (O(n) time). Recursion uses O(h) call-stack space where h is tree height (O(log n) balanced, O(n) skewed).',
  },
  interviewPrep: {
    pattern: 'Tree DFS (Pre / In / Postorder)',
    gotcha: 'Inorder traversal of a BST always yields values in sorted ascending order! Postorder is the pattern for bottom-up tree DP (height, diameter, max path sum).',
    classicProblems: ['Binary Tree Inorder Traversal', 'Serialize & Deserialize Binary Tree', 'Binary Tree Maximum Path Sum'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    const parsed = parseNumberArray(parts[0] ?? '', 1, 10);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const mode = (parts[1] ?? 'inorder').trim().toLowerCase();
    if (!['inorder', 'preorder', 'postorder'].includes(mode)) {
      return { steps: [], error: 'Mode after "|" must be inorder, preorder, or postorder.' };
    }

    const root = buildBst(parsed.values);
    const visitSequence: BstNode[] = [];
    function collect(node: BstNode | undefined) {
      if (!node) return;
      if (mode === 'preorder') visitSequence.push(node);
      collect(node.left);
      if (mode === 'inorder') visitSequence.push(node);
      collect(node.right);
      if (mode === 'postorder') visitSequence.push(node);
    }
    collect(root);

    const inputStr = `BST=[${parsed.values.join(', ')}], mode=${mode}`;
    const steps: AlgorithmStep[] = [];
    const visitedIds = new Set<string>();
    const outVals: number[] = [];
    const codeLine = mode === 'preorder' ? 2 : mode === 'inorder' ? 4 : 6;

    visitSequence.forEach((node, idx) => {
      const preStates: Record<string, ItemState> = {};
      visitedIds.forEach((id) => (preStates[id] = 'sorted'));

      if (idx < 4) {
        steps.push({
          visual: {
            kind: 'tree',
            nodes: layoutBst(root, preStates),
            auxLabel: `${mode.toUpperCase()} Output`,
            auxItems: outVals.map(String),
          },
          codeLine,
          variables: { mode, visitedCount: outVals.length },
          ioTrace: { input: inputStr, currentOutput: `[${outVals.join(', ')}]`, log: `Next ${mode} visit?` },
          explanation: `Determine the next node to visit in ${mode} traversal.`,
          challenge: {
            type: 'direct',
            prompt: `Click the next node visited in ${mode.toUpperCase()} traversal.`,
            expectedIds: [node.id],
            hint:
              mode === 'inorder'
                ? 'Inorder = Left → Root → Right (sorted order on a BST!).'
                : mode === 'preorder'
                ? 'Preorder = Root → Left → Right.'
                : 'Postorder = Left → Right → Root (leaves before parents).',
            explanation: `In ${mode} order, node ${node.val} is visited next.`,
          },
        });
      }

      visitedIds.add(node.id);
      outVals.push(node.val);
      const states: Record<string, ItemState> = {};
      visitedIds.forEach((id) => (states[id] = 'sorted'));
      states[node.id] = 'active';

      steps.push({
        visual: {
          kind: 'tree',
          nodes: layoutBst(root, states, { [node.id]: `#${idx + 1}` }),
          auxLabel: `${mode.toUpperCase()} Output`,
          auxItems: outVals.map(String),
        },
        codeLine,
        variables: { mode, current: node.val, step: idx + 1 },
        ioTrace: { input: inputStr, currentOutput: `[${outVals.join(', ')}]`, log: `Visited ${node.val}` },
        explanation: `Visited node ${node.val} (#${idx + 1} in ${mode} order).`,
      });
    });

    return { steps };
  },
};

function layoutHeap(heap: number[], states: Record<number, ItemState> = {}): TreeNode[] {
  const nodes: TreeNode[] = [];
  heap.forEach((val, idx) => {
    const depth = Math.floor(Math.log2(idx + 1));
    const levelStart = Math.pow(2, depth) - 1;
    const posInLevel = idx - levelStart;
    const slots = Math.pow(2, depth);
    const x = ((posInLevel + 0.5) / slots) * 88 + 6;
    const y = 16 + depth * 24;
    const parentIdx = idx > 0 ? Math.floor((idx - 1) / 2) : undefined;
    nodes.push({
      id: `h-${idx}`,
      label: String(val),
      x,
      y: Math.min(y, 88),
      parentId: parentIdx !== undefined ? `h-${parentIdx}` : undefined,
      state: states[idx] ?? 'default',
      badge: `[${idx}]`,
    });
  });
  return nodes;
}

export const minHeapInsert: AlgorithmModule = {
  id: 'min-heap',
  name: 'Min-Heap Insert (Bubble Up)',
  category: 'graphs-trees',
  visualizerType: 'tree',
  summary: 'Inserts a value at the end of a binary heap array and bubbles it up while it is smaller than its parent.',
  inputPlaceholder: '10, 20, 15, 30, 40 | 5',
  inputHelp: 'Format: valid min-heap array | value to insert',
  presets: [
    { label: 'Bubble to Root', input: '10, 20, 15, 30, 40 | 5' },
    { label: 'Stop Midway', input: '10, 20, 15, 30, 40 | 12' },
    { label: 'No Bubble Needed', input: '10, 20, 15, 30, 40 | 50' },
  ],
  pseudocode: [
    'heap.push(val)',
    'i = heap.length - 1',
    'while i > 0:',
    '  parent = floor((i - 1) / 2)',
    '  if heap[i] < heap[parent]:',
    '    swap(heap[i], heap[parent]); i = parent',
    '  else: break',
  ],
  complexity: {
    timeBest: 'O(1)',
    timeAverage: 'O(log n)',
    timeWorst: 'O(log n)',
    space: 'O(1)',
    explanation: 'Bubble-up traverses at most the height of the complete binary tree (⌊log₂ n⌋ swaps).',
  },
  interviewPrep: {
    pattern: 'Priority Queue / Top-K / Heap',
    gotcha: 'Remember the array index math: parent = floor((i-1)/2), left = 2i+1, right = 2i+2. Heaps are essential for Top-K, K-way merge, and Dijkstra.',
    classicProblems: ['Kth Largest Element in an Array', 'Merge K Sorted Lists', 'Find Median from Data Stream'],
  },
  generateSteps(rawInput) {
    const parts = rawInput.split('|');
    if (parts.length !== 2) return { steps: [], error: 'Use format: heap numbers | value (e.g. 10, 20, 15, 30 | 5)' };
    const parsed = parseNumberArray(parts[0], 1, 10);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const val = Number(parts[1].trim());
    if (Number.isNaN(val)) return { steps: [], error: 'Insert value must be a valid number.' };

    const heap = [...parsed.values];
    const inputStr = `heap=[${heap.join(', ')}], insert=${val}`;
    const steps: AlgorithmStep[] = [];

    heap.push(val);
    let i = heap.length - 1;
    steps.push({
      visual: {
        kind: 'tree',
        nodes: layoutHeap(heap, { [i]: 'active' }),
        auxLabel: 'Heap Array',
        auxItems: heap.map(String),
      },
      codeLine: 0,
      variables: { val, i },
      ioTrace: { input: inputStr, currentOutput: `[${heap.join(', ')}]`, log: `Appended ${val} at index ${i}` },
      explanation: `Appended ${val} to the end of the heap at index ${i}. Now check if it violates the min-heap property.`,
    });

    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      const shouldSwap = heap[i] < heap[parent];
      steps.push({
        visual: {
          kind: 'tree',
          nodes: layoutHeap(heap, { [i]: 'active', [parent]: 'comparing' }),
          auxLabel: 'Heap Array',
          auxItems: heap.map(String),
        },
        codeLine: 4,
        variables: { i, parent, 'heap[i]': heap[i], 'heap[parent]': heap[parent] },
        ioTrace: { input: inputStr, currentOutput: `[${heap.join(', ')}]`, log: `Compare child ${heap[i]} vs parent ${heap[parent]}` },
        explanation: `Compare child heap[${i}] (${heap[i]}) with parent heap[${parent}] (${heap[parent]}).`,
        challenge: {
          type: 'predict',
          prompt: `Child is ${heap[i]} and parent is ${heap[parent]}. Should we swap (bubble up)?`,
          options: ['Swap up', 'Stop'],
          expectedAnswer: shouldSwap ? 'Swap up' : 'Stop',
          hint: 'In a Min-Heap, every parent must be ≤ its children.',
          explanation: shouldSwap
            ? `Yes! ${heap[i]} < ${heap[parent]}, so we swap them to restore the Min-Heap property.`
            : `No! ${heap[i]} ≥ ${heap[parent]}, so the Min-Heap invariant is already satisfied.`,
        },
      });

      if (!shouldSwap) break;
      [heap[i], heap[parent]] = [heap[parent], heap[i]];
      i = parent;
      steps.push({
        visual: {
          kind: 'tree',
          nodes: layoutHeap(heap, { [i]: 'swapping' }),
          auxLabel: 'Heap Array',
          auxItems: heap.map(String),
        },
        codeLine: 5,
        variables: { i, 'heap[i]': heap[i] },
        ioTrace: { input: inputStr, currentOutput: `[${heap.join(', ')}]`, log: `Swapped up to index ${i}` },
        explanation: `Bubbled ${heap[i]} up to index ${i}.`,
      });
    }

    const doneStates: Record<number, ItemState> = {};
    heap.forEach((_, idx) => (doneStates[idx] = idx === i ? 'found' : 'sorted'));
    steps.push({
      visual: {
        kind: 'tree',
        nodes: layoutHeap(heap, doneStates),
        auxLabel: 'Heap Array',
        auxItems: heap.map(String),
      },
      codeLine: 6,
      variables: { status: 'Valid Min-Heap', finalIndex: i },
      ioTrace: { input: inputStr, currentOutput: `[${heap.join(', ')}]`, log: `Min-Heap valid: [${heap.join(', ')}]` },
      explanation: `Insertion complete! ${val} settled at index ${i}.`,
    });

    return { steps };
  },
};
