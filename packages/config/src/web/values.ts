export const walletConnectProjectIdPattern = /^[0-9a-f]{32}$/i
export const walletConnectProjectIdMessage =
  'NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID must be a 32-char hex id'

export function normalizeApiBaseUrl(value: string | undefined) {
  const trimmed = value?.trim()
  return trimmed === '' ? undefined : trimmed?.replace(/\/+$/, '')
}
