import { useState, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Github, Globe } from 'lucide-react';
import projectsData from '@/content/projects.json';
import { FadeUp } from '@/components/animations/FadeUp';
import { useCursorStore } from '@/store/cursorStore';

function ProjectCard({ project, index }: { project: typeof projectsData[0], index: number }) {
  const { setHovered } = useCursorStore();
  const cardRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePosition({ x, y });
  };

  return (
    <FadeUp delay={index * 0.1}>
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setHovered(true, "VIEW")}
        onMouseLeave={() => setHovered(false)}
        className="group relative rounded-3xl overflow-hidden glass-panel border border-white/10 hover:border-primary/50 transition-colors duration-500"
      >
        {/* Spotlight Effect */}
        <div 
          className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(0,168,255,0.1), transparent 40%)`
          }}
        />

        <div className="flex flex-col md:flex-row h-full">
          {/* Image Section */}
          <div className="w-full md:w-1/2 relative overflow-hidden aspect-video md:aspect-auto">
            {/* Fallback pattern if image is missing */}
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
               <div className="w-full h-full opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />
            </div>
            
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-80 md:opacity-0 group-hover:opacity-60 transition-opacity duration-500 z-10" />
            
            {/* Real image would go here, we're simulating it */}
            <div className="absolute inset-0 bg-secondary/10 mix-blend-overlay" />
            <div className="absolute inset-0 flex flex-col justify-between p-6 z-20">
              <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
                <div className="bg-primary/20 backdrop-blur-md rounded-full p-3 border border-primary/30">
                  <ArrowUpRight className="text-primary w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center relative z-20">
            <h3 className="text-2xl md:text-3xl font-bold mb-4 group-hover:text-primary transition-colors">{project.title}</h3>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              {project.description}
            </p>
            
            <div className="flex flex-wrap gap-2 mb-8">
              {project.tech.map((t) => (
                <span key={t} className="px-3 py-1 text-xs font-mono rounded-full bg-white/5 border border-white/10 text-foreground/80">
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-auto flex items-center gap-4">
              <a href={project.github} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors z-30 relative" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
                <Github size={18} />
                Code
              </a>
              <a href={project.live} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors z-30 relative" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
                <Globe size={18} />
                Live Demo
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </FadeUp>
  );
}

export function Projects() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  return (
    <section id="projects" className="py-32 relative z-10" ref={containerRef}>
      <div className="container mx-auto px-6">
        <FadeUp className="mb-20 text-center">
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4">
            Selected <span className="text-gradient">Works.</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            A curation of my recent projects focusing on complex web applications, 
            interactive experiences, and scalable architectures.
          </p>
        </FadeUp>

        <div className="flex flex-col gap-12">
          {projectsData.map((project, idx) => (
            <ProjectCard key={project.id} project={project} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
