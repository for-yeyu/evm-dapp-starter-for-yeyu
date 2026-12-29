import { BaseError as WagmiBaseError } from '@wagmi/core'
import {
  BaseError as ViemBaseError,
  UserRejectedRequestError as ViemUserRejectedRequestError,
} from 'viem'
import { UnknownEvmError, UserRejectedRequestError } from './evm'

export function normalizeEvmError(error: Error): Error {
  if (!(error instanceof WagmiBaseError || error instanceof ViemBaseError)) {
    return error
  }

  const rejection = error.walk((cause) => cause instanceof ViemUserRejectedRequestError)
  if (rejection instanceof ViemUserRejectedRequestError) {
    return new UserRejectedRequestError(undefined, { cause: error })
  }

  return new UnknownEvmError(error.shortMessage, { cause: error })
}
