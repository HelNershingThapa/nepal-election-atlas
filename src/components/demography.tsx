import { useQuery } from '@tanstack/react-query'
import { Mars, Transgender, Venus } from 'lucide-react'
import type { GenderDemography } from '@/types/miscellaneous'
import { Separator } from '@/components/ui/separator'
import { CircularProgress } from '@/components/circular-progress'
import { cn } from '@/lib/utils'
import { Label } from '@/components/ui/label'

export const Demographics = ({
  districtId,
  constituencyId,
}: {
  districtId: number
  constituencyId: number
}) => {
  const { data: demographics } = useQuery({
    queryKey: ['demographics', districtId, constituencyId],
    queryFn: async () => {
      const response = await fetch('data/demo_gender.json')
      const data = await response.json()
      return data as Array<GenderDemography>
    },
    staleTime: Infinity,
  })

  if (!demographics) {
    return null
  }

  const constituencyDemographics = demographics.find(
    (demography) =>
      demography.DistrictCd === districtId &&
      demography.F_CONST === constituencyId,
  )

  if (!constituencyDemographics) {
    return null
  }

  const male = constituencyDemographics.Male
  const female = constituencyDemographics.Female
  const other = constituencyDemographics.Other
  const total = male + female

  const config = [
    {
      label: 'Male',
      value: male,
      icon: Mars,
      color: 'text-male',
      progressClassName: 'stroke-male',
    },
    {
      label: 'Female',
      value: female,
      icon: Venus,
      color: 'text-female',
      progressClassName: 'stroke-female',
    },
    ...(other > 0
      ? [
          {
            label: 'Other',
            value: other,
            icon: Transgender,
          },
        ]
      : []),
  ].sort((a, b) => b.value - a.value)

  return (
    <div>
      <div className="flex justify-between items-baseline">
        <Label className="font-semibold text-lg tracking-tight leading-0">
          Demographics
        </Label>
        <span className="text-xs text-muted-foreground">2082</span>
      </div>
      <Separator className="my-2" />
      <div className={cn('flex justify-around gap-8')}>
        {config.map((genderConfig) => (
          <div
            className="flex flex-col items-center gap-2 relative"
            key={genderConfig.label}
          >
            <CircularProgress
              labelClassName={cn(
                'text-sm font-bold mt-6',
                genderConfig.color,
                config.length === 2 && 'text-lg',
              )}
              progressClassName={cn(genderConfig.progressClassName)}
              showLabel
              size={config.length === 2 ? 169 : 115}
              strokeWidth={config.length === 2 ? 16 : 10}
              renderLabel={(value) => `${value}%`}
              value={Number(((genderConfig.value / total) * 100).toFixed(1))}
            />
            <genderConfig.icon
              className={cn(
                genderConfig.color,
                'absolute top-8 left-1/2 -translate-x-1/2',
                config.length === 2 && 'top-12',
              )}
              size={config.length === 2 ? 32 : 24}
            />
            <span
              className={cn(
                'font-semibold uppercase text-muted-foreground',
                genderConfig.color,
              )}
            >
              {genderConfig.label}
            </span>
            <span className={cn('font-semibold', genderConfig.color)}>
              {genderConfig.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
