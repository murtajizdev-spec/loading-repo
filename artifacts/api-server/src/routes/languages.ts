import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, languagesTable, coursesTable } from "@workspace/db";
import {
  CreateLanguageBody,
  GetLanguageParams,
  UpdateLanguageParams,
  UpdateLanguageBody,
  DeleteLanguageParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/languages", async (req, res): Promise<void> => {
  const rows = await db
    .select({
      id: languagesTable.id,
      name: languagesTable.name,
      slug: languagesTable.slug,
      description: languagesTable.description,
      color: languagesTable.color,
      icon: languagesTable.icon,
      createdAt: languagesTable.createdAt,
      courseCount: sql<number>`count(${coursesTable.id})::int`,
    })
    .from(languagesTable)
    .leftJoin(coursesTable, eq(coursesTable.languageId, languagesTable.id))
    .groupBy(languagesTable.id)
    .orderBy(languagesTable.name);
  res.json(rows);
});

router.post("/languages", async (req, res): Promise<void> => {
  const parsed = CreateLanguageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [lang] = await db.insert(languagesTable).values(parsed.data).returning();
  res.status(201).json({ ...lang, courseCount: 0 });
});

router.get("/languages/:slug", async (req, res): Promise<void> => {
  const params = GetLanguageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db
    .select({
      id: languagesTable.id,
      name: languagesTable.name,
      slug: languagesTable.slug,
      description: languagesTable.description,
      color: languagesTable.color,
      icon: languagesTable.icon,
      createdAt: languagesTable.createdAt,
      courseCount: sql<number>`count(${coursesTable.id})::int`,
    })
    .from(languagesTable)
    .leftJoin(coursesTable, eq(coursesTable.languageId, languagesTable.id))
    .where(eq(languagesTable.slug, params.data.slug))
    .groupBy(languagesTable.id);
  if (!row) {
    res.status(404).json({ error: "Language not found" });
    return;
  }
  res.json(row);
});

router.patch("/languages/:slug", async (req, res): Promise<void> => {
  const params = UpdateLanguageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateLanguageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [lang] = await db
    .update(languagesTable)
    .set(parsed.data)
    .where(eq(languagesTable.slug, params.data.slug))
    .returning();
  if (!lang) {
    res.status(404).json({ error: "Language not found" });
    return;
  }
  res.json({ ...lang, courseCount: 0 });
});

router.delete("/languages/:slug", async (req, res): Promise<void> => {
  const params = DeleteLanguageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(languagesTable).where(eq(languagesTable.slug, params.data.slug));
  res.sendStatus(204);
});

export default router;
