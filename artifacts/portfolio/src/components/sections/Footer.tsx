import { ArrowUp } from 'lucide-react';
import { useCursorStore } from '@/store/cursorStore';
import { usePortfolioContent } from '@/context/PortfolioContentContext';

export function Footer() {
  const { setHovered } = useCursorStore();
  const { siteConfig, socials } = usePortfolioContent();
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="py-12 border-t border-white/5 relative z-10">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">

          <div className="flex flex-col items-center md:items-start gap-2">
            <span className="text-xl font-bold font-mono tracking-tighter">
              {siteConfig.name.split(' ')[0]}<span className="text-primary">.</span>
            </span>
            <span className="text-sm text-muted-foreground">
              &copy; {year} {siteConfig.name}. All rights reserved.
            </span>
          </div>

          <div className="flex items-center gap-6">
            <a href={socials.github} target="_blank" rel="noreferrer" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>GitHub</a>
            <a href={socials.linkedin} target="_blank" rel="noreferrer" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>LinkedIn</a>
            <a href={socials.twitter} target="_blank" rel="noreferrer" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>Twitter</a>
          </div>

          <button
            onClick={scrollToTop}
            className="w-12 h-12 rounded-full glass-panel flex items-center justify-center hover:bg-white/10 transition-colors"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            aria-label="Scroll to top"
          >
            <ArrowUp size={20} className="text-muted-foreground hover:text-foreground transition-colors" />
          </button>

        </div>
      </div>
    </footer>
  );
}
