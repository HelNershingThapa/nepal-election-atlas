import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_map/$mode/$year/province/$slug')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_map/$mode/$year/province/slug"!</div>
}
