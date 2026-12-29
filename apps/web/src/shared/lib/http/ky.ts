import type { Options } from 'ky'
import ky, { HTTPError, TimeoutError as KyTimeoutError } from 'ky'
import { apiConfig } from '@/shared/config/api'
import { ApiRequestError, HttpRequestError, isRequestAbort, TimeoutError } from '../errors/request'

export type HttpRequestParams<T = unknown> = Options & {
  url: string | URL
  parseResponse?: (response: Response) => Promise<T>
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
export async function httpRequest<T = unknown>(
  params: HttpRequestParams<T>,
): Promise<T | undefined> {
  const { url, parseResponse, ...options } = params
  let requestId: string | null = null

  try {
    const response = await ky<T>(url, { retry: 0, timeout: 30_000, ...options })
    options.signal?.throwIfAborted()
    requestId = response.headers.get('x-request-id')
    if (
      response.status === 204 ||
      response.status === 205 ||
      options.method?.toUpperCase() === 'HEAD'
    ) {
      return undefined
    }

    const result = await (parseResponse ? parseResponse(response) : response.json<T>())
    options.signal?.throwIfAborted()
    return result
  } catch (error) {
    options.signal?.throwIfAborted()
    if (isRequestAbort(error)) {
      throw error
    }
    if (error instanceof KyTimeoutError) {
      throw new TimeoutError(undefined, { cause: error })
    }
    if (error instanceof Error) {
      const data =
        error instanceof HTTPError
          ? {
              status: error.response.status,
              requestId: error.response.headers.get('x-request-id'),
              json: error.data,
            }
          : { requestId }
      throw new HttpRequestError(undefined, { data, cause: error })
    }
    throw error
  }
}

function getApiPrefix(baseUrl: Options['baseUrl']) {
  const { apiBaseUrl } = apiConfig
  if (baseUrl !== undefined || apiBaseUrl === undefined) {
    return '/api'
  }
  return new URL(apiBaseUrl).pathname.endsWith('/api') ? apiBaseUrl : `${apiBaseUrl}/api`
}

export async function apiRequest<T = unknown>(
  params: Omit<HttpRequestParams<T>, 'url' | 'prefix'> & { url?: string },
): Promise<T | undefined> {
  const { url = '', ...options } = params
  try {
    return await httpRequest<T>({ ...options, url, prefix: getApiPrefix(options.baseUrl) })
  } catch (error) {
    if (error instanceof HttpRequestError && error.status != null) {
      const payload = parseApiErrorPayload(error.json)
      if (payload != null) {
        throw new ApiRequestError(payload.message, {
          data: {
            status: error.status,
            requestId: error.requestId,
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
