import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "./pages/lms/home";
import Tutorials from "./pages/lms/tutorials";
import LanguagePage from "./pages/lms/language";
import CoursePage from "./pages/lms/course";
import LessonPage from "./pages/lms/lesson";
import Search from "./pages/lms/search";
import AdminDashboard from "./pages/admin/dashboard";
import AdminLanguages from "./pages/admin/languages";
import AdminCourses from "./pages/admin/courses";
import AdminLessons from "./pages/admin/lessons";
import AdminQuizzes from "./pages/admin/quizzes";
import { AdminLayout } from "./components/AdminLayout";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/tutorials" component={Tutorials} />
      <Route path="/tutorials/:languageSlug" component={LanguagePage} />
      <Route path="/tutorials/:languageSlug/:courseId" component={CoursePage} />
      <Route path="/lesson/:lessonId" component={LessonPage} />
      <Route path="/search" component={Search} />
      <Route path="/admin">
        <AdminLayout><AdminDashboard /></AdminLayout>
      </Route>
      <Route path="/admin/languages">
        <AdminLayout><AdminLanguages /></AdminLayout>
      </Route>
      <Route path="/admin/courses">
        <AdminLayout><AdminCourses /></AdminLayout>
      </Route>
      <Route path="/admin/lessons">
        <AdminLayout><AdminLessons /></AdminLayout>
      </Route>
      <Route path="/admin/quizzes">
        <AdminLayout><AdminQuizzes /></AdminLayout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
