import { createStore } from 'zustand/vanilla'
import { normalizeEvmError } from './normalize-evm-error'

type ErrorStoreState = {
  lastError: Error | null
  setLastError: (error: Error | null) => void
}

export const errorStore = createStore<ErrorStoreState>()((set) => ({
  lastError: null,
  setLastError: (error) =>
    set({
      lastError: error == null ? null : normalizeEvmError(error),
    }),
}))
