import { motion } from 'motion/react';
import { Users, Code2, Cpu, Zap, Github, Linkedin, Mail, Network } from 'lucide-react';

export function About() {
  return (
    <div className="bg-[#00040A] text-[#F8F9FF] p-8 sm:p-12 relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,212,255,0.05),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(255,45,85,0.05),transparent_50%)] pointer-events-none" />
      
      <div className="max-w-4xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-[#A0A8C0]">
              Built by Engineers,<br />for Engineers
            </h1>
            <p className="text-xl text-[#A0A8C0] max-w-2xl mx-auto font-light">
              DSP Core was created to solve the invisible concurrency bugs that cost engineering teams thousands of hours. We believe in making complex systems understandable and predictable.
            </p>
          </div>

          <div className="space-y-16">
            <section>
              <h2 className="text-3xl font-bold mb-8 text-white flex items-center justify-center gap-3">
                <Users className="w-8 h-8 text-[#00D4FF]" />
                The Team
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[
                  { name: "Aadthya Ram", id: "2420090131", role: "Lead Engineer & Architect", color: "from-[#00D4FF] to-[#0077FF]" },
                  { name: "P. Satya Sai", id: "2420030704", role: "AI & Systems Researcher", color: "from-[#FF9F40] to-[#FF2D55]" }
                ].map((member, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.2 }}
                    className="bg-[rgba(20,30,60,0.3)] border border-white/10 rounded-3xl p-8 backdrop-blur-xl hover:bg-[rgba(20,30,60,0.5)] transition-colors group"
                  >
                    <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${member.color} p-[2px] mb-6 group-hover:scale-110 transition-transform`}>
                      <div className="w-full h-full bg-[#00040A] rounded-full flex items-center justify-center">
                        <Code2 className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">{member.name}</h3>
                    <p className="text-[#A0A8C0] font-mono text-sm mb-4">ID: {member.id}</p>
                    <p className="text-[#00D4FF] font-medium mb-6">{member.role}</p>
                    <div className="flex gap-4 text-[#A0A8C0]">
                      <a href="#" className="hover:text-white transition-colors"><Github className="w-5 h-5" /></a>
                      <a href="#" className="hover:text-white transition-colors"><Linkedin className="w-5 h-5" /></a>
                      <a href="#" className="hover:text-white transition-colors"><Mail className="w-5 h-5" /></a>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>

            <section className="bg-[rgba(20,30,60,0.2)] border border-white/5 rounded-3xl p-10 backdrop-blur-2xl">
              <h2 className="text-3xl font-bold mb-8 text-white text-center">Tech Stack</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                {[
                  { name: "React", icon: Code2, color: "text-[#00D4FF]" },
                  { name: "D3.js", icon: Network, color: "text-[#FF9F40]" },
                  { name: "Gemini AI", icon: Zap, color: "text-[#00FF9D]" },
                  { name: "Tailwind", icon: Cpu, color: "text-[#FF2D55]" }
                ].map((tech, i) => (
                  <div key={i} className="flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-white/5 transition-colors">
                    <tech.icon className={`w-10 h-10 ${tech.color}`} />
                    <span className="font-medium text-[#A0A8C0]">{tech.name}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
