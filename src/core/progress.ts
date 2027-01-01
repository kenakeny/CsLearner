export interface AlgoProgress {
  visits: number;
  lastVisitedAt: number;
  maxStepReached: number;
  totalSteps: number;
  correctPredictions: number;
  wrongPredictions: number;
  hintsUsed: number;
  implemented: boolean;
}

export interface LearningStore {
  lastAlgoId: string;
  theme: 'dark' | 'light';
  streak: number;
  totalCorrect: number;
  totalAttempts: number;
  algoStats: Record<string, AlgoProgress>;
  recentActivity: { algoId: string; label: string; timestamp: number }[];
}

const STORAGE_KEY = 'cslearner_progress_v1';

const DEFAULT_STORE: LearningStore = {
  lastAlgoId: 'hashmap-freq',
  theme: 'dark',
  streak: 0,
  totalCorrect: 0,
  totalAttempts: 0,
  algoStats: {},
  recentActivity: [],
};

export function loadProgress(): LearningStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORE;
    return { ...DEFAULT_STORE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STORE;
  }
}

export function saveProgress(store: LearningStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
  }
}

export function computeMastery(stat?: AlgoProgress): number {
  if (!stat) return 0;
  const exploreScore = stat.totalSteps > 0 ? Math.min(35, Math.round((stat.maxStepReached / stat.totalSteps) * 35)) : 0;
  const totalPred = stat.correctPredictions + stat.wrongPredictions;
  const predScore =
    totalPred > 0
      ? Math.round((stat.correctPredictions / totalPred) * 40)
      : stat.visits > 0
      ? 10
      : 0;
  const implScore = stat.implemented ? 25 : 0;
  const hintPenalty = Math.min(10, stat.hintsUsed * 2);
  return Math.max(0, Math.min(100, exploreScore + predScore + implScore - hintPenalty));
}

export function isWeakConcept(stat?: AlgoProgress): boolean {
  if (!stat) return false;
  const totalPred = stat.correctPredictions + stat.wrongPredictions;
  if (totalPred < 2) return false;
  const accuracy = stat.correctPredictions / totalPred;
  return accuracy < 0.65 || (stat.hintsUsed >= 2 && accuracy < 0.75);
}
