import { AlgorithmCategory, AlgorithmModule } from './types';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Hard';

export interface CurriculumMeta {
  difficulty: Difficulty;
  estMinutes: number;
  prerequisites: string[];
  whyItMatters: string;
  starterPython: string;
  progressiveHints: [string, string, string, string];
}

const CATEGORY_PREREQS: Record<AlgorithmCategory, string[]> = {
  'core-linear': ['Big-O Notation', 'Python Lists & Dicts'],
  'stack-heap-intervals': ['Arrays & Sorting', 'Two Pointers'],
  'graphs-trees': ['Recursion', 'Stacks & Queues (BFS/DFS)'],
  'recursion-dp-greedy': ['Recursion & Call Stack', 'Memoization'],
  'systems-cache': ['HashMaps & Doubly Linked Lists', 'Binary Search'],
};

const CATEGORY_DIFFICULTY: Record<AlgorithmCategory, Difficulty> = {
  'core-linear': 'Beginner',
  'stack-heap-intervals': 'Intermediate',
  'graphs-trees': 'Intermediate',
  'recursion-dp-greedy': 'Advanced',
  'systems-cache': 'Advanced',
};

export function getCurriculumMeta(algo: AlgorithmModule): CurriculumMeta {
  const fnName = algo.id.replace(/-/g, '_');
  const starterPython = [
    `def ${fnName}(data):`,
    `    """`,
    `    ${algo.name}`,
    `    Target Time: ${algo.complexity.timeAverage} | Space: ${algo.complexity.space}`,
    `    """`,
    `    # TODO: Implement using the ${algo.interviewPrep?.pattern ?? algo.name} pattern`,
    `    pass`,
  ].join('\n');

  const pattern = algo.interviewPrep?.pattern ?? algo.name;
  const gotcha = algo.interviewPrep?.gotcha ?? algo.complexity.explanation;

  return {
    difficulty: algo.difficulty ?? CATEGORY_DIFFICULTY[algo.category],
    estMinutes:
      algo.difficulty === 'Hard'
        ? 20
        : algo.category === 'core-linear'
        ? 8
        : 12,
    prerequisites: CATEGORY_PREREQS[algo.category],
    whyItMatters: algo.interviewPrep
      ? `Core pattern for ${algo.interviewPrep.classicProblems.slice(0, 2).join(' and ')}. Frequently tested at Google and Amazon.`
      : algo.complexity.explanation,
    starterPython,
    progressiveHints: [
      `Concept: Recognize this as a "${pattern}" problem.`,
      `Approach: Target ${algo.complexity.timeAverage} time and ${algo.complexity.space} space.`,
      `Key Observation: ${gotcha}`,
      `Python Blueprint:\n${algo.pseudocode.join('\n')}`,
    ],
  };
}
