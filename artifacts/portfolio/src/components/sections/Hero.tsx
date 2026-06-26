import { Suspense, lazy, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { ArrowRight, Github, Linkedin, Twitter } from 'lucide-react';
import { TextReveal } from '@/components/animations/TextReveal';
import { FadeUp } from '@/components/animations/FadeUp';
import { useCursorStore } from '@/store/cursorStore';
import { useWebGL } from '@/hooks/useWebGL';
import { usePortfolioContent } from '@/context/PortfolioContentContext';

const ParticleField = lazy(() => import('@/components/3d/ParticleField'));
const HeroScene = lazy(() => import('@/components/3d/HeroScene'));

export function Hero() {
  const { setHovered } = useCursorStore();
  const { siteConfig, socials } = usePortfolioContent();
  const [roleIndex, setRoleIndex] = useState(0);
  const webglSupported = useWebGL();

  useEffect(() => {
    const interval = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % siteConfig.roles.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [siteConfig.roles.length]);

  return (
    <section id="hero" className="relative min-h-screen w-full flex items-center justify-center overflow-hidden pt-20">
      {/* 3D Background */}
      {webglSupported && (
        <div className="absolute inset-0 z-0 opacity-50">
          <Suspense fallback={null}>
            <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
              <ParticleField count={800} />
            </Canvas>
          </Suspense>
        </div>
      )}

      {/* 3D Foreground Elements */}
      {webglSupported && (
        <div className="absolute inset-0 z-0 pointer-events-none hidden md:block">
          <Suspense fallback={null}>
            <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
              <ambientLight intensity={0.5} />
              <directionalLight position={[10, 10, 5]} intensity={1} />
              <group position={[3, 0, -2]}>
                <HeroScene />
              </group>
            </Canvas>
          </Suspense>
        </div>
      )}

      {/* Aurora Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 z-0 pointer-events-none" />

      {/* Content */}
      <div className="container mx-auto px-6 relative z-10 w-full flex flex-col md:flex-row items-center">
        <div className="w-full md:w-2/3 flex flex-col items-start text-left">
          <FadeUp delay={0.5} yOffset={20}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm mb-6">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-mono text-primary uppercase tracking-wider">Available for new opportunities</span>
            </div>
          </FadeUp>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter mb-4">
            <TextReveal text={`Hi, I'm ${siteConfig.name.split(' ')[0]}`} delay={0.6} />
          </h1>

          <div className="h-12 md:h-16 mb-6 overflow-hidden">
            <motion.div
              key={roleIndex}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -40, opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="text-2xl md:text-4xl lg:text-5xl font-bold text-gradient"
            >
              {siteConfig.roles[roleIndex]}
            </motion.div>
          </div>

          <FadeUp delay={0.8}>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mb-10 leading-relaxed">
              {siteConfig.tagline}
            </p>
          </FadeUp>

          <FadeUp delay={1.0} className="flex flex-wrap items-center gap-4">
            <a
              href="#projects"
              className="group flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-full hover:bg-primary/90 transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,168,255,0.4)]"
              onMouseEnter={() => setHovered(true, "VIEW")}
              onMouseLeave={() => setHovered(false)}
            >
              View Work
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </a>
            <a
              href="#contact"
              className="flex items-center gap-2 px-8 py-4 bg-transparent border border-white/20 text-foreground font-semibold rounded-full hover:bg-white/5 transition-all duration-300"
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
            >
              Contact Me
            </a>
          </FadeUp>

          <FadeUp delay={1.2} className="mt-16 flex items-center gap-6">
            <div className="text-sm font-mono text-muted-foreground uppercase tracking-widest">Connect</div>
            <div className="h-[1px] w-12 bg-white/20" />
            <div className="flex items-center gap-4">
              <a href={socials.github} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground transition-colors" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
                <Github size={24} />
              </a>
              <a href={socials.linkedin} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground transition-colors" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
                <Linkedin size={24} />
              </a>
              <a href={socials.twitter} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground transition-colors" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
                <Twitter size={24} />
              </a>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
