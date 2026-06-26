import { Router, type IRouter } from "express";
import jwt from "jsonwebtoken";
import { PortfolioContent } from "../models/PortfolioContent.js";
import { BlogPost } from "../models/BlogPost.js";
import { portfolioAuth } from "../middlewares/portfolioAuth.js";
import { isMongoConnected } from "../lib/mongodb.js";
import { db, contactMessagesTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";

const router: IRouter = Router();

const DEFAULT_CONTENT: Record<string, unknown> = {
  siteConfig: {
    name: "Alex Vance",
    title: "Senior Full-Stack Engineer",
    roles: ["Full-Stack Engineer", "Creative Developer", "Tech Lead"],
    tagline: "Building immersive digital experiences at the intersection of design and engineering.",
    email: "hello@alexvance.dev",
  },
  about: {
    bio: "I'm a senior software engineer specializing in building high-performance, visually rich web applications. With a background in both systems architecture and creative development, I bridge the gap between robust backend infrastructure and immersive frontend experiences.",
    stats: { years: 8, projects: 124, clients: 45 },
  },
  skills: [
    { category: "Frontend", items: ["React", "Next.js", "TypeScript", "Three.js", "GSAP", "Tailwind CSS", "Framer Motion"] },
    { category: "Backend", items: ["Node.js", "Express", "Python", "Go", "PostgreSQL", "MongoDB", "Redis", "GraphQL"] },
    { category: "Cloud & DevOps", items: ["AWS", "Docker", "Kubernetes", "CI/CD", "Vercel", "Terraform"] },
    { category: "Creative & AI", items: ["WebGL", "Shaders", "OpenAI API", "LangChain", "Figma", "Blender"] },
  ],
  projects: [
    { id: "1", title: "Quantum Dashboard", description: "A high-performance real-time analytics dashboard processing millions of events per second with WebGL visualizations.", tech: ["React", "Three.js", "Go", "WebSocket"], github: "https://github.com", live: "https://example.com" },
    { id: "2", title: "Nebula AI Platform", description: "An enterprise AI orchestration platform allowing seamless integration of multiple LLMs with visual node-based workflows.", tech: ["Next.js", "Python", "OpenAI", "PostgreSQL"], github: "https://github.com", live: "https://example.com" },
    { id: "3", title: "Aura Design System", description: "A comprehensive, accessible, and deeply customizable React component library used by over 50 internal applications.", tech: ["TypeScript", "React", "Framer Motion", "Storybook"], github: "https://github.com", live: "https://example.com" },
    { id: "4", title: "Nova Finance", description: "Decentralized finance protocol interface featuring complex data tables, real-time charts, and secure wallet integration.", tech: ["React", "Ethers.js", "TailwindCSS", "Node.js"], github: "https://github.com", live: "https://example.com" },
  ],
  socials: {
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    twitter: "https://twitter.com",
    email: "hello@alexvance.dev",
  },
  experience: [
    {
      id: "e1",
      company: "Starlight Labs",
      role: "Staff Software Engineer",
      period: "2021 — Present",
      description: "Leading the core platform team in building next-generation creative tools. Architected the shift to a micro-frontend architecture.",
      achievements: ["Reduced initial load time by 60% via strategic code splitting", "Mentored a team of 8 engineers across 3 time zones", "Introduced WebGL capabilities for real-time video processing"],
    },
    {
      id: "e2",
      company: "Nexus Enterprise",
      role: "Senior Frontend Developer",
      period: "2018 — 2021",
      description: "Spearheaded the development of their flagship analytics dashboard used by Fortune 500 companies.",
      achievements: ["Built a custom WebGL charting library handling 1M+ data points", "Established company-wide accessibility standards (WCAG 2.1 AA)", "Migrated legacy monolithic frontend to React/TypeScript"],
    },
    {
      id: "e3",
      company: "Creative Logic",
      role: "Full-Stack Developer",
      period: "2015 — 2018",
      description: "Developed bespoke web applications and interactive campaigns for international brands.",
      achievements: ["Delivered 30+ production applications on tight deadlines", "Won 2 Awwwards for interactive campaign websites", "Implemented automated CI/CD pipelines reducing deployment time"],
    },
  ],
  services: [
    { id: "s1", title: "Frontend Engineering", description: "Building pixel-perfect, highly performant web interfaces with React, Next.js, and modern CSS architectures.", icon: "Code2" },
    { id: "s2", title: "Backend Architecture", description: "Designing scalable, secure, and robust APIs and microservices using Node.js, Go, and Python.", icon: "Server" },
    { id: "s3", title: "Creative Development", description: "Crafting immersive 3D experiences, advanced animations, and interactive data visualizations.", icon: "Wand2" },
    { id: "s4", title: "AI Integration", description: "Implementing LLMs, RAG pipelines, and intelligent features into production applications.", icon: "BrainCircuit" },
    { id: "s5", title: "Technical Leadership", description: "Guiding teams, establishing engineering standards, and architecting complex systems from ground up.", icon: "Users" },
  ],
};

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function ensureSeeded(): Promise<void> {
  if (!isMongoConnected()) return;
  const count = await PortfolioContent.countDocuments();
  if (count > 0) return;
  await Promise.all(
    Object.entries(DEFAULT_CONTENT).map(([section, data]) =>
      PortfolioContent.create({ section, data }),
    ),
  );
}

// ─── Auth ────────────────────────────────────────────────────────────────────

router.post("/portfolio-admin/login", async (req, res): Promise<void> => {
  const { password } = (req.body ?? {}) as { password?: string };
  const adminPassword = process.env["PORTFOLIO_ADMIN_PASSWORD"];
  if (!adminPassword) { res.status(500).json({ error: "Admin password not configured on server" }); return; }
  if (!password || password !== adminPassword) { res.status(401).json({ error: "Invalid password" }); return; }
  const secret = process.env["JWT_SECRET"] ?? "portfolio-dev-secret-change-in-prod";
  const token = jwt.sign({ role: "portfolio-admin" }, secret, { expiresIn: "7d" });
  res.json({ token });
});

// ─── Stats ───────────────────────────────────────────────────────────────────

router.get("/portfolio-admin/stats", portfolioAuth, async (_req, res): Promise<void> => {
  const [totalRow] = await db.select({ count: sql<number>`count(*)::int` }).from(contactMessagesTable);
  const [unreadRow] = await db.select({ count: sql<number>`count(*)::int` }).from(contactMessagesTable).where(eq(contactMessagesTable.read, false));
  let blogCount = 0;
  if (isMongoConnected()) blogCount = await BlogPost.countDocuments();
  res.json({
    totalMessages: totalRow?.count ?? 0,
    unreadMessages: unreadRow?.count ?? 0,
    mongoConnected: isMongoConnected(),
    blogPosts: blogCount,
  });
});

// ─── Portfolio Content ────────────────────────────────────────────────────────

router.get("/portfolio-admin/content", portfolioAuth, async (_req, res): Promise<void> => {
  if (!isMongoConnected()) { res.status(503).json({ error: "MongoDB not connected." }); return; }
  await ensureSeeded();
  const docs = await PortfolioContent.find({}).lean();
  const content: Record<string, unknown> = {};
  for (const doc of docs) content[doc.section as string] = doc.data;
  res.json(content);
});

router.put("/portfolio-admin/content/:section", portfolioAuth, async (req, res): Promise<void> => {
  if (!isMongoConnected()) { res.status(503).json({ error: "MongoDB not connected." }); return; }
  const { section } = req.params;
  const data = req.body as unknown;
  await PortfolioContent.findOneAndUpdate({ section }, { section, data }, { upsert: true, new: true });
  res.json({ ok: true, section });
});

// ─── Blog ─────────────────────────────────────────────────────────────────────

router.get("/portfolio-admin/blog", portfolioAuth, async (_req, res): Promise<void> => {
  if (!isMongoConnected()) { res.status(503).json({ error: "MongoDB not connected." }); return; }
  const posts = await BlogPost.find({}).sort({ publishedAt: -1 }).lean();
  res.json(posts);
});

router.post("/portfolio-admin/blog", portfolioAuth, async (req, res): Promise<void> => {
  if (!isMongoConnected()) { res.status(503).json({ error: "MongoDB not connected." }); return; }
  const body = req.body as { title?: string; excerpt?: string; content?: string; tags?: string[]; coverImage?: string; draft?: boolean; publishedAt?: string };
  if (!body.title) { res.status(400).json({ error: "title required" }); return; }
  const baseSlug = slugify(body.title);
  let slug = baseSlug;
  let n = 1;
  while (await BlogPost.exists({ slug })) { slug = `${baseSlug}-${n++}`; }
  const post = await BlogPost.create({
    title: body.title,
    slug,
    excerpt: body.excerpt ?? "",
    content: body.content ?? "",
    tags: body.tags ?? [],
    coverImage: body.coverImage ?? "",
    draft: body.draft ?? false,
    publishedAt: body.publishedAt ? new Date(body.publishedAt) : new Date(),
  });
  res.status(201).json(post);
});

router.put("/portfolio-admin/blog/:id", portfolioAuth, async (req, res): Promise<void> => {
  if (!isMongoConnected()) { res.status(503).json({ error: "MongoDB not connected." }); return; }
  const body = req.body as Record<string, unknown>;
  const post = await BlogPost.findByIdAndUpdate(req.params["id"], { $set: body }, { new: true });
  if (!post) { res.status(404).json({ error: "Not found" }); return; }
  res.json(post);
});

router.delete("/portfolio-admin/blog/:id", portfolioAuth, async (req, res): Promise<void> => {
  if (!isMongoConnected()) { res.status(503).json({ error: "MongoDB not connected." }); return; }
  await BlogPost.findByIdAndDelete(req.params["id"]);
  res.json({ ok: true });
});

// ─── Messages ─────────────────────────────────────────────────────────────────

router.get("/portfolio-admin/messages", portfolioAuth, async (_req, res): Promise<void> => {
  const messages = await db.select().from(contactMessagesTable).orderBy(desc(contactMessagesTable.receivedAt));
  res.json(messages);
});

router.patch("/portfolio-admin/messages/:id/read", portfolioAuth, async (req, res): Promise<void> => {
  const id = parseInt(req.params["id"] ?? "");
  const { read } = (req.body ?? {}) as { read?: boolean };
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.update(contactMessagesTable).set({ read: read !== false }).where(eq(contactMessagesTable.id, id));
  res.json({ ok: true });
});

router.delete("/portfolio-admin/messages/:id", portfolioAuth, async (req, res): Promise<void> => {
  const id = parseInt(req.params["id"] ?? "");
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(contactMessagesTable).where(eq(contactMessagesTable.id, id));
  res.json({ ok: true });
});

// ─── Public endpoints ─────────────────────────────────────────────────────────

router.get("/portfolio/content", async (_req, res): Promise<void> => {
  if (!isMongoConnected()) { res.json(DEFAULT_CONTENT); return; }
  await ensureSeeded();
  const docs = await PortfolioContent.find({}).lean();
  const content: Record<string, unknown> = {};
  for (const doc of docs) content[doc.section as string] = doc.data;
  res.json(content);
});

router.get("/portfolio/blog", async (_req, res): Promise<void> => {
  if (!isMongoConnected()) { res.json([]); return; }
  const posts = await BlogPost.find({ draft: false }).sort({ publishedAt: -1 }).select("-content").lean();
  res.json(posts);
});

router.get("/portfolio/blog/:slug", async (req, res): Promise<void> => {
  if (!isMongoConnected()) { res.status(503).json({ error: "Unavailable" }); return; }
  const post = await BlogPost.findOne({ slug: req.params["slug"], draft: false }).lean();
  if (!post) { res.status(404).json({ error: "Not found" }); return; }
  res.json(post);
});

export default router;
