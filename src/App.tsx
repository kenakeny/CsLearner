import React, { useCallback, useEffect, useState } from 'react';
import { ALGORITHMS } from './algorithms';
import { AppNav, AppRoute } from './components/AppNav';
import { isWeakConcept, LearningStore, loadProgress, saveProgress } from './core/progress';
import { AlgorithmModule } from './core/types';
import { HomeView } from './views/HomeView';
import { LearningPathView } from './views/LearningPathView';
import { ConceptOverviewView, ExploreConceptsView } from './views/ConceptOverviewView';
import { WorkspaceMode, WorkspaceView } from './views/WorkspaceView';
import { PracticeView } from './views/PracticeView';
import { RevisionView } from './views/RevisionView';
import { StatisticsView } from './views/StatisticsView';
import { NotionTrackerView } from './views/NotionTrackerView';
import { computeMastery } from './core/progress';

export const App: React.FC = () => {
  const [store, setStore] = useState<LearningStore>(() => loadProgress());
  const [route, setRoute] = useState<AppRoute>('home');
  const [selectedAlgo, setSelectedAlgo] = useState<AlgorithmModule>(
    () => ALGORITHMS.find((a) => a.id === store.lastAlgoId) ?? ALGORITHMS[0]
  );
  const [labMode, setLabMode] = useState<WorkspaceMode>('predict');

  useEffect(() => {
    saveProgress(store);
    document.documentElement.setAttribute('data-theme', store.theme);
  }, [store]);

  const touchAlgo = useCallback((algo: AlgorithmModule, actionLabel: string) => {
    setStore((prev) => {
      const curr = prev.algoStats[algo.id] ?? {
        visits: 0,
        lastVisitedAt: Date.now(),
        maxStepReached: 0,
        totalSteps: 1,
        correctPredictions: 0,
        wrongPredictions: 0,
        hintsUsed: 0,
        implemented: false,
      };
      return {
        ...prev,
        lastAlgoId: algo.id,
        algoStats: {
          ...prev.algoStats,
          [algo.id]: { ...curr, visits: curr.visits + 1, lastVisitedAt: Date.now() },
        },
        recentActivity: [
          { algoId: algo.id, label: `${actionLabel}: ${algo.name}`, timestamp: Date.now() },
          ...prev.recentActivity,
        ].slice(0, 20),
      };
    });
  }, []);

  const openLab = useCallback(
    (algo: AlgorithmModule, mode: WorkspaceMode = 'predict') => {
      setSelectedAlgo(algo);
      setLabMode(mode);
      setRoute('lab');
      touchAlgo(algo, 'Opened Lab');
    },
    [touchAlgo]
  );

  const openConcept = useCallback(
    (algo: AlgorithmModule) => {
      setSelectedAlgo(algo);
      setRoute('concept');
      touchAlgo(algo, 'Viewed Concept');
    },
    [touchAlgo]
  );

  const handleRecordStep = useCallback((algoId: string, stepNum: number, totalSteps: number) => {
    setStore((prev) => {
      const curr = prev.algoStats[algoId];
      if (!curr || (curr.maxStepReached >= stepNum && curr.totalSteps === totalSteps)) return prev;
      return {
        ...prev,
        algoStats: {
          ...prev.algoStats,
          [algoId]: {
            ...curr,
            maxStepReached: Math.max(curr.maxStepReached, stepNum),
            totalSteps,
          },
        },
      };
    });
  }, []);

  const handleRecordPrediction = useCallback((algoId: string, correct: boolean) => {
    setStore((prev) => {
      const curr = prev.algoStats[algoId] ?? {
        visits: 1,
        lastVisitedAt: Date.now(),
        maxStepReached: 1,
        totalSteps: 1,
        correctPredictions: 0,
        wrongPredictions: 0,
        hintsUsed: 0,
        implemented: false,
      };
      return {
        ...prev,
        totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
        totalAttempts: prev.totalAttempts + 1,
        streak: correct ? prev.streak + 1 : 0,
        algoStats: {
          ...prev.algoStats,
          [algoId]: {
            ...curr,
            correctPredictions: curr.correctPredictions + (correct ? 1 : 0),
            wrongPredictions: curr.wrongPredictions + (correct ? 0 : 1),
          },
        },
      };
    });
  }, []);

  const handleRecordHint = useCallback((algoId: string) => {
    setStore((prev) => {
      const curr = prev.algoStats[algoId] ?? {
        visits: 1,
        lastVisitedAt: Date.now(),
        maxStepReached: 1,
        totalSteps: 1,
        correctPredictions: 0,
        wrongPredictions: 0,
        hintsUsed: 0,
        implemented: false,
      };
      return {
        ...prev,
        algoStats: {
          ...prev.algoStats,
          [algoId]: { ...curr, hintsUsed: curr.hintsUsed + 1 },
        },
      };
    });
  }, []);

  const handleRecordImplemented = useCallback((algoId: string) => {
    setStore((prev) => {
      const curr = prev.algoStats[algoId] ?? {
        visits: 1,
        lastVisitedAt: Date.now(),
        maxStepReached: 1,
        totalSteps: 1,
        correctPredictions: 0,
        wrongPredictions: 0,
        hintsUsed: 0,
        implemented: false,
      };
      return {
        ...prev,
        algoStats: {
          ...prev.algoStats,
          [algoId]: { ...curr, implemented: true },
        },
        recentActivity: [
          { algoId, label: `Implemented solution: ${algoId}`, timestamp: Date.now() },
          ...prev.recentActivity,
        ].slice(0, 20),
      };
    });
  }, []);

  const weakCount = ALGORITHMS.filter((a) => isWeakConcept(store.algoStats[a.id])).length;

  return (
    <div className="root-layout">
      <AppNav
        route={route}
        theme={store.theme}
        weakCount={weakCount}
        streak={store.streak}
        onNavigate={setRoute}
        onToggleTheme={() =>
          setStore((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))
        }
      />

      <div className="root-content">
        {route === 'home' && (
          <HomeView
            store={store}
            onOpenLab={(a) => openLab(a, 'predict')}
            onOpenConcept={openConcept}
            onNavigate={setRoute}
          />
        )}
        {route === 'notion' && (
          <NotionTrackerView onOpenLab={(a, m) => openLab(a, m ?? 'predict')} />
        )}
        {route === 'path' && (
          <LearningPathView
            store={store}
            onOpenConcept={openConcept}
            onOpenLab={(a) => openLab(a, 'predict')}
          />
        )}
        {route === 'explore' && (
          <ExploreConceptsView
            store={store}
            onSelectConcept={openConcept}
            onOpenLab={(a) => openLab(a, 'predict')}
          />
        )}
        {route === 'concept' && (
          <ConceptOverviewView
            algo={selectedAlgo}
            mastery={computeMastery(store.algoStats[selectedAlgo.id])}
            onStartLesson={(a) => openLab(a, 'predict')}
            onBack={() => setRoute('explore')}
          />
        )}
        {route === 'lab' && (
          <WorkspaceView
            key={selectedAlgo.id}
            algo={selectedAlgo}
            initialMode={labMode}
            score={{
              correct: store.totalCorrect,
              attempts: store.totalAttempts,
              streak: store.streak,
            }}
            onSelectAlgo={(a) => {
              setSelectedAlgo(a);
              touchAlgo(a, 'Switched Lab');
            }}
            onOpenConcept={openConcept}
            onRecordStep={handleRecordStep}
            onRecordPrediction={handleRecordPrediction}
            onRecordHint={handleRecordHint}
            onRecordImplemented={handleRecordImplemented}
          />
        )}
        {route === 'practice' && (
          <PracticeView
            store={store}
            onOpenLab={(a, m) => openLab(a, m ?? 'predict')}
            onUseHint={handleRecordHint}
          />
        )}
        {route === 'revision' && (
          <RevisionView store={store} onOpenLab={(a, m) => openLab(a, m ?? 'predict')} />
        )}
        {route === 'stats' && <StatisticsView store={store} />}
      </div>
    </div>
  );
};

export default App;
