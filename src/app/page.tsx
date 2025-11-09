'use client';

import * as React from 'react';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ArrowRight,
  FileCheck2,
  FileText,
  LayoutDashboard,
  BookUser,
  Library,
  MessageCircle,
} from 'lucide-react';
import Link from 'next/link';
import PageHeader from '@/components/page-header';
import { Button } from '@/components/ui/button';

const featureCards = [
  {
    href: '/dashboard',
    icon: LayoutDashboard,
    title: 'Student Dashboard',
    description: 'Get a high-level overview of all student performance.',
  },
  {
    href: '/exam-generation',
    icon: FileText,
    title: 'Exam Generation',
    description: 'Create draft exams from your context library resources.',
  },
  {
    href: '/exam-evaluator',
    icon: FileCheck2,
    title: 'Exam Evaluator',
    description:
      "Upload a student's exam and an answer key for AI evaluation.",
  },
  {
    href: '/report-card-generator',
    icon: BookUser,
    title: 'Report Card Generator',
    description: 'Generate and download official yearly report cards.',
  },
  {
    href: '/context-library',
    icon: Library,
    title: 'Context Library',
    description: 'Manage resources for exam and assistant context.',
  },
  {
    href: '/help-assistant',
    icon: MessageCircle,
    title: 'Help Assistant',
    description: 'Ask questions and get help with lesson planning.',
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Welcome back, Aarav!"
        description="What would you like to accomplish today? Let's choose a tool to get started!"
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featureCards.map((feature) => (
          <Card
            key={feature.href}
            className="group flex transform flex-col transition-transform duration-200 hover:-translate-y-1 hover:shadow-xl"
          >
            <Link href={feature.href} className="flex h-full flex-col">
              <CardHeader className="flex-1">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <feature.icon className="h-6 w-6" />
                </div>
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
              <div className="p-6 pt-0">
                <Button variant="ghost" size="sm" className="-ml-4">
                  Go to {feature.title}
                  <ArrowRight className="ml-2 h-4 w-4 transform transition-transform duration-200 group-hover:translate-x-1" />
                </Button>
              </div>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
