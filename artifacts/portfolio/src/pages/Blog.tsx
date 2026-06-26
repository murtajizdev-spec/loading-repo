import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Calendar, Tag, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  coverImage: string;
  publishedAt: string;
}

export default function Blog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.classList.add("dark");
    fetch("/api/portfolio/blog")
      .then(r => r.ok ? r.json() : [])
      .then(setPosts)
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b border-white/5 sticky top-0 z-50 glass-panel">
        <div className="container mx-auto px-6 py-4 flex items-center gap-4">
          <a href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft size={16} /> Back to Portfolio
          </a>
        </div>
      </div>

      <div className="container mx-auto px-6 py-24">
        {/* Title */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-20 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 mb-6">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-mono text-primary uppercase tracking-wider">Writing</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-4">
            The <span className="text-gradient">Blog.</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Thoughts on engineering, design, and building things on the web.
          </p>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="glass-panel rounded-3xl p-8 animate-pulse">
                <div className="h-4 bg-white/10 rounded mb-3 w-1/3" />
                <div className="h-7 bg-white/10 rounded mb-3 w-full" />
                <div className="h-4 bg-white/10 rounded mb-2 w-full" />
                <div className="h-4 bg-white/10 rounded w-4/5" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-muted-foreground text-lg mb-2">No posts yet.</p>
            <p className="text-muted-foreground text-sm">Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, i) => (
              <motion.div key={post._id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: i * 0.08 }}>
                <Link href={`/blog/${post.slug}`} className="group block glass-panel rounded-3xl overflow-hidden border border-white/5 hover:border-primary/40 transition-all duration-500 h-full">
                  {post.coverImage && (
                    <div className="aspect-video overflow-hidden">
                      <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    </div>
                  )}
                  <div className="p-8">
                    {post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {post.tags.slice(0, 3).map(t => (
                          <span key={t} className="flex items-center gap-1 px-2.5 py-1 text-xs rounded-full bg-primary/10 text-primary border border-primary/20">
                            <Tag size={10} />{t}
                          </span>
                        ))}
                      </div>
                    )}
                    <h2 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors leading-snug">{post.title}</h2>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-6 line-clamp-3">{post.excerpt}</p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Calendar size={12} />{new Date(post.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                      <span className="flex items-center gap-1 text-primary opacity-0 group-hover:opacity-100 transition-opacity">Read more <ArrowRight size={12} /></span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
