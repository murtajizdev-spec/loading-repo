import { Link, useLocation } from "wouter";
import { Search, BookOpen, Layers, Settings, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
              <div className="w-8 h-8 bg-primary rounded flex items-center justify-center text-primary-foreground">
                <Layers className="w-5 h-5" />
              </div>
              Tutorial LMS
            </Link>
            <nav className="hidden md:flex items-center gap-4 text-sm font-medium text-muted-foreground">
              <Link href="/tutorials" className={`hover:text-foreground transition-colors ${location.startsWith('/tutorials') ? 'text-foreground' : ''}`}>
                Tutorials
              </Link>
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            <Link href="/search">
              <Button variant="ghost" size="icon" className="text-muted-foreground">
                <Search className="w-5 h-5" />
                <span className="sr-only">Search</span>
              </Button>
            </Link>
            <Link href="/admin">
              <Button variant="outline" size="sm" className="hidden sm:flex gap-2">
                <Settings className="w-4 h-4" />
                Admin
              </Button>
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1">
        {children}
      </main>
      <footer className="border-t py-8 mt-12 bg-muted/20">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Tutorial LMS. Built for developers.</p>
        </div>
      </footer>
    </div>
  );
}
