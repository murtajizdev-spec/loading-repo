import { useGetLanguage, useListCourses } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Link, useParams } from "wouter";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getIconComponent } from "./home";

export default function LanguagePage() {
  const { languageSlug } = useParams<{ languageSlug: string }>();
  
  const { data: language, isLoading: isLoadingLanguage } = useGetLanguage(languageSlug!, {
    query: { enabled: !!languageSlug }
  });

  const { data: courses, isLoading: isLoadingCourses } = useListCourses(
    { languageId: language?.id },
    { query: { enabled: !!language?.id } }
  );

  if (isLoadingLanguage) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <Skeleton className="h-8 w-32 mb-8" />
          <Skeleton className="h-32 w-full max-w-3xl mb-12 rounded-xl" />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        </div>
      </Layout>
    );
  }

  if (!language) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold mb-4">Language not found</h1>
          <Link href="/tutorials">
            <Button>Back to Tutorials</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const Icon = getIconComponent(language.icon);

  return (
    <Layout>
      <div className="bg-muted/30 border-b">
        <div className="container mx-auto px-4 py-12 md:py-20">
          <Link href="/tutorials" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            All Tutorials
          </Link>
          
          <div className="flex items-start gap-6 max-w-3xl">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${language.color}15`, color: language.color }}>
              <Icon className="w-10 h-10" />
            </div>
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight mb-4">{language.name} Tutorials</h1>
              <p className="text-lg text-muted-foreground">
                {language.description || `Learn ${language.name} from scratch or level up your existing skills with our focused courses.`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Available Courses</h2>
        </div>

        {isLoadingCourses ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : courses?.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed">
            <BookOpen className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">No courses yet</h3>
            <p className="text-muted-foreground">We're still working on content for {language.name}. Check back soon!</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses?.map((course) => (
              <Link key={course.id} href={`/tutorials/${language.slug}/${course.id}`}>
                <Card className="hover:shadow-lg transition-all cursor-pointer h-full flex flex-col overflow-hidden group">
                  {course.thumbnail ? (
                    <div className="h-40 w-full overflow-hidden border-b">
                      <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  ) : (
                    <div className="h-40 w-full bg-muted flex items-center justify-center border-b">
                      <BookOpen className="w-10 h-10 text-muted-foreground/50" />
                    </div>
                  )}
                  <CardHeader className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="capitalize">
                        {course.difficulty}
                      </Badge>
                      {course.featured && (
                        <Badge className="bg-yellow-500 hover:bg-yellow-600 text-yellow-950">Featured</Badge>
                      )}
                    </div>
                    <CardTitle className="line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                      {course.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 mt-2">
                      {course.description}
                    </CardDescription>
                  </CardHeader>
                  <div className="px-6 py-4 border-t text-sm font-medium text-muted-foreground flex items-center justify-between bg-muted/10">
                    <span>{course.lessonCount} lessons</span>
                    <span>{course.duration}</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}