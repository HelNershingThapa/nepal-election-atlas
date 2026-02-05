import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/parliament/$year/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/parliament/$year/"!</div>
}
