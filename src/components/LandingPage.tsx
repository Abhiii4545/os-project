import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useInView, animate, useMotionValue, useSpring } from 'motion/react';
import { ArrowRight, Activity, ShieldAlert, Cpu, Network, Terminal, PlayCircle, Zap, Server, Brain, Code2, ChevronUp } from 'lucide-react';
import { Docs } from './Docs';
import { About } from './About';

function Magnetic({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouse = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    setPosition({ x: middleX * 0.2, y: middleY * 0.2 });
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

function TerminalTyping() {
  const [text, setText] = useState('');
  const [key, setKey] = useState(0); // Used to force re-render and restart animation
  const fullText = "> Analyzing system state...\n> Circular wait detected!\n> Process 1342 (nginx) waiting on Lock A\n> Process 8921 (postgres) waiting on Lock B\n> AI Suggestion: Preempt Process 1342 to break cycle.";
  
  useEffect(() => {
    let i = 0;
    setText(''); // Reset text on key change
    const interval = setInterval(() => {
      setText(fullText.slice(0, i));
      i++;
      if (i > fullText.length + 20) {
        i = 0; // Loop the animation
      }
    }, 40);
    return () => clearInterval(interval);
  }, [key]);

  return (
    <Magnetic>
      <div 
        onClick={() => setKey(k => k + 1)}
        className="text-left font-mono text-sm sm:text-base text-[#00D4FF] bg-[#00040A]/80 p-6 rounded-2xl border border-white/10 mt-12 h-40 overflow-hidden shadow-[0_0_30px_rgba(0,212,255,0.1)] backdrop-blur-md relative group cursor-pointer hover:border-[#00D4FF]/50 transition-colors duration-300"
        title="Click to restart analysis"
      >
        <div className="absolute top-3 left-4 flex gap-2">
          <div className="w-3 h-3 rounded-full bg-[#FF2D55]/80 group-hover:bg-[#FF2D55] transition-colors"></div>
          <div className="w-3 h-3 rounded-full bg-[#FF9F40]/80 group-hover:bg-[#FF9F40] transition-colors"></div>
          <div className="w-3 h-3 rounded-full bg-[#00FF9D]/80 group-hover:bg-[#00FF9D] transition-colors"></div>
        </div>
        <div className="mt-4">
          <pre className="whitespace-pre-wrap font-mono leading-relaxed">{text}<span className="animate-pulse inline-block w-2 h-4 bg-[#00D4FF] ml-1 align-middle"></span></pre>
        </div>
      </div>
    </Magnetic>
  );
}

function FloatingGraph() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 40,
        y: (e.clientY / window.innerHeight - 0.5) * 40,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Animated Connection Lines */}
      <svg className="absolute inset-0 w-full h-full opacity-30" preserveAspectRatio="none">
        <defs>
          <linearGradient id="line-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00D4FF" stopOpacity="0" />
            <stop offset="50%" stopColor="#00D4FF" stopOpacity="1" />
            <stop offset="100%" stopColor="#FF9F40" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="line-grad-2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FF9F40" stopOpacity="0" />
            <stop offset="50%" stopColor="#FF2D55" stopOpacity="1" />
            <stop offset="100%" stopColor="#00FF9D" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d="M 15% 20% Q 50% 10% 80% 35%"
          fill="none"
          stroke="url(#line-grad-1)"
          strokeWidth="2"
          strokeDasharray="10 10"
          initial={{ strokeDashoffset: 100 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />
        <motion.path
          d="M 80% 35% Q 60% 60% 30% 75%"
          fill="none"
          stroke="url(#line-grad-2)"
          strokeWidth="2"
          strokeDasharray="15 15"
          initial={{ strokeDashoffset: 150 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        />
        <motion.path
          d="M 30% 75% Q 50% 90% 70% 65%"
          fill="none"
          stroke="url(#line-grad-1)"
          strokeWidth="2"
          strokeDasharray="5 15"
          initial={{ strokeDashoffset: 100 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />
      </svg>

      <motion.div
        animate={{ 
          y: [0, -30, 0], 
          x: [0, 20, 0], 
          rotate: [0, 10, 0],
          translateX: mousePos.x * -0.5,
          translateY: mousePos.y * -0.5
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[15%] left-[10%] w-20 h-20 rounded-full border-2 border-[#00D4FF]/50 bg-[#00D4FF]/10 flex items-center justify-center shadow-[0_0_40px_rgba(0,212,255,0.2)] backdrop-blur-md"
      >
        <Cpu className="w-8 h-8 text-[#00D4FF]" />
      </motion.div>
      <motion.div
        animate={{ 
          y: [0, 30, 0], 
          x: [0, -20, 0], 
          rotate: [0, -10, 0],
          translateX: mousePos.x * 0.8,
          translateY: mousePos.y * 0.8
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute top-[30%] right-[15%] w-24 h-24 rounded-2xl border-2 border-[#FF9F40]/50 bg-[#FF9F40]/10 flex items-center justify-center shadow-[0_0_40px_rgba(255,159,64,0.2)] backdrop-blur-md"
      >
        <Server className="w-10 h-10 text-[#FF9F40]" />
      </motion.div>
      <motion.div
        animate={{ 
          y: [0, -40, 0], 
          x: [0, -30, 0], 
          rotate: [0, 15, 0],
          translateX: mousePos.x * -1.2,
          translateY: mousePos.y * -1.2
        }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-[20%] left-[25%] w-20 h-20 rounded-full border-2 border-[#FF2D55]/50 bg-[#FF2D55]/10 flex items-center justify-center shadow-[0_0_40px_rgba(255,45,85,0.2)] backdrop-blur-md"
      >
        <Activity className="w-8 h-8 text-[#FF2D55]" />
      </motion.div>
      <motion.div
        animate={{ 
          y: [0, 20, 0], 
          x: [0, 30, 0], 
          rotate: [0, -15, 0],
          translateX: mousePos.x * 1.5,
          translateY: mousePos.y * 1.5
        }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 3 }}
        className="absolute bottom-[30%] right-[25%] w-16 h-16 rounded-2xl border-2 border-[#00FF9D]/50 bg-[#00FF9D]/10 flex items-center justify-center shadow-[0_0_40px_rgba(0,255,157,0.2)] backdrop-blur-md"
      >
        <Network className="w-8 h-8 text-[#00FF9D]" />
      </motion.div>
    </div>
  );
}

function TypewriterText({ text }: { text: string }) {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, i));
      i++;
      if (i > text.length) {
        clearInterval(interval);
      }
    }, 30);
    return () => clearInterval(interval);
  }, [text]);

  return <span>{displayedText}</span>;
}

function Counter({ value, suffix = "", duration = 2, isFloat = false }: { value: number, suffix?: string, duration?: number, isFloat?: boolean }) {
  const nodeRef = useRef<HTMLSpanElement>(null);
  const isInView = useInView(nodeRef, { once: true, margin: "-50px" });

  useEffect(() => {
    if (isInView && nodeRef.current) {
      const controls = animate(0, value, {
        duration,
        ease: "easeOut",
        onUpdate(val) {
          if (nodeRef.current) {
            nodeRef.current.textContent = (isFloat ? val.toFixed(1) : Math.floor(val)) + suffix;
          }
        }
      });
      return controls.stop;
    }
  }, [isInView, value, suffix, duration, isFloat]);

  return <span ref={nodeRef}>0{suffix}</span>;
}

function FeatureCard({ feature, index }: { feature: any, index: number }) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);
  
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7deg", "-7deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7deg", "7deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    
    const width = rect.width;
    const height = rect.height;
    
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    
    x.set(xPct);
    y.set(yPct);

    setMousePosition({ x: mouseX, y: mouseY });
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div 
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden p-10 rounded-[32px] bg-[rgba(20,30,60,0.2)] border border-white/5 backdrop-blur-2xl transition-colors duration-500 group ${feature.shadowHover}`}
    >
      {/* Glowing Border Effect */}
      <div 
        className="absolute inset-0 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `radial-gradient(800px circle at ${mousePosition.x}px ${mousePosition.y}px, ${feature.glowColor}, transparent 40%)`,
        }}
      />
      {/* Inner dark background to make the border visible */}
      <div className="absolute inset-[1px] bg-[#00040A]/90 rounded-[31px] z-0 backdrop-blur-3xl" />

      <div 
        className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0"
        style={{
          background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(255,255,255,0.06), transparent 40%)`
        }}
      />
      <div className="relative z-10" style={{ transform: "translateZ(30px)" }}>
        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.iconBg} p-[1px] mb-8 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg`}>
          <div className="w-full h-full bg-[#00040A] rounded-2xl flex items-center justify-center">
            <feature.icon className={`w-8 h-8 ${feature.color} drop-shadow-[0_0_12px_currentColor]`} />
          </div>
        </div>
        <h3 className="text-2xl font-bold mb-4 text-white tracking-tight group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-[#A0A8C0] transition-all">{feature.title}</h3>
        <p className="text-[#A0A8C0] leading-relaxed text-lg">{feature.desc}</p>
      </div>
    </motion.div>
  );
}

const PARALLAX_PARTICLES = Array.from({ length: 40 }).map((_, i) => ({
  id: i,
  top: `${(i * 17) % 100}%`,
  left: `${(i * 23) % 100}%`,
  size: (i % 3) + 2,
  parallaxX: ((i % 5) - 2) * 1.5,
  parallaxY: ((i % 4) - 1.5) * 1.5,
  color: i % 3 === 0 ? '#FF2D55' : i % 3 === 1 ? '#00D4FF' : '#00FF9D',
  opacity: (i % 5) * 0.1 + 0.1
}));

export function LandingPage({ onLaunch, onNavigate }: { onLaunch: () => void, onNavigate: (tab: 'landing' | 'simulate' | 'monitor') => void }) {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [rawMousePos, setRawMousePos] = useState({ x: 0, y: 0 });
  
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ["start center", "end center"]
  });
  
  const timelineHeight = useTransform(timelineProgress, [0, 1], ["0%", "100%"]);

  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    const handleMouseMove = (e: MouseEvent) => {
      setRawMousePos({ x: e.clientX, y: e.clientY });
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 40,
        y: (e.clientY / window.innerHeight - 0.5) * 40,
      });
    };
    const handleResize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#00040A] text-[#F8F9FF] font-sans selection:bg-[#00D4FF]/30 overflow-x-hidden relative">
      {/* Global Interactive Spotlight */}
      <div 
        className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-300"
        style={{
          background: `radial-gradient(600px circle at ${rawMousePos.x}px ${rawMousePos.y}px, rgba(0,212,255,0.03), transparent 40%)`
        }}
      />
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#00040A]/50 backdrop-blur-xl transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={scrollToTop}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00D4FF] to-[#FF2D55] p-[1px] group-hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition-all duration-300">
              <div className="w-full h-full bg-[#00040A] rounded-xl flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-[#00D4FF] group-hover:scale-110 transition-transform duration-300" />
              </div>
            </div>
            <span className="font-bold text-xl tracking-tight group-hover:text-[#00D4FF] transition-colors">DSP</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#A0A8C0]">
            <button onClick={scrollToTop} className="hover:text-[#00D4FF] hover:scale-105 transition-all drop-shadow-[0_0_8px_rgba(0,212,255,0)] hover:drop-shadow-[0_0_8px_rgba(0,212,255,0.5)]">Home</button>
            <button onClick={() => onNavigate('simulate')} className="hover:text-[#00D4FF] hover:scale-105 transition-all drop-shadow-[0_0_8px_rgba(0,212,255,0)] hover:drop-shadow-[0_0_8px_rgba(0,212,255,0.5)]">Simulator</button>
            <button onClick={() => onNavigate('monitor')} className="hover:text-[#00D4FF] hover:scale-105 transition-all drop-shadow-[0_0_8px_rgba(0,212,255,0)] hover:drop-shadow-[0_0_8px_rgba(0,212,255,0.5)]">Predictor</button>
            <button onClick={() => scrollToSection('docs')} className="hover:text-[#00D4FF] hover:scale-105 transition-all drop-shadow-[0_0_8px_rgba(0,212,255,0)] hover:drop-shadow-[0_0_8px_rgba(0,212,255,0.5)]">Docs</button>
            <button onClick={() => scrollToSection('about')} className="hover:text-[#00D4FF] hover:scale-105 transition-all drop-shadow-[0_0_8px_rgba(0,212,255,0)] hover:drop-shadow-[0_0_8px_rgba(0,212,255,0.5)]">About Us</button>
          </div>
          <Magnetic>
            <button onClick={onLaunch} className="px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full text-sm font-semibold transition-all hover:shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95">
              Get Started
            </button>
          </Magnetic>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20 [perspective:1000px]">
        <FloatingGraph />
        <motion.div style={{ y }} className="absolute inset-0 z-0 opacity-30">
          <motion.div 
            className="absolute inset-0"
            animate={{
              x: mousePos.x * 0.5,
              y: mousePos.y * 0.5,
            }}
            transition={{ type: "spring", stiffness: 40, damping: 20 }}
          >
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>
            
            {/* Interactive Bright Grid */}
            <div 
              className="absolute inset-0 bg-[linear-gradient(to_right,#00D4FF44_1px,transparent_1px),linear-gradient(to_bottom,#00D4FF44_1px,transparent_1px)] bg-[size:4rem_4rem] transition-opacity duration-300"
              style={{
                maskImage: `radial-gradient(400px circle at ${rawMousePos.x}px ${rawMousePos.y}px, black, transparent 100%)`,
                WebkitMaskImage: `radial-gradient(400px circle at ${rawMousePos.x}px ${rawMousePos.y}px, black, transparent 100%)`
              }}
            ></div>
          </motion.div>

          {/* Decorative blurred orbs with parallax */}
          <motion.div 
            animate={{ x: mousePos.x * -1.5, y: mousePos.y * -1.5 }}
            transition={{ type: "spring", stiffness: 40, damping: 20 }}
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00D4FF]/20 rounded-full blur-[120px]"
          />
          <motion.div 
            animate={{ x: mousePos.x * 1.5, y: mousePos.y * 1.5 }}
            transition={{ type: "spring", stiffness: 40, damping: 20 }}
            className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#FF2D55]/10 rounded-full blur-[120px]"
          />

          {/* Parallax Particles */}
          {PARALLAX_PARTICLES.map((p) => (
            <motion.div
              key={p.id}
              className="absolute rounded-full pointer-events-none"
              style={{
                top: p.top,
                left: p.left,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                opacity: p.opacity,
              }}
              animate={{
                x: mousePos.x * p.parallaxX,
                y: mousePos.y * p.parallaxY,
              }}
              transition={{ type: "spring", stiffness: 40, damping: 20 }}
            />
          ))}

          {/* Floating Wireframe Shapes */}
          <motion.div
            className="absolute top-[20%] right-[15%] w-32 h-32 border border-[#00D4FF]/20 rounded-xl pointer-events-none"
            style={{ rotate: 15 }}
            animate={{
              x: mousePos.x * 2.5,
              y: mousePos.y * 2.5,
              rotate: mousePos.x * 0.1 + 15
            }}
            transition={{ type: "spring", stiffness: 30, damping: 15 }}
          />
          <motion.div
            className="absolute bottom-[20%] left-[15%] w-40 h-40 border border-[#FF2D55]/20 rounded-full pointer-events-none"
            animate={{
              x: mousePos.x * -2,
              y: mousePos.y * -2,
            }}
            transition={{ type: "spring", stiffness: 30, damping: 15 }}
          />
          <motion.div
            className="absolute top-[60%] right-[30%] w-16 h-16 border border-[#00FF9D]/20 rounded-lg pointer-events-none"
            style={{ rotate: -20 }}
            animate={{
              x: mousePos.x * 1.8,
              y: mousePos.y * 1.8,
              rotate: mousePos.x * -0.2 - 20
            }}
            transition={{ type: "spring", stiffness: 30, damping: 15 }}
          />
        </motion.div>
        
        <div className="relative z-10 w-full max-w-5xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ 
              opacity: 1, 
              y: 0, 
              scale: 1,
              rotateX: (mousePos.y / 40) * -5,
              rotateY: (mousePos.x / 40) * 5,
            }}
            transition={{ 
              duration: 1.2, 
              ease: [0.22, 1, 0.36, 1],
              rotateX: { type: "spring", stiffness: 40, damping: 20 },
              rotateY: { type: "spring", stiffness: 40, damping: 20 }
            }}
            style={{
              transformStyle: "preserve-3d"
            }}
            className="backdrop-blur-[40px] bg-[rgba(20,30,60,0.2)] border border-[#00D4FF]/20 rounded-[40px] p-8 sm:p-12 md:p-20 shadow-[0_20px_80px_rgba(0,0,0,0.8),inset_0_0_40px_rgba(0,212,255,0.05)] relative overflow-hidden group"
          >
            <div 
              className="absolute inset-0 bg-gradient-to-br from-[#00D4FF]/10 to-[#FF2D55]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" 
              style={{
                background: `radial-gradient(800px circle at ${rawMousePos.x - windowSize.width/2 + 500}px ${rawMousePos.y - windowSize.height/2 + 300}px, rgba(0,212,255,0.1), transparent 40%)`
              }}
            />
            
            <motion.h1 
              initial={{ opacity: 0, y: 20, z: 0 }}
              animate={{ opacity: 1, y: 0, z: 60 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-5xl sm:text-6xl md:text-7xl lg:text-[88px] font-bold tracking-tighter mb-8 leading-[1.1] bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-[#A0A8C0]"
            >
              Master Deadlocks <br className="hidden sm:block" /> Before They Strike
            </motion.h1>
            <motion.div 
              initial={{ opacity: 0, y: 20, z: 0 }}
              animate={{ opacity: 1, y: 0, z: 40 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-lg sm:text-xl md:text-2xl text-[#A0A8C0] mb-12 max-w-3xl mx-auto font-light leading-relaxed h-24 sm:h-auto"
            >
              <TypewriterText text="Simulate concurrency nightmares. Predict real Linux deadlocks with GenAI. Visualize circular waits. Prevent system halts — interactively and intelligently." />
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 20, z: 0 }}
              animate={{ opacity: 1, y: 0, z: 80 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-6"
            >
              <Magnetic>
                <button onClick={onLaunch} className="w-full sm:w-auto group/btn relative px-8 py-4 bg-gradient-to-r from-[#00D4FF] to-[#0077FF] rounded-full font-semibold text-white text-lg transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(0,212,255,0.4)] overflow-hidden active:scale-95">
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300 ease-out" />
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    Launch Simulator Free <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                  </span>
                </button>
              </Magnetic>
              <Magnetic>
                <button onClick={onLaunch} className="w-full sm:w-auto px-8 py-4 rounded-full font-semibold text-[#F8F9FF] text-lg border border-[#A0A8C0]/30 hover:bg-white/5 transition-all backdrop-blur-md hover:border-[#00D4FF]/50 hover:shadow-[0_0_20px_rgba(0,212,255,0.1)] active:scale-95">
                  Try Live Prediction Demo
                </button>
              </Magnetic>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              <TerminalTyping />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-32 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Deadlocks silently kill performance</h2>
            <p className="text-[#A0A8C0] text-xl max-w-2xl mx-auto font-light">The invisible concurrency bugs costing engineering teams thousands of hours.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { value: 1000, suffix: "+", label: "Hours lost debugging", icon: Terminal, color: "text-[#FF2D55]" },
              { value: 99.9, suffix: "%", label: "Unexpected system hangs", icon: Activity, color: "text-[#FF9F40]", isFloat: true },
              { value: 5, suffix: "x", label: "Faster resolution with AI", icon: Zap, color: "text-[#00FF9D]" }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={{ y: -10, scale: 1.02 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="p-10 rounded-[32px] bg-[rgba(20,30,60,0.2)] border border-white/5 backdrop-blur-2xl text-center hover:bg-[rgba(20,30,60,0.3)] transition-all shadow-2xl cursor-default"
              >
                <item.icon className={`w-12 h-12 ${item.color} mx-auto mb-6 opacity-90 drop-shadow-[0_0_15px_currentColor]`} />
                <div className="text-5xl font-bold text-white mb-3 tracking-tight">
                  <Counter value={item.value} suffix={item.suffix} isFloat={item.isFloat} />
                </div>
                <div className="text-[#A0A8C0] font-medium">{item.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-32 relative z-10 bg-gradient-to-b from-transparent via-[#00D4FF]/[0.03] to-transparent perspective-1000">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { title: "Interactive Deadlock Simulator", desc: "Animated mini RAG with processes and resources. Watch edges form cycles and flash red when deadlocks occur.", icon: Network, color: "text-[#00D4FF]", glowColor: "rgba(0,212,255,0.4)", iconBg: "from-[#00D4FF]/50 to-transparent", shadowHover: "hover:shadow-[0_0_30px_rgba(0,212,255,0.15)]" },
              { title: "GenAI-Powered Prediction", desc: "Analyze strace logs with NLP. Get instant highlights and suggestions like 'Reorder lock acquisition to break circular wait'.", icon: Brain, color: "text-[#FF9F40]", glowColor: "rgba(255,159,64,0.4)", iconBg: "from-[#FF9F40]/50 to-transparent", shadowHover: "hover:shadow-[0_0_30px_rgba(255,159,64,0.15)]" },
              { title: "Real-Time Resource Graphs", desc: "Interactive graph visualization. Zoom, pan, and hover over nodes to see hold/wait status in real-time.", icon: Activity, color: "text-[#00FF9D]", glowColor: "rgba(0,255,157,0.4)", iconBg: "from-[#00FF9D]/50 to-transparent", shadowHover: "hover:shadow-[0_0_30px_rgba(0,255,157,0.15)]" },
              { title: "Preventive Intelligence", desc: "Actionable suggestions including priority inheritance, timeouts, and lock ordering with AI confidence scores.", icon: ShieldAlert, color: "text-[#FF2D55]", glowColor: "rgba(255,45,85,0.4)", iconBg: "from-[#FF2D55]/50 to-transparent", shadowHover: "hover:shadow-[0_0_30px_rgba(255,45,85,0.15)]" }
            ].map((feature, i) => (
              <FeatureCard key={i} feature={feature} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-32 relative z-10 bg-[#00040A]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Who is DSP Core for?</h2>
            <p className="text-[#A0A8C0] text-xl max-w-2xl mx-auto font-light">Empowering engineering teams to build resilient, deadlock-free systems.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "Backend Engineers", desc: "Test complex locking mechanisms and concurrency models before deploying to production. Visualize how your threads interact with shared resources.", icon: Code2, color: "text-[#00D4FF]" },
              { title: "Database Administrators", desc: "Simulate transaction deadlocks and optimize lock acquisition ordering. Understand why specific queries are causing database hangs.", icon: Server, color: "text-[#FF9F40]" },
              { title: "Site Reliability Engineers", desc: "Quickly diagnose production incidents by feeding strace logs into our GenAI engine. Get instant root-cause analysis and mitigation steps.", icon: Activity, color: "text-[#00FF9D]" }
            ].map((useCase, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -10 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="p-8 rounded-[32px] bg-[rgba(20,30,60,0.2)] border border-white/5 backdrop-blur-xl hover:bg-[rgba(20,30,60,0.4)] transition-all group"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#00040A] border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
                  <useCase.icon className={`w-7 h-7 ${useCase.color}`} />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">{useCase.title}</h3>
                <p className="text-[#A0A8C0] leading-relaxed">{useCase.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-32 relative z-10">
        <div className="max-w-4xl mx-auto px-6">
          <motion.h2 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold text-center mb-24 tracking-tight"
          >
            How It Works
          </motion.h2>
          <div className="space-y-16 relative" ref={timelineRef}>
            {/* Animated Timeline Line */}
            <div className="absolute left-8 top-8 bottom-8 w-px bg-white/10 hidden sm:block"></div>
            <motion.div 
              style={{ height: timelineHeight }}
              className="absolute left-8 top-8 w-px bg-gradient-to-b from-[#00D4FF] via-[#FF2D55] to-[#00FF9D] hidden sm:block origin-top shadow-[0_0_15px_rgba(0,212,255,0.5)]"
            ></motion.div>
            
            {[
              { title: "Monitor Linux Processes", desc: "Attach to /proc and strace to gather real-time syscall data.", icon: Server },
              { title: "Analyze Patterns with GenAI", desc: "NLP models detect hold-and-wait patterns and resource contention.", icon: Brain },
              { title: "Simulate Scenarios", desc: "Recreate complex concurrency bugs interactively.", icon: PlayCircle },
              { title: "Visualize Cycles", desc: "See wait-for graphs and circular dependencies instantly.", icon: Network },
              { title: "Predict & Prevent", desc: "Apply one-click prevention code snippets suggested by AI.", icon: Code2 }
            ].map((step, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                whileHover={{ x: 10, scale: 1.02 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col sm:flex-row gap-6 sm:gap-10 items-start sm:items-center relative group cursor-pointer"
              >
                <div className="w-16 h-16 rounded-full bg-[#00040A] border-2 border-[#00D4FF]/40 flex items-center justify-center shrink-0 z-10 shadow-[0_0_30px_rgba(0,212,255,0.2)] group-hover:border-[#00D4FF] group-hover:shadow-[0_0_40px_rgba(0,212,255,0.5)] transition-all duration-300 group-hover:rotate-12">
                  <step.icon className="w-7 h-7 text-[#00D4FF] group-hover:scale-110 transition-transform duration-300" />
                </div>
                <div className="p-8 rounded-[24px] bg-[rgba(20,30,60,0.2)] border border-white/5 backdrop-blur-xl flex-1 shadow-xl group-hover:bg-[rgba(20,30,60,0.4)] group-hover:border-[#00D4FF]/30 transition-all duration-300 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-[#00D4FF]/0 via-[#00D4FF]/5 to-[#00D4FF]/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />
                  <h4 className="text-xl font-bold mb-2 text-white group-hover:text-[#00D4FF] transition-colors relative z-10">{step.title}</h4>
                  <p className="text-[#A0A8C0] text-lg relative z-10">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Code Comparison */}
      <section className="py-32 relative z-10 bg-gradient-to-b from-transparent via-[#FF2D55]/[0.02] to-transparent">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">AI-Powered Prevention</h2>
            <p className="text-[#A0A8C0] text-xl max-w-2xl mx-auto font-light">See how DSP Core transforms deadlock-prone code into safe, predictable execution.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl bg-[#00040A] border border-[#FF2D55]/30 overflow-hidden shadow-[0_0_30px_rgba(255,45,85,0.1)] relative group"
            >
              <div className="bg-[#FF2D55]/10 px-6 py-3 border-b border-[#FF2D55]/20 flex items-center justify-between">
                <span className="text-[#FF2D55] font-semibold flex items-center gap-2"><ShieldAlert className="w-4 h-4" /> Vulnerable Code</span>
                <span className="text-xs text-[#FF2D55]/70 font-mono">Deadlock Risk: High</span>
              </div>
              <div className="p-6 font-mono text-sm text-[#A0A8C0] overflow-x-auto">
                <pre>
                  <code className="language-python">
{`def transfer_funds(account_a, account_b, amount):
    # Process 1 locks A, then B
    # Process 2 locks B, then A
    # Result: Circular Wait (Deadlock)
    
    with account_a.lock:
        with account_b.lock:
            account_a.balance -= amount
            account_b.balance += amount`}
                  </code>
                </pre>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#FF2D55]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl bg-[#00040A] border border-[#00FF9D]/30 overflow-hidden shadow-[0_0_30px_rgba(0,255,157,0.1)] relative group"
            >
              <div className="bg-[#00FF9D]/10 px-6 py-3 border-b border-[#00FF9D]/20 flex items-center justify-between">
                <span className="text-[#00FF9D] font-semibold flex items-center gap-2"><Zap className="w-4 h-4" /> AI Suggested Fix</span>
                <span className="text-xs text-[#00FF9D]/70 font-mono">Deadlock Risk: None</span>
              </div>
              <div className="p-6 font-mono text-sm text-[#A0A8C0] overflow-x-auto">
                <pre>
                  <code className="language-python">
{`def transfer_funds(account_a, account_b, amount):
    # AI Fix: Enforce global lock ordering
    # Always lock the account with lower ID first
    
    first, second = sorted([account_a, account_b], 
                           key=lambda x: x.id)
                           
    with first.lock:
        with second.lock:
            account_a.balance -= amount
            account_b.balance += amount`}
                  </code>
                </pre>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#00FF9D]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Docs Section */}
      <section id="docs" className="relative z-10 bg-[#00040A] border-t border-white/5 pt-20 pb-10">
        <Docs />
      </section>

      {/* About Section */}
      <section id="about" className="relative z-10 bg-[#00040A] border-t border-white/5 pt-20 pb-10">
        <About />
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#00040A] pt-20 pb-10 relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 text-[#00D4FF]" />
            <span className="font-bold text-xl tracking-tight">DSP</span>
          </div>
          <div className="flex gap-8 text-sm font-medium text-[#A0A8C0]">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">GitHub</a>
            <button onClick={() => scrollToSection('docs')} className="hover:text-white transition-colors">Documentation</button>
            <button onClick={() => scrollToSection('about')} className="hover:text-white transition-colors">About Us</button>
          </div>
        </div>
      </footer>

      {/* Back to Top */}
      <motion.button
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ margin: "0px 0px -200px 0px" }}
        onClick={scrollToTop}
        className="fixed bottom-8 right-8 w-12 h-12 rounded-full bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 hover:scale-110 active:scale-95 transition-all z-50 shadow-[0_0_20px_rgba(0,212,255,0.2)]"
      >
        <ChevronUp className="w-6 h-6" />
      </motion.button>
    </div>
  );
}
