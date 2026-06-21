import { useState } from "react";
import {
  useListCourses,
  useListChapters,
  useListLessons,
  useListQuizzes,
  useCreateQuiz,
  useUpdateQuiz,
  useDeleteQuiz,
  getListQuizzesQueryKey,
} from "@workspace/api-client-react";
import type { Quiz, QuizInput } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, Edit, Plus, ChevronRight, HelpCircle, X } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

const QUIZ_TYPES = ["mcq", "true_false", "fill_blank"] as const;
type QuizTypeKey = typeof QUIZ_TYPES[number];

const TYPE_LABELS: Record<QuizTypeKey, string> = {
  mcq: "Multiple Choice",
  true_false: "True / False",
  fill_blank: "Fill in the Blank",
};

const defaultOptions = (type: QuizTypeKey): string[] => {
  if (type === "true_false") return ["True", "False"];
  if (type === "mcq") return ["", "", "", ""];
  return [];
};

const emptyForm = (): Omit<QuizInput, "lessonId"> => ({
  question: "",
  type: "mcq",
  options: defaultOptions("mcq"),
  correctAnswer: "",
  explanation: "",
});

export default function AdminQuizzes() {
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [form, setForm] = useState(emptyForm());

  const queryClient = useQueryClient();
  const { data: courses, isLoading: loadingCourses } = useListCourses();
  const { data: chapters, isLoading: loadingChapters } = useListChapters(
    { courseId: selectedCourseId! },
    { query: { enabled: !!selectedCourseId } }
  );
  const { data: lessons, isLoading: loadingLessons } = useListLessons(
    { chapterId: selectedChapterId! },
    { query: { enabled: !!selectedChapterId } }
  );
  const { data: quizzes, isLoading: loadingQuizzes } = useListQuizzes(
    { lessonId: selectedLessonId! },
    { query: { enabled: !!selectedLessonId } }
  );

  const createQuiz = useCreateQuiz();
  const updateQuiz = useUpdateQuiz();
  const deleteQuiz = useDeleteQuiz();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListQuizzesQueryKey() });

  const openCreate = () => {
    setEditingQuiz(null);
    setForm(emptyForm());
    setDialogOpen(true);
  };

  const openEdit = (quiz: Quiz) => {
    setEditingQuiz(quiz);
    setForm({
      question: quiz.question,
      type: quiz.type,
      options: quiz.options,
      correctAnswer: quiz.correctAnswer,
      explanation: quiz.explanation ?? "",
    });
    setDialogOpen(true);
  };

  const handleTypeChange = (type: QuizTypeKey) => {
    setForm((f) => ({
      ...f,
      type,
      options: defaultOptions(type),
      correctAnswer: "",
    }));
  };

  const handleSave = () => {
    if (!selectedLessonId) return;
    const payload = { ...form, explanation: form.explanation || undefined };
    if (editingQuiz) {
      updateQuiz.mutate(
        { id: editingQuiz.id, data: payload },
        {
          onSuccess: () => { toast.success("Quiz updated"); invalidate(); setDialogOpen(false); },
          onError: () => toast.error("Failed to update quiz"),
        }
      );
    } else {
      createQuiz.mutate(
        { data: { ...payload, lessonId: selectedLessonId } },
        {
          onSuccess: () => { toast.success("Quiz created"); invalidate(); setDialogOpen(false); },
          onError: () => toast.error("Failed to create quiz"),
        }
      );
    }
  };

  const handleDelete = (quiz: Quiz) => {
    if (!confirm("Delete this quiz question?")) return;
    deleteQuiz.mutate(
      { id: quiz.id },
      {
        onSuccess: () => { toast.success("Quiz deleted"); invalidate(); },
        onError: () => toast.error("Failed to delete quiz"),
      }
    );
  };

  const setOption = (idx: number, value: string) => {
    setForm((f) => {
      const options = [...f.options];
      options[idx] = value;
      return { ...f, options };
    });
  };

  const addOption = () => setForm((f) => ({ ...f, options: [...f.options, ""] }));
  const removeOption = (idx: number) =>
    setForm((f) => ({ ...f, options: f.options.filter((_, i) => i !== idx) }));

  const quizType = form.type as QuizTypeKey;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quizzes</h1>
          <p className="text-muted-foreground mt-1">Manage quiz questions per lesson.</p>
        </div>
        <Button onClick={openCreate} disabled={!selectedLessonId}>
          <Plus className="w-4 h-4 mr-2" />
          Add Question
        </Button>
      </div>

      {/* Hierarchy selectors */}
      <div className="flex flex-wrap items-center gap-3 p-4 border rounded-xl bg-muted/30">
        <HelpCircle className="w-4 h-4 text-muted-foreground" />

        {loadingCourses ? (
          <Skeleton className="h-9 w-44" />
        ) : (
          <Select
            value={selectedCourseId?.toString() ?? ""}
            onValueChange={(v) => {
              setSelectedCourseId(Number(v));
              setSelectedChapterId(null);
              setSelectedLessonId(null);
            }}
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Course" />
            </SelectTrigger>
            <SelectContent>
              {courses?.map((c) => (
                <SelectItem key={c.id} value={c.id.toString()}>{c.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {selectedCourseId && (
          <>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
            {loadingChapters ? (
              <Skeleton className="h-9 w-44" />
            ) : (
              <Select
                value={selectedChapterId?.toString() ?? ""}
                onValueChange={(v) => { setSelectedChapterId(Number(v)); setSelectedLessonId(null); }}
              >
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="Chapter" />
                </SelectTrigger>
                <SelectContent>
                  {chapters?.map((ch) => (
                    <SelectItem key={ch.id} value={ch.id.toString()}>{ch.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </>
        )}

        {selectedChapterId && (
          <>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
            {loadingLessons ? (
              <Skeleton className="h-9 w-44" />
            ) : (
              <Select
                value={selectedLessonId?.toString() ?? ""}
                onValueChange={(v) => setSelectedLessonId(Number(v))}
              >
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="Lesson" />
                </SelectTrigger>
                <SelectContent>
                  {lessons?.map((l) => (
                    <SelectItem key={l.id} value={l.id.toString()}>{l.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </>
        )}

        {selectedLessonId && (
          <Badge variant="secondary" className="ml-auto">
            {quizzes?.length ?? 0} question{quizzes?.length !== 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      {/* Quizzes table */}
      {!selectedLessonId ? (
        <div className="border rounded-xl p-12 text-center text-muted-foreground bg-muted/10">
          Select a course, chapter, and lesson above to manage quiz questions.
        </div>
      ) : (
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Question</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Correct Answer</TableHead>
                <TableHead>Options</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingQuizzes ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={5}><Skeleton className="h-8 w-full" /></TableCell>
                  </TableRow>
                ))
              ) : quizzes?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    No questions yet. Click "Add Question" to create one.
                  </TableCell>
                </TableRow>
              ) : quizzes?.map((quiz) => (
                <TableRow key={quiz.id}>
                  <TableCell className="max-w-xs">
                    <p className="font-medium line-clamp-2">{quiz.question}</p>
                    {quiz.explanation && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{quiz.explanation}</p>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{TYPE_LABELS[quiz.type as QuizTypeKey] ?? quiz.type}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm text-green-600 dark:text-green-400">
                    {quiz.correctAnswer}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {quiz.options.length > 0 ? quiz.options.join(" · ") : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(quiz)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(quiz)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingQuiz ? "Edit Question" : "Add Question"}</DialogTitle>
            <DialogDescription>Fill in the fields below to {editingQuiz ? "update this" : "create a new"} quiz question.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-5 py-2">
            <div className="space-y-2">
              <Label>Question *</Label>
              <Textarea
                value={form.question}
                onChange={(e) => setForm((f) => ({ ...f, question: e.target.value }))}
                rows={3}
                placeholder="What does the print() function do in Python?"
              />
            </div>

            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={quizType} onValueChange={(v) => handleTypeChange(v as QuizTypeKey)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {QUIZ_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{TYPE_LABELS[t]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Options */}
            {quizType !== "fill_blank" && (
              <div className="space-y-2">
                <Label>Options</Label>
                <div className="space-y-2">
                  {form.options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        value={opt}
                        onChange={(e) => setOption(idx, e.target.value)}
                        placeholder={`Option ${idx + 1}`}
                        readOnly={quizType === "true_false"}
                      />
                      {quizType === "mcq" && form.options.length > 2 && (
                        <Button variant="ghost" size="icon" onClick={() => removeOption(idx)}>
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  {quizType === "mcq" && (
                    <Button variant="outline" size="sm" onClick={addOption}>
                      <Plus className="w-3 h-3 mr-1" /> Add Option
                    </Button>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>Correct Answer *</Label>
              {quizType === "mcq" && form.options.filter(Boolean).length > 0 ? (
                <Select
                  value={form.correctAnswer}
                  onValueChange={(v) => setForm((f) => ({ ...f, correctAnswer: v }))}
                >
                  <SelectTrigger><SelectValue placeholder="Select correct option" /></SelectTrigger>
                  <SelectContent>
                    {form.options.filter(Boolean).map((opt) => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : quizType === "true_false" ? (
                <Select
                  value={form.correctAnswer}
                  onValueChange={(v) => setForm((f) => ({ ...f, correctAnswer: v }))}
                >
                  <SelectTrigger><SelectValue placeholder="True or False?" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="True">True</SelectItem>
                    <SelectItem value="False">False</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  value={form.correctAnswer}
                  onChange={(e) => setForm((f) => ({ ...f, correctAnswer: e.target.value }))}
                  placeholder="Expected answer text"
                />
              )}
            </div>

            <div className="space-y-2">
              <Label>Explanation <span className="text-muted-foreground">(optional)</span></Label>
              <Textarea
                value={form.explanation}
                onChange={(e) => setForm((f) => ({ ...f, explanation: e.target.value }))}
                rows={2}
                placeholder="Shown after the learner answers..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleSave}
              disabled={
                !form.question ||
                !form.correctAnswer ||
                createQuiz.isPending ||
                updateQuiz.isPending
              }
            >
              {createQuiz.isPending || updateQuiz.isPending
                ? "Saving..."
                : editingQuiz
                ? "Save Changes"
                : "Create Question"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
