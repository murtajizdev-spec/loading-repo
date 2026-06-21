import { useGetLesson, useGetCourse, useMarkLessonComplete, useGetProgress, getGetProgressQueryKey } from "@workspace/api-client-react";
import { Link, useParams, useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, Menu, CheckCircle2, Circle, ArrowLeft, PlayCircle, BookOpen, AlertCircle } from "lucide-react";
import { useSession } from "@/hooks/use-session";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { QuizSection } from "@/components/QuizSection";

export default function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const id = Number(lessonId);
  const sessionId = useSession();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: lesson, isLoading: isLoadingLesson } = useGetLesson(id, {
    query: { enabled: !!id, queryKey: ['lesson', id] }
  });

  const courseId = lesson?.courseId;

  const { data: course, isLoading: isLoadingCourse } = useGetCourse(courseId!, {
    query: { enabled: !!courseId, queryKey: ['course', courseId] }
  });

  const { data: progress } = useGetProgress(
    { sessionId, courseId: courseId! },
    { query: { enabled: !!courseId && !!sessionId, queryKey: getGetProgressQueryKey({sessionId, courseId: courseId!}) } }
  );

  const markComplete = useMarkLessonComplete();

  const handleComplete = () => {
    markComplete.mutate({ sessionId, courseId: courseId!, lessonId: id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetProgressQueryKey({sessionId, courseId: courseId!}) });
        toast.success("Lesson completed!");
        if (lesson?.nextLesson) {
          setLocation(`/lesson/${lesson.nextLesson.id}`);
        } else {
          setLocation(`/tutorials/${lesson?.languageSlug}/${courseId}`);
        }
      }
    });
  };

  const completedLessons = progress?.completedLessons || [];
  const isCompleted = completedLessons.includes(id);

  if (isLoadingLesson || isLoadingCourse) {
    return (
      <div className="flex h-screen bg-background">
        <div className="w-80 border-r hidden lg:block p-4"><Skeleton className="h-full w-full" /></div>
        <div className="flex-1 p-8"><Skeleton className="h-12 w-1/3 mb-8" /><Skeleton className="h-full w-full" /></div>
      </div>
    );
  }

  if (!lesson || !course) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-4">Lesson not found</h1>
          <Link href="/tutorials"><Button>Back to Tutorials</Button></Link>
        </div>
      </div>
    );
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <Link href={`/tutorials/${lesson.languageSlug}/${courseId}`} className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Course
        </Link>
        <h2 className="font-bold text-lg line-clamp-2 leading-tight">{course.title}</h2>
        {progress && (
          <div className="mt-4">
            <div className="flex justify-between text-xs mb-1 text-muted-foreground">
              <span>{progress.percentage}% Complete</span>
              <span>{progress.completedLessons.length}/{progress.totalLessons}</span>
            </div>
            <Progress value={progress.percentage} className="h-1.5" />
          </div>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {course.chapters?.map((chapter, idx) => (
          <div key={chapter.id}>
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-3">Part {idx + 1}: {chapter.title}</h3>
            <div className="space-y-1">
              {chapter.lessons.map((l) => {
                const isActive = l.id === id;
                const isLessonCompleted = completedLessons.includes(l.id);
                return (
                  <Link key={l.id} href={`/lesson/${l.id}`}>
                    <div className={cn(
                      "flex items-center gap-3 p-2 rounded-md text-sm cursor-pointer transition-colors",
                      isActive ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted text-foreground"
                    )}>
                      {isLessonCompleted ? (
                        <CheckCircle2 className={cn("w-4 h-4 shrink-0", isActive ? "text-primary" : "text-green-500")} />
                      ) : (
                        <Circle className="w-4 h-4 text-muted-foreground shrink-0" />
                      )}
                      <span className="line-clamp-2 flex-1">{l.title}</span>
                      {l.type === "video" && <PlayCircle className="w-3 h-3 text-muted-foreground shrink-0" />}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <aside className="w-80 border-r bg-muted/10 hidden lg:flex flex-col h-full shrink-0">
        <SidebarContent />
      </aside>

      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <header className="h-14 border-b flex items-center justify-between px-4 shrink-0 bg-background/95 backdrop-blur z-10 sticky top-0">
          <div className="flex items-center gap-4">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-80">
                <SidebarContent />
              </SheetContent>
            </Sheet>
            <div className="text-sm font-medium text-muted-foreground hidden sm:flex items-center gap-2">
              <span className="truncate max-w-[150px]">{course.title}</span>
              <ChevronRight className="w-4 h-4" />
              <span className="text-foreground truncate max-w-[200px]">{lesson.title}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant={isCompleted ? "secondary" : "default"} 
              size="sm" 
              onClick={handleComplete}
              disabled={markComplete.isPending || isCompleted}
            >
              {isCompleted ? "Completed" : "Mark Complete"}
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-6 py-10 lg:py-12">
            <div className="mb-8">
              <Badge variant="outline" className="mb-4">{lesson.type}</Badge>
              <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight mb-4">{lesson.title}</h1>
            </div>

            {lesson.videoUrl && (
              <div className="mb-10 rounded-xl overflow-hidden border shadow-sm aspect-video bg-black flex items-center justify-center relative group cursor-pointer hover:shadow-md transition-shadow">
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/20 transition-colors">
                  <PlayCircle className="w-20 h-20 text-white opacity-90 group-hover:scale-110 transition-transform" />
                </div>
                <div className="absolute bottom-4 left-4 text-white text-sm font-medium opacity-80">
                  {lesson.videoUrl}
                </div>
              </div>
            )}

            <div className="prose prose-slate dark:prose-invert max-w-none mb-10">
              <div dangerouslySetInnerHTML={{ __html: lesson.content }} />
            </div>

            {lesson.codeExample && (
              <div className="mb-10">
                <div className="bg-muted/50 border rounded-t-lg px-4 py-2 flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">{lesson.codeLanguage || 'Code'}</span>
                </div>
                <div className="bg-[#1e1e1e] p-4 rounded-b-lg overflow-x-auto">
                  <pre className="!bg-transparent !p-0 m-0"><code className="text-sm text-gray-300 font-mono" dangerouslySetInnerHTML={{ __html: lesson.codeExample }} /></pre>
                </div>
              </div>
            )}

            {lesson.notes && (
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-10 text-primary-foreground">
                <div className="flex items-start gap-3">
                  <BookOpen className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-primary mb-2">Note</h4>
                    <div className="text-sm/relaxed opacity-90">{lesson.notes}</div>
                  </div>
                </div>
              </div>
            )}

            <QuizSection lessonId={id} />

            <div className="border-t pt-8 mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 pb-20">
              {lesson.prevLesson ? (
                <Link href={`/lesson/${lesson.prevLesson.id}`} className="w-full sm:w-auto">
                  <Button variant="outline" className="w-full sm:w-auto justify-start h-12 px-6">
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Previous: {lesson.prevLesson.title}
                  </Button>
                </Link>
              ) : <div className="w-full sm:w-auto" />}

              {lesson.nextLesson ? (
                <Link href={`/lesson/${lesson.nextLesson.id}`} className="w-full sm:w-auto">
                  <Button className="w-full sm:w-auto justify-end h-12 px-6">
                    Next: {lesson.nextLesson.title}
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              ) : (
                <Button className="w-full sm:w-auto h-12 px-6" onClick={() => setLocation(`/tutorials/${lesson.languageSlug}/${courseId}`)}>
                  Finish Course
                  <CheckCircle2 className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}