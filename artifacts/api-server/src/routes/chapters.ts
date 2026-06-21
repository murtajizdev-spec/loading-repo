import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, chaptersTable, lessonsTable } from "@workspace/db";
import {
  ListChaptersQueryParams,
  CreateChapterBody,
  UpdateChapterParams,
  UpdateChapterBody,
  DeleteChapterParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/chapters", async (req, res): Promise<void> => {
  const parsed = ListChaptersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const rows = await db
    .select({
      id: chaptersTable.id,
      title: chaptersTable.title,
      courseId: chaptersTable.courseId,
      order: chaptersTable.order,
      lessonCount: sql<number>`count(${lessonsTable.id})::int`,
    })
    .from(chaptersTable)
    .leftJoin(lessonsTable, eq(lessonsTable.chapterId, chaptersTable.id))
    .where(eq(chaptersTable.courseId, parsed.data.courseId))
    .groupBy(chaptersTable.id)
    .orderBy(chaptersTable.order);
  res.json(rows);
});

router.post("/chapters", async (req, res): Promise<void> => {
  const parsed = CreateChapterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [chapter] = await db.insert(chaptersTable).values(parsed.data).returning();
  res.status(201).json({ ...chapter, lessonCount: 0 });
});

router.patch("/chapters/:id", async (req, res): Promise<void> => {
  const params = UpdateChapterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateChapterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [chapter] = await db
    .update(chaptersTable)
    .set(parsed.data)
    .where(eq(chaptersTable.id, params.data.id))
    .returning();
  if (!chapter) {
    res.status(404).json({ error: "Chapter not found" });
    return;
  }
  res.json({ ...chapter, lessonCount: 0 });
});

router.delete("/chapters/:id", async (req, res): Promise<void> => {
  const params = DeleteChapterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(chaptersTable).where(eq(chaptersTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
