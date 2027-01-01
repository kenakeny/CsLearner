export type AlgorithmCategory =
  | 'core-linear'
  | 'stack-heap-intervals'
  | 'graphs-trees'
  | 'recursion-dp-greedy'
  | 'systems-cache';

export type VisualizerType = 'array' | 'graph' | 'tree' | 'linear' | 'dp-table';

export type ItemState =
  | 'default'
  | 'active'
  | 'comparing'
  | 'swapping'
  | 'sorted'
  | 'found'
  | 'dimmed';

export interface ArrayVisual {
  kind: 'array';
  items: {
    id: string;
    value: number;
    state: ItemState;
    label?: string;
  }[];
  pointers?: Record<number, string>;
  note?: string;
}

export interface GraphNode {
  id: string;
  label: string;
  x: number; // 0..100 percentage
  y: number; // 0..100 percentage
  state: ItemState;
  badge?: string; // e.g., distance or order
}

export interface GraphEdge {
  from: string;
  to: string;
  weight?: number;
  directed?: boolean;
  state: 'default' | 'active' | 'visited' | 'path';
}

export interface GraphVisual {
  kind: 'graph';
  nodes: GraphNode[];
  edges: GraphEdge[];
  auxLabel?: string; // e.g. "Queue: [B, C]" or "PQ: [(C, 3)]"
  auxItems?: string[];
}

export interface TreeNode {
  id: string;
  label: string;
  x: number; // 0..100 percentage
  y: number; // 0..100 percentage
  parentId?: string;
  state: ItemState;
  badge?: string;
}

export interface TreeVisual {
  kind: 'tree';
  nodes: TreeNode[];
  auxLabel?: string;
  auxItems?: string[];
}

export interface LinearVisual {
  kind: 'linear';
  structure: 'stack' | 'queue' | 'linked-list';
  items: {
    id: string;
    value: string;
    state: ItemState;
    pointer?: string;
  }[];
  note?: string;
}

export interface DpTableVisual {
  kind: 'dp-table';
  rowHeaders: string[];
  colHeaders: string[];
  cells: {
    id: string; // e.g., "r-c"
    value: string | number;
    state: ItemState;
  }[][];
  formula?: string;
}

export type VisualState =
  | ArrayVisual
  | GraphVisual
  | TreeVisual
  | LinearVisual
  | DpTableVisual;

export interface StepChallenge {
  type: 'direct' | 'predict';
  prompt: string;
  /** For 'direct': target element ID(s) the user should click in the visualizer */
  expectedIds?: string[];
  /** For 'predict': optional multiple-choice buttons; omit for free-text input */
  options?: string[];
  /** For 'predict': expected answer string (case-insensitive trimmed match) */
  expectedAnswer?: string;
  hint: string;
  explanation: string;
}

export interface AlgorithmStep {
  visual: VisualState;
  codeLine: number;
  variables: Record<string, string | number>;
  ioTrace: {
    input: string;
    currentOutput: string;
    log: string;
  };
  explanation: string;
  challenge?: StepChallenge;
}

export interface InputPreset {
  label: string;
  input: string;
  description?: string;
}

export interface ComplexityInfo {
  timeBest: string;
  timeAverage: string;
  timeWorst: string;
  space: string;
  explanation: string;
}

export interface InterviewPrepInfo {
  pattern: string;
  gotcha: string;
  classicProblems: string[];
}

export interface AlgorithmModule {
  id: string;
  name: string;
  category: AlgorithmCategory;
  visualizerType: VisualizerType;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Hard';
  summary: string;
  inputPlaceholder: string;
  inputHelp: string;
  presets: InputPreset[];
  pseudocode: string[];
  complexity: ComplexityInfo;
  interviewPrep?: InterviewPrepInfo;
  generateSteps: (rawInput: string) => { steps: AlgorithmStep[]; error?: string };
}

export interface VisualizerInteraction {
  enabled: boolean;
  wrongId: string | null;
  correctIds: string[];
  onSelect: (id: string) => void;
}

export const CATEGORY_LABELS: Record<AlgorithmCategory, string> = {
  'core-linear': '1. Core Linear & Search',
  'stack-heap-intervals': '2. Stack, Queue, Heap & Intervals',
  'graphs-trees': '3. Linked Lists, Trees & Graphs',
  'recursion-dp-greedy': '4. Recursion, DP & Greedy',
  'systems-cache': '5. Cache & Systems Design',
};
