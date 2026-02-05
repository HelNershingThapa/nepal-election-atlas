import { createFileRoute, useParams } from '@tanstack/react-router'
import {
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

export const Route = createFileRoute('/_map/$mode/$year/constituency/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { mode, year } = useParams({ strict: false })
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

function ModeExplanation({ mode }: { mode: 'fptp' | 'pr' }) {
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

function NationalSnapshot({ mode }: { mode: 'fptp' | 'pr' }) {
  return (
    <div className="space-y-1 text-sm text-gray-700">
      <h4 className="font-semibold">National snapshot</h4>
      {mode === 'fptp' ? (
        <ul className="list-none space-y-1">
          <li>
            <strong>Total constituencies:</strong> 165
          </li>
          <li>
            <strong>Seats decided:</strong> 165
          </li>
          <li>
            <strong>Leading party:</strong> Nepali Congress (57 seats)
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
            <strong>Parties represented:</strong> 7
          </li>
          <li>
            <strong>Largest vote share:</strong> CPN (UML)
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
