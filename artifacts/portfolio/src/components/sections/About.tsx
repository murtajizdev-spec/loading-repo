import { FadeUp } from '@/components/animations/FadeUp';
import { useCountUp } from '@/hooks/useCountUp';
import { useCursorStore } from '@/store/cursorStore';
import { usePortfolioContent } from '@/context/PortfolioContentContext';

function Stat({ value, label, duration = 2 }: { value: number; label: string; duration?: number }) {
  const { count, ref } = useCountUp(value, duration);

  return (
    <div className="flex flex-col gap-2 p-6 rounded-2xl glass-panel relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <span ref={ref} className="text-5xl font-black text-foreground font-mono">
        {count}+
      </span>
      <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}

export function About() {
  const { setHovered } = useCursorStore();
  const { about } = usePortfolioContent();

  return (
    <section id="about" className="py-32 relative">
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          <div className="flex flex-col gap-8">
            <FadeUp>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter">
                Engineering <br/>
                <span className="text-gradient">Digital Realities.</span>
              </h2>
            </FadeUp>

            <FadeUp delay={0.1}>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {about.bio}
              </p>
            </FadeUp>

            <FadeUp delay={0.2}>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 text-primary font-mono text-sm uppercase tracking-widest hover:text-white transition-colors"
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
              >
                Let's talk &mdash;
              </a>
            </FadeUp>
          </div>

          <div className="grid grid-cols-2 gap-4 md:gap-6">
            <FadeUp delay={0.2} className="col-span-2 sm:col-span-1">
              <Stat value={about.stats.years} label="Years Experience" />
            </FadeUp>
            <FadeUp delay={0.3} className="col-span-2 sm:col-span-1">
              <Stat value={about.stats.projects} label="Projects Completed" />
            </FadeUp>
            <FadeUp delay={0.4} className="col-span-2">
              <Stat value={about.stats.clients} label="Happy Clients Worldwide" duration={2.5} />
            </FadeUp>
          </div>

        </div>
      </div>
    </section>
  );
}
