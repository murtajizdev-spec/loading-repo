import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import experienceData from '@/content/experience.json';
import { FadeUp } from '@/components/animations/FadeUp';

gsap.registerPlugin(ScrollTrigger);

export function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !lineRef.current) return;

    const items = containerRef.current.querySelectorAll('.exp-item');
    
    // Animate the central line
    gsap.fromTo(
      lineRef.current,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top center',
          end: 'bottom center',
          scrub: 0.5,
        }
      }
    );

    // Animate each item
    items.forEach((item, i) => {
      gsap.fromTo(
        item,
        { opacity: 0, x: i % 2 === 0 ? -50 : 50 },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: item,
            start: 'top 80%',
          }
        }
      );
    });

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <section id="experience" className="py-32 relative">
      <div className="container mx-auto px-6">
        <FadeUp className="mb-24 text-center">
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4">
            Professional <span className="text-gradient">Journey.</span>
          </h2>
        </FadeUp>

        <div className="relative max-w-4xl mx-auto" ref={containerRef}>
          {/* Central Line */}
          <div className="absolute left-[20px] md:left-1/2 top-0 bottom-0 w-[2px] bg-white/10 origin-top">
            <div 
              ref={lineRef} 
              className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-primary via-secondary to-transparent origin-top" 
            />
          </div>

          <div className="flex flex-col gap-16">
            {experienceData.map((exp, index) => {
              const isEven = index % 2 === 0;
              return (
                <div 
                  key={exp.id} 
                  className={`exp-item relative flex flex-col md:flex-row items-start ${
                    isEven ? 'md:flex-row-reverse' : ''
                  }`}
                >
                  {/* Timeline Dot */}
                  <div className="absolute left-[20px] md:left-1/2 w-4 h-4 rounded-full bg-background border-2 border-primary -translate-x-1/2 z-10 shadow-[0_0_10px_rgba(0,168,255,0.5)]" />

                  {/* Content Box */}
                  <div className={`w-full md:w-1/2 pl-12 md:px-12 ${isEven ? 'md:text-left' : 'md:text-right'}`}>
                    <div className="glass-panel p-8 rounded-3xl border border-white/5 hover:border-primary/30 transition-colors">
                      <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-mono mb-4">
                        {exp.period}
                      </span>
                      <h3 className="text-2xl font-bold mb-1">{exp.role}</h3>
                      <h4 className="text-lg text-muted-foreground mb-4">{exp.company}</h4>
                      <p className="text-sm leading-relaxed mb-6 opacity-80">{exp.description}</p>
                      
                      <ul className={`flex flex-col gap-2 ${isEven ? 'items-start' : 'items-start md:items-end'}`}>
                        {exp.achievements.map((ach, i) => (
                          <li key={i} className="text-sm flex items-start gap-2 opacity-70">
                            <span className="text-primary mt-1">&bull;</span>
                            <span className="text-left">{ach}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
