import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { ArrowLeft, Calendar, Tag, Clock } from "lucide-react";
import { motion } from "framer-motion";

interface Post {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  coverImage: string;
  publishedAt: string;
}

function readTime(content: string) {
  const words = content.split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

// Very simple markdown-to-HTML renderer
function renderMarkdown(md: string): string {
  return md
    .replace(/^### (.+)$/gm, '<h3 class="text-xl font-bold text-foreground mt-8 mb-3">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-2xl font-bold text-foreground mt-10 mb-4">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-3xl font-bold text-foreground mt-12 mb-5">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-foreground font-semibold">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code class="px-1.5 py-0.5 bg-white/10 rounded text-primary font-mono text-sm">$1</code>')
    .replace(/^```[\w]*\n?([\s\S]*?)```$/gm, '<pre class="bg-gray-900 border border-white/10 rounded-2xl p-6 overflow-x-auto my-6 text-sm font-mono text-gray-300">$1</pre>')
    .replace(/^\- (.+)$/gm, '<li class="flex gap-2 mb-1"><span class="text-primary mt-1">•</span><span>$1</span></li>')
    .replace(/^(\d+)\. (.+)$/gm, '<li class="flex gap-2 mb-1"><span class="text-primary font-mono text-sm">$1.</span><span>$2</span></li>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noreferrer" class="text-primary underline hover:no-underline">$1</a>')
    .replace(/^---$/gm, '<hr class="border-white/10 my-8" />')
    .replace(/\n\n/g, '</p><p class="text-muted-foreground leading-relaxed mb-5">')
    .replace(/^(?!<[h|p|l|u|o|p|c|b])(.+)$/gm, '$1');
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("dark");
    fetch(`/api/portfolio/blog/${slug}`)
      .then(r => { if (r.status === 404) { setNotFound(true); return null; } return r.json(); })
      .then(d => { if (d) setPost(d); })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (notFound || !post) return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-4">
      <h1 className="text-4xl font-black">Post not found</h1>
      <a href="/blog" className="text-primary hover:underline">← Back to Blog</a>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <div className="border-b border-white/5 sticky top-0 z-50 glass-panel">
        <div className="container mx-auto px-6 py-4 flex items-center gap-4">
          <a href="/blog" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft size={16} /> All Posts
          </a>
        </div>
      </div>

      {/* Cover */}
      {post.coverImage && (
        <div className="w-full max-h-[500px] overflow-hidden">
          <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="container mx-auto px-6 py-16 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {post.tags.map(t => (
                <span key={t} className="flex items-center gap-1 px-3 py-1 text-xs rounded-full bg-primary/10 text-primary border border-primary/20">
                  <Tag size={10} />{t}
                </span>
              ))}
            </div>
          )}

          {/* Title */}
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-6 leading-tight">{post.title}</h1>

          {/* Meta */}
          <div className="flex items-center gap-6 text-sm text-muted-foreground mb-8 pb-8 border-b border-white/10">
            <span className="flex items-center gap-2"><Calendar size={14} />{new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
            <span className="flex items-center gap-2"><Clock size={14} />{readTime(post.content)} min read</span>
          </div>

          {/* Excerpt */}
          {post.excerpt && (
            <p className="text-xl text-muted-foreground leading-relaxed mb-10 font-light border-l-2 border-primary pl-6">{post.excerpt}</p>
          )}

          {/* Content */}
          <div
            className="prose prose-invert max-w-none text-muted-foreground leading-relaxed"
            dangerouslySetInnerHTML={{ __html: `<p class="text-muted-foreground leading-relaxed mb-5">${renderMarkdown(post.content)}</p>` }}
          />

          {/* Footer */}
          <div className="mt-16 pt-8 border-t border-white/10 flex items-center justify-between">
            <a href="/blog" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft size={16} /> Back to all posts
            </a>
            <a href="/#contact" className="text-sm text-primary hover:underline">Get in touch →</a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
