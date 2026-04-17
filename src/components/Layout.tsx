import { ReactNode, useRef, useState } from 'react';
import { Activity, Cpu, ShieldAlert, ChevronLeft, ChevronRight, Book, Users } from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  children: ReactNode;
  activeTab: 'simulate' | 'monitor' | 'landing';
  setActiveTab: (tab: 'simulate' | 'monitor' | 'landing') => void;
}

function Magnetic({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouse = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    setPosition({ x: middleX * 0.15, y: middleY * 0.15 });
  };

  const reset = () => setPosition({ x: 0, y: 0 });

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-[#00040A] text-[#F8F9FF] font-sans flex overflow-hidden selection:bg-[#00D4FF]/30">
      {/* Sidebar */}
      <motion.aside 
        initial={{ width: 256 }}
        animate={{ width: isSidebarOpen ? 256 : 80 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="relative border-r border-white/5 bg-[rgba(10,15,30,0.5)] backdrop-blur-xl flex flex-col z-20 shadow-[4px_0_24px_rgba(0,0,0,0.5)]"
      >
        <div className="p-6 border-b border-white/5 overflow-hidden whitespace-nowrap">
          <button 
            onClick={() => setActiveTab('landing')}
            className="flex items-center gap-3 w-full text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00D4FF] to-[#FF2D55] p-[1px] shrink-0 shadow-[0_0_15px_rgba(0,212,255,0.3)] group-hover:shadow-[0_0_25px_rgba(0,212,255,0.5)] transition-shadow duration-300">
              <div className="w-full h-full bg-[#00040A] rounded-lg flex items-center justify-center">
                <ShieldAlert className="text-[#00D4FF] w-4 h-4" />
              </div>
            </div>
            <AnimatePresence>
              {isSidebarOpen && (
                <motion.h1 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-[#A0A8C0] group-hover:from-[#00D4FF] group-hover:to-white transition-all duration-300"
                >
                  DSP Core
                </motion.h1>
              )}
            </AnimatePresence>
          </button>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-hidden">
          <Magnetic>
            <button
              onClick={() => setActiveTab('simulate')}
              className={clsx(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 relative group overflow-hidden",
                activeTab === 'simulate' ? "text-white shadow-[0_0_20px_rgba(0,212,255,0.15)]" : "text-[#A0A8C0] hover:text-white"
              )}
            >
              {activeTab === 'simulate' && (
                <motion.div layoutId="activeTabBg" className="absolute inset-0 bg-gradient-to-r from-[#00D4FF]/20 to-transparent border border-[#00D4FF]/30 rounded-xl" />
              )}
              <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl" />
              <Cpu className={clsx("w-5 h-5 shrink-0 relative z-10 transition-colors", activeTab === 'simulate' ? "text-[#00D4FF]" : "group-hover:text-[#00D4FF]")} />
              <AnimatePresence>
                {isSidebarOpen && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="relative z-10 whitespace-nowrap"
                  >
                    Simulation Engine
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </Magnetic>

          <Magnetic>
            <button
              onClick={() => setActiveTab('monitor')}
              className={clsx(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 relative group overflow-hidden",
                activeTab === 'monitor' ? "text-white shadow-[0_0_20px_rgba(0,255,157,0.15)]" : "text-[#A0A8C0] hover:text-white"
              )}
            >
              {activeTab === 'monitor' && (
                <motion.div layoutId="activeTabBg" className="absolute inset-0 bg-gradient-to-r from-[#00FF9D]/20 to-transparent border border-[#00FF9D]/30 rounded-xl" />
              )}
              <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl" />
              <Activity className={clsx("w-5 h-5 shrink-0 relative z-10 transition-colors", activeTab === 'monitor' ? "text-[#00FF9D]" : "group-hover:text-[#00FF9D]")} />
              <AnimatePresence>
                {isSidebarOpen && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="relative z-10 whitespace-nowrap"
                  >
                    Monitor & Predict
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </Magnetic>
        </nav>

        <div className="p-4 border-t border-white/5 flex items-center justify-between overflow-hidden">
          <AnimatePresence>
            {isSidebarOpen && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs text-[#A0A8C0] font-mono whitespace-nowrap"
              >
                v1.0.0-beta
              </motion.div>
            )}
          </AnimatePresence>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-lg hover:bg-white/10 text-[#A0A8C0] hover:text-white transition-colors"
          >
            {isSidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,212,255,0.05),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(255,45,85,0.05),transparent_50%)] pointer-events-none" />
        <motion.div 
          key={activeTab}
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 flex flex-col h-full overflow-hidden relative z-10"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
