import { Suspense, lazy, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Send, Mail, MapPin } from 'lucide-react';
import { useWebGL } from '@/hooks/useWebGL';
import { FadeUp } from '@/components/animations/FadeUp';
import { useCursorStore } from '@/store/cursorStore';
import socialsData from '@/content/socials.json';

const ContactCard = lazy(() => import('@/components/3d/ContactCard'));

export function Contact() {
  const { setHovered } = useCursorStore();
  const [formState, setFormState] = useState<'idle' | 'loading' | 'success'>('idle');
  const webglSupported = useWebGL();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormState('loading');
    // Simulate API call
    setTimeout(() => setFormState('success'), 1500);
  };

  return (
    <section id="contact" className="py-32 relative">
      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          
          {/* Left: Content & 3D */}
          <div className="w-full lg:w-1/2 flex flex-col gap-8">
            <FadeUp>
              <h2 className="text-5xl md:text-7xl font-black tracking-tighter">
                Let's <br/>
                <span className="text-gradient">Connect.</span>
              </h2>
            </FadeUp>
            
            <FadeUp delay={0.1}>
              <p className="text-lg text-muted-foreground max-w-md">
                Have a project in mind or just want to say hi? I'm always open to discussing new opportunities and creative ideas.
              </p>
            </FadeUp>

            <FadeUp delay={0.2} className="flex flex-col gap-4 mt-4">
              <a href={`mailto:${socialsData.email}`} className="flex items-center gap-4 text-muted-foreground hover:text-foreground transition-colors w-fit" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
                <div className="w-12 h-12 rounded-full glass-panel flex items-center justify-center">
                  <Mail size={20} className="text-primary" />
                </div>
                <span className="font-mono">{socialsData.email}</span>
              </a>
              <div className="flex items-center gap-4 text-muted-foreground w-fit">
                <div className="w-12 h-12 rounded-full glass-panel flex items-center justify-center">
                  <MapPin size={20} className="text-secondary" />
                </div>
                <span className="font-mono">Remote / Global</span>
              </div>
            </FadeUp>

            {webglSupported && (
              <div className="h-[300px] w-full mt-8 hidden md:block">
                <Suspense fallback={null}>
                  <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
                    <ambientLight intensity={0.5} />
                    <directionalLight position={[5, 5, 5]} intensity={1} />
                    <ContactCard />
                  </Canvas>
                </Suspense>
              </div>
            )}
          </div>

          {/* Right: Form */}
          <div className="w-full lg:w-1/2">
            <FadeUp delay={0.3}>
              <form onSubmit={handleSubmit} className="glass-panel p-8 md:p-12 rounded-3xl flex flex-col gap-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 pointer-events-none" />
                
                <div className="relative z-10 group">
                  <input 
                    type="text" 
                    id="name"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 outline-none focus:border-primary transition-colors text-foreground peer placeholder-transparent"
                    placeholder="Name"
                  />
                  <label htmlFor="name" className="absolute left-6 top-4 text-muted-foreground transition-all duration-300 pointer-events-none peer-focus:-top-3 peer-focus:text-xs peer-focus:text-primary peer-focus:bg-background peer-focus:px-2 peer-[:not(:placeholder-shown)]:-top-3 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:bg-background peer-[:not(:placeholder-shown)]:px-2">
                    Your Name
                  </label>
                </div>

                <div className="relative z-10 group">
                  <input 
                    type="email" 
                    id="email"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 outline-none focus:border-primary transition-colors text-foreground peer placeholder-transparent"
                    placeholder="Email"
                  />
                  <label htmlFor="email" className="absolute left-6 top-4 text-muted-foreground transition-all duration-300 pointer-events-none peer-focus:-top-3 peer-focus:text-xs peer-focus:text-primary peer-focus:bg-background peer-focus:px-2 peer-[:not(:placeholder-shown)]:-top-3 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:bg-background peer-[:not(:placeholder-shown)]:px-2">
                    Your Email
                  </label>
                </div>

                <div className="relative z-10 group">
                  <textarea 
                    id="message"
                    required
                    rows={5}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 outline-none focus:border-primary transition-colors text-foreground peer placeholder-transparent resize-none"
                    placeholder="Message"
                  />
                  <label htmlFor="message" className="absolute left-6 top-4 text-muted-foreground transition-all duration-300 pointer-events-none peer-focus:-top-3 peer-focus:text-xs peer-focus:text-primary peer-focus:bg-background peer-focus:px-2 peer-[:not(:placeholder-shown)]:-top-3 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:bg-background peer-[:not(:placeholder-shown)]:px-2">
                    Your Message
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={formState !== 'idle'}
                  className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-all duration-300 disabled:opacity-70 z-10 mt-4 overflow-hidden relative"
                  onMouseEnter={() => setHovered(true)}
                  onMouseLeave={() => setHovered(false)}
                >
                  <div className={`absolute inset-0 bg-white/20 transition-transform duration-1000 ${formState === 'loading' ? 'translate-x-0' : '-translate-x-full'}`} />
                  
                  {formState === 'idle' && (
                    <>
                      Send Message <Send size={18} />
                    </>
                  )}
                  {formState === 'loading' && 'Sending...'}
                  {formState === 'success' && 'Message Sent!'}
                </button>
              </form>
            </FadeUp>
          </div>
        </div>
      </div>
    </section>
  );
}
