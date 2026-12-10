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
