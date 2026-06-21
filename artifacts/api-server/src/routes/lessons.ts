import { Router, type IRouter } from "express";
import { eq, sql, asc } from "drizzle-orm";
import { db, lessonsTable, chaptersTable, coursesTable, languagesTable, quizzesTable } from "@workspace/db";
import {
  ListLessonsQueryParams,
  CreateLessonBody,
  GetLessonParams,
  UpdateLessonParams,
  UpdateLessonBody,
  DeleteLessonParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/lessons", async (req, res): Promise<void> => {
  const parsed = ListLessonsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const rows = await db
    .select({
      id: lessonsTable.id,
      title: lessonsTable.title,
      slug: lessonsTable.slug,
      chapterId: lessonsTable.chapterId,
      order: lessonsTable.order,
      type: lessonsTable.type,
      duration: lessonsTable.duration,
      createdAt: lessonsTable.createdAt,
    })
    .from(lessonsTable)
    .where(eq(lessonsTable.chapterId, parsed.data.chapterId))
    .orderBy(asc(lessonsTable.order));
  res.json(rows);
});

router.post("/lessons", async (req, res): Promise<void> => {
  const parsed = CreateLessonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [lesson] = await db.insert(lessonsTable).values(parsed.data).returning();
  res.status(201).json(lesson);
});

router.get("/lessons/:id", async (req, res): Promise<void> => {
  const params = GetLessonParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [lesson] = await db
    .select({
      id: lessonsTable.id,
      title: lessonsTable.title,
      slug: lessonsTable.slug,
      chapterId: lessonsTable.chapterId,
      courseId: chaptersTable.courseId,
      courseTitle: coursesTable.title,
      languageSlug: languagesTable.slug,
      order: lessonsTable.order,
      type: lessonsTable.type,
      duration: lessonsTable.duration,
      content: lessonsTable.content,
      codeExample: lessonsTable.codeExample,
      codeLanguage: lessonsTable.codeLanguage,
      notes: lessonsTable.notes,
      videoUrl: lessonsTable.videoUrl,
      createdAt: lessonsTable.createdAt,
    })
    .from(lessonsTable)
    .innerJoin(chaptersTable, eq(chaptersTable.id, lessonsTable.chapterId))
    .innerJoin(coursesTable, eq(coursesTable.id, chaptersTable.courseId))
    .leftJoin(languagesTable, eq(languagesTable.id, coursesTable.languageId))
    .where(eq(lessonsTable.id, params.data.id));

  if (!lesson) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }

  const siblingsInChapter = await db
    .select({ id: lessonsTable.id, title: lessonsTable.title, slug: lessonsTable.slug, order: lessonsTable.order })
    .from(lessonsTable)
    .where(eq(lessonsTable.chapterId, lesson.chapterId))
    .orderBy(asc(lessonsTable.order));

  const currentIdx = siblingsInChapter.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIdx > 0 ? siblingsInChapter[currentIdx - 1] : null;
  const nextLesson = currentIdx < siblingsInChapter.length - 1 ? siblingsInChapter[currentIdx + 1] : null;

  const [{ quizCount }] = await db
    .select({ quizCount: sql<number>`count(*)::int` })
    .from(quizzesTable)
    .where(eq(quizzesTable.lessonId, params.data.id));

  res.json({
    ...lesson,
    prevLesson: prevLesson ? { id: prevLesson.id, title: prevLesson.title, slug: prevLesson.slug } : null,
    nextLesson: nextLesson ? { id: nextLesson.id, title: nextLesson.title, slug: nextLesson.slug } : null,
    quizCount: quizCount ?? 0,
  });
});

router.patch("/lessons/:id", async (req, res): Promise<void> => {
  const params = UpdateLessonParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateLessonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [lesson] = await db
    .update(lessonsTable)
    .set(parsed.data)
    .where(eq(lessonsTable.id, params.data.id))
    .returning();
  if (!lesson) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }
  res.json(lesson);
});

router.delete("/lessons/:id", async (req, res): Promise<void> => {
  const params = DeleteLessonParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(lessonsTable).where(eq(lessonsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
