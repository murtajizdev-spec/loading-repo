import { Router, type IRouter } from "express";
import { sql, eq } from "drizzle-orm";
import { db, languagesTable, coursesTable, chaptersTable, lessonsTable, quizzesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/admin/stats", async (_req, res): Promise<void> => {
  const [[languageCount], [courseCount], [lessonCount], [chapterCount], [quizCount], [featuredCourseCount]] =
    await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(languagesTable),
      db.select({ count: sql<number>`count(*)::int` }).from(coursesTable),
      db.select({ count: sql<number>`count(*)::int` }).from(lessonsTable),
      db.select({ count: sql<number>`count(*)::int` }).from(chaptersTable),
      db.select({ count: sql<number>`count(*)::int` }).from(quizzesTable),
      db.select({ count: sql<number>`count(*)::int` }).from(coursesTable).where(eq(coursesTable.featured, true)),
    ]);

  res.json({
    languageCount: languageCount.count,
    courseCount: courseCount.count,
    lessonCount: lessonCount.count,
    chapterCount: chapterCount.count,
    quizCount: quizCount.count,
    featuredCourseCount: featuredCourseCount.count,
  });
});

router.get("/admin/recent-activity", async (_req, res): Promise<void> => {
  const courses = await db
    .select({ type: sql<string>`'course'`, title: coursesTable.title, createdAt: coursesTable.createdAt })
    .from(coursesTable)
    .orderBy(coursesTable.createdAt)
    .limit(5);

  const lessons = await db
    .select({ type: sql<string>`'lesson'`, title: lessonsTable.title, createdAt: lessonsTable.createdAt })
    .from(lessonsTable)
    .orderBy(lessonsTable.createdAt)
    .limit(5);

  const activity = [...courses, ...lessons]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10)
    .map((item) => ({ ...item, createdAt: item.createdAt.toISOString() }));

  res.json(activity);
});

router.get("/admin/courses-by-language", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      languageName: languagesTable.name,
      languageSlug: languagesTable.slug,
      color: languagesTable.color,
      courseCount: sql<number>`count(${coursesTable.id})::int`,
    })
    .from(languagesTable)
    .leftJoin(coursesTable, eq(coursesTable.languageId, languagesTable.id))
    .groupBy(languagesTable.id)
    .orderBy(sql`count(${coursesTable.id}) desc`);

  res.json(rows);
});

export default router;
