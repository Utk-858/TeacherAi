'use client';

import * as React from 'react';
import PageHeader from '@/components/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  FileUp,
  Sparkles,
  CheckCircle,
  Lightbulb,
  FileDown,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import {
  EvaluateStudentExamOutput,
  evaluateStudentExam,
} from '@/ai/flows/evaluate-student-exam';
import jsPDF from 'jspdf';

function fileToDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ExamEvaluatorPage() {
  const [isEvaluating, setIsEvaluating] = React.useState(false);
  const [result, setResult] =
    React.useState<EvaluateStudentExamOutput | null>(null);
  const [studentExamFile, setStudentExamFile] = React.useState<File | null>(
    null
  );
  const [answerKeyFile, setAnswerKeyFile] = React.useState<File | null>(null);
  const [studentName, setStudentName] = React.useState('');
  const [rollNumber, setRollNumber] = React.useState('');
  const [studentClass, setStudentClass] = React.useState('');

  const { toast } = useToast();

  const handleEvaluate = async () => {
    if (!studentExamFile || !answerKeyFile || !studentName || !studentClass) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description:
          'Please fill out all student details and upload both required files.',
      });
      return;
    }

    setIsEvaluating(true);
    setResult(null);

    try {
      const [studentExamDataUri, answerKeyDataUri] = await Promise.all([
        fileToDataUri(studentExamFile),
        fileToDataUri(answerKeyFile),
      ]);

      const evaluationResult = await evaluateStudentExam({
        studentExamDataUri,
        answerKeyDataUri,
      });

      setResult(evaluationResult);
    } catch (error) {
      console.error('Error evaluating exam:', error);
      let description = 'The AI failed to evaluate the exam. Please try again.';
      if (error instanceof Error) {
        description = error.message;
      }
      toast({
        variant: 'destructive',
        title: 'Evaluation Failed',
        description,
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleDownloadReport = () => {
    if (!result) {
      toast({
        variant: 'destructive',
        title: 'No Report Available',
        description: 'Please evaluate an exam first.',
      });
      return;
    }
    const doc = new jsPDF();

    // Header
    doc.setFontSize(22);
    doc.text('AI Exam Evaluation Report', 105, 20, { align: 'center' });

    // Student Details
    doc.setFontSize(12);
    doc.text(`Student Name: ${studentName}`, 20, 40);
    doc.text(`Class: ${studentClass}`, 20, 47);
    if (rollNumber) {
      doc.text(`Roll Number: ${rollNumber}`, 140, 40);
    }
    doc.line(20, 55, 190, 55); // Separator

    // Score
    doc.setFontSize(16);
    doc.text('Suggested Score', 20, 68);
    doc.setFontSize(28);
    doc.text(`${result.suggestedScore}/100`, 20, 80);

    // Reasoning
    doc.setFontSize(16);
    doc.text('Reasoning', 20, 95);
    doc.setFontSize(12);
    const reasoningLines = doc.splitTextToSize(result.reasoning, 170);
    doc.text(reasoningLines, 20, 105);

    let yPos = 105 + reasoningLines.length * 7 + 10;

    // Transcribed Answers
    doc.setFontSize(16);
    doc.text('Transcribed Student Answers', 20, yPos);
    yPos += 10;
    doc.setFontSize(10);
    doc.setFont('courier');
    const transcribedLines = doc.splitTextToSize(
      result.transcribedStudentAnswers,
      170
    );
    doc.text(transcribedLines, 20, yPos);

    doc.save(`evaluation-report-${studentName.replace(/ /g, '_')}.pdf`);
  };

  const FileInput = ({
    id,
    label,
    file,
    setFile,
  }: {
    id: string;
    label: string;
    file: File | null;
    setFile: (file: File | null) => void;
  }) => (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <FileUp className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          id={id}
          type="file"
          className="pl-10"
          accept=".pdf,.png,.jpg,.jpeg"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </div>
      {file && (
        <p className="text-sm text-muted-foreground">
          Selected: <span className="font-medium">{file.name}</span>
        </p>
      )}
    </div>
  );

  const canGrade =
    !!studentExamFile &&
    !!answerKeyFile &&
    !!studentName &&
    !!studentClass;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="AI Exam Evaluator"
        description="Upload a student's exam and an answer key to get an AI-powered evaluation."
      />

      <Card>
        <CardHeader>
          <CardTitle>Enter Details</CardTitle>
          <CardDescription>
            Provide the student's information and the scanned documents.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="student-name">Student Name</Label>
              <Input
                id="student-name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g., Jane Doe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="student-class">Class</Label>
              <Input
                id="student-class"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                placeholder="e.g., Grade 10A"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="roll-number">Roll Number (Optional)</Label>
              <Input
                id="roll-number"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="e.g., 24"
              />
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <FileInput
              id="student-exam"
              label="Handwritten Student Exam"
              file={studentExamFile}
              setFile={setStudentExamFile}
            />
            <FileInput
              id="answer-key"
              label="Teacher's Answer Key"
              file={answerKeyFile}
              setFile={setAnswerKeyFile}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button
            onClick={handleEvaluate}
            disabled={isEvaluating || !canGrade}
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {isEvaluating ? 'Evaluating...' : 'Grade Exam'}
          </Button>
        </CardFooter>
      </Card>

      {(isEvaluating || result) && (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">
              Evaluation Result
            </h2>
            {result && !isEvaluating && (
              <Button onClick={handleDownloadReport} variant="outline">
                <FileDown className="mr-2 h-4 w-4" />
                Download Report
              </Button>
            )}
          </div>
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-6 w-6 text-green-500" />
                    Suggested Score
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isEvaluating ? (
                    <Skeleton className="h-16 w-1/2" />
                  ) : (
                    <div className="text-6xl font-bold">
                      {result?.suggestedScore}
                      <span className="text-3xl text-muted-foreground">
                        /100
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card className="border-accent/50 bg-accent/20">
                <CardHeader className="flex-row gap-4 space-y-0">
                  <Lightbulb className="mt-1 h-6 w-6 text-accent" />
                  <div className="flex-1">
                    <CardTitle className="text-lg text-foreground/90">
                      Reasoning
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  {isEvaluating ? (
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-5/6" />
                    </div>
                  ) : (
                    <p className="leading-relaxed">{result?.reasoning}</p>
                  )}
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Transcribed Student Answers</CardTitle>
              </CardHeader>
              <CardContent>
                {isEvaluating ? (
                  <div className="space-y-4">
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap rounded-md bg-muted p-4 font-code text-sm">
                    {result?.transcribedStudentAnswers}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
