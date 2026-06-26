import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Lenis from "lenis";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import { PortfolioContentProvider } from "@/context/PortfolioContentContext";
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminMessages from "@/pages/admin/AdminMessages";
import AdminContentSiteConfig from "@/pages/admin/AdminContentSiteConfig";
import AdminContentAbout from "@/pages/admin/AdminContentAbout";
import AdminContentSkills from "@/pages/admin/AdminContentSkills";
import AdminContentProjects from "@/pages/admin/AdminContentProjects";
import AdminContentSocials from "@/pages/admin/AdminContentSocials";

const queryClient = new QueryClient();

function LenisWrapper({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const isAdmin = location.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });
    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    return () => { lenis.destroy(); };
  }, [isAdmin]);

  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/messages" component={AdminMessages} />
      <Route path="/admin/content/siteConfig" component={AdminContentSiteConfig} />
      <Route path="/admin/content/about" component={AdminContentAbout} />
      <Route path="/admin/content/skills" component={AdminContentSkills} />
      <Route path="/admin/content/projects" component={AdminContentProjects} />
      <Route path="/admin/content/socials" component={AdminContentSocials} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <PortfolioContentProvider>
            <LenisWrapper>
              <Router />
            </LenisWrapper>
          </PortfolioContentProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
