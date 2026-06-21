import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, progressTable, chaptersTable, lessonsTable } from "@workspace/db";
import { GetProgressQueryParams, MarkLessonCompleteBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/progress", async (req, res): Promise<void> => {
  const parsed = GetProgressQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { sessionId, courseId } = parsed.data;

  const completedRows = await db
    .select({ lessonId: progressTable.lessonId })
    .from(progressTable)
    .where(and(eq(progressTable.sessionId, sessionId), eq(progressTable.courseId, courseId)));

  const [{ totalLessons }] = await db
    .select({ totalLessons: sql<number>`count(${lessonsTable.id})::int` })
    .from(lessonsTable)
    .innerJoin(chaptersTable, eq(chaptersTable.id, lessonsTable.chapterId))
    .where(eq(chaptersTable.courseId, courseId));

  const completedLessons = completedRows.map((r) => r.lessonId);
  const lastRow = completedRows[completedRows.length - 1];

  res.json({
    sessionId,
    courseId,
    completedLessons,
    totalLessons: totalLessons ?? 0,
    percentage: totalLessons ? Math.round((completedLessons.length / totalLessons) * 100) : 0,
    lastLessonId: lastRow?.lessonId ?? null,
  });
});

router.post("/progress", async (req, res): Promise<void> => {
  const parsed = MarkLessonCompleteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { sessionId, courseId, lessonId } = parsed.data;

  const existing = await db
    .select()
    .from(progressTable)
    .where(and(eq(progressTable.sessionId, sessionId), eq(progressTable.courseId, courseId), eq(progressTable.lessonId, lessonId)));

  if (existing.length === 0) {
    await db.insert(progressTable).values({ sessionId, courseId, lessonId });
  }

  const completedRows = await db
    .select({ lessonId: progressTable.lessonId })
    .from(progressTable)
    .where(and(eq(progressTable.sessionId, sessionId), eq(progressTable.courseId, courseId)));

  const [{ totalLessons }] = await db
    .select({ totalLessons: sql<number>`count(${lessonsTable.id})::int` })
    .from(lessonsTable)
    .innerJoin(chaptersTable, eq(chaptersTable.id, lessonsTable.chapterId))
    .where(eq(chaptersTable.courseId, courseId));

  const completedLessons = completedRows.map((r) => r.lessonId);

  res.json({
    sessionId,
    courseId,
    completedLessons,
    totalLessons: totalLessons ?? 0,
    percentage: totalLessons ? Math.round((completedLessons.length / totalLessons) * 100) : 0,
    lastLessonId: lessonId,
  });
});

export default router;
