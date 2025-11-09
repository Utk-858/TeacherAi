'use client';

import { Line, LineChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from 'recharts';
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

export default function SubjectTrendChart({ data }: { data: ExamReport[] }) {
  const chartData = data.map((report) => ({
    name: report.examName,
    studentScore: report.score,
    classAverage: Math.round(report.classAverage),
  }));

  return (
    <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
        <LineChart
            accessibilityLayer
            data={chartData}
            margin={{
            top: 5,
            right: 20,
            left: -10,
            bottom: 5,
            }}
        >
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
                axisLine={false}
                tickMargin={10}
                tickFormatter={(value) => value.slice(0, 10)}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Line
                dataKey="studentScore"
                type="monotone"
                stroke="var(--color-studentScore)"
                strokeWidth={2}
                dot={{
                    fill: "var(--color-studentScore)",
                }}
                activeDot={{
                    r: 6,
                }}
            />
            <Line
                dataKey="classAverage"
                type="monotone"
                stroke="var(--color-classAverage)"
                strokeWidth={2}
                strokeDasharray="3 3"
                dot={false}
            />
        </LineChart>
    </ChartContainer>
  );
}
