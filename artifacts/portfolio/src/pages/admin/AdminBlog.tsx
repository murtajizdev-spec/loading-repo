import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import AdminLayout from "./AdminLayout";
import { getAuthHeaders } from "@/lib/adminApi";
import { Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";

interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  draft: boolean;
  publishedAt: string;
}

export default function AdminBlog() {
  const [, navigate] = useLocation();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      const res = await fetch("/api/portfolio-admin/blog", { headers: getAuthHeaders() });
      if (!res.ok) throw new Error();
      setPosts(await res.json());
    } catch { setError("Failed to load posts"); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function toggleDraft(post: BlogPost) {
    await fetch(`/api/portfolio-admin/blog/${post._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify({ draft: !post.draft }),
    });
    load();
  }

  async function deletePost(id: string) {
    if (!confirm("Delete this post?")) return;
    await fetch(`/api/portfolio-admin/blog/${id}`, { method: "DELETE", headers: getAuthHeaders() });
    load();
  }

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Blog Posts</h1>
            <p className="text-gray-400 text-sm mt-1">Manage your articles and write-ups</p>
          </div>
          <button onClick={() => navigate("/admin/blog/new")} className="flex items-center gap-2 px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-sm font-medium transition-colors">
            <Plus size={16} /> New Post
          </button>
        </div>

        {error && <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{error}</div>}

        {loading ? (
          <div className="text-gray-400 text-sm">Loading…</div>
        ) : posts.length === 0 ? (
          <div className="text-center py-24 text-gray-500">
            <p className="text-lg mb-2">No blog posts yet.</p>
            <p className="text-sm mb-6">Share your thoughts, tutorials, and insights.</p>
            <button onClick={() => navigate("/admin/blog/new")} className="text-cyan-400 hover:text-cyan-300 transition-colors">+ Write your first post</button>
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map(post => (
              <div key={post._id} className="flex items-center gap-4 bg-gray-800/60 border border-gray-700 rounded-2xl px-6 py-4 hover:border-gray-600 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`inline-block px-2 py-0.5 text-xs rounded-full font-medium ${post.draft ? "bg-yellow-500/15 text-yellow-400" : "bg-green-500/15 text-green-400"}`}>
                      {post.draft ? "Draft" : "Published"}
                    </span>
                    {post.tags.map(t => (
                      <span key={t} className="inline-block px-2 py-0.5 text-xs rounded-full bg-gray-700 text-gray-300">{t}</span>
                    ))}
                  </div>
                  <h3 className="text-white font-semibold truncate">{post.title}</h3>
                  <p className="text-gray-400 text-sm truncate">{post.excerpt}</p>
                  <p className="text-gray-500 text-xs mt-1">{new Date(post.publishedAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => toggleDraft(post)} title={post.draft ? "Publish" : "Unpublish"} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-all">
                    {post.draft ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                  <button onClick={() => navigate(`/admin/blog/${post._id}`)} className="p-2 text-gray-400 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-lg transition-all"><Pencil size={16} /></button>
                  <button onClick={() => deletePost(post._id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
