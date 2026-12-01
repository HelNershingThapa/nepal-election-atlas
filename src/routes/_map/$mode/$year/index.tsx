import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_map/$mode/$year/')({
  beforeLoad: ({ params, search }) => {
    throw redirect({
      to: '/$mode/$year/constituency',
      params,
      search,
    })
  },
})
