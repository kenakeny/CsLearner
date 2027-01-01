import { AlgorithmCategory, AlgorithmModule } from '../core/types';
import { bubbleSort, insertionSort, mergeSort, quickSort } from './sorting';
import { binarySearch, linearSearch } from './searching';
import {
  binarySearchOnAnswer,
  hashmapFreq,
  kmpLps,
  prefixSumHashmap,
  quickselectAlgo,
  slidingWindow,
  twoPointers,
} from './coreLinear';
import { linkedListReverse, queueOps, stackOps } from './linear';
import {
  mergeIntervals,
  monotonicDeque,
  monotonicStack,
  trappingRainWater,
  twoHeapsMedian,
} from './stackHeapIntervals';
import { bfsGraph, dfsGraph, dijkstraGraph } from './graphs';
import { bstSearchInsert, minHeapInsert, treeTraversals } from './trees';
import {
  aStarSearch,
  bellmanFord,
  fastSlowCycle,
  fenwickBit,
  multiSourceGridBfs,
  stateSpaceBfs,
  tarjanBridges,
  topoSortKahns,
  triePrefixTree,
  unionFindDsu,
} from './advancedGraphsTrees';
import { fibonacciDp, knapsackDp, lcsDp } from './dp';
import {
  backtrackingSubsets,
  coinChangeDp,
  editDistanceDp,
  greedyJumpGame,
  matrixSpiral,
} from './recursionGreedyMatrix';
import {
  consistentHashing,
  lfuCacheAlgo,
  lruCacheAlgo,
  rateLimiterBucket,
} from './systemsCache';
import {
  alienDictionary,
  burstBalloonsDp,
  largestRectHistogram,
  medianTwoSorted,
  mergeKLists,
  minWindowSubstring,
  nQueensHard,
  wordLadderHard,
} from './hardProblems';

export const ALGORITHMS: AlgorithmModule[] = [
  // 1. Core Linear & Search
  hashmapFreq,
  twoPointers,
  slidingWindow,
  minWindowSubstring,
  prefixSumHashmap,
  binarySearch,
  binarySearchOnAnswer,
  medianTwoSorted,
  quickselectAlgo,
  kmpLps,
  linearSearch,
  bubbleSort,
  insertionSort,
  mergeSort,
  quickSort,

  // 2. Stack, Queue, Heap & Intervals
  stackOps,
  monotonicStack,
  largestRectHistogram,
  queueOps,
  monotonicDeque,
  trappingRainWater,
  twoHeapsMedian,
  mergeKLists,
  mergeIntervals,

  // 3. Linked Lists, Trees & Graphs
  linkedListReverse,
  fastSlowCycle,
  bstSearchInsert,
  treeTraversals,
  minHeapInsert,
  bfsGraph,
  dfsGraph,
  multiSourceGridBfs,
  stateSpaceBfs,
  wordLadderHard,
  topoSortKahns,
  alienDictionary,
  unionFindDsu,
  dijkstraGraph,
  aStarSearch,
  bellmanFord,
  tarjanBridges,
  triePrefixTree,
  fenwickBit,

  // 4. Recursion, DP & Greedy
  backtrackingSubsets,
  nQueensHard,
  fibonacciDp,
  coinChangeDp,
  lcsDp,
  editDistanceDp,
  knapsackDp,
  burstBalloonsDp,
  greedyJumpGame,
  matrixSpiral,

  // 5. Cache & Systems Design
  lruCacheAlgo,
  lfuCacheAlgo,
  consistentHashing,
  rateLimiterBucket,
];

export const CATEGORY_ORDER: AlgorithmCategory[] = [
  'core-linear',
  'stack-heap-intervals',
  'graphs-trees',
  'recursion-dp-greedy',
  'systems-cache',
];

export function getAlgorithmsByCategory(category: AlgorithmCategory): AlgorithmModule[] {
  return ALGORITHMS.filter((a) => a.category === category);
}
