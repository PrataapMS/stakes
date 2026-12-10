// Optional Claude capabilities. Invariant 5: the app must work with
// window.claude absent, so every caller must handle a null result quietly.
const capCache = {};
export function claude_use(n) {
  if (!window.claude || typeof window.claude.use !== "function") return Promise.resolve(null);
  return capCache[n] || (capCache[n] = window.claude.use(n).catch(() => null));
}
