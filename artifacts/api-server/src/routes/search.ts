import { Router, type IRouter } from "express";
import { ilike, eq, sql, or } from "drizzle-orm";
import { db, coursesTable, languagesTable, lessonsTable, chaptersTable } from "@workspace/db";
import { SearchQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/search", async (req, res): Promise<void> => {
  const parsed = SearchQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { q } = parsed.data;
  const pattern = `%${q}%`;

  const courses = await db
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
      lessonCount: sql<number>`count(distinct ${lessonsTable.id})::int`,
      duration: coursesTable.duration,
      featured: coursesTable.featured,
      createdAt: coursesTable.createdAt,
    })
    .from(coursesTable)
    .leftJoin(languagesTable, eq(languagesTable.id, coursesTable.languageId))
    .leftJoin(chaptersTable, eq(chaptersTable.courseId, coursesTable.id))
    .leftJoin(lessonsTable, eq(lessonsTable.chapterId, chaptersTable.id))
    .where(or(ilike(coursesTable.title, pattern), ilike(coursesTable.description, pattern)))
    .groupBy(coursesTable.id, languagesTable.id)
    .limit(20);

  const lessons = await db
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
    .where(ilike(lessonsTable.title, pattern))
    .limit(20);

  res.json({ courses, lessons, total: courses.length + lessons.length });
});

export default router;
