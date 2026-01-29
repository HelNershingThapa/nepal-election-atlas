import { Bar, BarChart, XAxis, YAxis } from 'recharts'

import type { Candidate2079 } from '@/types/results'
import type { ChartConfig } from '@/components/ui/chart'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { parties } from '@/data/constants'
import { SymbolImage } from '@/components/symbol-image'

export const description = 'A mixed bar chart'

const chartData = [
  { browser: 'chrome', votes: 275, fill: 'var(--color-chrome)' },
  { browser: 'safari', votes: 200, fill: 'var(--color-safari)' },
  { browser: 'firefox', votes: 187, fill: 'var(--color-firefox)' },
  { browser: 'edge', votes: 173, fill: 'var(--color-edge)' },
  { browser: 'other', votes: 90, fill: 'var(--color-other)' },
]

// const chartConfig = {
//   votes: {
//     label: 'Votes',
//   },
//   'राष्ट्रिय प्रजातन्त्र पार्टी': {
//     label: 'राष्ट्रिय प्रजातन्त्र पार्टी',
//     color: 'var(--chart-1)',
//   },
//   safari: {
//     label: 'Safari',
//     color: 'var(--chart-2)',
//   },
//   firefox: {
//     label: 'Firefox',
//     color: 'var(--chart-3)',
//   },
//   edge: {
//     label: 'Edge',
//     color: 'var(--chart-4)',
//   },
//   other: {
//     label: 'Other',
//     color: 'var(--chart-5)',
//   },
// } satisfies ChartConfig

export function TopVotesChart({
  candidates,
}: {
  candidates: Array<Candidate2079>
}) {
  const chartConfig: ChartConfig = Object.entries(parties).reduce(
    (acc, [symbolId, party]) => {
      acc[symbolId] = { label: party.name, color: party.color }
      return acc
    },
    { votes: { label: 'Votes' } } as ChartConfig,
  )

  const topCandidates = candidates
    .sort((a, b) => b.TotalVoteReceived - a.TotalVoteReceived)
    .slice(0, 5)
    .map((candidate) => ({
      ...candidate,
      fill: parties[candidate.SymbolID]?.color || 'var(--color-gray)',
    }))

  return (
    <ChartContainer config={chartConfig}>
      <BarChart
        accessibilityLayer
        data={topCandidates}
        layout="vertical"
        margin={{
          left: 0,
        }}
      >
        <YAxis
          dataKey="PoliticalPartyName"
          type="category"
          tickLine={false}
          axisLine={false}
          tick={(props) => {
            const {
              payload: { value },
            } = props
            return (
              <div {...props}>
                <SymbolImage symbolId={String(value)} />
              </div>
            )
          }}
        />
        <XAxis
          dataKey="TotalVoteReceived"
          axisLine={false}
          type="number"
          hide
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent hideLabel />}
        />
        <Bar dataKey="TotalVoteReceived" layout="vertical" radius={5} />
      </BarChart>
    </ChartContainer>
  )
}
