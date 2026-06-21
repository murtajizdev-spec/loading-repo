import { useGetCourse, useGetProgress, getGetProgressQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Link, useParams } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, ArrowLeft, PlayCircle, CheckCircle2, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { Progress } from "@/components/ui/progress";

export default function CoursePage() {
  const { courseId, languageSlug } = useParams<{ courseId: string, languageSlug: string }>();
  const id = Number(courseId);
  const sessionId = useSession();

  const { data: course, isLoading: isLoadingCourse } = useGetCourse(id, {
    query: { enabled: !!id, queryKey: ['course', id] }
  });

  const { data: progress } = useGetProgress(
    { sessionId, courseId: id },
    { query: { enabled: !!id && !!sessionId, queryKey: getGetProgressQueryKey({sessionId, courseId: id}) } }
  );

  if (isLoadingCourse) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <Skeleton className="h-8 w-48 mb-8" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Skeleton className="h-40 w-full mb-8 rounded-xl" />
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
            <div>
              <Skeleton className="h-96 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!course) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold mb-4">Course not found</h1>
          <Link href="/tutorials">
            <Button>Back to Tutorials</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const completedLessons = progress?.completedLessons || [];
  
  // Find first uncompleted lesson to "Continue" or first lesson to "Start"
  let nextLessonId = course.chapters?.[0]?.lessons?.[0]?.id;
  if (progress?.lastLessonId) {
    nextLessonId = progress.lastLessonId;
  } else if (completedLessons.length > 0) {
    // Find first lesson not in completed
    let found = false;
    for (const chapter of (course.chapters || [])) {
      for (const lesson of chapter.lessons) {
        if (!completedLessons.includes(lesson.id)) {
          nextLessonId = lesson.id;
          found = true;
          break;
        }
      }
      if (found) break;
    }
  }

  return (
    <Layout>
      <div className="bg-muted/30 border-b">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <Link href={`/tutorials/${languageSlug}`} className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to {course.languageName}
          </Link>
          
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-4">
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  {course.languageName}
                </Badge>
                <Badge variant="outline" className="capitalize">
                  {course.difficulty}
                </Badge>
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">{course.title}</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mb-6">
                {course.description}
              </p>
              <div className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  {course.lessonCount} lessons
                </div>
                <div className="flex items-center gap-2">
                  <PlayCircle className="w-5 h-5" />
                  {course.duration}
                </div>
              </div>
            </div>
            
            {course.thumbnail && (
              <div className="w-full md:w-1/3 shrink-0 rounded-xl overflow-hidden border shadow-sm">
                <img src={course.thumbnail} alt={course.title} className="w-full h-auto object-cover aspect-video" />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold tracking-tight mb-8">Course Syllabus</h2>
            
            <div className="space-y-8">
              {course.chapters?.length === 0 ? (
                <div className="text-center py-12 border rounded-xl bg-muted/10">
                  <p className="text-muted-foreground">No lessons available yet.</p>
                </div>
              ) : (
                course.chapters?.map((chapter, idx) => (
                  <div key={chapter.id} className="border rounded-xl overflow-hidden shadow-sm">
                    <div className="bg-muted/30 px-6 py-4 border-b">
                      <h3 className="font-bold text-lg">
                        <span className="text-muted-foreground mr-3">Part {idx + 1}</span>
                        {chapter.title}
                      </h3>
                    </div>
                    <div className="divide-y bg-card">
                      {chapter.lessons.map((lesson, lessonIdx) => {
                        const isCompleted = completedLessons.includes(lesson.id);
                        return (
                          <Link key={lesson.id} href={`/lesson/${lesson.id}`}>
                            <div className="px-6 py-4 flex items-center hover:bg-muted/50 transition-colors group cursor-pointer">
                              <div className="mr-4">
                                {isCompleted ? (
                                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                                ) : (
                                  <Circle className="w-6 h-6 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                                )}
                              </div>
                              <div className="flex-1">
                                <h4 className="font-medium group-hover:text-primary transition-colors">
                                  {lessonIdx + 1}. {lesson.title}
                                </h4>
                              </div>
                              {lesson.duration && (
                                <div className="text-sm text-muted-foreground">
                                  {lesson.duration}
                                </div>
                              )}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          
          <div className="lg:col-span-1">
            <div className="sticky top-20 border rounded-xl p-6 shadow-sm bg-card">
              <h3 className="font-bold text-lg mb-4">Your Progress</h3>
              
              {progress ? (
                <div className="mb-6">
                  <div className="flex justify-between text-sm font-medium mb-2">
                    <span>{progress.percentage}% Complete</span>
                    <span className="text-muted-foreground">{progress.completedLessons.length} / {progress.totalLessons}</span>
                  </div>
                  <Progress value={progress.percentage} className="h-2 mb-6" />
                </div>
              ) : (
                <div className="text-sm text-muted-foreground mb-6">
                  Start learning to track your progress.
                </div>
              )}
              
              <Link href={nextLessonId ? `/lesson/${nextLessonId}` : '#'}>
                <Button className="w-full h-12 text-base font-semibold" disabled={!nextLessonId}>
                  {progress?.percentage === 100 ? "Review Course" : progress?.completedLessons.length ? "Continue Learning" : "Start Course"}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}