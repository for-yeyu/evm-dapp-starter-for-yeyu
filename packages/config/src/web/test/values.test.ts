import { describe, expect, it } from 'vite-plus/test'
import { normalizeApiBaseUrl } from '../values.ts'

describe('normalizeApiBaseUrl', () => {
  it.each([undefined, '', '  '])('treats %s as an omitted API URL', (value) => {
    expect(normalizeApiBaseUrl(value)).toBeUndefined()
  })

  it('preserves the base path while trimming whitespace and trailing slashes', () => {
    expect(normalizeApiBaseUrl(' https://api.example.test/v1/api/// ')).toBe(
      'https://api.example.test/v1/api',
    )
  })
})
