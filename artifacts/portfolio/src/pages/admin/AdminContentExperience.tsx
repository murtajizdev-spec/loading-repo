import { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";
import { getAuthHeaders, adminApi } from "@/lib/adminApi";
import { Plus, Trash2, Save, ChevronDown, ChevronUp } from "lucide-react";

interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  period: string;
  description: string;
  achievements: string[];
}

function EntryCard({
  entry, index, onChange, onDelete, onMoveUp, onMoveDown, isFirst, isLast
}: {
  entry: ExperienceEntry; index: number;
  onChange: (i: number, e: ExperienceEntry) => void;
  onDelete: (i: number) => void;
  onMoveUp: (i: number) => void;
  onMoveDown: (i: number) => void;
  isFirst: boolean; isLast: boolean;
}) {
  function set(field: keyof ExperienceEntry, value: string) {
    onChange(index, { ...entry, [field]: value });
  }
  function setAchievement(ai: number, val: string) {
    const a = [...entry.achievements];
    a[ai] = val;
    onChange(index, { ...entry, achievements: a });
  }
  function addAchievement() {
    onChange(index, { ...entry, achievements: [...entry.achievements, ""] });
  }
  function removeAchievement(ai: number) {
    onChange(index, { ...entry, achievements: entry.achievements.filter((_, i) => i !== ai) });
  }

  return (
    <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-mono text-gray-500 uppercase tracking-wider">Entry #{index + 1}</span>
        <div className="flex gap-1">
          <button onClick={() => onMoveUp(index)} disabled={isFirst} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 disabled:opacity-30 transition-all"><ChevronUp size={16} /></button>
          <button onClick={() => onMoveDown(index)} disabled={isLast} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 disabled:opacity-30 transition-all"><ChevronDown size={16} /></button>
          <button onClick={() => onDelete(index)} className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"><Trash2 size={16} /></button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[["Role / Title", "role", "e.g. Senior Engineer"], ["Company", "company", "e.g. Acme Corp"], ["Period", "period", "e.g. 2021 — Present"]] .map(([label, field, ph]) => (
          <div key={field} className={field === "role" ? "md:col-span-2" : ""}>
            <label className="block text-xs text-gray-400 mb-1">{label}</label>
            <input value={(entry as Record<string, string>)[field]} onChange={e => set(field as keyof ExperienceEntry, e.target.value)}
              placeholder={ph} className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none transition-colors" />
          </div>
        ))}
        <div className="md:col-span-2">
          <label className="block text-xs text-gray-400 mb-1">Description</label>
          <textarea value={entry.description} onChange={e => set("description", e.target.value)} rows={2}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none transition-colors resize-none" />
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs text-gray-400">Achievements / Highlights</label>
          <button onClick={addAchievement} className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition-colors"><Plus size={12} /> Add</button>
        </div>
        <div className="space-y-2">
          {entry.achievements.map((ach, ai) => (
            <div key={ai} className="flex gap-2">
              <input value={ach} onChange={e => setAchievement(ai, e.target.value)}
                placeholder="Achievement or highlight..."
                className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none transition-colors" />
              <button onClick={() => removeAchievement(ai)} className="p-2 text-red-400 hover:text-red-300 transition-colors"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminContentExperience() {
  const [entries, setEntries] = useState<ExperienceEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi.getContent().then(data => {
      if (data.experience?.length) setEntries(data.experience);
    }).catch(() => setError("Failed to load")).finally(() => setLoading(false));
  }, []);

  function addEntry() {
    setEntries(prev => [...prev, { id: `e${Date.now()}`, company: "", role: "", period: "", description: "", achievements: [""] }]);
  }
  function onChange(i: number, e: ExperienceEntry) { setEntries(prev => prev.map((x, idx) => idx === i ? e : x)); }
  function onDelete(i: number) { setEntries(prev => prev.filter((_, idx) => idx !== i)); }
  function onMoveUp(i: number) { if (i === 0) return; setEntries(prev => { const a = [...prev]; [a[i-1], a[i]] = [a[i], a[i-1]]; return a; }); }
  function onMoveDown(i: number) { if (i === entries.length - 1) return; setEntries(prev => { const a = [...prev]; [a[i], a[i+1]] = [a[i+1], a[i]]; return a; }); }

  async function save() {
    setSaving(true); setError("");
    try {
      const res = await fetch("/api/portfolio-admin/content/experience", {
        method: "PUT", headers: { "Content-Type": "application/json", ...getAuthHeaders() },
        body: JSON.stringify(entries),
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
            <h1 className="text-2xl font-bold text-white">Experience</h1>
            <p className="text-gray-400 text-sm mt-1">Manage your professional journey entries</p>
          </div>
          <div className="flex gap-3">
            <button onClick={addEntry} className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-xl text-sm transition-colors"><Plus size={16} /> Add Entry</button>
            <button onClick={save} disabled={saving} className="flex items-center gap-2 px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors">
              <Save size={16} />{saving ? "Saving…" : saved ? "Saved!" : "Save"}
            </button>
          </div>
        </div>
        {error && <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{error}</div>}
        {loading ? <div className="text-gray-400 text-sm">Loading…</div> : (
          <div className="space-y-4">
            {entries.map((entry, i) => (
              <EntryCard key={entry.id} entry={entry} index={i}
                onChange={onChange} onDelete={onDelete}
                onMoveUp={onMoveUp} onMoveDown={onMoveDown}
                isFirst={i === 0} isLast={i === entries.length - 1} />
            ))}
            {entries.length === 0 && (
              <div className="text-center py-16 text-gray-500">
                <p className="mb-4">No experience entries yet.</p>
                <button onClick={addEntry} className="text-cyan-400 hover:text-cyan-300 text-sm transition-colors">+ Add your first entry</button>
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
