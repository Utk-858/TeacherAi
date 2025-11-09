'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import type { ExamReport } from '@/lib/types';

const chartConfig = {
  studentScore: {
    label: 'Student Score',
    color: 'hsl(var(--chart-1))',
  },
  classAverage: {
    label: 'Class Average',
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

export default function StudentMarksChart({ data }: { data: ExamReport[] }) {
  const chartData = data.map((report) => ({
    name: report.subject,
    studentScore: report.score,
    classAverage: Math.round(report.classAverage),
  }));

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <BarChart accessibilityLayer data={chartData}>
        <CartesianGrid vertical={false} />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => `${value}%`}
        />
        <XAxis
          dataKey="name"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="studentScore" fill="var(--color-studentScore)" radius={4} />
        <Bar dataKey="classAverage" fill="var(--color-classAverage)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}
