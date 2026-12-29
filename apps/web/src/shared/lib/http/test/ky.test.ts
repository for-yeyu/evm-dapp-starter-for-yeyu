import { HTTPError, TimeoutError as KyTimeoutError } from 'ky'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { ApiRequestError, HttpRequestError, TimeoutError } from '../../errors/request'
import { apiRequest, httpRequest } from '../ky'

const fetchMock = vi.fn<typeof fetch>()
const externalRequestParams = { url: 'https://service.example.test/profile', fetch: fetchMock }
const apiRequestParams = {
  url: 'profile',
  baseUrl: 'https://app.example.test',
  fetch: fetchMock,
}

beforeEach(() => {
  fetchMock.mockReset()
})

afterEach(() => {
  vi.resetModules()
  vi.unstubAllEnvs()
})

describe('httpRequest', () => {
  it('returns the decoded response from an external API without adding a prefix', async () => {
    fetchMock.mockResolvedValue(Response.json({ displayName: 'Example user' }))

    await expect(httpRequest(externalRequestParams)).resolves.toEqual({
      displayName: 'Example user',
    })
    expect(fetchMock).toHaveBeenCalledOnce()
    expect(fetchMock.mock.calls[0][0]).toMatchObject({
      url: 'https://service.example.test/profile',
      method: 'GET',
    })
  })

  it('supports non-JSON response readers', async () => {
    fetchMock.mockResolvedValue(new Response('hello'))
    const request = httpRequest({
      ...externalRequestParams,
      parseResponse: (response) => response.text(),
    })

    await expect(request).resolves.toBe('hello')
  })

  it('preserves the abort reason for a cancelled request', async () => {
    const controller = new AbortController()
    const reason = new Error('cancelled by caller')
    controller.abort(reason)
    const request = httpRequest({ ...externalRequestParams, signal: controller.signal })

    await expect(request).rejects.toBe(reason)
  })

  it('preserves pre-parsed error data after ky consumes the response body', async () => {
    const payload = { detail: 'Service unavailable' }
    const response = Response.json(payload, {
      status: 503,
      headers: { 'x-request-id': 'service-123' },
    })
    fetchMock.mockResolvedValue(response)
    const request = httpRequest(externalRequestParams)

    await expect(request).rejects.toMatchObject({
      name: 'HttpRequestError',
      status: 503,
      requestId: 'service-123',
      json: payload,
      cause: expect.any(HTTPError),
    })
    expect(response.bodyUsed).toBe(true)
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it('converts ky timeout errors to TimeoutError', async () => {
    const error = new KyTimeoutError(new Request(externalRequestParams.url))
    fetchMock.mockRejectedValue(error)
    const request = httpRequest(externalRequestParams)

    await expect(request).rejects.toMatchObject({ name: 'TimeoutError', cause: error })
    await expect(request).rejects.toBeInstanceOf(TimeoutError)
  })

  it('passes request method and JSON payload through to the transport', async () => {
    let requestBody: unknown
    fetchMock.mockImplementation(async (input) => {
      requestBody = await (input as Request).json()
      return Response.json({ ok: true })
    })

    await httpRequest({
      ...externalRequestParams,
      method: 'POST',
      json: { displayName: 'Updated' },
    })

    const request = fetchMock.mock.calls[0][0] as Request
    expect(request.method).toBe('POST')
    expect(requestBody).toEqual({ displayName: 'Updated' })
  })
})

describe('apiRequest', () => {
  it.each([
    ['DELETE', 204],
    ['POST', 205],
    ['HEAD', 200],
  ] as const)('skips body decoding for %s with status %i', async (method, status) => {
    fetchMock.mockResolvedValue(new Response(null, { status }))
    const parseResponse = vi.fn(async (response: Response) => response.text())
    const request = apiRequest({ ...apiRequestParams, method, parseResponse })

    await expect(request).resolves.toBeUndefined()
    expect(parseResponse).not.toHaveBeenCalled()
  })

  it('preserves AbortError without wrapping it as a transport failure', async () => {
    const error = new DOMException('Aborted', 'AbortError')
    fetchMock.mockRejectedValue(error)

    await expect(apiRequest(apiRequestParams)).rejects.toBe(error)
  })

  it('requests the API root when no URL is provided', async () => {
    fetchMock.mockResolvedValue(Response.json({ ok: true }))

    await expect(apiRequest({ ...apiRequestParams, url: undefined })).resolves.toEqual({
      ok: true,
    })
    expect(fetchMock.mock.calls[0][0]).toMatchObject({ url: 'https://app.example.test/api/' })
  })

  it('returns the decoded response and applies the API prefix', async () => {
    fetchMock.mockResolvedValue(Response.json({ ok: true }))

    await expect(apiRequest(apiRequestParams)).resolves.toEqual({ ok: true })
    expect(fetchMock.mock.calls[0][0]).toMatchObject({
      url: 'https://app.example.test/api/profile',
    })
  })

  it('prepends NEXT_PUBLIC_API_BASE_URL when configured and no explicit baseUrl is passed', async () => {
    vi.resetModules()
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'https://api.example.test/')
    fetchMock.mockResolvedValue(Response.json({ status: 'ok' }))

    const { apiRequest: configuredApiRequest } = await import('../ky')

    await expect(configuredApiRequest({ url: 'health', fetch: fetchMock })).resolves.toEqual({
      status: 'ok',
    })
    expect(fetchMock.mock.calls[0][0]).toMatchObject({
      url: 'https://api.example.test/api/health',
    })
  })

  it('keeps an existing /api suffix on the configured base URL', async () => {
    vi.resetModules()
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'https://api.example.test/v1/api/')
    fetchMock.mockResolvedValue(Response.json({ status: 'ok' }))
    const { apiRequest: configuredApiRequest } = await import('../ky')

    await configuredApiRequest({ url: 'health', fetch: fetchMock })
    expect(fetchMock.mock.calls[0][0]).toMatchObject({
      url: 'https://api.example.test/v1/api/health',
    })
  })

  it('converts API error responses with details to ApiRequestError', async () => {
    const details = [{ path: 'address', message: 'Invalid EVM address' }]
    const payload = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request',
        details,
      },
    }
    fetchMock.mockResolvedValue(
      Response.json(payload, { status: 400, headers: { 'x-request-id': 'api-123' } }),
    )
    const request = apiRequest(apiRequestParams)

    await expect(request).rejects.toMatchObject({
      name: 'ApiRequestError',
      message: 'Invalid request',
      status: 400,
      requestId: 'api-123',
      code: 'VALIDATION_ERROR',
      details,
      cause: expect.any(HttpRequestError),
    })
    await expect(request).rejects.toBeInstanceOf(ApiRequestError)
  })

  it('converts API error responses without details to ApiRequestError with null details', async () => {
    const payload = {
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Not found',
      },
    }
    fetchMock.mockResolvedValue(Response.json(payload, { status: 404 }))
    const request = apiRequest(apiRequestParams)

    await expect(request).rejects.toMatchObject({
      name: 'ApiRequestError',
      message: 'Not found',
      status: 404,
      requestId: null,
      code: 'NOT_FOUND',
      details: null,
      cause: expect.any(HttpRequestError),
    })
    await expect(request).rejects.toBeInstanceOf(ApiRequestError)
  })

  it('preserves converted timeout errors at the API boundary', async () => {
    const error = new KyTimeoutError(new Request('https://app.example.test/api/profile'))
    fetchMock.mockRejectedValue(error)

    await expect(apiRequest(apiRequestParams)).rejects.toMatchObject({
      name: 'TimeoutError',
      cause: error,
    })
  })

  it('preserves non-JSON HTTP error bodies without treating them as API errors', async () => {
    fetchMock.mockResolvedValue(new Response('Service unavailable', { status: 500 }))

    await expect(apiRequest(apiRequestParams)).rejects.toMatchObject({
      name: 'HttpRequestError',
      status: 500,
      json: 'Service unavailable',
      cause: expect.any(HTTPError),
    })
  })

  it.each([
    null,
    [],
    'Unexpected response',
    { message: 'Missing envelope' },
    { name: 'LegacyError', message: 'Legacy format', data: null },
    { success: true, error: { code: 'NOT_FOUND', message: 'Not found' } },
    { success: false, error: { code: 'NOT_FOUND' } },
    { success: false, error: { code: 123, message: 'Invalid code' } },
    { success: false, error: [] },
  ])('preserves HTTP errors for invalid API error payloads: %j', async (payload) => {
    fetchMock.mockResolvedValue(Response.json(payload, { status: 500 }))

    await expect(apiRequest(apiRequestParams)).rejects.toMatchObject({
      name: 'HttpRequestError',
      status: 500,
      json: payload,
    })
  })

  it('keeps HTTP status when ky cannot decode an error body', async () => {
    fetchMock.mockResolvedValue(
      new Response('{invalid', { status: 502, headers: { 'content-type': 'application/json' } }),
    )

    await expect(apiRequest(apiRequestParams)).rejects.toMatchObject({
      name: 'HttpRequestError',
      status: 502,
      json: undefined,
    })
  })

  it('does not retry failed API requests', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'Service unavailable' }, { status: 503 }))

    await expect(apiRequest(apiRequestParams)).rejects.toBeInstanceOf(HttpRequestError)
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it('keeps unknown rejection values unchanged', async () => {
    fetchMock.mockRejectedValue('unknown request failure')

    await expect(apiRequest(apiRequestParams)).rejects.toBe('unknown request failure')
  })

  it('converts successful response decoding errors to HttpRequestError', async () => {
    fetchMock.mockResolvedValue(
      new Response('{invalid', {
        headers: { 'content-type': 'application/json', 'x-request-id': 'invalid-json' },
      }),
    )

    await expect(apiRequest(apiRequestParams)).rejects.toMatchObject({
      name: 'HttpRequestError',
      status: null,
      requestId: 'invalid-json',
      cause: expect.any(SyntaxError),
    })
  })
})
