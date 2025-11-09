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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Sparkles, FileDown, RotateCw, FileUp, Pencil, Check } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { generateExamFromContext } from '@/ai/flows/generate-exam-from-context';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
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

type Question = {
  id: number;
  question: string;
  options?: string[];
  type: 'MCQ' | 'Short Answer' | 'Long Answer';
  marks?: number;
};

type Exam = {
  title: string;
  class: string;
  subject: string;
  difficulty: string;
  totalMarks?: number;
  instructions: string;
  questions: Question[];
};

type Answer = {
    id: number;
    question: string;
    answer: string;
    explanation?: string;
}

type AnswerKey = {
    title: string;
    answers: Answer[];
}

const ExamDisplay = ({ exam, isEditing, value, onChange }: { exam: Exam | null, isEditing: boolean, value: string, onChange: (value: string) => void }) => {
  if (isEditing || !exam) {
    return (
        <Textarea
            className="min-h-[400px] font-code text-sm"
            value={value}
            onChange={(e) => onChange(e.target.value)}
        />
    );
  }

  return (
    <div className="space-y-6 rounded-md border p-4 md:p-6">
      <div className="space-y-1">
        <div className="flex justify-between items-start">
            <h3 className="text-xl font-bold">{exam.title}</h3>
            {exam.totalMarks && <span className="font-bold text-sm">Total Marks: {exam.totalMarks}</span>}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span>Subject: {exam.subject}</span>
            <span>Class: {exam.class}</span>
            <Badge variant="outline">{exam.difficulty}</Badge>
        </div>
      </div>
      
      {exam.instructions && <p className="text-sm italic text-muted-foreground">{exam.instructions}</p>}
      
      <div className="space-y-8">
        {exam.questions.map((q, index) => (
          <div key={q.id} className="space-y-3">
            <div className="flex justify-between items-start gap-4">
                <p className="font-medium flex-1">
                {index + 1}. {q.question}
                </p>
                {q.marks && <span className="text-sm font-medium text-muted-foreground">[{q.marks}]</span>}
            </div>
            {q.type === 'MCQ' && q.options && (
              <ul className="ml-4 list-none space-y-2">
                {q.options.map((opt, i) => (
                  <li key={i} className="flex items-center gap-2">
                     <span className="font-mono text-xs">{'ABCD'[i]})</span>
                     <span>{opt}</span>
                  </li>
                ))}
              </ul>
            )}
             {(q.type === 'Short Answer' || q.type === 'Long Answer') && (
                <div className="h-24 rounded-md border border-dashed"></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};


const AnswerKeyDisplay = ({ answerKey, isEditing, value, onChange }: { answerKey: AnswerKey | null, isEditing: boolean, value: string, onChange: (value: string) => void }) => {

  if (isEditing || !answerKey) {
    return (
        <Textarea
            className="min-h-[400px] font-code text-sm"
            value={value}
            onChange={(e) => onChange(e.target.value)}
        />
    );
  }

  return (
     <div className="space-y-6 rounded-md border p-4 md:p-6">
      <div className="space-y-1">
        <h3 className="text-xl font-bold">{answerKey.title} - Answer Key</h3>
      </div>
      <div className="space-y-6">
        {answerKey.answers.map((ans, index) => (
          <div key={ans.id} className="space-y-2">
            <p className="font-medium">{index + 1}. {ans.question}</p>
            <div className="flex items-start gap-2 rounded-md bg-muted p-3">
                <Check className="mt-1 h-4 w-4 flex-shrink-0 text-green-600" />
                <p className="text-sm leading-relaxed">{ans.answer}</p>
            </div>
            {ans.explanation && (
                 <p className="text-xs text-muted-foreground pl-5">{ans.explanation}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ExamGenerationPage() {
  const [isGenerating, setIsGenerating] = React.useState(false);
  
  const [examStr, setExamStr] = React.useState('');
  const [keyStr, setKeyStr] = React.useState('');

  const [documentFile, setDocumentFile] = React.useState<File | null>(null);
  const [numQuestions, setNumQuestions] = React.useState('');
  const [questionType, setQuestionType] = React.useState('');
  const [specialRequests, setSpecialRequests] = React.useState('');

  const [subject, setSubject] = React.useState('');
  const [difficulty, setDifficulty] = React.useState('');
  const [studentClass, setStudentClass] = React.useState('');
  const [totalMarks, setTotalMarks] = React.useState('');
  
  const [isEditingExam, setIsEditingExam] = React.useState(false);
  const [isEditingKey, setIsEditingKey] = React.useState(false);

  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!documentFile || !numQuestions || !questionType || !subject || !difficulty || !studentClass) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please fill out all fields and upload a document to generate an exam.',
      });
      return;
    }
    
    setIsGenerating(true);
    setExamStr('');
    setKeyStr('');
    setIsEditingExam(false);
    setIsEditingKey(false);

    try {
      const documentDataUri = await fileToDataUri(documentFile);
      
      let examStructure = `
        Subject: ${subject}
        Class: ${studentClass}
        Difficulty: ${difficulty}
        Number of Questions: ${numQuestions}
        Question Type(s): ${questionType}
      `;

      if (totalMarks) {
        examStructure += `\nTotal Marks: ${totalMarks}`;
      }

      if (specialRequests) {
        examStructure += `\nSpecial Requests: ${specialRequests}`;
      }
      
      const result = await generateExamFromContext({
        documentDataUri,
        examStructure,
      });

      if (result) {
        setExamStr(JSON.stringify(result.studentExam, null, 2));
        setKeyStr(JSON.stringify(result.answerKey, null, 2));
      }
    } catch (error) {
      console.error('Error generating exam:', error);
      let description = 'The AI failed to generate the exam. Please try again.';
      if (error instanceof Error) {
        description = error.message;
      }
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = () => {
    const examData = exam;
    const answerKeyData = answerKey;

    if (!examData || !answerKeyData) {
      toast({
        variant: 'destructive',
        title: 'Nothing to Export',
        description: 'Please generate an exam first before exporting.',
      });
      return;
    }

    // Export Student Exam
    const examPdf = new jsPDF();
    examPdf.setFontSize(18);
    examPdf.text(examData.title, 15, 20);
    examPdf.setFontSize(12);
    let metaLine = `Subject: ${examData.subject} | Class: ${examData.class} | Difficulty: ${examData.difficulty}`;
    if (examData.totalMarks) {
        metaLine += ` | Total Marks: ${examData.totalMarks}`;
    }
    examPdf.text(metaLine, 15, 28);
    examPdf.setFontSize(10);
    examPdf.text(examData.instructions, 15, 36, {
      maxWidth: 180,
    });
    
    let yPos = 50;
    examData.questions.forEach((q, index) => {
        if (yPos > 260) { // check for page break
            examPdf.addPage();
            yPos = 20;
        }
        examPdf.setFontSize(12);
        
        const questionText = examPdf.splitTextToSize(`${index + 1}. ${q.question}`, q.marks ? 170 : 180);

        if (q.marks) {
            examPdf.text(`[${q.marks}]`, 195, yPos, {align: 'right'});
        }

        examPdf.text(questionText, 15, yPos);
        yPos += questionText.length * 5 + 2;

        if (q.type === 'MCQ' && q.options) {
            q.options.forEach((opt, i) => {
                examPdf.setFontSize(10);
                examPdf.text(`${'ABCD'[i]}) ${opt}`, 20, yPos);
                yPos += 7;
            });
        } else if (q.type === 'Short Answer') {
            yPos += 20; // Space for short answer
        } else if (q.type === 'Long Answer') {
            yPos += 50; // Space for long answer
        }
        yPos += 10;
    });
    examPdf.save('student-exam.pdf');


    // Export Answer Key
    const keyPdf = new jsPDF();
    keyPdf.setFontSize(18);
    keyPdf.text(`${answerKeyData.title} - Answer Key`, 15, 20);
    yPos = 35;

    answerKeyData.answers.forEach((ans, index) => {
        if (yPos > 260) {
            keyPdf.addPage();
            yPos = 20;
        }
        keyPdf.setFontSize(12);
        const questionText = keyPdf.splitTextToSize(`${index + 1}. ${ans.question}`, 180);
        keyPdf.text(questionText, 15, yPos);
        yPos += questionText.length * 5 + 2;

        keyPdf.setFontSize(10);
        
        const answerText = keyPdf.splitTextToSize(`Answer: ${ans.answer}`, 175);
        keyPdf.text(answerText, 20, yPos);
        yPos += answerText.length * 4 + 2;
        
        if (ans.explanation) {
            const explanationText = keyPdf.splitTextToSize(`Explanation: ${ans.explanation}`, 175);
            keyPdf.text(explanationText, 20, yPos);
            yPos += explanationText.length * 4 + 2;
        }
        yPos += 10;
    });

    keyPdf.save('answer-key.pdf');

  };
  
  const canGenerate = !!(documentFile && numQuestions && questionType && subject && difficulty && studentClass);

  const exam = React.useMemo(() => {
    try {
      return JSON.parse(examStr) as Exam;
    } catch (e) {
      return null;
    }
  }, [examStr]);

  const answerKey = React.useMemo(() => {
    try {
      return JSON.parse(keyStr) as AnswerKey;
    } catch (e) {
      return null;
    }
  }, [keyStr]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="AI Exam Generation"
        description="Create draft exams from your context library resources."
      />

      <Card>
        <CardHeader>
          <CardTitle>Exam Configuration</CardTitle>
          <CardDescription>
            Select a document and describe the structure of the exam you want
            to generate.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
             <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input id="subject" placeholder="e.g., History" value={subject} onChange={(e) => setSubject(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="class">Class</Label>
              <Input id="class" placeholder="e.g., Grade 10A" value={studentClass} onChange={(e) => setStudentClass(e.target.value)} />
            </div>
             <div className="space-y-2">
              <Label htmlFor="total-marks">Total Marks / Weightage</Label>
              <Input id="total-marks" type="number" placeholder="e.g., 100" value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="difficulty">Difficulty</Label>
               <Select onValueChange={setDifficulty} value={difficulty}>
                <SelectTrigger id="difficulty">
                  <SelectValue placeholder="Select difficulty..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Easy">Easy</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2 md:col-span-1">
                <Label htmlFor="document-upload">Context Document (PDF)</Label>
                <div className="relative">
                    <FileUp className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                    id="document-upload"
                    type="file"
                    className="pl-10"
                    accept=".pdf"
                    onChange={(e) => setDocumentFile(e.target.files?.[0] ?? null)}
                    />
                </div>
                {documentFile && (
                    <p className="text-sm text-muted-foreground">
                    Selected: <span className="font-medium">{documentFile.name}</span>
                    </p>
                )}
            </div>
             <div className="space-y-2">
              <Label htmlFor="num-questions">Number of Questions</Label>
              <Input id="num-questions" type="number" placeholder="e.g., 10" value={numQuestions} onChange={(e) => setNumQuestions(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="question-type">Question Type</Label>
              <Select onValueChange={setQuestionType} value={questionType}>
                <SelectTrigger id="question-type">
                  <SelectValue placeholder="Select question type..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Multiple Choice (MCQ)">MCQ</SelectItem>
                  <SelectItem value="Long Answer">Long Answer</SelectItem>
                  <SelectItem value="Short Answer">Short Answer</SelectItem>
                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="special-requests">Special Requests / Hybrid Structure</Label>
            <Textarea
              id="special-requests"
              placeholder="e.g., For Hybrid: 5 multiple choice questions, 2 short answer, and 1 long answer essay."
              rows={3}
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleGenerate} disabled={isGenerating || !canGenerate}>
            <Sparkles className="mr-2 h-4 w-4" />
            {isGenerating ? 'Generating...' : 'Generate Exam'}
          </Button>
        </CardFooter>
      </Card>

      {(isGenerating || examStr) && (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">
              Generated Draft
            </h2>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleGenerate} disabled={isGenerating || !canGenerate}>
                <RotateCw className="mr-2 h-4 w-4" />
                Regenerate
              </Button>
              <Button onClick={handleExport} disabled={isGenerating}>
                <FileDown className="mr-2 h-4 w-4" />
                Finalize &amp; Export
              </Button>
            </div>
          </div>
          <div className="grid gap-8 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Student Exam</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setIsEditingExam(!isEditingExam)} disabled={isGenerating}>
                  {isEditingExam ? <Check className="mr-2 h-4 w-4" /> : <Pencil className="mr-2 h-4 w-4" />}
                  {isEditingExam ? 'Done' : 'Edit'}
                </Button>
              </CardHeader>
              <CardContent>
                {isGenerating ? (
                  <div className="space-y-4 p-6">
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-8 w-1/2" />
                  </div>
                ) : (
                  <ExamDisplay exam={exam} isEditing={isEditingExam} value={examStr} onChange={setExamStr} />
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Teacher's Answer Key</CardTitle>
                 <Button variant="ghost" size="sm" onClick={() => setIsEditingKey(!isEditingKey)} disabled={isGenerating}>
                  {isEditingKey ? <Check className="mr-2 h-4 w-4" /> : <Pencil className="mr-2 h-4 w-4" />}
                  {isEditingKey ? 'Done' : 'Edit'}
                </Button>
              </CardHeader>
              <CardContent>
                {isGenerating ? (
                  <div className="space-y-4 p-6">
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-8 w-1/2" />
                  </div>
                ) : (
                  <AnswerKeyDisplay answerKey={answerKey} isEditing={isEditingKey} value={keyStr} onChange={setKeyStr} />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
