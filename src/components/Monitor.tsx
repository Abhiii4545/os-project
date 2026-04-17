import { useState, useEffect, useCallback } from 'react';
import { SystemState } from '../types';
import { analyzeDeadlockRisk } from '../lib/ai';
import Markdown from 'react-markdown';
import { Activity, Loader2, Sparkles, Terminal } from 'lucide-react';
import { motion } from 'motion/react';

export function Monitor({ state }: { state: SystemState, setState: React.Dispatch<React.SetStateAction<SystemState>> }) {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const runAnalysis = useCallback(async () => {
    if (state.logs.length === 0) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeDeadlockRisk(state);
      setAnalysis(result);
    } catch (error: any) {
      setAnalysis(`**Error:** ${error.message}\n\nPlease ensure GEMINI_API_KEY is set in the environment.`);
    } finally {
      setIsAnalyzing(false);
    }
  }, [state]);

  useEffect(() => {
    if (state.logs.length > 0) {
      const timeoutId = setTimeout(() => {
        runAnalysis();
      }, 1000); // Debounce API calls by 1 second
      return () => clearTimeout(timeoutId);
    }
  }, [state.logs, runAnalysis]);

  return (
    <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-8 relative z-10">
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Monitor & Predict</h2>
          <p className="text-[#A0A8C0] text-sm mt-2">AI-driven analysis of system logs and resource patterns.</p>
        </div>
        <button 
          onClick={runAnalysis} 
          disabled={isAnalyzing || state.logs.length === 0}
          className="px-6 py-3 bg-gradient-to-r from-[#00FF9D] to-[#00D4FF] hover:from-[#00FF9D] hover:to-[#00D4FF] disabled:opacity-50 disabled:cursor-not-allowed text-[#00040A] rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(0,255,157,0.3)] active:scale-95 hover:shadow-[0_0_30px_rgba(0,255,157,0.5)]"
        >
          {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          {isAnalyzing ? 'Analyzing...' : 'Run AI Analysis'}
        </button>
      </motion.header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
        {/* System Logs */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[rgba(20,30,60,0.2)] border border-white/5 backdrop-blur-xl rounded-2xl flex flex-col overflow-hidden shadow-xl"
        >
          <div className="p-5 border-b border-white/5 bg-black/20 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#00D4FF]/10 flex items-center justify-center border border-[#00D4FF]/20">
              <Terminal className="w-4 h-4 text-[#00D4FF]" />
            </div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">System Event Log</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-5 font-mono text-xs space-y-3">
            {state.logs.length === 0 ? (
              <div className="text-[#A0A8C0] text-center mt-10">No events recorded. Run simulation to generate logs.</div>
            ) : (
              state.logs.map(log => (
                <div key={log.id} className="flex gap-4 p-3 rounded-xl bg-black/40 border border-white/5 hover:border-white/10 transition-colors">
                  <span className="text-[#A0A8C0]">{new Date(log.timestamp).toISOString().split('T')[1].slice(0, -1)}</span>
                  <span className={
                    log.type === 'request' ? 'text-[#FF2D55]' : 
                    log.type === 'allocate' ? 'text-[#00FF9D]' : 'text-[#00D4FF]'
                  }>
                    [{log.type.toUpperCase()}]
                  </span>
                  <span className="text-white">
                    Process <span className="text-[#00D4FF] font-semibold">{state.processes[log.processId]?.name}</span> 
                    {' '}{log.type === 'request' ? 'requested' : log.type === 'allocate' ? 'was allocated' : 'released'}{' '}
                    <span className="text-[#FF9F40] font-semibold">{log.instances}x {state.resources[log.resourceId]?.name}</span>
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* AI Analysis Result */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[rgba(20,30,60,0.2)] border border-white/5 backdrop-blur-xl rounded-2xl flex flex-col overflow-hidden shadow-xl relative group"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#00FF9D]/5 to-[#00D4FF]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          <div className="p-5 border-b border-white/5 bg-black/20 flex items-center gap-3 relative z-10">
            <div className="w-8 h-8 rounded-lg bg-[#00FF9D]/10 flex items-center justify-center border border-[#00FF9D]/20">
              <Sparkles className="w-4 h-4 text-[#00FF9D]" />
            </div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">GenAI Prediction & Prevention</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-6 prose prose-invert prose-emerald max-w-none relative z-10">
            {analysis ? (
              <div className="markdown-body text-[#F8F9FF]">
                <Markdown>{analysis}</Markdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-[#A0A8C0] gap-4">
                <Activity className="w-16 h-16 opacity-20 text-[#00FF9D]" />
                <p className="text-lg font-light">Run AI Analysis to predict deadlocks and get prevention strategies.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
