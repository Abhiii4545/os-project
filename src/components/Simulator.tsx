import { useState, useEffect, useRef } from 'react';
import { SystemState } from '../types';
import { GraphVisualizer } from './GraphVisualizer';
import { detectDeadlock } from '../lib/deadlock';
import { Plus, Play, Trash2, AlertTriangle, CheckCircle2, Undo2, Redo2, Download, Upload, Save, FolderOpen } from 'lucide-react';
import { motion } from 'motion/react';

interface SimulatorProps {
  state: SystemState;
  setState: React.Dispatch<React.SetStateAction<SystemState>>;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export function Simulator({ state, setState, undo, redo, canUndo, canRedo }: SimulatorProps) {
  const [newProcName, setNewProcName] = useState('');
  const [newResName, setNewResName] = useState('');
  const [newResInstances, setNewResInstances] = useState(1);

  const [actionProc, setActionProc] = useState('');
  const [actionRes, setActionRes] = useState('');
  const [actionType, setActionType] = useState<'request' | 'allocate' | 'release'>('request');
  const [actionInstances, setActionInstances] = useState(1);
  const [lastActionTime, setLastActionTime] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportState = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "deadlock_simulation_state.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const importState = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsedState = JSON.parse(content) as SystemState;
        if (parsedState.processes && parsedState.resources && parsedState.allocations && parsedState.requests) {
          setState(parsedState);
          setLastActionTime(Date.now());
        } else {
          console.error('Invalid state file format.');
        }
      } catch (error) {
        console.error('Error parsing state file:', error);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const saveToLocalStorage = () => {
    try {
      localStorage.setItem('deadlock_sim_state', JSON.stringify(state));
    } catch (e) {
      console.error('Error saving state:', e);
    }
  };

  const loadFromLocalStorage = () => {
    try {
      const saved = localStorage.getItem('deadlock_sim_state');
      if (saved) {
        const parsedState = JSON.parse(saved) as SystemState;
        if (parsedState.processes && parsedState.resources && parsedState.allocations && parsedState.requests) {
          setState(parsedState);
          setLastActionTime(Date.now());
        }
      }
    } catch (e) {
      console.error('Error loading state:', e);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        if (e.shiftKey) {
          if (canRedo) redo();
        } else {
          if (canUndo) undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        if (canRedo) redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, canUndo, canRedo]);

  const addProcess = () => {
    if (!newProcName) return;
    const id = `p_${Date.now()}`;
    setState(s => ({
      ...s,
      processes: { ...s.processes, [id]: { id, name: newProcName } }
    }));
    setNewProcName('');
    setLastActionTime(Date.now());
  };

  const addResource = () => {
    if (!newResName) return;
    const id = `r_${Date.now()}`;
    setState(s => ({
      ...s,
      resources: { ...s.resources, [id]: { id, name: newResName, totalInstances: newResInstances } }
    }));
    setNewResName('');
    setNewResInstances(1);
    setLastActionTime(Date.now());
  };

  const performAction = () => {
    if (!actionProc || !actionRes || actionInstances <= 0) return;

    setState(s => {
      const newState = { ...s };
      const procAlloc = { ...(newState.allocations[actionProc] || {}) };
      const procReq = { ...(newState.requests[actionProc] || {}) };

      if (actionType === 'request') {
        procReq[actionRes] = (procReq[actionRes] || 0) + actionInstances;
      } else if (actionType === 'allocate') {
        if (procReq[actionRes]) {
          procReq[actionRes] = Math.max(0, procReq[actionRes] - actionInstances);
        }
        procAlloc[actionRes] = (procAlloc[actionRes] || 0) + actionInstances;
      } else if (actionType === 'release') {
        procAlloc[actionRes] = Math.max(0, (procAlloc[actionRes] || 0) - actionInstances);
      }

      newState.allocations = { ...newState.allocations, [actionProc]: procAlloc };
      newState.requests = { ...newState.requests, [actionProc]: procReq };

      newState.logs = [
        ...newState.logs,
        {
          id: `l_${Date.now()}`,
          timestamp: Date.now(),
          type: actionType,
          processId: actionProc,
          resourceId: actionRes,
          instances: actionInstances
        }
      ];

      return newState;
    });
    setLastActionTime(Date.now());
  };

  const resetState = () => {
    setState({
      resources: {},
      processes: {},
      allocations: {},
      requests: {},
      logs: []
    });
  };

  const deadlockResult = detectDeadlock(state);

  return (
    <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-8 relative z-10">
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Simulation Engine</h2>
          <p className="text-[#A0A8C0] text-sm mt-2">Configure processes and resources to simulate deadlock scenarios.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white/5 rounded-xl border border-white/10 p-1">
            <button 
              onClick={saveToLocalStorage} 
              className="p-2 rounded-lg hover:bg-white/10 transition-all text-white"
              title="Save to Browser"
            >
              <Save className="w-4 h-4" />
            </button>
            <div className="w-px h-4 bg-white/10 mx-1"></div>
            <button 
              onClick={loadFromLocalStorage} 
              className="p-2 rounded-lg hover:bg-white/10 transition-all text-white"
              title="Load from Browser"
            >
              <FolderOpen className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center bg-white/5 rounded-xl border border-white/10 p-1">
            <button 
              onClick={exportState} 
              className="p-2 rounded-lg hover:bg-white/10 transition-all text-white"
              title="Export State to File"
            >
              <Download className="w-4 h-4" />
            </button>
            <div className="w-px h-4 bg-white/10 mx-1"></div>
            <button 
              onClick={() => fileInputRef.current?.click()} 
              className="p-2 rounded-lg hover:bg-white/10 transition-all text-white"
              title="Import State from File"
            >
              <Upload className="w-4 h-4" />
            </button>
            <input 
              type="file" 
              accept=".json" 
              ref={fileInputRef} 
              onChange={importState} 
              className="hidden" 
            />
          </div>
          <div className="flex items-center bg-white/5 rounded-xl border border-white/10 p-1">
            <button 
              onClick={undo} 
              disabled={!canUndo}
              className="p-2 rounded-lg hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-all text-white"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <div className="w-px h-4 bg-white/10 mx-1"></div>
            <button 
              onClick={redo} 
              disabled={!canRedo}
              className="p-2 rounded-lg hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-all text-white"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>
          <button onClick={resetState} className="px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-medium flex items-center gap-2 transition-all hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] active:scale-95 text-white">
            <Trash2 className="w-4 h-4 text-[#FF2D55]" />
            Reset Simulation
          </button>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <div className="space-y-6">
          {/* Add Process */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-[rgba(20,30,60,0.2)] border border-white/5 backdrop-blur-xl rounded-2xl p-6 shadow-xl"
          >
            <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#00D4FF]"></div>
              Add Process
            </h3>
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Process Name (e.g., P1)"
                value={newProcName}
                onChange={e => setNewProcName(e.target.value)}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#00D4FF]/50 focus:ring-1 focus:ring-[#00D4FF]/50 transition-all"
              />
              <button onClick={addProcess} className="bg-[#00D4FF]/10 text-[#00D4FF] hover:bg-[#00D4FF]/20 border border-[#00D4FF]/20 hover:border-[#00D4FF]/40 px-4 py-2.5 rounded-xl transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(0,212,255,0.2)]">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </motion.div>

          {/* Add Resource */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[rgba(20,30,60,0.2)] border border-white/5 backdrop-blur-xl rounded-2xl p-6 shadow-xl"
          >
            <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#FF9F40]"></div>
              Add Resource
            </h3>
            <div className="flex gap-3 mb-3">
              <input
                type="text"
                placeholder="Resource Name (e.g., R1)"
                value={newResName}
                onChange={e => setNewResName(e.target.value)}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#FF9F40]/50 focus:ring-1 focus:ring-[#FF9F40]/50 transition-all"
              />
            </div>
            <div className="flex gap-3">
              <input
                type="number"
                min="1"
                value={newResInstances}
                onChange={e => setNewResInstances(parseInt(e.target.value) || 1)}
                className="w-24 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF9F40]/50 focus:ring-1 focus:ring-[#FF9F40]/50 transition-all"
              />
              <button onClick={addResource} className="flex-1 bg-[#FF9F40]/10 text-[#FF9F40] hover:bg-[#FF9F40]/20 border border-[#FF9F40]/20 hover:border-[#FF9F40]/40 px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 active:scale-95 hover:shadow-[0_0_15px_rgba(255,159,64,0.2)]">
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-[rgba(20,30,60,0.2)] border border-white/5 backdrop-blur-xl rounded-2xl p-6 shadow-xl"
          >
            <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#00FF9D]"></div>
              Execute Action
            </h3>
            <div className="space-y-4">
              <select
                value={actionProc}
                onChange={e => setActionProc(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#00FF9D]/50 focus:ring-1 focus:ring-[#00FF9D]/50 transition-all appearance-none"
              >
                <option value="" className="bg-[#00040A]">Select Process...</option>
                {Object.values(state.processes).map(p => (
                  <option key={p.id} value={p.id} className="bg-[#00040A]">{p.name}</option>
                ))}
              </select>
              <select
                value={actionRes}
                onChange={e => setActionRes(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#00FF9D]/50 focus:ring-1 focus:ring-[#00FF9D]/50 transition-all appearance-none"
              >
                <option value="" className="bg-[#00040A]">Select Resource...</option>
                {Object.values(state.resources).map(r => (
                  <option key={r.id} value={r.id} className="bg-[#00040A]">{r.name}</option>
                ))}
              </select>
              <div className="flex gap-3">
                <select
                  value={actionType}
                  onChange={e => setActionType(e.target.value as any)}
                  className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#00FF9D]/50 focus:ring-1 focus:ring-[#00FF9D]/50 transition-all appearance-none"
                >
                  <option value="request" className="bg-[#00040A]">Request</option>
                  <option value="allocate" className="bg-[#00040A]">Allocate</option>
                  <option value="release" className="bg-[#00040A]">Release</option>
                </select>
                <input
                  type="number"
                  min="1"
                  value={actionInstances}
                  onChange={e => setActionInstances(parseInt(e.target.value) || 1)}
                  className="w-24 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#00FF9D]/50 focus:ring-1 focus:ring-[#00FF9D]/50 transition-all"
                />
              </div>
              <button
                onClick={performAction}
                disabled={!actionProc || !actionRes}
                className="w-full bg-gradient-to-r from-[#00D4FF] to-[#0077FF] hover:from-[#00D4FF] hover:to-[#00D4FF] disabled:opacity-50 disabled:cursor-not-allowed px-4 py-3 rounded-xl text-sm font-bold text-white transition-all flex items-center justify-center gap-2 active:scale-95 hover:shadow-[0_0_20px_rgba(0,212,255,0.4)]"
              >
                <Play className="w-4 h-4" /> Execute
              </button>
            </div>
          </motion.div>
        </div>

        {/* Visualization & Status */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Status Banner */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ 
              opacity: 1, 
              y: 0,
              scale: deadlockResult.isDeadlocked ? [1, 1.02, 1] : 1
            }}
            transition={{ duration: 0.5 }}
            className={`p-5 rounded-2xl border backdrop-blur-xl flex items-center gap-4 shadow-xl transition-colors duration-500 ${deadlockResult.isDeadlocked ? 'bg-[#FF2D55]/10 border-[#FF2D55]/30 text-[#FF2D55] shadow-[0_0_30px_rgba(255,45,85,0.15)]' : 'bg-[#00FF9D]/10 border-[#00FF9D]/30 text-[#00FF9D] shadow-[0_0_30px_rgba(0,255,157,0.1)]'}`}
          >
            {deadlockResult.isDeadlocked ? <AlertTriangle className="w-8 h-8 animate-pulse" /> : <CheckCircle2 className="w-8 h-8" />}
            <div>
              <h3 className="font-bold text-lg">{deadlockResult.isDeadlocked ? 'Deadlock Detected!' : 'System is Safe'}</h3>
              <p className="text-sm opacity-90 mt-1">
                {deadlockResult.isDeadlocked 
                  ? `Processes in deadlock: ${deadlockResult.deadlockedProcesses.map(id => state.processes[id]?.name).join(', ')}` 
                  : 'No circular waits detected in the current allocation graph.'}
              </p>
            </div>
          </motion.div>

          {/* Graph */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="flex-1 bg-[rgba(20,30,60,0.2)] border border-white/5 backdrop-blur-xl rounded-2xl p-6 flex flex-col shadow-xl"
          >
            <h3 className="text-sm font-semibold text-white mb-6 uppercase tracking-wider flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-white/50"></div>
              Resource Allocation Graph
            </h3>
            <div className="flex-1 relative rounded-xl overflow-hidden border border-white/5 bg-black/20">
              <GraphVisualizer state={state} deadlockedProcesses={deadlockResult.deadlockedProcesses} deadlockedResources={deadlockResult.deadlockedResources} />
              {lastActionTime > 0 && (
                <motion.div 
                  key={lastActionTime}
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#00D4FF]/20 to-[#00FF9D]/20"
                />
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
