import { Route } from '../$slug'
import { Demographics } from '@/components/demography'
import { FPTPContrast } from '@/components/fptp-contrast'
import { ProportionalRepresentation } from '@/components/proportional-representation'

export const PRConstituencyInsight = () => {
  const { candidates, parties, genderDemography, ageDemography } =
    Route.useLoaderData()

  return (
    <>
      <ProportionalRepresentation parties={parties} />
      <FPTPContrast candidates={candidates} parties={parties} />
      <Demographics
        genderDemography={genderDemography!}
        ageDemography={ageDemography!}
      />
    </>
  )
}
