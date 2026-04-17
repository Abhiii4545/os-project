import { useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { Simulator } from './components/Simulator';
import { Monitor } from './components/Monitor';
import { LandingPage } from './components/LandingPage';
import { SystemState } from './types';

const initialState: SystemState = {
  resources: {
    'r1': { id: 'r1', name: 'DB Lock', totalInstances: 1 },
    'r2': { id: 'r2', name: 'File Handle', totalInstances: 1 },
  },
  processes: {
    'p1': { id: 'p1', name: 'Process A' },
    'p2': { id: 'p2', name: 'Process B' },
  },
  allocations: {
    'p1': { 'r1': 1 },
    'p2': { 'r2': 1 },
  },
  requests: {
    'p1': { 'r2': 1 },
    'p2': { 'r1': 1 },
  },
  logs: [
    { id: 'l1', timestamp: Date.now() - 10000, type: 'request', processId: 'p1', resourceId: 'r1', instances: 1 },
    { id: 'l2', timestamp: Date.now() - 9000, type: 'allocate', processId: 'p1', resourceId: 'r1', instances: 1 },
    { id: 'l3', timestamp: Date.now() - 8000, type: 'request', processId: 'p2', resourceId: 'r2', instances: 1 },
    { id: 'l4', timestamp: Date.now() - 7000, type: 'allocate', processId: 'p2', resourceId: 'r2', instances: 1 },
    { id: 'l5', timestamp: Date.now() - 6000, type: 'request', processId: 'p1', resourceId: 'r2', instances: 1 },
    { id: 'l6', timestamp: Date.now() - 5000, type: 'request', processId: 'p2', resourceId: 'r1', instances: 1 },
  ],
};

function useHistory<T>(initialState: T) {
  const [historyState, setHistoryState] = useState({
    history: [initialState],
    currentIndex: 0
  });

  const state = historyState.history[historyState.currentIndex];

  const setState = useCallback((newState: T | ((prevState: T) => T)) => {
    setHistoryState(prev => {
      const currentState = prev.history[prev.currentIndex];
      const nextState = typeof newState === 'function' ? (newState as any)(currentState) : newState;
      const newHistory = prev.history.slice(0, prev.currentIndex + 1);
      newHistory.push(nextState);
      return {
        history: newHistory,
        currentIndex: newHistory.length - 1
      };
    });
  }, []);

  const undo = useCallback(() => {
    setHistoryState(prev => ({
      ...prev,
      currentIndex: Math.max(0, prev.currentIndex - 1)
    }));
  }, []);

  const redo = useCallback(() => {
    setHistoryState(prev => ({
      ...prev,
      currentIndex: Math.min(prev.history.length - 1, prev.currentIndex + 1)
    }));
  }, []);

  const canUndo = historyState.currentIndex > 0;
  const canRedo = historyState.currentIndex < historyState.history.length - 1;

  return { state, setState, undo, redo, canUndo, canRedo };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'landing' | 'simulate' | 'monitor'>('landing');
  const { state, setState, undo, redo, canUndo, canRedo } = useHistory<SystemState>(initialState);

  if (activeTab === 'landing') {
    return <LandingPage onLaunch={() => setActiveTab('simulate')} onNavigate={setActiveTab} />;
  }

  return (
    <Layout activeTab={activeTab as 'simulate' | 'monitor'} setActiveTab={setActiveTab as any}>
      {activeTab === 'simulate' && (
        <Simulator 
          state={state} 
          setState={setState} 
          undo={undo} 
          redo={redo} 
          canUndo={canUndo} 
          canRedo={canRedo} 
        />
      )}
      {activeTab === 'monitor' && <Monitor state={state} setState={setState} />}
    </Layout>
  );
}
