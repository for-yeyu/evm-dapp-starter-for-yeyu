import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { errorStore } from "../../common/errors/error-store";
import { initializeErrorStore } from "../init-error-store";

afterEach(() => {
  vi.unstubAllGlobals();
  errorStore.setState({ lastError: null });
});

describe("initializeErrorStore", () => {
  it("returns a no-op cleanup function during server-side execution", () => {
    const cleanup = initializeErrorStore();

    expect(cleanup()).toBeUndefined();
  });

  it("registers listeners once and forwards browser errors to the store", () => {
    const listeners = new Map<string, EventListener>();
    const addEventListener = vi.fn((type: string, listener: EventListener) => {
      listeners.set(type, listener);
    });
    const removeEventListener = vi.fn((type: string) => {
      listeners.delete(type);
    });

    vi.stubGlobal("window", {
      addEventListener,
      removeEventListener,
    });

    const firstCleanup = initializeErrorStore();
    const secondCleanup = initializeErrorStore();

    expect(addEventListener).toHaveBeenCalledTimes(2);

    const error = new Error("uncaught error");
    const errorPreventDefault = vi.fn();
    const errorEvent = {
      error,
      preventDefault: errorPreventDefault,
    } as unknown as ErrorEvent;
    listeners.get("error")?.(errorEvent);

    expect(errorPreventDefault).toHaveBeenCalledOnce();
    expect(errorStore.getState().lastError).toBe(error);

    const rejection = new Error("unhandled rejection");
    const rejectionPreventDefault = vi.fn();
    const rejectionEvent = {
      reason: rejection,
      preventDefault: rejectionPreventDefault,
    } as unknown as PromiseRejectionEvent;
    listeners.get("unhandledrejection")?.(rejectionEvent);

    expect(rejectionPreventDefault).toHaveBeenCalledOnce();
    expect(errorStore.getState().lastError).toBe(rejection);

    const unknownErrorPreventDefault = vi.fn();
    const unknownErrorEvent = {
      error: "unknown error",
      preventDefault: unknownErrorPreventDefault,
    } as unknown as ErrorEvent;
    listeners.get("error")?.(unknownErrorEvent);

    const unknownRejectionPreventDefault = vi.fn();
    const unknownRejectionEvent = {
      reason: "unknown rejection",
      preventDefault: unknownRejectionPreventDefault,
    } as unknown as PromiseRejectionEvent;
    listeners.get("unhandledrejection")?.(unknownRejectionEvent);

    expect(unknownErrorPreventDefault).not.toHaveBeenCalled();
    expect(unknownRejectionPreventDefault).not.toHaveBeenCalled();
    expect(errorStore.getState().lastError).toBe(rejection);

    firstCleanup();
    expect(removeEventListener).not.toHaveBeenCalled();

    secondCleanup();
    expect(removeEventListener).toHaveBeenCalledTimes(2);
  });
});
