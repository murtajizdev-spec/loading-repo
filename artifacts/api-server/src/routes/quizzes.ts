import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, quizzesTable } from "@workspace/db";
import {
  ListQuizzesQueryParams,
  CreateQuizBody,
  UpdateQuizParams,
  UpdateQuizBody,
  DeleteQuizParams,
  SubmitQuizBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function parseOptions(raw: string): string[] {
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function serializeOptions(opts: string[]): string {
  return JSON.stringify(opts);
}

router.get("/quizzes", async (req, res): Promise<void> => {
  const parsed = ListQuizzesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const rows = await db.select().from(quizzesTable).where(eq(quizzesTable.lessonId, parsed.data.lessonId));
  res.json(rows.map((r) => ({ ...r, options: parseOptions(r.options) })));
});

router.post("/quizzes", async (req, res): Promise<void> => {
  const parsed = CreateQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { options, ...rest } = parsed.data;
  const [quiz] = await db.insert(quizzesTable).values({ ...rest, options: serializeOptions(options) }).returning();
  res.status(201).json({ ...quiz, options: parseOptions(quiz.options) });
});

router.patch("/quizzes/:id", async (req, res): Promise<void> => {
  const params = UpdateQuizParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { options, ...rest } = parsed.data;
  const updateData = options !== undefined ? { ...rest, options: serializeOptions(options) } : rest;
  const [quiz] = await db
    .update(quizzesTable)
    .set(updateData)
    .where(eq(quizzesTable.id, params.data.id))
    .returning();
  if (!quiz) {
    res.status(404).json({ error: "Quiz not found" });
    return;
  }
  res.json({ ...quiz, options: parseOptions(quiz.options) });
});

router.delete("/quizzes/:id", async (req, res): Promise<void> => {
  const params = DeleteQuizParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(quizzesTable).where(eq(quizzesTable.id, params.data.id));
  res.sendStatus(204);
});

router.post("/quizzes/submit", async (req, res): Promise<void> => {
  const parsed = SubmitQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { lessonId, answers } = parsed.data;
  const quizzes = await db.select().from(quizzesTable).where(eq(quizzesTable.lessonId, lessonId));

  const results = answers.map((ans) => {
    const quiz = quizzes.find((q) => q.id === ans.quizId);
    if (!quiz) return { quizId: ans.quizId, correct: false, correctAnswer: "", explanation: null };
    const correct = quiz.correctAnswer.trim().toLowerCase() === ans.answer.trim().toLowerCase();
    return { quizId: ans.quizId, correct, correctAnswer: quiz.correctAnswer, explanation: quiz.explanation };
  });

  const score = results.filter((r) => r.correct).length;
  const total = results.length;
  const passed = total > 0 && score / total >= 0.7;

  res.json({ score, total, passed, results });
});

export default router;
