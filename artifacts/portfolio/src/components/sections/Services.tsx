import { useRef } from 'react';
import { Code2, Server, Wand2, BrainCircuit, Users } from 'lucide-react';
import servicesData from '@/content/services.json';
import { FadeUp } from '@/components/animations/FadeUp';
import { StaggerReveal } from '@/components/animations/StaggerReveal';

const ICON_MAP: Record<string, React.ElementType> = {
  Code2,
  Server,
  Wand2,
  BrainCircuit,
  Users
};

export function Services() {
  return (
    <section id="services" className="py-32 relative">
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          
          <div className="lg:col-span-1">
            <div className="sticky top-32">
              <FadeUp>
                <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-6">
                  What I <span className="text-gradient">Do.</span>
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                  From high-performance frontend architectures to robust backend systems, 
                  I deliver end-to-end solutions that scale.
                </p>
                <div className="w-16 h-1 bg-primary/30 rounded-full" />
              </FadeUp>
            </div>
          </div>

          <div className="lg:col-span-2">
            <StaggerReveal className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {servicesData.map((service) => {
                const Icon = ICON_MAP[service.icon] || Code2;
                return (
                  <div 
                    key={service.id} 
                    className="p-8 rounded-3xl glass-panel border border-white/5 hover:border-primary/30 hover:bg-white/5 transition-all duration-500 group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity duration-500 scale-150 group-hover:scale-110 transform-gpu">
                      <Icon size={120} />
                    </div>
                    
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 border border-primary/20 group-hover:scale-110 transition-transform duration-500">
                      <Icon className="text-primary" size={24} />
                    </div>
                    
                    <h3 className="text-xl font-bold mb-3">{service.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed relative z-10">
                      {service.description}
                    </p>
                  </div>
                );
              })}
            </StaggerReveal>
          </div>

        </div>
      </div>
    </section>
  );
}
