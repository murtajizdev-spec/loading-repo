import { Router, type IRouter } from "express";
import jwt from "jsonwebtoken";
import { PortfolioContent } from "../models/PortfolioContent.js";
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
};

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

router.post("/portfolio-admin/login", async (req, res): Promise<void> => {
  const { password } = (req.body ?? {}) as { password?: string };
  const adminPassword = process.env["PORTFOLIO_ADMIN_PASSWORD"];
  if (!adminPassword) {
    res.status(500).json({ error: "Admin password not configured on server" });
    return;
  }
  if (!password || password !== adminPassword) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }
  const secret = process.env["JWT_SECRET"] ?? "portfolio-dev-secret-change-in-prod";
  const token = jwt.sign({ role: "portfolio-admin" }, secret, { expiresIn: "7d" });
  res.json({ token });
});

router.get("/portfolio-admin/stats", portfolioAuth, async (_req, res): Promise<void> => {
  const [totalRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contactMessagesTable);
  const [unreadRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contactMessagesTable)
    .where(eq(contactMessagesTable.read, false));
  res.json({
    totalMessages: totalRow?.count ?? 0,
    unreadMessages: unreadRow?.count ?? 0,
    mongoConnected: isMongoConnected(),
  });
});

router.get("/portfolio-admin/content", portfolioAuth, async (_req, res): Promise<void> => {
  if (!isMongoConnected()) {
    res.status(503).json({ error: "MongoDB not connected. Set MONGODB_URI to enable CMS." });
    return;
  }
  await ensureSeeded();
  const docs = await PortfolioContent.find({}).lean();
  const content: Record<string, unknown> = {};
  for (const doc of docs) content[doc.section as string] = doc.data;
  res.json(content);
});

router.put("/portfolio-admin/content/:section", portfolioAuth, async (req, res): Promise<void> => {
  if (!isMongoConnected()) {
    res.status(503).json({ error: "MongoDB not connected. Set MONGODB_URI to enable CMS." });
    return;
  }
  const { section } = req.params;
  const data = req.body as unknown;
  await PortfolioContent.findOneAndUpdate(
    { section },
    { section, data },
    { upsert: true, new: true },
  );
  res.json({ ok: true, section });
});

router.get("/portfolio-admin/messages", portfolioAuth, async (_req, res): Promise<void> => {
  const messages = await db
    .select()
    .from(contactMessagesTable)
    .orderBy(desc(contactMessagesTable.receivedAt));
  res.json(messages);
});

router.patch("/portfolio-admin/messages/:id/read", portfolioAuth, async (req, res): Promise<void> => {
  const id = parseInt(req.params["id"] ?? "");
  const { read } = (req.body ?? {}) as { read?: boolean };
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  await db
    .update(contactMessagesTable)
    .set({ read: read !== false })
    .where(eq(contactMessagesTable.id, id));
  res.json({ ok: true });
});

router.delete("/portfolio-admin/messages/:id", portfolioAuth, async (req, res): Promise<void> => {
  const id = parseInt(req.params["id"] ?? "");
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(contactMessagesTable).where(eq(contactMessagesTable.id, id));
  res.json({ ok: true });
});

router.get("/portfolio/content", async (_req, res): Promise<void> => {
  if (!isMongoConnected()) {
    res.json(DEFAULT_CONTENT);
    return;
  }
  await ensureSeeded();
  const docs = await PortfolioContent.find({}).lean();
  const content: Record<string, unknown> = {};
  for (const doc of docs) content[doc.section as string] = doc.data;
  res.json(content);
});

export default router;
