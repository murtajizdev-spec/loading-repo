import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import AdminLayout from "./AdminLayout";
import { adminGetContent, adminSaveContent } from "@/lib/adminApi";
import { Loader2, Save, Plus, X, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";

interface Project { id: string; title: string; description: string; tech: string[]; github: string; live: string }

export default function AdminContentProjects() {
  const [, navigate] = useLocation();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [newTech, setNewTech] = useState<Record<string, string>>({});

  useEffect(() => {
    adminGetContent()
      .then((c) => { if (c.projects) setProjects(c.projects as Project[]); })
      .catch((e: unknown) => {
        const msg = e instanceof Error ? e.message : "Error";
        if (msg === "Unauthorized") navigate("/admin/login");
        else setError(msg);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  async function save() {
    setSaving(true); setError(""); setSuccess(false);
    try { await adminSaveContent("projects", projects); setSuccess(true); setTimeout(() => setSuccess(false), 3000); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setSaving(false); }
  }

  function update(id: string, key: keyof Project, value: string) {
    setProjects((p) => p.map((proj) => proj.id === id ? { ...proj, [key]: value } : proj));
  }

  function addTech(id: string) {
    const val = (newTech[id] ?? "").trim();
    if (!val) return;
    setProjects((p) => p.map((proj) => proj.id === id ? { ...proj, tech: [...proj.tech, val] } : proj));
    setNewTech((n) => ({ ...n, [id]: "" }));
  }

  function removeTech(id: string, techIdx: number) {
    setProjects((p) => p.map((proj) => proj.id === id ? { ...proj, tech: proj.tech.filter((_, i) => i !== techIdx) } : proj));
  }

  function addProject() {
    const id = Date.now().toString();
    const proj: Project = { id, title: "New Project", description: "", tech: [], github: "", live: "" };
    setProjects((p) => [...p, proj]);
    setExpanded(id);
  }

  function removeProject(id: string) {
    if (!confirm("Remove this project?")) return;
    setProjects((p) => p.filter((proj) => proj.id !== id));
    if (expanded === id) setExpanded(null);
  }

  return (
    <AdminLayout>
      <div className="p-8 max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Projects</h1>
            <p className="text-gray-400 text-sm mt-1">Add, edit, or remove portfolio projects.</p>
          </div>
          <button onClick={addProject} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors">
            <Plus size={14} /> Add Project
          </button>
        </div>

        {loading ? <div className="flex items-center gap-2 text-gray-400"><Loader2 size={18} className="animate-spin" /> Loading…</div> : (
          <div className="space-y-3">
            {projects.map((proj) => (
              <div key={proj.id} className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                <button
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-800/50 transition-colors"
                  onClick={() => setExpanded(expanded === proj.id ? null : proj.id)}
                >
                  <span className="text-white font-medium">{proj.title || "Untitled Project"}</span>
                  <div className="flex items-center gap-2">
                    <button onClick={(e) => { e.stopPropagation(); removeProject(proj.id); }} className="text-gray-500 hover:text-red-400 transition-colors p-1">
                      <X size={14} />
                    </button>
                    {expanded === proj.id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                  </div>
                </button>

                {expanded === proj.id && (
                  <div className="px-5 pb-5 space-y-4 border-t border-gray-800 pt-4">
                    {(["title", "description"] as const).map((key) => (
                      <div key={key}>
                        <label className="block text-xs font-medium text-gray-400 mb-1.5 capitalize">{key}</label>
                        {key === "description"
                          ? <textarea value={proj[key]} onChange={(e) => update(proj.id, key, e.target.value)} rows={3} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors" />
                          : <input value={proj[key]} onChange={(e) => update(proj.id, key, e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors" />}
                      </div>
                    ))}

                    <div className="grid grid-cols-2 gap-3">
                      {(["github", "live"] as const).map((key) => (
                        <div key={key}>
                          <label className="block text-xs font-medium text-gray-400 mb-1.5 capitalize">{key === "live" ? "Live URL" : "GitHub URL"}</label>
                          <input value={proj[key]} onChange={(e) => update(proj.id, key, e.target.value)} placeholder="https://" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors" />
                        </div>
                      ))}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-400 mb-2">Tech Stack</label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {proj.tech.map((t, i) => (
                          <span key={i} className="flex items-center gap-1 bg-gray-800 border border-gray-700 text-xs text-gray-200 px-2.5 py-1 rounded-lg">
                            {t}
                            <button onClick={() => removeTech(proj.id, i)} className="text-gray-500 hover:text-red-400"><X size={10} /></button>
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          value={newTech[proj.id] ?? ""}
                          onChange={(e) => setNewTech((n) => ({ ...n, [proj.id]: e.target.value }))}
                          onKeyDown={(e) => e.key === "Enter" && addTech(proj.id)}
                          placeholder="e.g. React"
                          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-xs placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
                        />
                        <button onClick={() => addTech(proj.id)} className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-2 rounded-lg text-xs transition-colors"><Plus size={11} /></button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            <div className="flex items-center gap-4 pt-2">
              <button onClick={save} disabled={saving} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-cyan-500/40 text-black font-semibold px-6 py-3 rounded-xl text-sm transition-colors">
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                {saving ? "Saving…" : "Save changes"}
              </button>
              {success && <span className="text-green-400 text-sm">✓ Saved!</span>}
              {error && <span className="flex items-center gap-1 text-red-400 text-sm"><AlertCircle size={14} />{error}</span>}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
