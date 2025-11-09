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
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { FileDown, GraduationCap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { studentProfiles, students } from '@/lib/mock-data';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import type { StudentProfile } from '@/lib/types';

function getGrade(score: number): string {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B';
  if (score >= 60) return 'C';
  if (score >= 50) return 'D';
  return 'F';
}

export default function ReportCardGeneratorPage() {
  const [selectedStudentId, setSelectedStudentId] = React.useState('');
  const [academicYear, setAcademicYear] = React.useState('2023-2024');
  const [studentProfile, setStudentProfile] =
    React.useState<StudentProfile | null>(null);

  const { toast } = useToast();

  React.useEffect(() => {
    if (selectedStudentId) {
      const profile = studentProfiles.find(
        (p) => p.student.id === Number(selectedStudentId)
      );
      setStudentProfile(profile || null);
    } else {
      setStudentProfile(null);
    }
  }, [selectedStudentId]);

  const handleDownloadReportCard = () => {
    if (!studentProfile) {
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: 'Please select a student first.',
      });
      return;
    }

    const { student, subjectPerformance, performanceSummary } = studentProfile;

    const doc = new jsPDF();

    // School Header
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('Maple Leaf Academy', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Official Student Report Card', 105, 28, { align: 'center' });

    // Student Details
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Student Information', 20, 45);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Name: ${student.name}`, 20, 55);
    doc.text(`Class: ${student.class}`, 20, 62);
    doc.text(`Academic Year: ${academicYear}`, 130, 55);
    doc.text(`Roll Number: ${student.id}`, 130, 62);

    doc.line(20, 70, 190, 70); // Separator

    // Academic Performance Table
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Academic Performance', 20, 80);

    const tableHeaders = [['Subject', 'Final Score', 'Grade']];
    const tableBody = subjectPerformance.map(subject => [
        subject.subject,
        `${subject.score}%`,
        getGrade(subject.score)
    ]);

    doc.autoTable({
        head: tableHeaders,
        body: tableBody,
        startY: 85,
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185], textColor: 255 },
        styles: { cellPadding: 3, fontSize: 11 },
    });
    
    let finalY = (doc as any).lastAutoTable.finalY + 15;

    // AI Performance Summary
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('AI-Generated Performance Summary', 20, finalY);
    finalY += 8;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    const summaryLines = doc.splitTextToSize(student.performanceSummary, 170);
    doc.text(summaryLines, 20, finalY);
    finalY += summaryLines.length * 5 + 10;
    
    // Footer
    doc.line(20, finalY, 190, finalY);
    doc.setFontSize(10);
    doc.text('Signature of Principal', 20, finalY + 10);
    doc.text('Date of Issue: ' + new Date().toLocaleDateString(), 190, finalY + 10, { align: 'right' });


    doc.save(`Report-Card-${student.name.replace(/ /g, '_')}-${academicYear}.pdf`);
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Report Card Generator"
        description="Create and download official yearly report cards for your students."
      />

      <Card>
        <CardHeader>
          <CardTitle>Select Student</CardTitle>
          <CardDescription>
            Choose a student and the academic year to generate their report card.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="student-select">Student</Label>
            <Select onValueChange={setSelectedStudentId} value={selectedStudentId}>
              <SelectTrigger id="student-select">
                <SelectValue placeholder="Select a student..." />
              </SelectTrigger>
              <SelectContent>
                {students.map((student) => (
                  <SelectItem key={student.id} value={String(student.id)}>
                    {student.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="academic-year">Academic Year</Label>
            <Input
              id="academic-year"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button
            onClick={handleDownloadReportCard}
            disabled={!selectedStudentId}
          >
            <FileDown className="mr-2 h-4 w-4" />
            Generate & Download PDF
          </Button>
        </CardFooter>
      </Card>
      
      {studentProfile && (
        <div>
            <h2 className="text-2xl font-bold tracking-tight mb-4">Report Card Preview</h2>
             <Card className="shadow-lg">
                <CardContent className="p-8">
                    <div className="flex justify-center mb-4">
                        <div className="flex items-center gap-3">
                            <GraduationCap className="h-10 w-10 text-primary" />
                            <div className="text-center">
                                <h3 className="text-2xl font-bold">Maple Leaf Academy</h3>
                                <p className="text-muted-foreground">Official Student Report Card</p>
                            </div>
                        </div>
                    </div>

                     <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm my-6">
                        <div><span className="font-medium">Student Name:</span> {studentProfile.student.name}</div>
                        <div><span className="font-medium">Academic Year:</span> {academicYear}</div>
                        <div><span className="font-medium">Class:</span> {studentProfile.student.class}</div>
                        <div><span className="font-medium">Roll Number:</span> {studentProfile.student.id}</div>
                    </div>

                    <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center">
                            <span className="bg-card px-2 text-sm uppercase text-muted-foreground">
                            Academic Performance
                            </span>
                        </div>
                    </div>

                    <table className="w-full text-sm text-left">
                        <thead className="bg-muted">
                            <tr>
                                <th className="p-2 font-medium">Subject</th>
                                <th className="p-2 font-medium text-center">Final Score</th>
                                <th className="p-2 font-medium text-center">Grade</th>
                            </tr>
                        </thead>
                        <tbody>
                            {studentProfile.subjectPerformance.map(sub => (
                                <tr key={sub.subject} className="border-b">
                                    <td className="p-2">{sub.subject}</td>
                                    <td className="p-2 text-center">{sub.score}%</td>
                                    <td className="p-2 text-center font-medium">{getGrade(sub.score)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    
                    <div className="mt-6">
                        <h4 className="font-semibold text-sm mb-1">AI Performance Summary</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            {studentProfile.student.performanceSummary}
                        </p>
                    </div>

                    <div className="flex justify-between text-xs text-muted-foreground mt-12 pt-4 border-t">
                        <p>Signature of Principal</p>
                        <p>Date of Issue: {new Date().toLocaleDateString()}</p>
                    </div>

                </CardContent>
             </Card>
        </div>
      )}
    </div>
  );
}
