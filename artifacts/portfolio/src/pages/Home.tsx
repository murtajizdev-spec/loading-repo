import { useEffect, useState } from 'react';
import { Cursor } from '@/components/layout/Cursor';
import { LoadingScreen } from '@/components/layout/LoadingScreen';
import { Navbar } from '@/components/sections/Navbar';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Skills } from '@/components/sections/Skills';
import { Projects } from '@/components/sections/Projects';
import { Services } from '@/components/sections/Services';
import { Experience } from '@/components/sections/Experience';
import { Testimonials } from '@/components/sections/Testimonials';
import { Contact } from '@/components/sections/Contact';
import { Footer } from '@/components/sections/Footer';

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);

  // Auto set dark mode
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <>
      <Cursor />
      {isLoading ? (
        <LoadingScreen onComplete={() => setIsLoading(false)} />
      ) : (
        <main className="bg-background text-foreground min-h-screen">
          <Navbar />
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Services />
          <Experience />
          <Testimonials />
          <Contact />
          <Footer />
        </main>
      )}
    </>
  );
}
