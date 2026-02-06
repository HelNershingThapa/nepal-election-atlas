import { Route } from '../$slug'
import { Demographics } from '@/components/demography'
import { FPTPContrast } from '@/components/fptp-contrast'
import { ProportionalRepresentation } from '@/components/proportional-representation'

export const PRConstituencyInsight = () => {
  const { candidates79, parties79, genderDemography, ageDemography } =
    Route.useLoaderData()

  return (
    <>
      <ProportionalRepresentation parties={parties79} />
      <Demographics
        genderDemography={genderDemography!}
        ageDemography={ageDemography!}
      />
      <FPTPContrast candidates={candidates79} parties={parties79} />
    </>
  )
}
