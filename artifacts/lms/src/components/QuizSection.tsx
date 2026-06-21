import { useState } from "react";
import { useListQuizzes, useSubmitQuiz, getListQuizzesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useSession } from "@/hooks/use-session";
import { CheckCircle2, XCircle } from "lucide-react";

export function QuizSection({ lessonId }: { lessonId: number }) {
  const sessionId = useSession();
  const { data: quizzes, isLoading } = useListQuizzes({ lessonId }, { query: { enabled: !!lessonId, queryKey: getListQuizzesQueryKey({ lessonId }) } });
  const submitQuiz = useSubmitQuiz();

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<any>(null);

  if (isLoading) {
    return (
      <div className="mt-12">
        <h3 className="text-2xl font-bold mb-6">Knowledge Check</h3>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!quizzes || quizzes.length === 0) {
    return null;
  }

  const handleSubmit = () => {
    if (Object.keys(answers).length < quizzes.length) {
      toast.error("Please answer all questions before submitting.");
      return;
    }

    const submissionAnswers = Object.entries(answers).map(([quizId, answer]) => ({
      quizId: Number(quizId),
      answer,
    }));

    submitQuiz.mutate({ data: { lessonId, sessionId, answers: submissionAnswers } }, {
      onSuccess: (data) => {
        setResult(data);
        if (data.passed) {
          toast.success(`You passed! Score: ${data.score}/${data.total}`);
        } else {
          toast.error(`You failed. Score: ${data.score}/${data.total}`);
        }
      }
    });
  };

  return (
    <div className="mt-16 border-t pt-12">
      <h3 className="text-2xl font-bold mb-6">Knowledge Check</h3>

      {result ? (
        <Card className={result.passed ? "border-green-500/50 bg-green-500/5" : "border-destructive/50 bg-destructive/5"}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {result.passed ? <CheckCircle2 className="text-green-500" /> : <XCircle className="text-destructive" />}
              {result.passed ? "Quiz Passed!" : "Quiz Failed"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">You scored {result.score} out of {result.total}.</p>
            <div className="space-y-6 mt-8">
              {quizzes.map((quiz, idx) => {
                const answerResult = result.results.find((r: any) => r.quizId === quiz.id);
                const isCorrect = answerResult?.correct;
                return (
                  <div key={quiz.id} className="border p-4 rounded-lg bg-card">
                    <p className="font-medium mb-2">{idx + 1}. {quiz.question}</p>
                    <p className="text-sm text-muted-foreground mb-1">Your answer: <span className="font-semibold text-foreground">{answers[quiz.id]}</span></p>
                    <div className="flex items-center gap-2 mb-2">
                      {isCorrect ? (
                        <span className="text-green-500 text-sm font-bold flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Correct</span>
                      ) : (
                        <span className="text-destructive text-sm font-bold flex items-center gap-1"><XCircle className="w-4 h-4" /> Incorrect (Correct answer: {answerResult?.correctAnswer})</span>
                      )}
                    </div>
                    {answerResult?.explanation && (
                      <div className="mt-3 text-sm bg-muted/50 p-3 rounded">
                        <span className="font-bold">Explanation:</span> {answerResult.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <Button className="mt-6" onClick={() => { setResult(null); setAnswers({}); }} variant="outline">
              Retake Quiz
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {quizzes.map((quiz, idx) => (
            <Card key={quiz.id}>
              <CardContent className="pt-6">
                <p className="font-medium mb-4">{idx + 1}. {quiz.question}</p>
                {quiz.type === 'mcq' || quiz.type === 'true_false' ? (
                  <RadioGroup value={answers[quiz.id] || ""} onValueChange={(val) => setAnswers(prev => ({ ...prev, [quiz.id]: val }))}>
                    <div className="space-y-2">
                      {quiz.options.map((opt, i) => (
                        <div key={i} className="flex items-center space-x-2 border p-3 rounded-md hover:bg-muted/50 transition-colors">
                          <RadioGroupItem value={opt} id={`q${quiz.id}-o${i}`} />
                          <Label htmlFor={`q${quiz.id}-o${i}`} className="flex-1 cursor-pointer">{opt}</Label>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                ) : (
                  <input 
                    type="text" 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={answers[quiz.id] || ""}
                    onChange={(e) => setAnswers(prev => ({ ...prev, [quiz.id]: e.target.value }))}
                    placeholder="Type your answer here..."
                  />
                )}
              </CardContent>
            </Card>
          ))}
          <Button onClick={handleSubmit} size="lg" disabled={submitQuiz.isPending} className="w-full sm:w-auto px-8">
            {submitQuiz.isPending ? "Submitting..." : "Submit Quiz"}
          </Button>
        </div>
      )}
    </div>
  );
}