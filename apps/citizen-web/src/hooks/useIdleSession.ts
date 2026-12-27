import { useEffect } from "react";

export const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const ACTIVITY_EVENTS = ["mousedown", "keydown", "scroll", "touchstart", "click"];

export function useIdleSession(
  enabled: boolean,
  storageKey: string,
  onExpire: () => void,
) {
  useEffect(() => {
    if (!enabled) {
      globalThis.localStorage?.removeItem(storageKey);
      return;
    }

    const touch = () => {
      globalThis.localStorage?.setItem(storageKey, String(Date.now()));
    };
    if (!globalThis.localStorage?.getItem(storageKey)) {
      touch();
    }

    const tick = () => {
      const last = Number(globalThis.localStorage?.getItem(storageKey) ?? 0);
      if (!last || Date.now() - last >= IDLE_TIMEOUT_MS) {
        globalThis.localStorage?.removeItem(storageKey);
        onExpire();
      }
    };

    ACTIVITY_EVENTS.forEach((event) =>
      window.addEventListener(event, touch, { passive: true }),
    );
    const timer = window.setInterval(tick, 10_000);
    tick();

    return () => {
      ACTIVITY_EVENTS.forEach((event) =>
        window.removeEventListener(event, touch),
      );
      window.clearInterval(timer);
    };
  }, [enabled, storageKey, onExpire]);
}
