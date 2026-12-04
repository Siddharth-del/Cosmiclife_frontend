/** Stores that hold per-user data register a reset here, so logout / session expiry clears them all. */
const resets = new Set<() => void>();

export function onSessionEnd(reset: () => void): void {
  resets.add(reset);
}

export function endSession(): void {
  resets.forEach((fn) => fn());
}
