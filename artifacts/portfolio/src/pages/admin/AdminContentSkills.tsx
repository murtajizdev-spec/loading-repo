import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import AdminLayout from "./AdminLayout";
import { adminGetContent, adminSaveContent } from "@/lib/adminApi";
import { Loader2, Save, Plus, X, AlertCircle, GripVertical } from "lucide-react";

interface SkillCategory { category: string; items: string[] }

export default function AdminContentSkills() {
  const [, navigate] = useLocation();
  const [skills, setSkills] = useState<SkillCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [newItems, setNewItems] = useState<Record<number, string>>({});

  useEffect(() => {
    adminGetContent()
      .then((c) => { if (c.skills) setSkills(c.skills as SkillCategory[]); })
      .catch((e: unknown) => {
        const msg = e instanceof Error ? e.message : "Error";
        if (msg === "Unauthorized") navigate("/admin/login");
        else setError(msg);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  async function save() {
    setSaving(true); setError(""); setSuccess(false);
    try { await adminSaveContent("skills", skills); setSuccess(true); setTimeout(() => setSuccess(false), 3000); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setSaving(false); }
  }

  function addItem(catIdx: number) {
    const val = (newItems[catIdx] ?? "").trim();
    if (!val) return;
    setSkills((s) => s.map((c, i) => i === catIdx ? { ...c, items: [...c.items, val] } : c));
    setNewItems((n) => ({ ...n, [catIdx]: "" }));
  }

  function removeItem(catIdx: number, itemIdx: number) {
    setSkills((s) => s.map((c, i) => i === catIdx ? { ...c, items: c.items.filter((_, j) => j !== itemIdx) } : c));
  }

  function addCategory() {
    setSkills((s) => [...s, { category: "New Category", items: [] }]);
  }

  function removeCategory(i: number) {
    if (!confirm("Remove this category and all its skills?")) return;
    setSkills((s) => s.filter((_, idx) => idx !== i));
  }

  function updateCategoryName(i: number, name: string) {
    setSkills((s) => s.map((c, idx) => idx === i ? { ...c, category: name } : c));
  }

  return (
    <AdminLayout>
      <div className="p-8 max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Skills</h1>
            <p className="text-gray-400 text-sm mt-1">Manage your skill categories and individual skills.</p>
          </div>
          <button onClick={addCategory} className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white px-4 py-2.5 rounded-xl text-sm transition-colors border border-gray-700">
            <Plus size={14} /> Add Category
          </button>
        </div>

        {loading ? <div className="flex items-center gap-2 text-gray-400"><Loader2 size={18} className="animate-spin" /> Loading…</div> : (
          <div className="space-y-4">
            {skills.map((cat, catIdx) => (
              <div key={catIdx} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <GripVertical size={16} className="text-gray-600" />
                  <input
                    value={cat.category}
                    onChange={(e) => updateCategoryName(catIdx, e.target.value)}
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white font-medium text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                  <button onClick={() => removeCategory(catIdx)} className="text-gray-500 hover:text-red-400 transition-colors p-1">
                    <X size={16} />
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  {cat.items.map((item, itemIdx) => (
                    <span key={itemIdx} className="flex items-center gap-1.5 bg-gray-800 border border-gray-700 text-gray-200 text-xs px-3 py-1.5 rounded-lg">
                      {item}
                      <button onClick={() => removeItem(catIdx, itemIdx)} className="text-gray-500 hover:text-red-400 transition-colors">
                        <X size={11} />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    value={newItems[catIdx] ?? ""}
                    onChange={(e) => setNewItems((n) => ({ ...n, [catIdx]: e.target.value }))}
                    onKeyDown={(e) => e.key === "Enter" && addItem(catIdx)}
                    placeholder="Add skill…"
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-xs placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                  <button onClick={() => addItem(catIdx)} className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-2 rounded-lg text-xs transition-colors">
                    <Plus size={12} />
                  </button>
                </div>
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
