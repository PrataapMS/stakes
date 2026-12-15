// Local calendar keys. Never use toISOString() here: day keys must follow the
// player's own midnight, not UTC's. (SPEC invariant 2.)

export const pad = (n) => String(n).padStart(2, "0");
export const dk = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const pk = (k) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const add = (k, n) => {
  const d = pk(k);
  d.setDate(d.getDate() + n);
  return dk(d);
};
export const today = () => dk(new Date());
export const hour = () => new Date().getHours();
export const nowHM = () => {
  const d = new Date();
  return pad(d.getHours()) + ":" + pad(d.getMinutes());
};
export const fmt = (k) =>
  pk(k)
    .toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })
    .toLowerCase();

/** The habit day: before `start` o'clock it is still yesterday (1 a.m. counts as last night). */
export const hday = (start = 0, d = new Date()) => {
  const x = new Date(d);
  x.setHours(x.getHours() - start);
  return dk(x);
};
/** Month key "YYYY-MM" of a day key. */
export const mk = (k) => k.slice(0, 7);
/** Week key: the Monday on or before a day key. */
export const wk = (k) => add(k, -((pk(k).getDay() + 6) % 7));
/** Days between two keys, b − a. */
export const diff = (a, b) => Math.round((pk(b) - pk(a)) / 864e5);
/** Last day key of the month a day key is in. */
export const monthEnd = (k) => {
  const d = pk(k);
  return dk(new Date(d.getFullYear(), d.getMonth() + 1, 0));
};
