'use client';

import * as React from 'react';
import { Label, Pie, PieChart } from 'recharts';

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import type { SubjectPerformance } from '@/lib/types';

const chartConfig = {
  score: {
    label: 'Score',
  },
  math: {
    label: 'Math',
    color: 'hsl(var(--chart-1))',
  },
  science: {
    label: 'Science',
    color: 'hsl(var(--chart-2))',
  },
  history: {
    label: 'History',
    color: 'hsl(var(--chart-3))',
  },
  literature: {
    label: 'Literature',
    color: 'hsl(var(--chart-4))',
  },
} satisfies ChartConfig;

export default function SubjectCompositionChart({ data }: { data: SubjectPerformance[] }) {
    
  const chartData = data.map((item) => ({
    name: item.subject,
    score: item.score,
    fill: `var(--color-${item.subject.toLowerCase()})`,
  }));

  const totalScore = React.useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.score, 0);
  }, [chartData]);
  
  const averageScore = React.useMemo(() => {
      return totalScore / chartData.length;
  }, [totalScore, chartData.length]);


  return (
    <ChartContainer
      config={chartConfig}
      className="mx-auto aspect-square max-h-[300px]"
    >
      <PieChart>
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent hideLabel />}
        />
        <Pie
          data={chartData}
          dataKey="score"
          nameKey="name"
          innerRadius="60%"
          strokeWidth={5}
        >
            <Label
            content={({ viewBox }) => {
              if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                return (
                  <text
                    x={viewBox.cx}
                    y={viewBox.cy}
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    <tspan
                      x={viewBox.cx}
                      y={viewBox.cy}
                      className="fill-foreground text-3xl font-bold"
                    >
                      {averageScore.toFixed(1)}%
                    </tspan>
                    <tspan
                      x={viewBox.cx}
                      y={(viewBox.cy || 0) + 24}
                      className="fill-muted-foreground"
                    >
                      Average
                    </tspan>
                  </text>
                )
              }
            }}
          />
        </Pie>
        <ChartLegend
          content={<ChartLegendContent nameKey="name" />}
          className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
        />
      </PieChart>
    </ChartContainer>
  );
}
