import { Route } from '../$slug'
import { HistoricalContext } from '@/components/historical-context'
import { Demographics } from '@/components/demography'
import { WinningMargin } from '@/components/victory-margin'
import { TopVotesChart } from '@/components/votes-count-chart'
import { Candidacies } from '@/components/candidacies'
import { PRContrast } from '@/components/pr-contrast'

export const FPTPConstituencyInsight = () => {
  const {
    candidates,
    parties,
    competitiveness,
    genderDemography,
    ageDemography,
  } = Route.useLoaderData()

  const winner = candidates.find((c) => c.isElected)

  return (
    <>
      <TopVotesChart candidates={candidates} />
      <WinningMargin
        candidates={candidates}
        competitiveness={competitiveness}
      />
      <HistoricalContext />
      <Candidacies />
      {winner && <PRContrast parties={parties} fptpWinner={winner} />}
      <Demographics
        genderDemography={genderDemography!}
        ageDemography={ageDemography!}
      />
    </>
  )
}
