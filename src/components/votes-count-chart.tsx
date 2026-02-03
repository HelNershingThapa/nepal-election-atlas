import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from 'recharts'
import type { TooltipContentProps, YAxisTickContentProps } from 'recharts'

import type { ChartConfig } from '@/components/ui/chart'
import type { ResultCandidate } from '@/types/elections'
import { ChartContainer, ChartTooltip } from '@/components/ui/chart'
import { getPartyColor, parties } from '@/data/constants'
import { SymbolImage } from '@/components/symbol-image'

export const description = 'A mixed bar chart'

export function TopVotesChart({
  candidates,
}: {
  candidates: Array<ResultCandidate>
}) {
  const chartConfig: ChartConfig = Object.entries(parties).reduce(
    (acc, [partyId, party]) => {
      acc[partyId] = { label: party.name, color: party.color }
      return acc
    },
    { votes: { label: 'Votes' } } as ChartConfig,
  )

  const topCandidates = candidates
    .sort((a, b) => b.votes - a.votes)
    .slice(0, 5)
    .map((candidate) => ({
      ...candidate,
      fill: getPartyColor(candidate.partyId),
    }))

  const CandidateTick = ({ x, y, payload }: YAxisTickContentProps) => {
    const candidate = topCandidates[payload.index]

    return (
      <g transform={`translate(${x},${y})`}>
        <foreignObject x={-24} y={-12} width={24} height={24}>
          <SymbolImage partyId={candidate.partyId} />
        </foreignObject>
      </g>
    )
  }

  const CandidateTooltipContent = ({
    active,
    payload,
  }: TooltipContentProps<string | number, string>) => {
    if (!active || !payload?.length) return null
    const candidate = payload[0]?.payload
    if (!candidate) return null

    return (
      <div className="border-border/50 bg-background grid min-w-48 gap-2 rounded-lg border px-3 py-2 text-xs shadow-xl">
        <div className="flex items-center gap-2">
          <img
            src={`https://result.election.gov.np/Images/Candidate/${candidate.id}.jpg`}
            alt={candidate.name}
            className="size-8 rounded object-cover"
          />
          <div className="flex flex-col">
            <span className="text-sm font-semibold">{candidate.name}</span>
            <span className="text-[11px] text-muted-foreground">
              {candidate.partyName}
            </span>
          </div>
          <div className="ml-auto">
            <SymbolImage partyId={candidate.partyId} />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Votes</span>
          <span className="font-mono font-medium">
            {candidate.votes.toLocaleString()}
          </span>
        </div>
      </div>
    )
  }

  return (
    <ChartContainer config={chartConfig}>
      <BarChart
        accessibilityLayer
        data={topCandidates}
        layout="vertical"
        margin={{
          right: 40,
        }}
      >
        <CartesianGrid horizontal={false} />
        <YAxis
          dataKey="partyId"
          type="category"
          tickLine={false}
          axisLine={false}
          tick={CandidateTick}
          tickMargin={0}
          width={32}
        />
        <XAxis
          dataKey="votes"
          axisLine={true}
          type="number"
          tickFormatter={(value) => value.toLocaleString()}
          hide
        />
        <ChartTooltip cursor={false} content={CandidateTooltipContent} />
        <Bar dataKey="votes" radius={5}>
          <LabelList
            dataKey="votes"
            position="right"
            offset={8}
            className="fill-foreground"
            fontSize={12}
            formatter={(v) => v?.toLocaleString()}
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}
