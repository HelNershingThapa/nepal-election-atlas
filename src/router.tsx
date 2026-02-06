import { createRouter } from '@tanstack/react-router'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'
import * as TanstackQuery from './integrations/tanstack-query/root-provider'

// Import the generated route tree
import { routeTree } from './routeTree.gen'

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

// Create a new router instance
export const getRouter = () => {
  const rqContext = TanstackQuery.getContext()

  const router = createRouter({
    routeTree,
    context: {
      ...rqContext,
    },

    defaultPreload: 'intent',
  })

  router.subscribe('onResolved', (event) => {
    if (typeof window !== 'undefined') {
      window.gtag?.('event', 'page_view', {
        page_path: event.toLocation.pathname,
        page_title: document.title,
      })
    }
  })

  setupRouterSsrQueryIntegration({ router, queryClient: rqContext.queryClient })

  return router
}
