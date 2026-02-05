import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_map/')({
  loader: () => {
    throw Route.redirect({
      to: '/$mode/$year/constituency',
      params: {
        mode: 'fptp',
        year: '2079',
      },
    })
  },
})
