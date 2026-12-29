import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { stringify } from 'viem'
import { errorStore } from '../errors/error-store'
import { isRequestAbort } from '../errors/request'

function reportRequestError(error: unknown) {
  if (isRequestAbort(error)) {
    return
  }

  errorStore.getState().setLastError(error instanceof Error ? error : new Error(String(error)))
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: false,
      queryKeyHashFn: stringify,
    },
  },
  queryCache: new QueryCache({
    onError: reportRequestError,
  }),
  mutationCache: new MutationCache({
    onError: reportRequestError,
  }),
})
