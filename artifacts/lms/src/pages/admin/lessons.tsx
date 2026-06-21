import { useState } from "react";
import {
  useListCourses,
  useListChapters,
  useListLessons,
  useCreateLesson,
  useUpdateLesson,
  useDeleteLesson,
  getListLessonsQueryKey,
} from "@workspace/api-client-react";
import type { Lesson, LessonInput } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, Edit, Plus, BookOpen, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

const LESSON_TYPES = ["text", "video", "interactive"] as const;

const emptyForm = (): Omit<LessonInput, "chapterId"> => ({
  title: "",
  slug: "",
  order: 1,
  type: "text",
  duration: "",
  content: "",
  codeExample: "",
  codeLanguage: "",
  notes: "",
  videoUrl: "",
});

export default function AdminLessons() {
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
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

  const createLesson = useCreateLesson();
  const updateLesson = useUpdateLesson();
  const deleteLesson = useDeleteLesson();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListLessonsQueryKey() });

  const openCreate = () => {
    setEditingLesson(null);
    setForm(emptyForm());
    setDialogOpen(true);
  };

  const openEdit = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setForm({
      title: lesson.title,
      slug: lesson.slug,
      order: lesson.order,
      type: lesson.type,
      duration: lesson.duration ?? "",
      content: "",
      codeExample: "",
      codeLanguage: "",
      notes: "",
      videoUrl: "",
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!selectedChapterId) return;
    if (editingLesson) {
      updateLesson.mutate(
        { id: editingLesson.id, data: { ...form, duration: form.duration || undefined } },
        {
          onSuccess: () => { toast.success("Lesson updated"); invalidate(); setDialogOpen(false); },
          onError: () => toast.error("Failed to update lesson"),
        }
      );
    } else {
      createLesson.mutate(
        { data: { ...form, chapterId: selectedChapterId, duration: form.duration || undefined } },
        {
          onSuccess: () => { toast.success("Lesson created"); invalidate(); setDialogOpen(false); },
          onError: () => toast.error("Failed to create lesson"),
        }
      );
    }
  };

  const handleDelete = (lesson: Lesson) => {
    if (!confirm(`Delete "${lesson.title}"?`)) return;
    deleteLesson.mutate(
      { id: lesson.id },
      {
        onSuccess: () => { toast.success("Lesson deleted"); invalidate(); },
        onError: () => toast.error("Failed to delete lesson"),
      }
    );
  };

  const field = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const selectedCourse = courses?.find((c) => c.id === selectedCourseId);
  const selectedChapter = chapters?.find((c) => c.id === selectedChapterId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Lessons</h1>
          <p className="text-muted-foreground mt-1">Browse by course and chapter, then manage lessons.</p>
        </div>
        <Button onClick={openCreate} disabled={!selectedChapterId}>
          <Plus className="w-4 h-4 mr-2" />
          Add Lesson
        </Button>
      </div>

      {/* Breadcrumb selectors */}
      <div className="flex flex-wrap items-center gap-3 p-4 border rounded-xl bg-muted/30">
        <BookOpen className="w-4 h-4 text-muted-foreground" />

        {loadingCourses ? (
          <Skeleton className="h-9 w-48" />
        ) : (
          <Select
            value={selectedCourseId?.toString() ?? ""}
            onValueChange={(v) => {
              setSelectedCourseId(Number(v));
              setSelectedChapterId(null);
            }}
          >
            <SelectTrigger className="w-52">
              <SelectValue placeholder="Select course" />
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
              <Skeleton className="h-9 w-48" />
            ) : (
              <Select
                value={selectedChapterId?.toString() ?? ""}
                onValueChange={(v) => setSelectedChapterId(Number(v))}
              >
                <SelectTrigger className="w-52">
                  <SelectValue placeholder="Select chapter" />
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
          <Badge variant="secondary" className="ml-auto">
            {lessons?.length ?? 0} lesson{lessons?.length !== 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      {/* Lessons table */}
      {!selectedChapterId ? (
        <div className="border rounded-xl p-12 text-center text-muted-foreground bg-muted/10">
          Select a course and chapter above to manage lessons.
        </div>
      ) : (
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingLessons ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={6}><Skeleton className="h-8 w-full" /></TableCell>
                  </TableRow>
                ))
              ) : lessons?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No lessons yet. Click "Add Lesson" to create one.
                  </TableCell>
                </TableRow>
              ) : lessons?.map((lesson) => (
                <TableRow key={lesson.id}>
                  <TableCell className="text-muted-foreground font-mono text-sm">{lesson.order}</TableCell>
                  <TableCell className="font-medium">{lesson.title}</TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground">{lesson.slug}</TableCell>
                  <TableCell>
                    <Badge variant={lesson.type === "video" ? "default" : lesson.type === "interactive" ? "secondary" : "outline"}>
                      {lesson.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{lesson.duration ?? "—"}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(lesson)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(lesson)}>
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingLesson ? "Edit Lesson" : "Add Lesson"}</DialogTitle>
            <DialogDescription>Fill in the fields below to {editingLesson ? "update this" : "create a new"} lesson.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="l-title">Title *</Label>
                <Input id="l-title" value={form.title} onChange={field("title")} placeholder="Introduction to Variables" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="l-slug">Slug *</Label>
                <Input id="l-slug" value={form.slug} onChange={field("slug")} placeholder="intro-to-variables" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {LESSON_TYPES.map((t) => (
                      <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="l-order">Order</Label>
                <Input id="l-order" type="number" min={1} value={form.order} onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="l-duration">Duration</Label>
                <Input id="l-duration" value={form.duration} onChange={field("duration")} placeholder="5 min" />
              </div>
            </div>

            {form.type === "video" && (
              <div className="space-y-2">
                <Label htmlFor="l-video">Video URL</Label>
                <Input id="l-video" value={form.videoUrl} onChange={field("videoUrl")} placeholder="https://youtube.com/..." />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="l-content">Content (Markdown) *</Label>
              <Textarea id="l-content" value={form.content} onChange={field("content")} rows={6} placeholder="## Lesson content&#10;&#10;Write your lesson here in Markdown..." />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="l-code">Code Example</Label>
                <Textarea id="l-code" value={form.codeExample} onChange={field("codeExample")} rows={4} className="font-mono text-sm" placeholder="print('Hello, World!')" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="l-lang">Code Language</Label>
                <Input id="l-lang" value={form.codeLanguage} onChange={field("codeLanguage")} placeholder="python" />
                <Label htmlFor="l-notes" className="pt-2 block">Notes</Label>
                <Textarea id="l-notes" value={form.notes} onChange={field("notes")} rows={2} placeholder="Additional notes for learners..." />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.title || !form.slug || !form.content || createLesson.isPending || updateLesson.isPending}>
              {createLesson.isPending || updateLesson.isPending ? "Saving..." : editingLesson ? "Save Changes" : "Create Lesson"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
