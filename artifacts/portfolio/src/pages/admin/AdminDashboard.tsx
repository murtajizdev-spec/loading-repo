import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import AdminLayout from "./AdminLayout";
import { adminGetStats } from "@/lib/adminApi";
import { Mail, MailOpen, Database, AlertCircle, Loader2 } from "lucide-react";

interface Stats { totalMessages: number; unreadMessages: number; mongoConnected: boolean }

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminGetStats()
      .then(setStats)
      .catch((e: unknown) => {
        const msg = e instanceof Error ? e.message : "Error";
        if (msg === "Unauthorized") { navigate("/admin/login"); return; }
        setError(msg);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  return (
    <AdminLayout>
      <div className="p-8 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Welcome back — here's an overview of your portfolio.</p>
        </div>

        {loading && (
          <div className="flex items-center gap-2 text-gray-400">
            <Loader2 size={18} className="animate-spin" />
            Loading stats…
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {stats && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <StatCard icon={<Mail size={20} className="text-cyan-400" />} label="Total Messages" value={stats.totalMessages} bg="bg-cyan-500/10 border-cyan-500/20" />
              <StatCard icon={<MailOpen size={20} className="text-amber-400" />} label="Unread Messages" value={stats.unreadMessages} bg="bg-amber-500/10 border-amber-500/20" />
              <StatCard
                icon={<Database size={20} className={stats.mongoConnected ? "text-green-400" : "text-red-400"} />}
                label="CMS (MongoDB)"
                value={stats.mongoConnected ? "Connected" : "Not connected"}
                bg={stats.mongoConnected ? "bg-green-500/10 border-green-500/20" : "bg-red-500/10 border-red-500/20"}
              />
            </div>

            {!stats.mongoConnected && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-5 mb-6">
                <div className="flex items-start gap-3">
                  <AlertCircle size={18} className="text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-amber-300 font-medium text-sm">MongoDB not connected</div>
                    <div className="text-amber-400/70 text-xs mt-1">
                      Set the <code className="bg-amber-500/20 px-1 rounded">MONGODB_URI</code> environment variable to enable portfolio content editing.
                      Get a free cluster at <a href="https://cloud.mongodb.com" target="_blank" rel="noreferrer" className="underline">cloud.mongodb.com</a>.
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <h2 className="text-white font-semibold mb-4">Quick actions</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { label: "View Messages", href: "/admin/messages" },
                  { label: "Edit Hero", href: "/admin/content/siteConfig" },
                  { label: "Edit About", href: "/admin/content/about" },
                  { label: "Edit Skills", href: "/admin/content/skills" },
                  { label: "Edit Projects", href: "/admin/content/projects" },
                  { label: "Edit Socials", href: "/admin/content/socials" },
                ].map(({ label, href }) => (
                  <a key={href} href={href} className="flex items-center justify-center px-4 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-sm rounded-xl transition-colors border border-gray-700 hover:border-gray-600">
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

function StatCard({ icon, label, value, bg }: { icon: React.ReactNode; label: string; value: number | string; bg: string }) {
  return (
    <div className={`flex items-center gap-4 p-5 rounded-2xl border ${bg}`}>
      <div className="shrink-0">{icon}</div>
      <div>
        <div className="text-2xl font-bold text-white">{value}</div>
        <div className="text-gray-400 text-xs mt-0.5">{label}</div>
      </div>
    </div>
  );
}
