import { useEffect, useState } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { Quote } from 'lucide-react';
import testimonialsData from '@/content/testimonials.json';
import { FadeUp } from '@/components/animations/FadeUp';

export function Testimonials() {
  const controls = useAnimationControls();
  const [isHovered, setIsHovered] = useState(false);

  // Duplicate items for infinite scroll effect
  const items = [...testimonialsData, ...testimonialsData];

  useEffect(() => {
    if (!isHovered) {
      controls.start({
        x: '-50%',
        transition: {
          ease: 'linear',
          duration: 20,
          repeat: Infinity,
        }
      });
    } else {
      controls.stop();
    }
  }, [isHovered, controls]);

  return (
    <section className="py-32 relative overflow-hidden bg-background/50">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,168,255,0.05),transparent_50%)]" />
      
      <div className="container mx-auto px-6 mb-16">
        <FadeUp className="text-center">
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4">
            Client <span className="text-gradient">Endorsements.</span>
          </h2>
        </FadeUp>
      </div>

      <div 
        className="w-full overflow-hidden flex"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <motion.div 
          className="flex gap-6 px-6"
          animate={controls}
          initial={{ x: 0 }}
        >
          {items.map((t, idx) => (
            <div 
              key={`${t.id}-${idx}`}
              className="w-[350px] shrink-0 glass-panel p-8 rounded-3xl border border-white/5 flex flex-col gap-6"
            >
              <Quote className="text-primary/40 w-10 h-10" />
              <p className="text-muted-foreground leading-relaxed flex-grow">
                "{t.text}"
              </p>
              <div className="flex items-center gap-4 pt-4 border-t border-white/5">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-sm">{t.name}</h4>
                  <p className="text-xs text-muted-foreground">{t.role}, {t.company}</p>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
