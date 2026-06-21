import { useState } from "react";
import { useListCourses, useListLanguages } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Link } from "wouter";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function Tutorials() {
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<string>("all");
  const [languageId, setLanguageId] = useState<string>("all");

  const { data: languages } = useListLanguages();
  
  const selectedLanguageId = languageId !== "all" ? Number(languageId) : undefined;
  const selectedDifficulty = difficulty !== "all" ? difficulty : undefined;
  
  const { data: courses, isLoading } = useListCourses({
    languageId: selectedLanguageId,
    difficulty: selectedDifficulty,
  });

  const filteredCourses = courses?.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase()) || 
    c.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="bg-muted/30 border-b">
        <div className="container mx-auto px-4 py-12 md:py-20">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-extrabold tracking-tight mb-4">Tutorials</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Browse our comprehensive collection of developer courses, from beginner concepts to advanced architecture.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search courses..." 
                  className="pl-9 h-10 bg-background"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Select value={languageId} onValueChange={setLanguageId}>
                  <SelectTrigger className="w-[140px] bg-background">
                    <SelectValue placeholder="Language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Languages</SelectItem>
                    {languages?.map(l => (
                      <SelectItem key={l.id} value={l.id.toString()}>{l.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger className="w-[130px] bg-background">
                    <SelectValue placeholder="Difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Level</SelectItem>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">
            {filteredCourses ? `${filteredCourses.length} Courses` : "Loading courses..."}
          </h2>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : filteredCourses?.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed">
            <BookOpen className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">No courses found</h3>
            <p className="text-muted-foreground">Try adjusting your filters or search query.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses?.map((course) => (
              <Link key={course.id} href={`/tutorials/${course.languageSlug}/${course.id}`}>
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
                      <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">
                        {course.languageName}
                      </Badge>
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