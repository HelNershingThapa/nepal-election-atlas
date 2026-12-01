import { createFileRoute } from '@tanstack/react-router'
import { LATEST_YEAR } from '@/domain/elections'

export const Route = createFileRoute('/_map/')({
  loader: () => {
    throw Route.redirect({
      to: '/$mode/$year/constituency',
      params: {
        mode: 'fptp',
        year: String(LATEST_YEAR),
      },
      search: { colorMode: 'party' },
    })
  },
})
