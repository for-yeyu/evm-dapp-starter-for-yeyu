import { BaseError as WagmiBaseError } from '@wagmi/core'
import {
  BaseError as ViemBaseError,
  UserRejectedRequestError as ViemUserRejectedRequestError,
} from 'viem'
import { describe, expect, it } from 'vite-plus/test'
import { UnknownEvmError, UserRejectedRequestError } from '../evm'
import { normalizeEvmError } from '../normalize-evm-error'

describe('normalizeEvmError', () => {
  it('converts Wagmi errors to UnknownEvmError', () => {
    const error = new WagmiBaseError('wagmi failure')
    const result = normalizeEvmError(error)

    expect(result).toBeInstanceOf(UnknownEvmError)
    expect(result.message).toBe('wagmi failure')
    expect(result.cause).toBe(error)
  })

  it('converts user rejection errors to UserRejectedRequestError', () => {
    const error = new ViemUserRejectedRequestError(new Error('rejected'))
    const result = normalizeEvmError(error)

    expect(result).toBeInstanceOf(UserRejectedRequestError)
    expect(result.message).toBe('User rejected request.')
    expect(result.cause).toBe(error)
  })

  it('recognizes a rejection nested under wagmi and viem errors', () => {
    const rejection = new ViemUserRejectedRequestError(new Error('rejected'))
    const cause = new ViemBaseError('switch failed', { cause: rejection })
    const error = new WagmiBaseError('wallet failure', { cause })
    const result = normalizeEvmError(error)

    expect(result).toBeInstanceOf(UserRejectedRequestError)
    expect(result.cause).toBe(error)
  })

  it('converts other Viem errors to UnknownEvmError', () => {
    const error = new ViemBaseError('viem failure')
    const result = normalizeEvmError(error)

    expect(result).toBeInstanceOf(UnknownEvmError)
    expect(result.message).toBe('viem failure')
    expect(result.cause).toBe(error)
  })

  it('returns regular errors unchanged', () => {
    const error = new Error('regular failure')

    expect(normalizeEvmError(error)).toBe(error)
  })
})
