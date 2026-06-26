import { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";
import { getAuthHeaders, adminApi } from "@/lib/adminApi";
import { Plus, Trash2, Save, ChevronDown, ChevronUp } from "lucide-react";

const ICON_OPTIONS = ["Code2", "Server", "Wand2", "BrainCircuit", "Users", "Layers", "Globe", "Cpu", "Database", "Lock"];

interface ServiceEntry { id: string; title: string; description: string; icon: string }

export default function AdminContentServices() {
  const [services, setServices] = useState<ServiceEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi.getContent().then(data => {
      if (data.services?.length) setServices(data.services);
    }).catch(() => setError("Failed to load")).finally(() => setLoading(false));
  }, []);

  function add() { setServices(p => [...p, { id: `s${Date.now()}`, title: "", description: "", icon: "Code2" }]); }
  function update(i: number, field: keyof ServiceEntry, val: string) {
    setServices(p => p.map((s, idx) => idx === i ? { ...s, [field]: val } : s));
  }
  function remove(i: number) { setServices(p => p.filter((_, idx) => idx !== i)); }
  function moveUp(i: number) { if (i === 0) return; setServices(p => { const a = [...p]; [a[i-1], a[i]] = [a[i], a[i-1]]; return a; }); }
  function moveDown(i: number) { if (i === services.length - 1) return; setServices(p => { const a = [...p]; [a[i], a[i+1]] = [a[i+1], a[i]]; return a; }); }

  async function save() {
    setSaving(true); setError("");
    try {
      const res = await fetch("/api/portfolio-admin/content/services", {
        method: "PUT", headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(services),
      });
      if (!res.ok) throw new Error();
      setSaved(true); setTimeout(() => setSaved(false), 2500);
    } catch { setError("Failed to save"); }
    finally { setSaving(false); }
  }

  return (
    <AdminLayout>
      <div className="p-8 max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">What I Do</h1>
            <p className="text-gray-400 text-sm mt-1">Manage your services / capabilities</p>
          </div>
          <div className="flex gap-3">
            <button onClick={add} className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-xl text-sm transition-colors"><Plus size={16} /> Add Service</button>
            <button onClick={save} disabled={saving} className="flex items-center gap-2 px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors">
              <Save size={16} />{saving ? "Saving…" : saved ? "Saved!" : "Save"}
            </button>
          </div>
        </div>
        {error && <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{error}</div>}
        {loading ? <div className="text-gray-400 text-sm">Loading…</div> : (
          <div className="space-y-4">
            {services.map((svc, i) => (
              <div key={svc.id} className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-gray-500 uppercase tracking-wider">Service #{i + 1}</span>
                  <div className="flex gap-1">
                    <button onClick={() => moveUp(i)} disabled={i === 0} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 disabled:opacity-30 transition-all"><ChevronUp size={16} /></button>
                    <button onClick={() => moveDown(i)} disabled={i === services.length - 1} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 disabled:opacity-30 transition-all"><ChevronDown size={16} /></button>
                    <button onClick={() => remove(i)} className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"><Trash2 size={16} /></button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Title</label>
                    <input value={svc.title} onChange={e => update(i, "title", e.target.value)} placeholder="e.g. Frontend Engineering"
                      className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Icon</label>
                    <select value={svc.icon} onChange={e => update(i, "icon", e.target.value)}
                      className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none transition-colors">
                      {ICON_OPTIONS.map(ic => <option key={ic} value={ic}>{ic}</option>)}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs text-gray-400 mb-1">Description</label>
                    <textarea value={svc.description} onChange={e => update(i, "description", e.target.value)} rows={2}
                      className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none transition-colors resize-none" />
                  </div>
                </div>
              </div>
            ))}
            {services.length === 0 && (
              <div className="text-center py-16 text-gray-500">
                <p className="mb-4">No services yet.</p>
                <button onClick={add} className="text-cyan-400 hover:text-cyan-300 text-sm transition-colors">+ Add your first service</button>
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
