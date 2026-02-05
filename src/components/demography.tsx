import { Mars, Transgender, Venus } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from 'recharts'
import type { AgeDemography, GenderDemography } from '@/types/demography'
import type { ChartConfig } from '@/components/ui/chart'
import { Separator } from '@/components/ui/separator'
import { CircularProgress } from '@/components/circular-progress'
import { cn } from '@/lib/utils'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'

export const Demographics = ({
  genderDemography,
  ageDemography,
}: {
  genderDemography: GenderDemography
  ageDemography: AgeDemography
}) => {
  const population =
    genderDemography.Male + genderDemography.Female + genderDemography.Other

  return (
    <div className="flex flex-col">
      <div className="flex justify-between items-baseline">
        <Label className="font-semibold text-lg tracking-tight leading-0">
          Voters Demographics
        </Label>
        <span className="text-xs text-muted-foreground">2082</span>
      </div>
      <Separator className="my-2 mb-3" />
      <Tabs defaultValue="gender" className="justify-self-end">
        <div className="flex justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase text-muted-foreground font-semibold">
              Population
            </span>
            <span className="text-base uppercase text-gray-600 font-semibold">
              {population.toLocaleString('en-IN')}
            </span>
          </div>
          <TabsList className="ml-auto">
            <TabsTrigger value="gender" className="w-20">
              Gender
            </TabsTrigger>
            <TabsTrigger value="age" className="w-20">
              Age
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="gender">
          <GenderDemography genderDemography={genderDemography} />
        </TabsContent>
        <TabsContent value="age">
          <AgeDemography ageDemography={ageDemography} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

const chartConfig = {
  count: {
    label: 'Count',
    color: 'var(--chart-2)',
  },
  label: {
    color: 'var(--background)',
  },
} satisfies ChartConfig

const AgeDemography = ({ ageDemography }: { ageDemography: AgeDemography }) => {
  const keys = Object.keys(ageDemography).filter((key) => /^[0-9]+$/.test(key))
  const chartie = keys.map((key, idx) => {
    const nextKey = keys[idx + 1]
    return {
      group: nextKey ? `${key}-${nextKey}` : `${key}+`,
      count: (ageDemography as any)[key],
    }
  })

  return (
    <ChartContainer config={chartConfig}>
      <BarChart
        accessibilityLayer
        data={chartie}
        layout="vertical"
        margin={{
          right: 40,
        }}
      >
        <CartesianGrid horizontal={false} />
        <XAxis dataKey="count" type="number" hide />
        <YAxis
          dataKey="group"
          type="category"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          minTickGap={0}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="line" />}
        />
        <Bar
          dataKey="count"
          layout="vertical"
          fill="var(--color-count)"
          radius={4}
        >
          <LabelList
            dataKey="count"
            position="right"
            offset={4}
            className="fill-foreground font-medium"
            fontSize={12}
            formatter={(lol: number) => lol.toLocaleString()}
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}

const GenderDemography = ({
  genderDemography,
}: {
  genderDemography: GenderDemography
}) => {
  const male = genderDemography.Male
  const female = genderDemography.Female
  const other = genderDemography.Other
  const total = male + female

  const config = [
    {
      label: 'Male',
      value: male,
      icon: Mars,
      color: 'text-male',
      progressClassName: 'stroke-male',
    },
    {
      label: 'Female',
      value: female,
      icon: Venus,
      color: 'text-female',
      progressClassName: 'stroke-female',
    },
    ...(other > 0
      ? [
          {
            label: 'Other',
            value: other,
            icon: Transgender,
          },
        ]
      : []),
  ].sort((a, b) => b.value - a.value)

  return (
    <div className={cn('flex justify-around gap-8')}>
      {config.map((genderConfig) => (
        <div
          className="flex flex-col items-center gap-2 relative"
          key={genderConfig.label}
        >
          <CircularProgress
            labelClassName={cn(
              'text-sm font-bold mt-6',
              genderConfig.color,
              config.length === 2 && 'text-lg',
            )}
            progressClassName={cn(genderConfig.progressClassName)}
            showLabel
            size={config.length === 2 ? 169 : 115}
            strokeWidth={config.length === 2 ? 16 : 10}
            renderLabel={(value) => `${value}%`}
            value={Number(((genderConfig.value / total) * 100).toFixed(1))}
          />
          <genderConfig.icon
            className={cn(
              genderConfig.color,
              'absolute top-8 left-1/2 -translate-x-1/2',
              config.length === 2 && 'top-12',
            )}
            size={config.length === 2 ? 32 : 24}
          />
          <span
            className={cn(
              'font-semibold uppercase text-muted-foreground',
              genderConfig.color,
            )}
          >
            {genderConfig.label}
          </span>
          <span className={cn('font-semibold', genderConfig.color)}>
            {genderConfig.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  )
}
