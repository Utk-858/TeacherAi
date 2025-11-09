import { notFound } from 'next/navigation';
import { studentProfiles } from '@/lib/mock-data';
import PageHeader from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { placeholderImages } from '@/lib/placeholder-images';
import { Lightbulb, Book, ArrowRight } from 'lucide-react';
import StudentMarksChart from '@/app/student/student-marks-chart';
import SubjectCompositionChart from '@/app/student/subject-composition-chart';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('');
}

export default function StudentProfilePage({
  params,
}: {
  params: { id: string };
}) {
  const profile = studentProfiles.find((p) => p.student.id === Number(params.id));

  if (!profile) {
    notFound();
  }

  const { student, examHistory, subjectPerformance } = profile;
  const studentAvatar = placeholderImages.find(
    (img) => img.id === `student-${student.id}`
  );

  const subjects = Array.from(new Set(examHistory.map(exam => exam.subject)));


  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Avatar className="h-20 w-20">
          <AvatarImage src={studentAvatar?.imageUrl} alt={student.name} />
          <AvatarFallback className="text-2xl">
            {getInitials(student.name)}
          </AvatarFallback>
        </Avatar>
        <PageHeader title={student.name} description={student.class} />
      </div>

      <Card className="border-accent/50 bg-accent/20">
        <CardHeader className="flex-row gap-4 space-y-0">
          <div className="mt-1">
            <Lightbulb className="h-6 w-6 text-accent" />
          </div>
          <div>
            <CardTitle className="text-lg text-foreground/90">
              AI Performance Summary
            </CardTitle>
            <CardDescription className="text-foreground/70">
              Generated based on all past grade reports.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <p className="leading-relaxed">{student.performanceSummary}</p>
        </CardContent>
      </Card>

      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Student Marks vs. Class Average</CardTitle>
          </CardHeader>
          <CardContent>
            <StudentMarksChart data={examHistory} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Subject Performance Composition</CardTitle>
          </CardHeader>
          <CardContent>
            <SubjectCompositionChart data={subjectPerformance} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Subject Drill-Down</CardTitle>
          <CardDescription>Click on a subject to view a detailed performance analysis.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {subjects.map((subject) => (
             <Card key={subject} className="flex flex-col">
              <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                  <Book className="h-6 w-6 text-primary" />
                  <CardTitle className="text-base font-semibold">{subject}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                 <p className="text-xs text-muted-foreground">
                    {examHistory.filter(e => e.subject === subject).length} assessments recorded.
                 </p>
              </CardContent>
              <CardFooter>
                 <Button asChild variant="outline" size="sm" className="w-full">
                    <Link href={`/student/${student.id}/${subject.toLowerCase()}`}>
                        View Analysis
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </CardContent>
      </Card>

    </div>
  );
}
