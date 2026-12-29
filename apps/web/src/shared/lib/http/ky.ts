import type { Options } from 'ky'
import ky, { HTTPError, TimeoutError as KyTimeoutError } from 'ky'
import { apiConfig } from '@/shared/config/api'
import { ApiRequestError, HttpRequestError, TimeoutError } from '../errors/request'

export type HttpRequestParams = Options & {
  url?: string
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function parseApiErrorPayload(json: unknown) {
  if (!isRecord(json) || json.success !== false || !isRecord(json.error)) {
    return null
  }

  const { code, message, details = null } = json.error
  return typeof code === 'string' && typeof message === 'string' ? { code, message, details } : null
}

/**
 * Public template transport for external APIs, even before a feature consumes it.
 * @public
 */
// react-doctor-disable-next-line deslop/unused-export, react-doctor/unused-export -- template api
export async function httpRequest<T = unknown>(params: HttpRequestParams): Promise<T> {
  try {
    const { url, ...rest } = params
    const response = await ky(url ?? '', { retry: 0, timeout: 30_000, ...rest })
    return await response.json()
  } catch (error) {
    if (error instanceof KyTimeoutError) {
      throw new TimeoutError(undefined, { cause: error })
    }
    if (error instanceof Error) {
      const status = error instanceof HTTPError ? error.response.status : undefined
      const json = error instanceof HTTPError ? error.data : undefined
      throw new HttpRequestError(undefined, { data: { status, json }, cause: error })
    }
    throw error
  }
}

export async function apiRequest<T = unknown>(params: HttpRequestParams): Promise<T> {
  try {
    const defaultPrefix =
      params.baseUrl === undefined && apiConfig.apiBaseUrl ? `${apiConfig.apiBaseUrl}/api` : '/api'

    return await httpRequest<T>({ prefix: defaultPrefix, ...params })
  } catch (error) {
    if (error instanceof HttpRequestError && error.status != null) {
      const payload = parseApiErrorPayload(error.json)
      if (payload != null) {
        throw new ApiRequestError(payload.message, {
          data: {
            status: error.status,
            code: payload.code,
            details: payload.details,
          },
          cause: error,
        })
      }
    }
    throw error
  }
}
