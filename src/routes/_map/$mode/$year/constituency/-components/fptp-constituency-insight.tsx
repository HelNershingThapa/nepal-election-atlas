import { Route } from '../$slug'
import { ProportionalRepresentation } from '@/components/proportional-representation'
import { HistoricalContext } from '@/components/historical-context'
import { Demographics } from '@/components/demography'
import { WinningMargin } from '@/components/winning-margin'
import { TopVotesChart } from '@/components/votes-count-chart'
import { Candidacies } from '@/components/candidacies'

export const FPTPConstituencyInsight = () => {
  const {
    candidates79,
    candidates82,
    constituencyPercentiles,
    genderDemography,
    ageDemography,
    parties79,
    constituencyKey,
  } = Route.useLoaderData()

  return (
    <>
      <TopVotesChart candidates={candidates79} />
      <WinningMargin
        candidates={candidates79}
        percentile={constituencyPercentiles.get(constituencyKey)}
      />
      <HistoricalContext />
      <Demographics
        genderDemography={genderDemography!}
        ageDemography={ageDemography!}
      />
      <Candidacies candidates79={candidates79} candidates82={candidates82} />
      <ProportionalRepresentation parties={parties79} />
    </>
  )
}
