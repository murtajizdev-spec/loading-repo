import { Link, useLocation } from "wouter";
import { LayoutDashboard, BookOpen, Layers, ListVideo, FileQuestion, ArrowLeft } from "lucide-react";
import { Button } from "./ui/button";

const navItems = [
  { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/languages", icon: Layers, label: "Languages" },
  { href: "/admin/courses", icon: BookOpen, label: "Courses" },
  { href: "/admin/lessons", icon: ListVideo, label: "Lessons" },
  { href: "/admin/quizzes", icon: FileQuestion, label: "Quizzes" },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen flex bg-muted/10">
      <aside className="w-64 border-r bg-background hidden md:flex flex-col">
        <div className="h-14 border-b flex items-center px-4">
          <Link href="/admin" className="font-bold tracking-tight">LMS Admin</Link>
        </div>
        <div className="p-4 space-y-1 flex-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={`w-full justify-start gap-2 ${isActive ? "font-semibold" : "font-normal text-muted-foreground"}`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </div>
        <div className="p-4 border-t">
          <Link href="/">
            <Button variant="outline" className="w-full justify-start gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Site
            </Button>
          </Link>
        </div>
      </aside>
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b bg-background flex items-center px-4 md:hidden">
          <span className="font-bold">LMS Admin</span>
        </header>
        <div className="p-6 md:p-8 overflow-auto flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}