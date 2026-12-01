import { createFileRoute } from '@tanstack/react-router'
import { ensureMapParams } from '@/routes/-map-year'
import { getNationalSnapshot } from '@/domain/insights'
import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

export const Route = createFileRoute('/_map/$mode/$year/constituency/')({
  beforeLoad: ({ params }) => ensureMapParams(params),
  component: RouteComponent,
})

function RouteComponent() {
  const { mode, year } = Route.useParams()
  return (
    <>
      <SheetHeader>
        <SheetTitle>Constituency Results</SheetTitle>
        <SheetDescription>
          {mode === 'fptp'
            ? 'First-Past-the-Post results · ' + year
            : 'Proportional Representation results · ' + year}
        </SheetDescription>
      </SheetHeader>
      <div className="space-y-4 py-4 px-4">
        <ModeExplanation mode={mode} />
        <NationalSnapshot mode={mode} year={year} />
        <InteractionHint />
      </div>
    </>
  )
}

function ModeExplanation({ mode }: { mode: string }) {
  return (
    <div className="space-y-2 text-sm text-gray-700">
      <h4 className="font-semibold">How this works</h4>
      {mode === 'fptp' ? (
        <p>
          Nepal is divided into individual constituencies. In each constituency,
          voters choose <strong>one candidate</strong>, and the candidate with
          the <strong>highest number of votes wins the seat</strong>. This map
          shows results <strong>per constituency</strong>, based on the winning
          candidate.
        </p>
      ) : (
        <p>
          In the Proportional Representation system, voters cast their vote for
          a <strong>political party</strong>, not an individual candidate. Votes
          from all constituencies are <strong>aggregated nationally</strong>,
          and seats are allocated to parties{' '}
          <strong>in proportion to their total vote share</strong>.
        </p>
      )}
    </div>
  )
}

function NationalSnapshot({ mode, year }: { mode: string; year: string }) {
  const { fptp, pr } = getNationalSnapshot(Number(year))
  return (
    <div className="space-y-1 text-sm text-gray-700">
      <h4 className="font-semibold">National snapshot · {year}</h4>
      {mode === 'fptp' ? (
        <ul className="list-none space-y-1">
          <li>
            <strong>Total constituencies:</strong> {fptp.constituencies}
          </li>
          <li>
            <strong>Leading party:</strong>{' '}
            <span style={{ color: fptp.leadingParty.color }}>
              {fptp.leadingParty.name}
            </span>{' '}
            ({fptp.leadingPartySeats} seats)
          </li>
          <li className="text-xs text-gray-500">
            Based on declared FPTP results
          </li>
        </ul>
      ) : (
        <ul className="list-none space-y-1">
          <li>
            <strong>Total PR seats:</strong> 110
          </li>
          <li>
            <strong>Parties over the 3% threshold:</strong>{' '}
            {pr.partiesOverThreshold}
          </li>
          <li>
            <strong>Largest vote share:</strong>{' '}
            <span style={{ color: pr.largestVoteShareParty.color }}>
              {pr.largestVoteShareParty.name}
            </span>
          </li>
          <li className="text-xs text-gray-500">
            Seat allocation follows national vote totals and legal thresholds
          </li>
        </ul>
      )}
    </div>
  )
}

function InteractionHint() {
  return (
    <div className="text-sm text-gray-500 italic mt-4">
      Click a constituency on the map to view detailed results.
    </div>
  )
}
