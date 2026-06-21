import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import AdminLayout from "./AdminLayout";
import { adminGetContent, adminSaveContent } from "@/lib/adminApi";
import { Loader2, Save, Plus, X, AlertCircle } from "lucide-react";

interface SiteConfig {
  name: string;
  title: string;
  roles: string[];
  tagline: string;
  email: string;
}

export default function AdminContentSiteConfig() {
  const [, navigate] = useLocation();
  const [cfg, setCfg] = useState<SiteConfig>({ name: "", title: "", roles: [], tagline: "", email: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [newRole, setNewRole] = useState("");

  useEffect(() => {
    adminGetContent()
      .then((c) => { if (c.siteConfig) setCfg(c.siteConfig as SiteConfig); })
      .catch((e: unknown) => {
        const msg = e instanceof Error ? e.message : "Error";
        if (msg === "Unauthorized") { navigate("/admin/login"); return; }
        setError(msg);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  async function save() {
    setSaving(true); setError(""); setSuccess(false);
    try {
      await adminSaveContent("siteConfig", cfg);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (e: unknown) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setSaving(false); }
  }

  function addRole() {
    if (!newRole.trim()) return;
    setCfg((c) => ({ ...c, roles: [...c.roles, newRole.trim()] }));
    setNewRole("");
  }

  function removeRole(i: number) {
    setCfg((c) => ({ ...c, roles: c.roles.filter((_, idx) => idx !== i) }));
  }

  return (
    <AdminLayout>
      <div className="p-8 max-w-2xl">
        <PageHeader title="Hero & Site Config" desc="Edit your name, tagline, animated roles, and contact email." />
        {loading ? <Spinner /> : (
          <div className="space-y-5">
            <Field label="Full Name" value={cfg.name} onChange={(v) => setCfg((c) => ({ ...c, name: v }))} />
            <Field label="Job Title" value={cfg.title} onChange={(v) => setCfg((c) => ({ ...c, title: v }))} />
            <Field label="Tagline" value={cfg.tagline} onChange={(v) => setCfg((c) => ({ ...c, tagline: v }))} textarea />
            <Field label="Contact Email" value={cfg.email} onChange={(v) => setCfg((c) => ({ ...c, email: v }))} type="email" />

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Animated Roles</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {cfg.roles.map((r, i) => (
                  <span key={i} className="flex items-center gap-1.5 bg-gray-800 border border-gray-700 text-gray-200 text-sm px-3 py-1.5 rounded-lg">
                    {r}
                    <button onClick={() => removeRole(i)} className="text-gray-500 hover:text-red-400 transition-colors"><X size={12} /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addRole()}
                  placeholder="Add a role…"
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                />
                <button onClick={addRole} className="flex items-center gap-1.5 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2.5 rounded-xl text-sm transition-colors">
                  <Plus size={14} /> Add
                </button>
              </div>
            </div>

            <SaveBar saving={saving} success={success} error={error} onSave={save} />
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

function Field({ label, value, onChange, textarea, type }: { label: string; value: string; onChange: (v: string) => void; textarea?: boolean; type?: string }) {
  const cls = "w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-cyan-500 transition-colors";
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
      {textarea
        ? <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} className={cls} />
        : <input type={type ?? "text"} value={value} onChange={(e) => onChange(e.target.value)} className={cls} />}
    </div>
  );
}

function PageHeader({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-bold text-white">{title}</h1>
      <p className="text-gray-400 text-sm mt-1">{desc}</p>
    </div>
  );
}

function Spinner() {
  return <div className="flex items-center gap-2 text-gray-400"><Loader2 size={18} className="animate-spin" /> Loading…</div>;
}

function SaveBar({ saving, success, error, onSave }: { saving: boolean; success: boolean; error: string; onSave: () => void }) {
  return (
    <div className="flex items-center gap-4 pt-2">
      <button onClick={onSave} disabled={saving} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-cyan-500/40 disabled:cursor-not-allowed text-black font-semibold px-6 py-3 rounded-xl text-sm transition-colors">
        {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
        {saving ? "Saving…" : "Save changes"}
      </button>
      {success && <span className="text-green-400 text-sm">✓ Saved!</span>}
      {error && <span className="flex items-center gap-1 text-red-400 text-sm"><AlertCircle size={14} />{error}</span>}
    </div>
  );
}
