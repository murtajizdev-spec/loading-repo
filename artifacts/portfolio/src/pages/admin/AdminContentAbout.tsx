import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import AdminLayout from "./AdminLayout";
import { adminGetContent, adminSaveContent } from "@/lib/adminApi";
import { Loader2, Save, AlertCircle } from "lucide-react";

interface About { bio: string; stats: { years: number; projects: number; clients: number } }

export default function AdminContentAbout() {
  const [, navigate] = useLocation();
  const [data, setData] = useState<About>({ bio: "", stats: { years: 0, projects: 0, clients: 0 } });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    adminGetContent()
      .then((c) => { if (c.about) setData(c.about as About); })
      .catch((e: unknown) => {
        const msg = e instanceof Error ? e.message : "Error";
        if (msg === "Unauthorized") navigate("/admin/login");
        else setError(msg);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  async function save() {
    setSaving(true); setError(""); setSuccess(false);
    try { await adminSaveContent("about", data); setSuccess(true); setTimeout(() => setSuccess(false), 3000); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setSaving(false); }
  }

  const setNum = (key: keyof About["stats"]) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setData((d) => ({ ...d, stats: { ...d.stats, [key]: parseInt(e.target.value) || 0 } }));

  return (
    <AdminLayout>
      <div className="p-8 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">About</h1>
          <p className="text-gray-400 text-sm mt-1">Your bio text and career stats.</p>
        </div>
        {loading ? <div className="flex items-center gap-2 text-gray-400"><Loader2 size={18} className="animate-spin" /> Loading…</div> : (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Bio</label>
              <textarea
                value={data.bio}
                onChange={(e) => setData((d) => ({ ...d, bio: e.target.value }))}
                rows={6}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              {([["years", "Years Experience"], ["projects", "Projects Completed"], ["clients", "Happy Clients"]] as const).map(([k, label]) => (
                <div key={k}>
                  <label className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
                  <input
                    type="number"
                    min={0}
                    value={data.stats[k]}
                    onChange={setNum(k)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
              ))}
            </div>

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
