import { Layout } from "@/components/Layout";
export default function AdminLessons() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Lessons</h1>
      <p className="text-muted-foreground">Manage lesson content.</p>
      <div className="border rounded-xl p-12 text-center text-muted-foreground bg-muted/10">
        Lesson management placeholder. (Implementation would fetch lessons for a specific course/chapter).
      </div>
    </div>
  );
}