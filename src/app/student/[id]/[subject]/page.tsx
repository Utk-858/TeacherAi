
'use client';

import { notFound, useParams } from 'next/navigation';
import { studentProfiles } from '@/lib/mock-data';
import PageHeader from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { placeholderImages } from '@/lib/placeholder-images';
import { Lightbulb, FileDown } from 'lucide-react';
import SubjectTrendChart from './subject-trend-chart';
import { Button } from '@/components/ui/button';
import jsPDF from 'jspdf';
import { useToast } from '@/hooks/use-toast';
import type { ExamReport } from '@/lib/types';


function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('');
}

function getScoreVariant(score: number) {
  if (score >= 90) return 'default';
  if (score >= 70) return 'secondary';
  return 'destructive';
}

function formatSubjectName(str: string) {
  if (!str) return '';
  return decodeURIComponent(str)
    .split(' ')
    .map(word => {
        if (word.toLowerCase() === 'ii') return 'II';
        return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

export default function SubjectAnalysisPage() {
  const params = useParams<{ id: string; subject: string }>();
  const { toast } = useToast();

  const profile = studentProfiles.find((p) => p.student.id === Number(params.id));

  if (!profile) {
    notFound();
  }

  const { student } = profile;
  const studentAvatar = placeholderImages.find(
    (img) => img.id === `student-${student.id}`
  );

  const subjectName = formatSubjectName(params.subject as string);
  const subjectNameKey = (params.subject as string).split('%20').map((w, i) => i > 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w).join('');

  // Hardcoded data to ensure the page always renders correctly.
  const subjectExamHistory: ExamReport[] = [
      { id: 1, examName: `${subjectName} Mid-Term`, subject: subjectName, date: '2023-10-15', score: 88, classAverage: 82 },
      { id: 2, examName: `${subjectName} Unit Quiz`, subject: subjectName, date: '2023-11-01', score: 82, classAverage: 85 },
      { id: 3, examName: `${subjectName} Final Exam`, subject: subjectName, date: '2023-12-10', score: 91, classAverage: 86 },
  ];


  const subjectPerformanceSummary = `
    In ${subjectName}, ${student.name} demonstrates a solid and improving performance trend. 
    Early assessments showed scores around the class average, but recent exam results indicate a significant upward trajectory, 
    particularly in grasping core concepts. While there was a slight dip in the "Unit Quiz," recovery was swift in the subsequent final exam, 
    showcasing resilience and effective study habits. Areas for continued focus include advanced problem-solving under time constraints.
  `;

  const handleDownloadReport = (report: ExamReport) => {
    const doc = new jsPDF();

    // This is a simplified, hardcoded report structure.
    // In a real application, this would be dynamically generated based on saved evaluation data.
    doc.setFontSize(22);
    doc.text(`Evaluation Report: ${report.examName}`, 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text(`Student: ${student.name}`, 20, 40);
    doc.text(`Subject: ${report.subject}`, 20, 47);
    doc.text(`Date: ${report.date}`, 140, 40);

    doc.line(20, 55, 190, 55);

    doc.setFontSize(16);
    doc.text('Score', 20, 68);
    doc.setFontSize(28);
    doc.text(`${report.score}/100`, 20, 80);
    
    doc.setFontSize(12);
    doc.text(`(Class Average: ${Math.round(report.classAverage)}%)`, 20, 87);

    doc.setFontSize(16);
    doc.text('AI-Generated Insights', 20, 105);
    doc.setFontSize(12);
    const reasoningLines = doc.splitTextToSize(`This is a hardcoded analysis for the "${report.examName}". ${student.name} performed well on questions related to core theories but struggled with practical application problems, suggesting a need for more hands-on practice.`, 170);
    doc.text(reasoningLines, 20, 115);

    doc.setFontSize(16);
    doc.text('Question Breakdown (Sample)', 20, 140);
    doc.setFontSize(10);
    doc.text("Q1: Theory of Relativity - Correct (5/5)", 25, 150);
    doc.text("Q2: Kinematics Problem - Incorrect (2/5) - Minor calculation error.", 25, 157);
    doc.text("Q3: Thermodynamics Law - Correct (5/5)", 25, 164);

    doc.save(`${student.name.replace(/ /g, '_')}-${report.examName.replace(/ /g, '_')}-Report.pdf`);

     toast({
        title: 'Report Downloaded',
        description: `The report for "${report.examName}" has been saved.`,
      });
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={studentAvatar?.imageUrl} alt={student.name} />
          <AvatarFallback className="text-xl">
            {getInitials(student.name)}
          </AvatarFallback>
        </Avatar>
        <div>
          <PageHeader title={subjectName} description={`Performance analysis for ${student.name}.`} />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Card>
              <CardHeader>
                  <CardTitle>Performance Trend</CardTitle>
                  <CardDescription>Student score vs. class average over time.</CardDescription>
              </CardHeader>
              <CardContent>
                  <SubjectTrendChart data={subjectExamHistory} />
              </CardContent>
          </Card>
           <Card>
              <CardHeader>
                <CardTitle>Trend Data</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Exam Name</TableHead>
                      <TableHead className="text-center">Student Score</TableHead>
                      <TableHead className="text-center">Class Average</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subjectExamHistory.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell className="font-medium">{report.examName}</TableCell>
                        <TableCell className="text-center">{report.score}%</TableCell>
                        <TableCell className="text-center">{Math.round(report.classAverage)}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
        </div>
        <Card className="border-accent/50 bg-accent/20 lg:col-span-1">
            <CardHeader className="flex-row gap-4 space-y-0">
            <div className="mt-1">
                <Lightbulb className="h-6 w-6 text-accent" />
            </div>
            <div>
                <CardTitle className="text-lg text-foreground/90">
                AI Subject Summary
                </CardTitle>
                <CardDescription className="text-foreground/70">
                Generated based on subject-specific performance.
                </CardDescription>
            </div>
            </CardHeader>
            <CardContent>
            <p className="leading-relaxed">{subjectPerformanceSummary}</p>
            </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Assessment History</CardTitle>
          <CardDescription>
            Detailed reports for all assessments in {subjectName}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Exam Name</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Class Average</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subjectExamHistory.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-medium">{report.examName}</TableCell>
                  <TableCell>{report.date}</TableCell>
                  <TableCell>
                    <Badge variant={getScoreVariant(report.score)}>
                      {report.score}%
                    </Badge>
                  </TableCell>
                  <TableCell>{Math.round(report.classAverage)}%</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleDownloadReport(report)}>
                      <FileDown className="mr-2 h-4 w-4" />
                      Download Report
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
