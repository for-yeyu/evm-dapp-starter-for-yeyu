export type BaseErrorOptions = {
  data?: unknown;
  publicData?: unknown;
  cause?: Error;
  needFix?: boolean;
};

export abstract class BaseError extends Error {
  abstract name: string;
  data: unknown;
  publicData: unknown;
  cause: Error | null;
  needFix: boolean;
  handled = false;

  constructor(message: string, options: BaseErrorOptions = {}) {
    super(message);
    this.data = options.data;
    this.publicData = options.publicData ?? null;
    this.cause = options.cause ?? null;
    this.needFix = options.needFix ?? true;
  }

  walk(fn?: (error: Error) => boolean): Error | null {
    const walkError = (current: Error): Error | null => {
      if (fn == null) {
        if (!(current.cause instanceof Error)) {
          return current;
        }
      } else if (fn(current)) {
        return current;
      }

      return current.cause instanceof Error ? walkError(current.cause) : null;
    };

    return walkError(this);
  }
}
