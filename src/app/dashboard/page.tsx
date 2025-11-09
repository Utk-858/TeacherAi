'use client';

import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { ArrowRight, Users, Search, ArrowUp } from 'lucide-react';
import Link from 'next/link';
import { students } from '@/lib/mock-data';
import PageHeader from '@/components/page-header';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { placeholderImages } from '@/lib/placeholder-images';
import { Input } from '@/components/ui/input';

function getScoreVariant(score: number) {
  if (score >= 90) return 'default';
  if (score >= 70) return 'secondary';
  return 'destructive';
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('');
}

export default function DashboardPage() {
  const [searchTerm, setSearchTerm] = React.useState('');
  
  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase())
  );


  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Aarav's Dashboard"
        description="Your high-level view of all students in your class."
      />

      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{students.length}</div>
            <p className="text-xs text-muted-foreground">
              +2 from last semester
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Class Average
            </CardTitle>
            <div className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">84%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600 flex items-center">
                <ArrowUp className="h-3 w-3 mr-1" />
                +1.5% from last exam
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Student Overview</CardTitle>
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search students..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredStudents.map((student) => (
               <Card key={student.id} className="group flex transform flex-col transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg">
                <Link href={`/student/${student.id}`} className="flex h-full flex-col">
                  <CardContent className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                    <Avatar className="h-20 w-20 mb-4">
                      <AvatarImage
                        src={
                          placeholderImages.find(
                            (img) => img.id === `student-${student.id}`
                          )?.imageUrl
                        }
                        alt={student.name}
                      />
                      <AvatarFallback className="text-2xl">
                        {getInitials(student.name)}
                      </AvatarFallback>
                    </Avatar>
                    <p className="font-semibold">{student.name}</p>
                    <p className="text-sm text-muted-foreground mb-2">{student.class}</p>
                     <Badge variant={getScoreVariant(student.overallScore)}>
                      {student.overallScore}% Overall
                    </Badge>
                  </CardContent>
                  <CardFooter className="p-4 bg-muted/50 justify-center">
                     <div className="text-sm font-medium text-primary flex items-center group-hover:underline">
                        View Profile
                        <ArrowRight className="ml-2 h-4 w-4 transform transition-transform duration-200 group-hover:translate-x-1" />
                     </div>
                  </CardFooter>
                </Link>
              </Card>
            ))}
        </CardContent>
      </Card>
    </div>
  );
}
