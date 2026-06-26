import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import {
  LayoutDashboard, Mail, User, Cpu, FolderKanban, Share2,
  LogOut, ExternalLink, ChevronRight, Briefcase, Layers,
  BookOpen,
} from "lucide-react";

const NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Messages", href: "/admin/messages", icon: Mail },
  { label: "─── Content", href: "", icon: null },
  { label: "Hero & Site", href: "/admin/content/siteConfig", icon: User },
  { label: "About", href: "/admin/content/about", icon: User },
  { label: "Skills", href: "/admin/content/skills", icon: Cpu },
  { label: "Projects", href: "/admin/content/projects", icon: FolderKanban },
  { label: "Experience", href: "/admin/content/experience", icon: Briefcase },
  { label: "What I Do", href: "/admin/content/services", icon: Layers },
  { label: "Social Links", href: "/admin/content/socials", icon: Share2 },
  { label: "─── Blog", href: "", icon: null },
  { label: "Blog Posts", href: "/admin/blog", icon: BookOpen },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location, navigate] = useLocation();

  useEffect(() => {
    const token = localStorage.getItem("portfolio_admin_token");
    if (!token) navigate("/admin/login");
  }, [navigate]);

  function handleLogout() {
    localStorage.removeItem("portfolio_admin_token");
    navigate("/admin/login");
  }

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col">
        <div className="p-5 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
              <span className="text-cyan-400 text-xs font-bold">PA</span>
            </div>
            <div>
              <div className="text-white font-semibold text-sm">Portfolio Admin</div>
              <div className="text-gray-500 text-xs">Content Manager</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {NAV.map(({ label, href, icon: Icon }) => {
            if (!href) {
              return (
                <div key={label} className="px-3 pt-5 pb-1.5">
                  <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-widest">
                    {label.replace("─── ", "")}
                  </span>
                </div>
              );
            }
            const active = location === href || (href !== "/admin" && href !== "/admin/blog" && location.startsWith(href))
              || (href === "/admin/blog" && (location === "/admin/blog" || location.startsWith("/admin/blog/")));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/20"
                    : "text-gray-400 hover:text-white hover:bg-gray-800 border border-transparent"
                }`}
              >
                {Icon && <Icon size={15} />}
                {label}
                {active && <ChevronRight size={13} className="ml-auto" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-gray-800 space-y-1">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-gray-800 transition-all"
          >
            <ExternalLink size={15} />
            View Portfolio
          </a>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
