import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import AdminLayout from "./AdminLayout";
import { getAuthHeaders } from "@/lib/adminApi";
import { ArrowLeft, Save, Eye, EyeOff } from "lucide-react";

interface BlogForm {
  title: string;
  excerpt: string;
  content: string;
  tags: string;
  coverImage: string;
  draft: boolean;
  publishedAt: string;
}

export default function AdminBlogEdit() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const isNew = id === "new";

  const [form, setForm] = useState<BlogForm>({
    title: "", excerpt: "", content: "", tags: "", coverImage: "",
    draft: false, publishedAt: new Date().toISOString().slice(0, 10),
  });
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (isNew) return;
    fetch(`/api/portfolio-admin/blog`, { headers: getAuthHeaders() })
      .then(r => r.json())
      .then((posts: Array<{ _id: string; title: string; excerpt: string; content: string; tags: string[]; coverImage: string; draft: boolean; publishedAt: string }>) => {
        const post = posts.find((p) => p._id === id);
        if (post) {
          setForm({
            title: post.title, excerpt: post.excerpt, content: post.content,
            tags: post.tags.join(", "), coverImage: post.coverImage,
            draft: post.draft, publishedAt: post.publishedAt?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
          });
        }
      }).catch(() => setError("Failed to load post"))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  function set(field: keyof BlogForm, val: string | boolean) {
    setForm(p => ({ ...p, [field]: val }));
  }

  async function save(asDraft?: boolean) {
    setSaving(true); setError("");
    const body = {
      title: form.title,
      excerpt: form.excerpt,
      content: form.content,
      tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
      coverImage: form.coverImage,
      draft: asDraft !== undefined ? asDraft : form.draft,
      publishedAt: form.publishedAt,
    };
    try {
      if (isNew) {
        const res = await fetch("/api/portfolio-admin/blog", {
          method: "POST", headers: { "Content-Type": "application/json", ...getAuthHeaders() },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error(await res.text());
        navigate("/admin/blog");
      } else {
        const res = await fetch(`/api/portfolio-admin/blog/${id}`, {
          method: "PUT", headers: { "Content-Type": "application/json", ...getAuthHeaders() },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error(await res.text());
        navigate("/admin/blog");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally { setSaving(false); }
  }

  if (loading) return <AdminLayout><div className="p-8 text-gray-400">Loading…</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="p-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate("/admin/blog")} className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition-all"><ArrowLeft size={20} /></button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">{isNew ? "New Post" : "Edit Post"}</h1>
          </div>
          <button onClick={() => setPreview(p => !p)} className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-xl text-sm transition-colors">
            {preview ? <><EyeOff size={16} /> Editor</> : <><Eye size={16} /> Preview</>}
          </button>
          <button onClick={() => save(true)} disabled={saving} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-white rounded-xl text-sm transition-colors">Save Draft</button>
          <button onClick={() => save(false)} disabled={saving} className="flex items-center gap-2 px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors">
            <Save size={16} />{saving ? "Saving…" : "Publish"}
          </button>
        </div>

        {error && <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{error}</div>}

        {preview ? (
          <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-8">
            <div className="flex flex-wrap gap-2 mb-4">
              {form.tags.split(",").map(t => t.trim()).filter(Boolean).map(t => (
                <span key={t} className="px-3 py-1 text-xs rounded-full bg-cyan-500/15 text-cyan-400">{t}</span>
              ))}
            </div>
            <h1 className="text-3xl font-bold text-white mb-3">{form.title || "Untitled"}</h1>
            <p className="text-gray-400 mb-8 text-lg">{form.excerpt}</p>
            <div className="prose prose-invert max-w-none">
              <pre className="whitespace-pre-wrap font-sans text-gray-300 leading-relaxed">{form.content}</pre>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <input value={form.title} onChange={e => set("title", e.target.value)} placeholder="Post title…"
                className="w-full bg-gray-800/60 border border-gray-700 rounded-2xl px-6 py-4 text-2xl font-bold text-white focus:border-cyan-500 focus:outline-none transition-colors placeholder:text-gray-600" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Tags (comma separated)</label>
                <input value={form.tags} onChange={e => set("tags", e.target.value)} placeholder="react, typescript, tutorial"
                  className="w-full bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none transition-colors" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Publish Date</label>
                <input type="date" value={form.publishedAt} onChange={e => set("publishedAt", e.target.value)}
                  className="w-full bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none transition-colors" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs text-gray-400 mb-1.5">Cover Image URL (optional)</label>
                <input value={form.coverImage} onChange={e => set("coverImage", e.target.value)} placeholder="https://..."
                  className="w-full bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none transition-colors" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs text-gray-400 mb-1.5">Excerpt / Summary</label>
                <textarea value={form.excerpt} onChange={e => set("excerpt", e.target.value)} rows={2} placeholder="A short summary shown in the blog list…"
                  className="w-full bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none transition-colors resize-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Content (Markdown supported)</label>
              <textarea value={form.content} onChange={e => set("content", e.target.value)} rows={24}
                placeholder="Write your post here... (Markdown)"
                className="w-full bg-gray-800/60 border border-gray-700 rounded-2xl px-6 py-4 text-sm text-white font-mono focus:border-cyan-500 focus:outline-none transition-colors resize-none leading-relaxed" />
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
