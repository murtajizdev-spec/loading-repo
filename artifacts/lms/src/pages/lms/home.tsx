import { useListLanguages, useListCourses, useGetAdminStats } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, Code2, BookOpen, Zap } from "lucide-react";
import { SiPython, SiJavascript, SiTypescript, SiReact, SiNodedotjs, SiHtml5, SiCss, SiRust, SiGo } from "react-icons/si";

export function getIconComponent(iconName: string) {
  const icons: Record<string, React.ElementType> = {
    SiPython, SiJavascript, SiTypescript, SiReact, SiNodedotjs, SiHtml5, SiCss, SiCss3: SiCss, SiRust, SiGo
  };
  return icons[iconName] || Code2;
}

export default function Home() {
  const { data: languages, isLoading: isLoadingLanguages } = useListLanguages();
  const { data: featuredCourses, isLoading: isLoadingCourses } = useListCourses({ featured: true });
  const { data: stats } = useGetAdminStats();

  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-primary/5 border-b py-20 lg:py-32">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
            Master the languages of <span className="text-primary">tomorrow</span>.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10">
            A serious, focused learning platform built by developers, for developers. 
            No fluff. Just code, concepts, and progress.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/tutorials">
              <Button size="lg" className="w-full sm:w-auto h-12 px-8 text-base">
                Start Learning
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/search">
              <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-8 text-base bg-background">
                Search Catalog
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 border-b bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary mb-2">{stats?.languageCount || '-'}</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Languages</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">{stats?.courseCount || '-'}</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Courses</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">{stats?.lessonCount || '-'}</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Lessons</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">{stats?.quizCount || '-'}</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Quizzes</div>
            </div>
          </div>
        </div>
      </section>

      {/* Languages Grid */}
      <section className="py-20 container mx-auto px-4">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-3xl font-bold tracking-tight">Explore Languages</h2>
          <Link href="/tutorials">
            <Button variant="ghost" className="gap-2 hidden sm:flex">
              View All <ChevronRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {isLoadingLanguages ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {languages?.map((lang) => {
              const Icon = getIconComponent(lang.icon);
              return (
                <Link key={lang.id} href={`/tutorials/${lang.slug}`}>
                  <Card className="hover:border-primary/50 hover:shadow-md transition-all cursor-pointer h-full group">
                    <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110" style={{ backgroundColor: `${lang.color}15`, color: lang.color }}>
                        <Icon className="w-8 h-8" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-1">{lang.name}</h3>
                        <p className="text-sm text-muted-foreground">{lang.courseCount} courses</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Featured Courses */}
      <section className="py-20 bg-muted/30 border-t">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 mb-10">
            <Zap className="w-6 h-6 text-yellow-500" />
            <h2 className="text-3xl font-bold tracking-tight">Featured Courses</h2>
          </div>

          {isLoadingCourses ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-64 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredCourses?.slice(0, 3).map((course) => (
                <Link key={course.id} href={`/tutorials/${course.languageSlug}/${course.id}`}>
                  <Card className="hover:shadow-lg transition-all cursor-pointer h-full flex flex-col overflow-hidden group">
                    {course.thumbnail ? (
                      <div className="h-40 w-full overflow-hidden">
                        <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      </div>
                    ) : (
                      <div className="h-40 w-full bg-muted flex items-center justify-center">
                        <BookOpen className="w-10 h-10 text-muted-foreground/50" />
                      </div>
                    )}
                    <CardHeader className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                          {course.languageName}
                        </span>
                        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground capitalize">
                          {course.difficulty}
                        </span>
                      </div>
                      <CardTitle className="line-clamp-2 leading-tight group-hover:text-primary transition-colors">{course.title}</CardTitle>
                      <CardDescription className="line-clamp-2 mt-2">{course.description}</CardDescription>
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
      </section>
    </Layout>
  );
}