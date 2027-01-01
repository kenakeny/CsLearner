export interface NotionProblem {
  id: string;
  lc: number;
  title: string;
  url: string;
  doneInNotion: boolean;
  labAlgoId: string;
}

export interface NotionCluster {
  id: string;
  family: string;
  name: string;
  invariant: string;
  problems: NotionProblem[];
}

export const NOTION_CLUSTERS: NotionCluster[] = [
  // Family 1 · Linear Scans
  {
    id: 'hashmap-counting',
    family: 'Family 1 · Linear Scans (kill O(n²))',
    name: '1. HashMap / Set & Counting',
    invariant: 'Trade space for O(1) memory of what you already passed.',
    problems: [
      { id: 'lc-217', lc: 217, title: 'Contains Duplicate', url: 'https://leetcode.com/problems/contains-duplicate/', doneInNotion: true, labAlgoId: 'hashmap-freq' },
      { id: 'lc-242', lc: 242, title: 'Valid Anagram', url: 'https://leetcode.com/problems/valid-anagram/', doneInNotion: true, labAlgoId: 'hashmap-freq' },
      { id: 'lc-1', lc: 1, title: 'Two Sum', url: 'https://leetcode.com/problems/two-sum/', doneInNotion: true, labAlgoId: 'hashmap-freq' },
      { id: 'lc-49', lc: 49, title: 'Group Anagrams', url: 'https://leetcode.com/problems/group-anagrams/', doneInNotion: true, labAlgoId: 'hashmap-freq' },
    ],
  },
  {
    id: 'two-pointers',
    family: 'Family 1 · Linear Scans (kill O(n²))',
    name: '2. Two Pointers',
    invariant: 'Order/symmetry lets you permanently rule out one side.',
    problems: [
      { id: 'lc-125', lc: 125, title: 'Valid Palindrome', url: 'https://leetcode.com/problems/valid-palindrome/', doneInNotion: true, labAlgoId: 'two-pointers' },
      { id: 'lc-167', lc: 167, title: 'Two Sum II - Input Array Is Sorted', url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/', doneInNotion: true, labAlgoId: 'two-pointers' },
      { id: 'lc-15', lc: 15, title: '3Sum', url: 'https://leetcode.com/problems/3sum/', doneInNotion: true, labAlgoId: 'two-pointers' },
      { id: 'lc-11', lc: 11, title: 'Container With Most Water', url: 'https://leetcode.com/problems/container-with-most-water/', doneInNotion: false, labAlgoId: 'trapping-rain-water' },
    ],
  },
  {
    id: 'sliding-window',
    family: 'Family 1 · Linear Scans (kill O(n²))',
    name: '3. Sliding Window',
    invariant: 'Expand right to add, shrink left to remove; state changes monotonically. (Breaks on negative sums.)',
    problems: [
      { id: 'lc-121', lc: 121, title: 'Best Time to Buy and Sell Stock', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', doneInNotion: false, labAlgoId: 'sliding-window' },
      { id: 'lc-3', lc: 3, title: 'Longest Substring Without Repeating Characters', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', doneInNotion: false, labAlgoId: 'sliding-window' },
      { id: 'lc-424', lc: 424, title: 'Longest Repeating Character Replacement', url: 'https://leetcode.com/problems/longest-repeating-character-replacement/', doneInNotion: false, labAlgoId: 'min-window-substring' },
      { id: 'lc-209', lc: 209, title: 'Minimum Size Subarray Sum', url: 'https://leetcode.com/problems/minimum-size-subarray-sum/', doneInNotion: false, labAlgoId: 'sliding-window' },
    ],
  },
  {
    id: 'prefix-sum',
    family: 'Family 1 · Linear Scans (kill O(n²))',
    name: '4. Prefix Sum + HashMap',
    invariant: 'When negatives break Sliding Window sums, store seen prefix totals so curr - k is O(1).',
    problems: [
      { id: 'lc-303', lc: 303, title: 'Range Sum Query - Immutable', url: 'https://leetcode.com/problems/range-sum-query-immutable/', doneInNotion: false, labAlgoId: 'prefix-sum-hashmap' },
      { id: 'lc-238', lc: 238, title: 'Product of Array Except Self', url: 'https://leetcode.com/problems/product-of-array-except-self/', doneInNotion: false, labAlgoId: 'prefix-sum-hashmap' },
      { id: 'lc-560', lc: 560, title: 'Subarray Sum Equals K', url: 'https://leetcode.com/problems/subarray-sum-equals-k/', doneInNotion: false, labAlgoId: 'prefix-sum-hashmap' },
      { id: 'lc-525', lc: 525, title: 'Contiguous Array', url: 'https://leetcode.com/problems/contiguous-array/', doneInNotion: false, labAlgoId: 'prefix-sum-hashmap' },
    ],
  },

  // Family 2 · Frontier, Search & Design
  {
    id: 'binary-search',
    family: 'Family 2 · Frontier, Search & Design',
    name: '5. Binary Search · Array → Answer',
    invariant: 'Halve any monotonic space, whether an index range or a feasibility range.',
    problems: [
      { id: 'lc-704', lc: 704, title: 'Binary Search', url: 'https://leetcode.com/problems/binary-search/', doneInNotion: false, labAlgoId: 'binary-search' },
      { id: 'lc-33', lc: 33, title: 'Search in Rotated Sorted Array', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', doneInNotion: false, labAlgoId: 'binary-search' },
      { id: 'lc-875', lc: 875, title: 'Koko Eating Bananas', url: 'https://leetcode.com/problems/koko-eating-bananas/', doneInNotion: false, labAlgoId: 'binary-search-answer' },
      { id: 'lc-1011', lc: 1011, title: 'Capacity To Ship Packages Within D Days', url: 'https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/', doneInNotion: false, labAlgoId: 'binary-search-answer' },
    ],
  },
  {
    id: 'monotonic-stack',
    family: 'Family 2 · Frontier, Search & Design',
    name: '6. Stack & Monotonic Stack',
    invariant: 'Keep only unresolved elements; permanently pop anything beaten by the current element.',
    problems: [
      { id: 'lc-20', lc: 20, title: 'Valid Parentheses', url: 'https://leetcode.com/problems/valid-parentheses/', doneInNotion: false, labAlgoId: 'stack' },
      { id: 'lc-155', lc: 155, title: 'Min Stack', url: 'https://leetcode.com/problems/min-stack/', doneInNotion: false, labAlgoId: 'stack' },
      { id: 'lc-739', lc: 739, title: 'Daily Temperatures', url: 'https://leetcode.com/problems/daily-temperatures/', doneInNotion: false, labAlgoId: 'monotonic-stack' },
      { id: 'lc-84', lc: 84, title: 'Largest Rectangle in Histogram', url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/', doneInNotion: false, labAlgoId: 'largest-rect-histogram' },
    ],
  },
  {
    id: 'heap-frontier',
    family: 'Family 2 · Frontier, Search & Design',
    name: '7. Heap · Top-K, Two Heaps & K-way Merge',
    invariant: 'Maintain a live min/max frontier without re-sorting everything. (Negate for max-heap in Python.)',
    problems: [
      { id: 'lc-215', lc: 215, title: 'Kth Largest Element in an Array', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', doneInNotion: false, labAlgoId: 'quickselect' },
      { id: 'lc-347', lc: 347, title: 'Top K Frequent Elements', url: 'https://leetcode.com/problems/top-k-frequent-elements/', doneInNotion: false, labAlgoId: 'min-heap' },
      { id: 'lc-295', lc: 295, title: 'Find Median from Data Stream', url: 'https://leetcode.com/problems/find-median-from-data-stream/', doneInNotion: false, labAlgoId: 'two-heaps-median' },
      { id: 'lc-23', lc: 23, title: 'Merge k Sorted Lists', url: 'https://leetcode.com/problems/merge-k-sorted-lists/', doneInNotion: false, labAlgoId: 'merge-k-lists' },
    ],
  },
  {
    id: 'intervals-design',
    family: 'Family 2 · Frontier, Search & Design',
    name: '8. Intervals & Data Structure Design',
    invariant: 'Sort overlaps by start/end; combine HashMap + DLL/list for O(1) design ops.',
    problems: [
      { id: 'lc-56', lc: 56, title: 'Merge Intervals', url: 'https://leetcode.com/problems/merge-intervals/', doneInNotion: false, labAlgoId: 'merge-intervals' },
      { id: 'lc-57', lc: 57, title: 'Insert Interval', url: 'https://leetcode.com/problems/insert-interval/', doneInNotion: false, labAlgoId: 'merge-intervals' },
      { id: 'lc-146', lc: 146, title: 'LRU Cache', url: 'https://leetcode.com/problems/lru-cache/', doneInNotion: false, labAlgoId: 'lru-cache' },
      { id: 'lc-380', lc: 380, title: 'Insert Delete GetRandom O(1)', url: 'https://leetcode.com/problems/insert-delete-getrandom-o1/', doneInNotion: false, labAlgoId: 'lru-cache' },
    ],
  },

  // Family 3 · Structure & Connectivity
  {
    id: 'linked-list',
    family: 'Family 3 · Structure & Connectivity',
    name: '9. Linked List & Fast/Slow Pointers',
    invariant: 'Dummy heads simplify edge cases; 2x speed laps 1x inside any cycle.',
    problems: [
      { id: 'lc-206', lc: 206, title: 'Reverse Linked List', url: 'https://leetcode.com/problems/reverse-linked-list/', doneInNotion: false, labAlgoId: 'linked-list-reverse' },
      { id: 'lc-21', lc: 21, title: 'Merge Two Sorted Lists', url: 'https://leetcode.com/problems/merge-two-sorted-lists/', doneInNotion: false, labAlgoId: 'merge-k-lists' },
      { id: 'lc-141', lc: 141, title: 'Linked List Cycle', url: 'https://leetcode.com/problems/linked-list-cycle/', doneInNotion: false, labAlgoId: 'fast-slow-cycle' },
      { id: 'lc-142', lc: 142, title: 'Linked List Cycle II', url: 'https://leetcode.com/problems/linked-list-cycle-ii/', doneInNotion: false, labAlgoId: 'fast-slow-cycle' },
    ],
  },
  {
    id: 'tree-dfs',
    family: 'Family 3 · Structure & Connectivity',
    name: '10. Tree DFS · Recursion',
    invariant: 'Decide what each child returns to its parent before writing the recursive call.',
    problems: [
      { id: 'lc-226', lc: 226, title: 'Invert Binary Tree', url: 'https://leetcode.com/problems/invert-binary-tree/', doneInNotion: false, labAlgoId: 'tree-traversals' },
      { id: 'lc-104', lc: 104, title: 'Maximum Depth of Binary Tree', url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/', doneInNotion: false, labAlgoId: 'tree-traversals' },
      { id: 'lc-543', lc: 543, title: 'Diameter of Binary Tree', url: 'https://leetcode.com/problems/diameter-of-binary-tree/', doneInNotion: false, labAlgoId: 'tree-traversals' },
      { id: 'lc-236', lc: 236, title: 'Lowest Common Ancestor of a Binary Tree', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/', doneInNotion: false, labAlgoId: 'bst-search' },
    ],
  },
  {
    id: 'bfs-waves',
    family: 'Family 3 · Structure & Connectivity',
    name: '11. BFS · Level → Multi-Source → State-Space',
    invariant: 'Queue order explores distance layers strictly in order; push all sources at t=0.',
    problems: [
      { id: 'lc-102', lc: 102, title: 'Binary Tree Level Order Traversal', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', doneInNotion: false, labAlgoId: 'bfs' },
      { id: 'lc-994', lc: 994, title: 'Rotting Oranges', url: 'https://leetcode.com/problems/rotting-oranges/', doneInNotion: false, labAlgoId: 'grid-bfs' },
      { id: 'lc-542', lc: 542, title: '01 Matrix', url: 'https://leetcode.com/problems/01-matrix/', doneInNotion: false, labAlgoId: 'grid-bfs' },
      { id: 'lc-1293', lc: 1293, title: 'Shortest Path in a Grid with Obstacles Elimination', url: 'https://leetcode.com/problems/shortest-path-in-a-grid-with-obstacles-elimination/', doneInNotion: false, labAlgoId: 'state-space-bfs' },
    ],
  },
  {
    id: 'graphs-core',
    family: 'Family 3 · Structure & Connectivity',
    name: '12. Graphs · Topo Sort, Union-Find & Dijkstra',
    invariant: '3 distinct jobs: DAG ordering (in-degree=0), merging components (DSU), non-negative weighted shortest path (Dijkstra).',
    problems: [
      { id: 'lc-207', lc: 207, title: 'Course Schedule', url: 'https://leetcode.com/problems/course-schedule/', doneInNotion: false, labAlgoId: 'topo-sort-kahns' },
      { id: 'lc-684', lc: 684, title: 'Redundant Connection', url: 'https://leetcode.com/problems/redundant-connection/', doneInNotion: false, labAlgoId: 'union-find-dsu' },
      { id: 'lc-743', lc: 743, title: 'Network Delay Time', url: 'https://leetcode.com/problems/network-delay-time/', doneInNotion: false, labAlgoId: 'dijkstra' },
    ],
  },

  // Family 4 · Choices, Optimization & Mechanics
  {
    id: 'backtracking-trie',
    family: 'Family 4 · Choices, Optimization & Mechanics',
    name: '13. Backtracking & Trie',
    invariant: 'DFS over choices + undo (pop()); Trie shares string prefixes along tree edges.',
    problems: [
      { id: 'lc-78', lc: 78, title: 'Subsets', url: 'https://leetcode.com/problems/subsets/', doneInNotion: false, labAlgoId: 'backtracking-subsets' },
      { id: 'lc-46', lc: 46, title: 'Permutations', url: 'https://leetcode.com/problems/permutations/', doneInNotion: false, labAlgoId: 'backtracking-subsets' },
      { id: 'lc-39', lc: 39, title: 'Combination Sum', url: 'https://leetcode.com/problems/combination-sum/', doneInNotion: false, labAlgoId: 'backtracking-subsets' },
      { id: 'lc-208', lc: 208, title: 'Implement Trie (Prefix Tree)', url: 'https://leetcode.com/problems/implement-trie-prefix-tree/', doneInNotion: false, labAlgoId: 'trie-prefix-tree' },
    ],
  },
  {
    id: 'dp-1d-greedy',
    family: 'Family 4 · Choices, Optimization & Mechanics',
    name: '14. 1D DP & Greedy',
    invariant: 'Name what dp[i] means in 1 plain sentence. Greedy only works if you never need to undo a local choice.',
    problems: [
      { id: 'lc-70', lc: 70, title: 'Climbing Stairs', url: 'https://leetcode.com/problems/climbing-stairs/', doneInNotion: false, labAlgoId: 'fibonacci-dp' },
      { id: 'lc-198', lc: 198, title: 'House Robber', url: 'https://leetcode.com/problems/house-robber/', doneInNotion: false, labAlgoId: 'fibonacci-dp' },
      { id: 'lc-322', lc: 322, title: 'Coin Change', url: 'https://leetcode.com/problems/coin-change/', doneInNotion: false, labAlgoId: 'coin-change-dp' },
      { id: 'lc-55', lc: 55, title: 'Jump Game', url: 'https://leetcode.com/problems/jump-game/', doneInNotion: false, labAlgoId: 'greedy-jump-game' },
    ],
  },
  {
    id: 'dp-2d-matrix',
    family: 'Family 4 · Choices, Optimization & Mechanics',
    name: '15. 2D DP & Matrix',
    invariant: 'Track two changing indices/dimensions; keep row/col bounds crystal clear.',
    problems: [
      { id: 'lc-1143', lc: 1143, title: 'Longest Common Subsequence', url: 'https://leetcode.com/problems/longest-common-subsequence/', doneInNotion: false, labAlgoId: 'lcs-dp' },
      { id: 'lc-62', lc: 62, title: 'Unique Paths', url: 'https://leetcode.com/problems/unique-paths/', doneInNotion: false, labAlgoId: 'knapsack-01' },
      { id: 'lc-54', lc: 54, title: 'Spiral Matrix', url: 'https://leetcode.com/problems/spiral-matrix/', doneInNotion: false, labAlgoId: 'matrix-spiral' },
    ],
  },
];

export const PYTHON_CHEATSHEET = `from collections import defaultdict, Counter, deque
import heapq

d = defaultdict(list)       # no KeyError
cnt = Counter("aabbc")      # {'a':2, 'b':2, 'c':1}
q = deque([1, 2, 3])
q.popleft()                 # O(1), list.pop(0) is O(n)

# Min-heap by default (negate for max-heap)
h = []
heapq.heappush(h, -x)
biggest = -heapq.heappop(h)

for i, val in enumerate(arr): ...
for a, b in zip(arr1, arr2): ...
a.sort(key=lambda x: x[1])
ord('c') - ord('a')         # char -> 0..25
float('inf'), float('-inf')

# Gotchas:
# - 2D grid: [[0]*cols for _ in range(rows)] (never *rows!)
# - arr.sort() returns None; sorted(arr) returns new list
# - // floors; toward 0 for negatives: int(a / b)
# - Strings are immutable: append to list, "".join(res)
# - x in set is O(1); x in list is O(n)`;
