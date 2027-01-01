import { AlgorithmModule, AlgorithmStep, ItemState } from '../core/types';
import { parseNumberArray } from './helpers';

export const stackOps: AlgorithmModule = {
  id: 'stack',
  name: 'Stack (LIFO Operations)',
  category: 'stack-heap-intervals',
  visualizerType: 'linear',
  summary: 'Last-In, First-Out structure supporting O(1) push and pop from the top, fundamental for DFS, parsing, and monotonic stacks.',
  inputPlaceholder: 'push 10, push 25, push 7, pop, push 42, pop',
  inputHelp: 'Comma-separated ops: push <val> or pop',
  presets: [
    { label: 'Push & Pop Mix', input: 'push 10, push 25, push 7, pop, push 42, pop' },
    { label: 'Build & Drain', input: 'push 1, push 2, push 3, pop, pop, pop' },
  ],
  pseudocode: [
    'stack = []',
    'for op in operations:',
    '  if op == PUSH(x): stack.append(x)',
    '  if op == POP: removed = stack.pop()',
  ],
  complexity: {
    timeBest: 'O(1) per op',
    timeAverage: 'O(1) per op',
    timeWorst: 'O(1) per op',
    space: 'O(n)',
    explanation: 'Both push and pop operate only on the top of the stack in O(1) time.',
  },
  interviewPrep: {
    pattern: 'Stack / Monotonic Stack',
    gotcha: 'Always guard against popping an empty stack! Monotonic stacks solve "Next Greater Element" and "Daily Temperatures" in O(n).',
    classicProblems: ['Valid Parentheses', 'Min Stack', 'Daily Temperatures', 'Largest Rectangle in Histogram'],
  },
  generateSteps(rawInput) {
    const ops = rawInput.split(',').map((s) => s.trim()).filter(Boolean);
    if (ops.length === 0) return { steps: [], error: 'Enter operations like: push 10, push 20, pop' };

    const stack: string[] = [];
    const popped: string[] = [];
    const steps: AlgorithmStep[] = [];

    const makeItems = (highlightTop?: ItemState) =>
      stack.map((v, idx) => ({
        id: `st-${idx}`,
        value: v,
        state: idx === stack.length - 1 && highlightTop ? highlightTop : 'default',
        pointer: idx === stack.length - 1 ? 'TOP' : undefined,
      }));

    steps.push({
      visual: { kind: 'linear', structure: 'stack', items: [], note: 'Empty LIFO Stack' },
      codeLine: 0,
      variables: { size: 0, popped: '[]' },
      ioTrace: { input: rawInput, currentOutput: 'Popped: []', log: 'Initialize empty stack' },
      explanation: 'Initialized an empty stack.',
    });

    for (const op of ops) {
      const lower = op.toLowerCase();
      if (lower.startsWith('push')) {
        const val = op.slice(4).trim();
        if (!val) return { steps: [], error: `Missing value in "${op}".` };
        stack.push(val);
        steps.push({
          visual: { kind: 'linear', structure: 'stack', items: makeItems('found'), note: `Pushed ${val}` },
          codeLine: 2,
          variables: { op: `PUSH(${val})`, top: val, size: stack.length },
          ioTrace: { input: rawInput, currentOutput: `Popped: [${popped.join(', ')}]`, log: `PUSH ${val} -> top is ${val}` },
          explanation: `Pushed ${val} onto the top of the stack.`,
        });
      } else if (lower === 'pop') {
        if (stack.length === 0) {
          steps.push({
            visual: { kind: 'linear', structure: 'stack', items: [], note: 'Stack Underflow (empty)' },
            codeLine: 3,
            variables: { op: 'POP', error: 'Underflow' },
            ioTrace: { input: rawInput, currentOutput: `Popped: [${popped.join(', ')}]`, log: 'POP ignored: stack is empty' },
            explanation: 'Cannot pop from an empty stack (underflow).',
          });
          continue;
        }
        const topVal = stack[stack.length - 1];
        steps.push({
          visual: { kind: 'linear', structure: 'stack', items: makeItems('comparing'), note: 'About to POP' },
          codeLine: 3,
          variables: { op: 'POP', size: stack.length },
          ioTrace: { input: rawInput, currentOutput: `Popped: [${popped.join(', ')}]`, log: `POP next element` },
          explanation: `Ready to POP from the stack.`,
          challenge: {
            type: 'direct',
            prompt: 'Click the element that will be removed by POP.',
            expectedIds: [`st-${stack.length - 1}`],
            hint: 'A Stack is LIFO (Last-In, First-Out), pop removes the TOP element.',
            explanation: `${topVal} was pushed most recently, so POP removes ${topVal}.`,
          },
        });
        stack.pop();
        popped.push(topVal);
        steps.push({
          visual: { kind: 'linear', structure: 'stack', items: makeItems('active'), note: `Popped ${topVal}` },
          codeLine: 3,
          variables: { poppedValue: topVal, size: stack.length },
          ioTrace: { input: rawInput, currentOutput: `Popped: [${popped.join(', ')}]`, log: `Popped ${topVal}` },
          explanation: `Popped ${topVal}. Remaining size: ${stack.length}.`,
        });
      } else {
        return { steps: [], error: `Unknown operation "${op}". Use "push <val>" or "pop".` };
      }
    }

    return { steps };
  },
};

export const queueOps: AlgorithmModule = {
  id: 'queue',
  name: 'Queue (FIFO Operations)',
  category: 'stack-heap-intervals',
  visualizerType: 'linear',
  summary: 'First-In, First-Out structure supporting O(1) enqueue at the rear and dequeue from the front, powers BFS and sliding windows.',
  inputPlaceholder: 'enq A, enq B, enq C, deq, enq D, deq',
  inputHelp: 'Comma-separated ops: enq <val> or deq',
  presets: [
    { label: 'Enqueue & Dequeue', input: 'enq A, enq B, enq C, deq, enq D, deq' },
    { label: 'Task Pipeline', input: 'enq Job1, enq Job2, deq, enq Job3, deq, deq' },
  ],
  pseudocode: [
    'queue = []',
    'for op in operations:',
    '  if op == ENQUEUE(x): queue.pushBack(x)',
    '  if op == DEQUEUE: removed = queue.popFront()',
  ],
  complexity: {
    timeBest: 'O(1) per op',
    timeAverage: 'O(1) per op',
    timeWorst: 'O(1) per op',
    space: 'O(n)',
    explanation: 'Using a linked list or circular buffer (deque), both enqueue and dequeue run in O(1). Avoid array.shift() in interviews (that is O(n))!',
  },
  interviewPrep: {
    pattern: 'Queue / Deque / BFS',
    gotcha: 'In Python/JS interviews, note that list.pop(0) / array.shift() is O(n), use collections.deque or a head-index pointer for true O(1).',
    classicProblems: ['Implement Queue using Stacks', 'Sliding Window Maximum (Deque)', 'Number of Recent Calls'],
  },
  generateSteps(rawInput) {
    const ops = rawInput.split(',').map((s) => s.trim()).filter(Boolean);
    if (ops.length === 0) return { steps: [], error: 'Enter ops like: enq A, enq B, deq' };

    const queue: string[] = [];
    const dequeued: string[] = [];
    const steps: AlgorithmStep[] = [];

    const makeItems = (highlightIdx?: number, state: ItemState = 'active') =>
      queue.map((v, idx) => ({
        id: `q-${idx}`,
        value: v,
        state: idx === highlightIdx ? state : 'default',
        pointer:
          idx === 0 && idx === queue.length - 1
            ? 'FRONT/REAR'
            : idx === 0
            ? 'FRONT'
            : idx === queue.length - 1
            ? 'REAR'
            : undefined,
      }));

    steps.push({
      visual: { kind: 'linear', structure: 'queue', items: [], note: 'Empty FIFO Queue' },
      codeLine: 0,
      variables: { size: 0, dequeued: '[]' },
      ioTrace: { input: rawInput, currentOutput: 'Dequeued: []', log: 'Initialize empty queue' },
      explanation: 'Initialized an empty FIFO queue.',
    });

    for (const op of ops) {
      const lower = op.toLowerCase();
      if (lower.startsWith('enq')) {
        const val = op.replace(/^enqueue|^enq/i, '').trim();
        if (!val) return { steps: [], error: `Missing value in "${op}".` };
        queue.push(val);
        steps.push({
          visual: { kind: 'linear', structure: 'queue', items: makeItems(queue.length - 1, 'found'), note: `Enqueued ${val}` },
          codeLine: 2,
          variables: { op: `ENQ(${val})`, front: queue[0], rear: val },
          ioTrace: { input: rawInput, currentOutput: `Dequeued: [${dequeued.join(', ')}]`, log: `ENQ ${val} at REAR` },
          explanation: `Enqueued ${val} at the rear of the queue.`,
        });
      } else if (lower === 'deq' || lower === 'dequeue') {
        if (queue.length === 0) continue;
        const frontVal = queue[0];
        steps.push({
          visual: { kind: 'linear', structure: 'queue', items: makeItems(0, 'comparing'), note: 'About to DEQUEUE' },
          codeLine: 3,
          variables: { op: 'DEQ', size: queue.length },
          ioTrace: { input: rawInput, currentOutput: `Dequeued: [${dequeued.join(', ')}]`, log: 'DEQUEUE from FRONT' },
          explanation: `Ready to dequeue from the queue.`,
          challenge: {
            type: 'direct',
            prompt: 'Click the element that DEQUEUE will remove.',
            expectedIds: ['q-0'],
            hint: 'Queues are FIFO (First-In, First-Out), dequeue removes the FRONT element.',
            explanation: `${frontVal} has been in the queue the longest (at FRONT), so it is dequeued next.`,
          },
        });
        queue.shift();
        dequeued.push(frontVal);
        steps.push({
          visual: { kind: 'linear', structure: 'queue', items: makeItems(), note: `Dequeued ${frontVal}` },
          codeLine: 3,
          variables: { dequeuedValue: frontVal, size: queue.length },
          ioTrace: { input: rawInput, currentOutput: `Dequeued: [${dequeued.join(', ')}]`, log: `Dequeued ${frontVal}` },
          explanation: `Dequeued ${frontVal}.`,
        });
      } else {
        return { steps: [], error: `Unknown op "${op}". Use "enq <val>" or "deq".` };
      }
    }

    return { steps };
  },
};

export const linkedListReverse: AlgorithmModule = {
  id: 'linked-list-reverse',
  name: 'Linked List (In-Place Reverse)',
  category: 'graphs-trees',
  visualizerType: 'linear',
  summary: 'Reverses a singly linked list in-place in O(n) time and O(1) space using three pointers: prev, curr, and next.',
  inputPlaceholder: '1, 2, 3, 4, 5',
  inputHelp: 'Comma-separated node values (2-8 nodes)',
  presets: [
    { label: '5 Nodes', input: '1, 2, 3, 4, 5' },
    { label: '2 Nodes (Edge)', input: '10, 20' },
  ],
  pseudocode: [
    'prev = null, curr = head',
    'while curr != null:',
    '  nextTemp = curr.next',
    '  curr.next = prev',
    '  prev = curr',
    '  curr = nextTemp',
    'return prev',
  ],
  complexity: {
    timeBest: 'O(n)',
    timeAverage: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(1)',
    explanation: 'Each node pointer is reversed exactly once with only three pointer variables (O(1) extra space).',
  },
  interviewPrep: {
    pattern: 'Linked List Pointer Manipulation',
    gotcha: 'Always save nextTemp = curr.next BEFORE overwriting curr.next = prev, or you lose the rest of the list! Return prev (the new head), not curr (which is null).',
    classicProblems: ['Reverse Linked List', 'Reverse Nodes in k-Group', 'Palindrome Linked List'],
  },
  generateSteps(rawInput) {
    const parsed = parseNumberArray(rawInput, 2, 8);
    if (parsed.error || !parsed.values) return { steps: [], error: parsed.error };
    const vals = parsed.values;
    const inputStr = vals.join(' → ') + ' → NULL';
    const steps: AlgorithmStep[] = [];

    const reversed: number[] = [];
    const remaining = [...vals];

    steps.push({
      visual: {
        kind: 'linear',
        structure: 'linked-list',
        items: vals.map((v, i) => ({
          id: `ll-${i}`,
          value: String(v),
          state: i === 0 ? 'active' : 'default',
          pointer: i === 0 ? 'curr/head' : undefined,
        })),
        note: 'Original list before reversal',
      },
      codeLine: 0,
      variables: { prev: 'NULL', curr: vals[0], nextTemp: vals[1] ?? 'NULL' },
      ioTrace: { input: inputStr, currentOutput: 'NULL', log: 'Initialize prev=NULL, curr=head' },
      explanation: `Start with prev = NULL and curr = ${vals[0]}.`,
    });

    while (remaining.length > 0) {
      const currVal = remaining[0];
      const nextVal = remaining[1];
      const prevVal = reversed[0];

      steps.push({
        visual: {
          kind: 'linear',
          structure: 'linked-list',
          items: [
            ...reversed.map((v, i) => ({
              id: `rev-${i}`,
              value: String(v),
              state: 'sorted' as ItemState,
              pointer: i === 0 ? 'prev' : undefined,
            })),
            ...remaining.map((v, i) => ({
              id: `rem-${i}`,
              value: String(v),
              state: (i === 0 ? 'active' : i === 1 ? 'comparing' : 'default') as ItemState,
              pointer: i === 0 ? 'curr' : i === 1 ? 'next' : undefined,
            })),
          ],
          note: `Reversing pointer of node ${currVal} to point to ${prevVal ?? 'NULL'}`,
        },
        codeLine: 3,
        variables: { prev: prevVal ?? 'NULL', curr: currVal, nextTemp: nextVal ?? 'NULL' },
        ioTrace: {
          input: inputStr,
          currentOutput: reversed.length ? `${reversed.join(' → ')} → NULL` : 'NULL',
          log: `Point ${currVal}.next → ${prevVal ?? 'NULL'}`,
        },
        explanation: `Save nextTemp = ${nextVal ?? 'NULL'}, then reverse ${currVal}.next to point to ${prevVal ?? 'NULL'}.`,
        challenge:
          reversed.length === 1
            ? {
                type: 'predict',
                prompt: `Before setting curr.next = prev, what MUST we save first so we don't lose the rest of the list?`,
                options: ['curr.next', 'prev.next', 'head.val'],
                expectedAnswer: 'curr.next',
                hint: 'Overwriting curr.next breaks the link to the remaining nodes.',
                explanation: 'Saving nextTemp = curr.next preserves our reference to the rest of the unreversed list.',
              }
            : undefined,
      });

      remaining.shift();
      reversed.unshift(currVal);
    }

    steps.push({
      visual: {
        kind: 'linear',
        structure: 'linked-list',
        items: reversed.map((v, i) => ({
          id: `done-${i}`,
          value: String(v),
          state: i === 0 ? 'found' : 'sorted',
          pointer: i === 0 ? 'new head (prev)' : undefined,
        })),
        note: 'Reversed in-place!',
      },
      codeLine: 6,
      variables: { prev: reversed[0], curr: 'NULL' },
      ioTrace: { input: inputStr, currentOutput: `${reversed.join(' → ')} → NULL`, log: `Return prev (${reversed[0]})` },
      explanation: `curr is NULL, loop ends! Return prev (${reversed[0]}) as the new head.`,
    });

    return { steps };
  },
};
