// One door for anything that might ever cost money. UI and rules only ever ask has(feature);
// they never check a platform, a flavor or a price. On the web everything that exists is free,
// so has() says yes to every Pro feature. Plus features need a server and don't exist yet.

/** Every feature that could sit behind a paywall later. */
export const FEATURES = {
  "themes.premium": "pro",
  "skins.premium": "pro",
  widget: "pro",
  "insights.advanced": "pro",
  "wrapped.templates": "pro",
  "freeze.slot3": "pro",
  "ai.coach": "plus",
  sync: "plus",
  squads: "plus",
};

/** The web source: free, with every Pro feature unlocked. A store build swaps this set. */
const web = () => new Set(Object.keys(FEATURES).filter((f) => FEATURES[f] === "pro"));

let granted = web();

/** True when the player may use feature f. Unknown features are a bug, so they say no. */
export const has = (f) => granted.has(f);

/** Replace the granted set (store builds and tests). Returns the previous set. */
export function grant(features) {
  const was = granted;
  granted = new Set(features);
  return was;
}
