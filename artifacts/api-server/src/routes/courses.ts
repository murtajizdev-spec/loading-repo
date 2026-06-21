import { Router, type IRouter } from "express";
import { eq, sql, and, type SQL } from "drizzle-orm";
import { db, coursesTable, languagesTable, chaptersTable, lessonsTable } from "@workspace/db";
import {
  ListCoursesQueryParams,
  CreateCourseBody,
  GetCourseParams,
  UpdateCourseParams,
  UpdateCourseBody,
  DeleteCourseParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function courseRow() {
  return {
    id: coursesTable.id,
    title: coursesTable.title,
    slug: coursesTable.slug,
    description: coursesTable.description,
    thumbnail: coursesTable.thumbnail,
    languageId: coursesTable.languageId,
    languageName: languagesTable.name,
    languageSlug: languagesTable.slug,
    difficulty: coursesTable.difficulty,
    lessonCount: sql<number>`count(distinct ${lessonsTable.id})::int`,
    duration: coursesTable.duration,
    featured: coursesTable.featured,
    createdAt: coursesTable.createdAt,
  };
}

router.get("/courses", async (req, res): Promise<void> => {
  const parsed = ListCoursesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const conditions: SQL[] = [];
  if (parsed.data.languageId != null) conditions.push(eq(coursesTable.languageId, parsed.data.languageId));
  if (parsed.data.difficulty != null) conditions.push(eq(coursesTable.difficulty, parsed.data.difficulty));
  if (parsed.data.featured != null) conditions.push(eq(coursesTable.featured, parsed.data.featured));

  const rows = await db
    .select(courseRow())
    .from(coursesTable)
    .leftJoin(languagesTable, eq(languagesTable.id, coursesTable.languageId))
    .leftJoin(chaptersTable, eq(chaptersTable.courseId, coursesTable.id))
    .leftJoin(lessonsTable, eq(lessonsTable.chapterId, chaptersTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .groupBy(coursesTable.id, languagesTable.id)
    .orderBy(coursesTable.createdAt);
  res.json(rows);
});

router.post("/courses", async (req, res): Promise<void> => {
  const parsed = CreateCourseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [course] = await db.insert(coursesTable).values(parsed.data).returning();
  res.status(201).json({ ...course, lessonCount: 0, languageName: null, languageSlug: null });
});

router.get("/courses/:id", async (req, res): Promise<void> => {
  const params = GetCourseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [course] = await db
    .select({
      id: coursesTable.id,
      title: coursesTable.title,
      slug: coursesTable.slug,
      description: coursesTable.description,
      thumbnail: coursesTable.thumbnail,
      languageId: coursesTable.languageId,
      languageName: languagesTable.name,
      languageSlug: languagesTable.slug,
      difficulty: coursesTable.difficulty,
      duration: coursesTable.duration,
      featured: coursesTable.featured,
      createdAt: coursesTable.createdAt,
    })
    .from(coursesTable)
    .leftJoin(languagesTable, eq(languagesTable.id, coursesTable.languageId))
    .where(eq(coursesTable.id, params.data.id));

  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }

  const chapters = await db
    .select({ id: chaptersTable.id, title: chaptersTable.title, courseId: chaptersTable.courseId, order: chaptersTable.order })
    .from(chaptersTable)
    .where(eq(chaptersTable.courseId, params.data.id))
    .orderBy(chaptersTable.order);

  const allLessons = await db
    .select({
      id: lessonsTable.id,
      title: lessonsTable.title,
      slug: lessonsTable.slug,
      chapterId: lessonsTable.chapterId,
      order: lessonsTable.order,
      type: lessonsTable.type,
      duration: lessonsTable.duration,
    })
    .from(lessonsTable)
    .innerJoin(chaptersTable, eq(chaptersTable.id, lessonsTable.chapterId))
    .where(eq(chaptersTable.courseId, params.data.id))
    .orderBy(lessonsTable.order);

  const chaptersWithLessons = chapters.map((ch) => ({
    ...ch,
    lessons: allLessons.filter((l) => l.chapterId === ch.id),
  }));

  const lessonCount = allLessons.length;

  res.json({ ...course, lessonCount, chapters: chaptersWithLessons });
});

router.patch("/courses/:id", async (req, res): Promise<void> => {
  const params = UpdateCourseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateCourseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [course] = await db
    .update(coursesTable)
    .set(parsed.data)
    .where(eq(coursesTable.id, params.data.id))
    .returning();
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  res.json({ ...course, lessonCount: 0, languageName: null, languageSlug: null });
});

router.delete("/courses/:id", async (req, res): Promise<void> => {
  const params = DeleteCourseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(coursesTable).where(eq(coursesTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
