import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/election/$')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        if (!params._splat) return
        const upstreamUrl = `https://result.election.gov.np/${params._splat}`
        try {
          const res = await fetch(upstreamUrl, {
            method: 'GET',
            // headers: {
            //   // Helps upstream pick correct response format (usually optional)
            //   accept: 'application/json',
            // },
          })

          // If upstream fails, pass through status + useful message
          if (!res.ok) {
            const text = await res.text().catch(() => '')
            return new Response(
              text || `Upstream error: ${res.status} ${res.statusText}`,
              {
                status: res.status,
                headers: {
                  'content-type':
                    res.headers.get('content-type') ?? 'text/plain',
                  'cache-control': 'no-store',
                },
              },
            )
          }

          // Stream body through + preserve content-type
          return new Response(res.body, {
            status: res.status,
            headers: {
              'content-type':
                res.headers.get('content-type') ??
                'application/json; charset=utf-8',
              // Optional: tune caching depending on how often it changes
              'cache-control': 'public, max-age=60',
            },
          })
        } catch (err) {
          return new Response('Proxy fetch failed', {
            status: 502,
            headers: {
              'content-type': 'text/plain',
              'cache-control': 'no-store',
            },
          })
        }
      },
    },
  },
})
