import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import AdminLayout from "./AdminLayout";
import { adminGetContent, adminSaveContent } from "@/lib/adminApi";
import { Loader2, Save, AlertCircle, Github, Linkedin, Twitter, Mail } from "lucide-react";

interface Socials { github: string; linkedin: string; twitter: string; email: string }

const FIELDS: { key: keyof Socials; label: string; icon: React.ReactNode; placeholder: string }[] = [
  { key: "github", label: "GitHub URL", icon: <Github size={16} />, placeholder: "https://github.com/yourusername" },
  { key: "linkedin", label: "LinkedIn URL", icon: <Linkedin size={16} />, placeholder: "https://linkedin.com/in/yourprofile" },
  { key: "twitter", label: "Twitter / X URL", icon: <Twitter size={16} />, placeholder: "https://twitter.com/yourhandle" },
  { key: "email", label: "Contact Email", icon: <Mail size={16} />, placeholder: "you@example.com" },
];

export default function AdminContentSocials() {
  const [, navigate] = useLocation();
  const [data, setData] = useState<Socials>({ github: "", linkedin: "", twitter: "", email: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    adminGetContent()
      .then((c) => { if (c.socials) setData(c.socials as Socials); })
      .catch((e: unknown) => {
        const msg = e instanceof Error ? e.message : "Error";
        if (msg === "Unauthorized") navigate("/admin/login");
        else setError(msg);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  async function save() {
    setSaving(true); setError(""); setSuccess(false);
    try { await adminSaveContent("socials", data); setSuccess(true); setTimeout(() => setSuccess(false), 3000); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : "Save failed"); }
    finally { setSaving(false); }
  }

  return (
    <AdminLayout>
      <div className="p-8 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Social Links</h1>
          <p className="text-gray-400 text-sm mt-1">Update your social profile URLs and contact email.</p>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-gray-400"><Loader2 size={18} className="animate-spin" /> Loading…</div>
        ) : (
          <div className="space-y-5">
            {FIELDS.map(({ key, label, icon, placeholder }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">{icon}</span>
                  <input
                    type={key === "email" ? "email" : "url"}
                    value={data[key]}
                    onChange={(e) => setData((d) => ({ ...d, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-11 pr-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                  />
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
