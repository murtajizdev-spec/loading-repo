import { useState } from "react";
import {
  useListCourses,
  useListLanguages,
  useCreateCourse,
  useUpdateCourse,
  useDeleteCourse,
  getListCoursesQueryKey,
} from "@workspace/api-client-react";
import type { Course } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Trash2, Edit, Plus } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

const DIFFICULTIES = ["beginner", "intermediate", "advanced"] as const;

const emptyForm = () => ({
  title: "",
  slug: "",
  description: "",
  thumbnail: "",
  languageId: 0,
  difficulty: "beginner" as string,
  duration: "",
  featured: false,
});

export default function AdminCourses() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [form, setForm] = useState(emptyForm());

  const queryClient = useQueryClient();
  const { data: courses, isLoading } = useListCourses();
  const { data: languages } = useListLanguages();
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListCoursesQueryKey() });

  const openCreate = () => {
    setEditingCourse(null);
    setForm(emptyForm());
    setDialogOpen(true);
  };

  const openEdit = (course: Course) => {
    setEditingCourse(course);
    setForm({
      title: course.title,
      slug: course.slug,
      description: course.description ?? "",
      thumbnail: course.thumbnail ?? "",
      languageId: course.languageId,
      difficulty: course.difficulty,
      duration: course.duration ?? "",
      featured: course.featured,
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    const payload = {
      ...form,
      description: form.description || undefined,
      thumbnail: form.thumbnail || undefined,
      duration: form.duration || undefined,
    };
    if (editingCourse) {
      updateCourse.mutate(
        { id: editingCourse.id, data: payload },
        {
          onSuccess: () => { toast.success("Course updated"); invalidate(); setDialogOpen(false); },
          onError: () => toast.error("Failed to update course"),
        }
      );
    } else {
      createCourse.mutate(
        { data: payload },
        {
          onSuccess: () => { toast.success("Course created"); invalidate(); setDialogOpen(false); },
          onError: () => toast.error("Failed to create course"),
        }
      );
    }
  };

  const handleDelete = (course: Course) => {
    if (!confirm(`Delete "${course.title}"? This will also remove its chapters and lessons.`)) return;
    deleteCourse.mutate(
      { id: course.id },
      {
        onSuccess: () => { toast.success("Course deleted"); invalidate(); },
        onError: () => toast.error("Failed to delete course"),
      }
    );
  };

  const field = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Courses</h1>
          <p className="text-muted-foreground mt-1">Manage course catalog.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Add Course
        </Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Language</TableHead>
              <TableHead>Difficulty</TableHead>
              <TableHead>Lessons</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}><Skeleton className="h-8 w-full" /></TableCell>
                </TableRow>
              ))
            ) : courses?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  No courses yet. Click "Add Course" to create one.
                </TableCell>
              </TableRow>
            ) : courses?.map((course) => (
              <TableRow key={course.id}>
                <TableCell className="font-medium">{course.title}</TableCell>
                <TableCell>{course.languageName ?? "—"}</TableCell>
                <TableCell>
                  <Badge variant={course.difficulty === "beginner" ? "secondary" : course.difficulty === "advanced" ? "destructive" : "outline"} className="capitalize">
                    {course.difficulty}
                  </Badge>
                </TableCell>
                <TableCell>{course.lessonCount}</TableCell>
                <TableCell>{course.featured ? <Badge>Yes</Badge> : <Badge variant="outline">No</Badge>}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(course)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(course)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingCourse ? "Edit Course" : "Add Course"}</DialogTitle>
            <DialogDescription>Fill in the fields below to {editingCourse ? "update this" : "create a new"} course.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="c-title">Title *</Label>
                <Input id="c-title" value={form.title} onChange={field("title")} placeholder="Python Fundamentals" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="c-slug">Slug *</Label>
                <Input id="c-slug" value={form.slug} onChange={field("slug")} placeholder="python-fundamentals" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Language *</Label>
                <Select
                  value={form.languageId ? form.languageId.toString() : ""}
                  onValueChange={(v) => setForm((f) => ({ ...f, languageId: Number(v) }))}
                >
                  <SelectTrigger><SelectValue placeholder="Select language" /></SelectTrigger>
                  <SelectContent>
                    {languages?.map((l) => (
                      <SelectItem key={l.id} value={l.id.toString()}>{l.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Difficulty</Label>
                <Select
                  value={form.difficulty}
                  onValueChange={(v) => setForm((f) => ({ ...f, difficulty: v }))}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DIFFICULTIES.map((d) => (
                      <SelectItem key={d} value={d} className="capitalize">{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="c-desc">Description</Label>
              <Textarea id="c-desc" value={form.description} onChange={field("description")} rows={3} placeholder="A beginner-friendly course covering core Python concepts..." />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="c-duration">Duration</Label>
                <Input id="c-duration" value={form.duration} onChange={field("duration")} placeholder="4 hours" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="c-thumb">Thumbnail URL</Label>
                <Input id="c-thumb" value={form.thumbnail} onChange={field("thumbnail")} placeholder="https://..." />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <Switch
                id="c-featured"
                checked={form.featured}
                onCheckedChange={(v) => setForm((f) => ({ ...f, featured: v }))}
              />
              <Label htmlFor="c-featured" className="cursor-pointer">Featured course</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleSave}
              disabled={!form.title || !form.slug || !form.languageId || createCourse.isPending || updateCourse.isPending}
            >
              {createCourse.isPending || updateCourse.isPending ? "Saving..." : editingCourse ? "Save Changes" : "Create Course"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
