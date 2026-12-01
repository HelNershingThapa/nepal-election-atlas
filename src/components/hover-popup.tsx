import { Popup } from 'react-map-gl/maplibre'
import type { Popup as MaplibrePopup } from 'maplibre-gl'
import { useEffect, useRef } from 'react'
import type { DistrictInsights } from '@/utils/election-insights'
import { SymbolImage } from '@/components/symbol-image'

export interface HoverInfo {
  featureName: string
  featureType: string
  insights?: any
  districtInsights?: DistrictInsights | null
}

interface HoverPopupProps {
  hoverInfo: HoverInfo | null
}

export function HoverPopup({ hoverInfo }: HoverPopupProps) {
  const popupRef = useRef<MaplibrePopup>(null)
  const isDistrict = hoverInfo?.featureType === 'District'

  // Don't set popup position to make use of trackPointer
  useEffect(() => {
    popupRef.current?.trackPointer()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [popupRef.current])

  if (!hoverInfo) return null

  return (
    <Popup
      ref={popupRef}
      longitude={0}
      latitude={0}
      offset={[0, -15] as [number, number]}
      closeButton={false}
      closeOnClick={false}
      className="election-popup"
      anchor="bottom"
    >
      <div className="bg-white w-70 rounded-xl shadow-xl border border-gray-200 p-3 text-sm">
        <div className="font-bold text-gray-900 mb-2 border-b border-gray-100 pb-2">
          {hoverInfo.featureType === 'Constituency'
            ? `${hoverInfo.insights?.districtName || 'Unknown District'} - ${hoverInfo.featureName}`
            : `${hoverInfo.featureType}: ${hoverInfo.featureName}`}
        </div>

        {isDistrict && hoverInfo.districtInsights ? (
          <div className="space-y-2">
            <div className="font-semibold text-gray-700 text-xs mb-1 flex items-center">
              <span className="mr-1">🏛️</span> Seats Won
            </div>
            <div className="space-y-1.5">
              {hoverInfo.districtInsights.parties.map((party) => (
                <div key={party.partyId} className="flex items-center gap-2">
                  <SymbolImage partyId={party.partyId} />
                  <div className="flex-1 min-w-0">
                    <div className="text-gray-800 font-medium text-xs truncate">
                      {party.partyName}
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-gray-900">
                    {party.seats}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : hoverInfo.insights ? (
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <SymbolImage partyId={hoverInfo.insights.winner?.partyId || ''} />
              <div className="flex-1">
                <div className="font-semibold text-green-600 text-[10px] uppercase">
                  <span className="text-[9px]">🏆&nbsp;</span>Winner
                </div>
                <div className="text-gray-800 font-medium">
                  {hoverInfo.insights.winner?.name || 'N/A'}
                </div>
                <div className="font-medium text-xs text-muted-foreground">
                  {hoverInfo.insights.winner.party}
                </div>
                <div className="text-xs font-medium text-gray-700">
                  {hoverInfo.insights?.winner?.votes?.toLocaleString() || 0}{' '}
                  votes
                </div>
              </div>
            </div>
            {hoverInfo.insights.runnerUp?.name &&
              hoverInfo.insights.runnerUp.name !== 'N/A' && (
                <div className="flex items-center space-x-2">
                  <SymbolImage
                    partyId={hoverInfo.insights.runnerUp?.partyId || ''}
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-blue-700 uppercase text-[10px]">
                      <span className="text-[9px]">🥈&nbsp;</span>Runner-up
                    </div>
                    <div className="text-gray-800 font-medium">
                      {hoverInfo.insights.runnerUp.name}
                    </div>
                    <div className="text-muted-foreground text-xs font-medium">
                      {hoverInfo.insights.runnerUp.party}
                    </div>
                    <div className="text-xs font-medium text-gray-700">
                      {hoverInfo.insights.runnerUp.votes?.toLocaleString() || 0}{' '}
                      votes
                    </div>
                  </div>
                </div>
              )}

            <div className="border-t border-gray-100 pt-2 mt-2">
              <div className="font-semibold text-gray-700 text-xs mb-1 flex items-center">
                <span className="mr-1">📊</span> Results
              </div>
              <div className="grid grid-cols-1 gap-1 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Margin:</span>
                  <span className="font-medium">
                    {hoverInfo.insights.margin?.toLocaleString() || 0} votes (
                    {hoverInfo.insights.marginPercentage?.toFixed(1) || 0}
                    %)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Candidates:</span>
                  <span className="font-medium">
                    {hoverInfo.insights.totalCandidates || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Total votes:</span>
                  <span className="font-medium">
                    {hoverInfo.insights.totalVotes?.toLocaleString() || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-gray-500 text-xs italic">
            {hoverInfo.featureType === 'Province'
              ? 'Click to view province details'
              : 'No election data available'}
          </div>
        )}
      </div>
    </Popup>
  )
}
