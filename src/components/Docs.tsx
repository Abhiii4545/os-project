import { motion } from 'motion/react';
import { Book, Code, Terminal, Zap, ShieldAlert, Cpu } from 'lucide-react';

export function Docs() {
  return (
    <div className="bg-[#00040A] text-[#F8F9FF] p-8 sm:p-12">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00D4FF] to-[#0077FF] p-[1px] shadow-[0_0_20px_rgba(0,212,255,0.3)]">
              <div className="w-full h-full bg-[#00040A] rounded-xl flex items-center justify-center">
                <Book className="text-[#00D4FF] w-6 h-6" />
              </div>
            </div>
            <h1 className="text-4xl font-bold tracking-tight">Documentation</h1>
          </div>

          <div className="space-y-12">
            <section>
              <h2 className="text-2xl font-semibold mb-4 text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#FF2D55]" />
                Understanding Deadlocks
              </h2>
              <div className="prose prose-invert max-w-none text-[#A0A8C0]">
                <p className="mb-4">
                  A deadlock is a state in a computing system where a group of processes are permanently blocked because each process is holding a resource and waiting for another resource acquired by some other process in the group.
                </p>
                <div className="bg-[rgba(20,30,60,0.3)] border border-white/10 rounded-xl p-6 mb-4">
                  <h3 className="text-lg font-medium text-white mb-3">The Coffman Conditions</h3>
                  <p className="mb-2">A deadlock can only arise if all four of the following conditions hold simultaneously:</p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li><strong className="text-[#00D4FF]">Mutual Exclusion:</strong> At least one resource must be held in a non-sharable mode.</li>
                    <li><strong className="text-[#00D4FF]">Hold and Wait:</strong> A process is currently holding at least one resource and requesting additional resources held by other processes.</li>
                    <li><strong className="text-[#00D4FF]">No Preemption:</strong> A resource can be released only voluntarily by the process holding it.</li>
                    <li><strong className="text-[#00D4FF]">Circular Wait:</strong> There exists a set of waiting processes such that P0 is waiting for P1, P1 is waiting for P2, ..., and Pn is waiting for P0.</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[#00FF9D]" />
                Resource Allocation Graph (RAG)
              </h2>
              <div className="prose prose-invert max-w-none text-[#A0A8C0]">
                <p className="mb-4">
                  The Resource Allocation Graph is a directed graph used to track which process holds which resource and which process is waiting for a resource. It is a powerful visual tool for detecting deadlocks.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-[rgba(20,30,60,0.3)] border border-white/10 rounded-xl p-6">
                    <h4 className="text-white font-medium mb-2">Nodes</h4>
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong>Processes (Circles):</strong> Represent active threads or processes.</li>
                      <li><strong>Resources (Squares):</strong> Represent system resources (locks, files, memory).</li>
                    </ul>
                  </div>
                  <div className="bg-[rgba(20,30,60,0.3)] border border-white/10 rounded-xl p-6">
                    <h4 className="text-white font-medium mb-2">Edges</h4>
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong>Request Edge (Process → Resource):</strong> Process is waiting for the resource.</li>
                      <li><strong>Assignment Edge (Resource → Process):</strong> Resource is allocated to the process.</li>
                    </ul>
                  </div>
                </div>
                <p className="mt-4 text-sm italic text-[#FF9F40]">
                  * If the graph contains no cycles, no process is deadlocked. If it contains a cycle, a deadlock may exist (and definitely exists if there is only one instance per resource type).
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#FF9F40]" />
                GenAI Prediction Engine
              </h2>
              <div className="prose prose-invert max-w-none text-[#A0A8C0]">
                <p className="mb-4">
                  DSP Core utilizes Google's Gemini AI to analyze system logs (like strace outputs) in real-time. By feeding the sequence of resource requests and allocations into the LLM, we can predict potential circular waits before they fully materialize.
                </p>
                <div className="bg-[#00040A] border border-white/10 rounded-xl p-6 font-mono text-sm text-[#00D4FF] overflow-x-auto">
                  {`// Example AI Prompt Structure
{
  "system_state": {
    "processes": ["P1", "P2"],
    "resources": ["DB_Lock", "File_Handle"],
    "current_allocations": {"P1": ["DB_Lock"], "P2": ["File_Handle"]},
    "pending_requests": {"P1": ["File_Handle"], "P2": ["DB_Lock"]}
  },
  "task": "Analyze for deadlock and suggest prevention strategies."
}`}
                </div>
              </div>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
