import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Route } from '@/routes/_map/$districtId.$constituencyId'

export const HistoricalContext = () => {
  const { candidates79, candidates74 } = Route.useLoaderData()
  const winner74 = candidates74.find((c) => c.isElected)
  const winner79 = candidates79.find((c) => c.isElected)

  return (
    <div className="flex flex-col">
      <Label className="mb-2 text-lg font-semibold">Historical Context</Label>
      <Separator className="my-2 mb-3" />
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 border rounded p-3 bg-muted/50">
            <div className="font-medium mb-1">2074 Winner</div>
            {winner74 ? (
              <div>
                <div className="font-semibold text-lg">{winner74.name}</div>
                <div className="text-sm text-gray-600">
                  {winner74.partyName}
                </div>
                <div className="text-sm">
                  Votes: <span className="font-mono">{winner74.votes}</span>
                </div>
              </div>
            ) : (
              <div className="text-gray-500">No data</div>
            )}
          </div>
          <div className="flex-1 border rounded p-3 bg-muted/50">
            <div className="font-medium mb-1">2079 Winner</div>
            {winner79 ? (
              <div>
                <div className="font-semibold text-lg">{winner79.name}</div>
                <div className="text-sm text-gray-600">
                  {winner79.partyName}
                </div>
                <div className="text-sm">
                  Votes: <span className="font-mono">{winner79.votes}</span>
                </div>
              </div>
            ) : (
              <div className="text-gray-500">No data</div>
            )}
          </div>
        </div>
        {/* Optionally, add more context or comparison here */}
        {winner74 && winner79 && (
          <div className="mt-2 text-sm text-gray-700">
            {winner74.name === winner79.name ? (
              <span>
                <span className="font-semibold">{winner79.name}</span> retained
                the seat in both elections.
              </span>
            ) : (
              <span>
                <span className="font-semibold">{winner74.name}</span> was
                succeeded by{' '}
                <span className="font-semibold">{winner79.name}</span>.
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
