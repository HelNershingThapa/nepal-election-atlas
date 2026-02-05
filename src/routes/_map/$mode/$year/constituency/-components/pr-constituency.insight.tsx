import { Route } from '../$slug'
import { Demographics } from '@/components/demography'
import { ProportionalRepresentation } from '@/components/proportional-representation'

export const PRConstituencyInsight = () => {
  const { parties79, genderDemography, ageDemography } = Route.useLoaderData()

  return (
    <>
      <ProportionalRepresentation parties={parties79} />
      <Demographics
        genderDemography={genderDemography!}
        ageDemography={ageDemography!}
      />
      <p>COMING SOON....</p>
    </>
  )
}
