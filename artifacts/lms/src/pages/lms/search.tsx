import { useState } from "react";
import { useSearch } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search as SearchIcon, BookOpen, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Search() {
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");

  const { data: results, isLoading } = useSearch(
    { q: activeQuery },
    { query: { enabled: activeQuery.length > 2 } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length > 2) {
      setActiveQuery(query.trim());
    }
  };

  return (
    <Layout>
      <div className="bg-muted/30 border-b">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-3xl font-extrabold tracking-tight mb-6">Search Platform</h1>
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Search courses, lessons, concepts..." 
                  className="pl-10 h-12 text-lg bg-background"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoFocus
                />
              </div>
              <Button type="submit" size="lg" className="h-12 px-8">
                Search
              </Button>
            </form>
            {query.length > 0 && query.length <= 2 && (
              <p className="text-sm text-muted-foreground mt-2 text-left">Please enter at least 3 characters.</p>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="max-w-4xl mx-auto space-y-6">
            <Skeleton className="h-8 w-48 mb-8" />
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
          </div>
        ) : !activeQuery ? (
          <div className="text-center py-20 text-muted-foreground">
            <SearchIcon className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>Enter a search term to find tutorials and lessons.</p>
          </div>
        ) : results ? (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold tracking-tight mb-8">
              Found {results.total} results for "{activeQuery}"
            </h2>

            {results.total === 0 ? (
              <div className="text-center py-12 border rounded-xl border-dashed">
                <p className="text-muted-foreground">No matches found. Try different keywords.</p>
              </div>
            ) : (
              <Tabs defaultValue="all" className="w-full">
                <TabsList className="mb-6">
                  <TabsTrigger value="all">All Results ({results.total})</TabsTrigger>
                  <TabsTrigger value="courses">Courses ({results.courses.length})</TabsTrigger>
                  <TabsTrigger value="lessons">Lessons ({results.lessons.length})</TabsTrigger>
                </TabsList>
                
                <TabsContent value="all" className="space-y-6">
                  {results.courses.map(course => (
                    <Link key={`c-${course.id}`} href={`/tutorials/${course.languageSlug}/${course.id}`}>
                      <Card className="hover:border-primary/50 transition-colors cursor-pointer group">
                        <CardHeader className="flex flex-row items-start gap-4">
                          <div className="w-12 h-12 rounded bg-primary/10 flex items-center justify-center shrink-0">
                            <BookOpen className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className="text-xs font-normal">Course</Badge>
                              <span className="text-xs text-muted-foreground">{course.languageName}</span>
                            </div>
                            <CardTitle className="text-lg group-hover:text-primary transition-colors">{course.title}</CardTitle>
                            <CardDescription className="line-clamp-2 mt-1">{course.description}</CardDescription>
                          </div>
                        </CardHeader>
                      </Card>
                    </Link>
                  ))}
                  
                  {results.lessons.map(lesson => (
                    <Link key={`l-${lesson.id}`} href={`/lesson/${lesson.id}`}>
                      <Card className="hover:border-primary/50 transition-colors cursor-pointer group">
                        <CardHeader className="flex flex-row items-start gap-4">
                          <div className="w-12 h-12 rounded bg-muted flex items-center justify-center shrink-0">
                            <FileText className="w-6 h-6 text-muted-foreground" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className="text-xs font-normal bg-muted">Lesson</Badge>
                            </div>
                            <CardTitle className="text-lg group-hover:text-primary transition-colors">{lesson.title}</CardTitle>
                            <CardDescription className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                              <span>Chapter {lesson.chapterId}</span>
                              {lesson.duration && (
                                <>
                                  <span>&bull;</span>
                                  <span>{lesson.duration}</span>
                                </>
                              )}
                            </CardDescription>
                          </div>
                        </CardHeader>
                      </Card>
                    </Link>
                  ))}
                </TabsContent>
                
                {/* Similar content blocks for "courses" and "lessons" tabs omitted for brevity, 
                    they just map over the specific array */}
                <TabsContent value="courses" className="space-y-6">
                  {results.courses.length === 0 && <p className="text-muted-foreground py-8">No courses found.</p>}
                  {results.courses.map(course => (
                     <Link key={`c-${course.id}`} href={`/tutorials/${course.languageSlug}/${course.id}`}>
                     <Card className="hover:border-primary/50 transition-colors cursor-pointer group">
                       <CardHeader className="flex flex-row items-start gap-4">
                         <div className="w-12 h-12 rounded bg-primary/10 flex items-center justify-center shrink-0">
                           <BookOpen className="w-6 h-6 text-primary" />
                         </div>
                         <div>
                           <CardTitle className="text-lg group-hover:text-primary transition-colors">{course.title}</CardTitle>
                           <CardDescription className="line-clamp-2 mt-1">{course.description}</CardDescription>
                         </div>
                       </CardHeader>
                     </Card>
                   </Link>
                  ))}
                </TabsContent>

                <TabsContent value="lessons" className="space-y-6">
                  {results.lessons.length === 0 && <p className="text-muted-foreground py-8">No lessons found.</p>}
                  {results.lessons.map(lesson => (
                    <Link key={`l-${lesson.id}`} href={`/lesson/${lesson.id}`}>
                      <Card className="hover:border-primary/50 transition-colors cursor-pointer group">
                        <CardHeader className="flex flex-row items-start gap-4">
                          <div className="w-12 h-12 rounded bg-muted flex items-center justify-center shrink-0">
                            <FileText className="w-6 h-6 text-muted-foreground" />
                          </div>
                          <div>
                            <CardTitle className="text-lg group-hover:text-primary transition-colors">{lesson.title}</CardTitle>
                            <CardDescription className="mt-1">Chapter {lesson.chapterId}</CardDescription>
                          </div>
                        </CardHeader>
                      </Card>
                    </Link>
                  ))}
                </TabsContent>
              </Tabs>
            )}
          </div>
        ) : null}
      </div>
    </Layout>
  );
}