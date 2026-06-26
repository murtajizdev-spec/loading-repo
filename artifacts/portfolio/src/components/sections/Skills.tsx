import { useState, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { FadeUp } from '@/components/animations/FadeUp';
import { useWebGL } from '@/hooks/useWebGL';
import { usePortfolioContent } from '@/context/PortfolioContentContext';

const SkillCloud = lazy(() => import('@/components/3d/SkillCloud'));

export function Skills() {
  const { skills } = usePortfolioContent();
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const webglSupported = useWebGL();

  const activeCategory = activeTab ?? skills[0]?.category ?? '';

  return (
    <section id="skills" className="py-32 relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">

        <div className="flex flex-col md:flex-row gap-16 items-center">

          {/* Left: Interactive 3D Skill Cloud */}
          <div className="w-full md:w-1/2 h-[400px] md:h-[600px] rounded-3xl glass-panel relative overflow-hidden hidden md:block">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-secondary/5 z-0" />
            {webglSupported ? (
              <Suspense fallback={
                <div className="w-full h-full flex items-center justify-center text-muted-foreground font-mono text-sm">
                  Loading 3D space...
                </div>
              }>
                <Canvas camera={{ position: [0, 0, 8], fov: 50 }}>
                  <ambientLight intensity={0.5} />
                  <directionalLight position={[10, 10, 10]} intensity={1} />
                  <SkillCloud />
                </Canvas>
              </Suspense>
            ) : (
              <div className="w-full h-full flex flex-wrap content-center gap-3 p-8 overflow-hidden">
                {skills.flatMap(cat => cat.items).slice(0, 18).map((skill, i) => (
                  <motion.span
                    key={skill}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className="px-3 py-1.5 rounded-full text-xs font-mono border border-primary/20 bg-primary/5 text-muted-foreground"
                  >
                    {skill}
                  </motion.span>
                ))}
              </div>
            )}
          </div>

          {/* Right: Skills List */}
          <div className="w-full md:w-1/2 flex flex-col gap-8">
            <FadeUp>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter">
                Technical <br/>
                <span className="text-gradient">Arsenal.</span>
              </h2>
            </FadeUp>

            <FadeUp delay={0.1}>
              <div className="flex flex-wrap gap-2 mb-8">
                {skills.map((cat) => (
                  <button
                    key={cat.category}
                    onClick={() => setActiveTab(cat.category)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                      activeCategory === cat.category
                        ? 'bg-primary text-primary-foreground shadow-[0_0_15px_rgba(0,168,255,0.4)]'
                        : 'bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-foreground'
                    }`}
                  >
                    {cat.category}
                  </button>
                ))}
              </div>
            </FadeUp>

            <div className="min-h-[300px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCategory}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-2 sm:grid-cols-3 gap-4"
                >
                  {skills
                    .find(c => c.category === activeCategory)
                    ?.items.map((skill, index) => (
                      <motion.div
                        key={skill}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="px-4 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-primary/10 hover:border-primary/30 transition-all duration-300 group flex flex-col gap-2"
                      >
                        <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{skill}</span>
                        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: '100%' }}
                            transition={{ duration: 1, delay: 0.2 + index * 0.05 }}
                            className="h-full bg-primary rounded-full opacity-50 group-hover:opacity-100"
                          />
                        </div>
                      </motion.div>
                    ))}
                </motion.div>
              </AnimatePresence>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
