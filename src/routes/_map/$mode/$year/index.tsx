import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_map/$mode/$year/')({
  beforeLoad: () => {
    throw redirect({
      to: '/$mode/$year/constituency',
      params: (prev) => ({ ...prev }),
    })
  },
})
