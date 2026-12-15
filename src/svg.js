// Every drawing in the app. Pure string builders: no state, no DOM.

import { esc } from "./util.js";
import { FACES } from "./data.js";
import { S } from "./state.js";
import { SKINS } from "./daily/tune.js";

export function petSVG(m, lvl) {
  const col = {
    thriving: "#ffd23f",
    good: "#ff9ad0",
    meh: "#b49cff",
    sad: "#9fd8ff",
    sleepy: "#c6b8ff",
    ghost: "#e9e6f2",
  }[m];
  const skin = m !== "ghost" && SKINS[S.daily?.inv?.skin];
  const eyes = {
    thriving:
      '<path d="M44 58q6-8 12 0M76 58q6-8 12 0" stroke="#141217" stroke-width="4" fill="none" stroke-linecap="round"/>',
    good: '<circle cx="50" cy="58" r="5" fill="#141217"/><circle cx="82" cy="58" r="5" fill="#141217"/><circle cx="52" cy="56" r="1.8" fill="#fff"/><circle cx="84" cy="56" r="1.8" fill="#fff"/>',
    meh: '<path d="M44 58h12M76 58h12" stroke="#141217" stroke-width="4" stroke-linecap="round"/>',
    sad: '<circle cx="50" cy="60" r="5" fill="#141217"/><circle cx="82" cy="60" r="5" fill="#141217"/><path d="M42 54l12-5M90 54l-12-5" stroke="#141217" stroke-width="3" stroke-linecap="round"/><path d="M48 68q-3 8 1 10q4-2 1-10z" fill="#4d7cff" stroke="#141217" stroke-width="1.5"/>',
    sleepy:
      '<path d="M44 60q6 5 12 0M76 60q6 5 12 0" stroke="#141217" stroke-width="4" fill="none" stroke-linecap="round"/>',
    ghost:
      '<circle cx="50" cy="58" r="6" fill="none" stroke="#141217" stroke-width="3"/><circle cx="82" cy="58" r="6" fill="none" stroke="#141217" stroke-width="3"/>',
  }[m];
  const mouth = {
    thriving:
      '<path d="M54 74q12 14 24 0z" fill="#141217"/><path d="M60 80q6 4 12 0" fill="#ff4fa3"/>',
    good: '<path d="M56 74q10 9 20 0" stroke="#141217" stroke-width="4" fill="none" stroke-linecap="round"/>',
    meh: '<path d="M58 77h16" stroke="#141217" stroke-width="4" stroke-linecap="round"/>',
    sad: '<path d="M56 80q10-9 20 0" stroke="#141217" stroke-width="4" fill="none" stroke-linecap="round"/>',
    sleepy: '<ellipse cx="66" cy="77" rx="5" ry="4" fill="#141217"/>',
    ghost: '<ellipse cx="66" cy="78" rx="6" ry="7" fill="#141217"/>',
  }[m];
  const body =
    m === "ghost"
      ? "M22 70c0-30 18-50 44-50s44 20 44 50v38l-11-8-11 8-11-8-11 8-11-8-11 8-11-8-11 8z"
      : "M66 22c28 0 46 22 46 50 0 26-18 38-46 38S20 98 20 72c0-28 18-50 46-50z";
  const extra =
    (lvl >= 5
      ? '<path d="M66 22c-4-10 2-16 8-18-2 6 0 10-8 18z" fill="#3ddc97" stroke="#141217" stroke-width="2.5"/>'
      : "") +
    (lvl >= 7
      ? '<path d="M44 26l6-14 8 10 8-12 8 12 8-10 6 14z" fill="#ffd23f" stroke="#141217" stroke-width="2.5" stroke-linejoin="round"/>'
      : "") +
    (m === "sleepy"
      ? '<text class="zz" x="100" y="30" font-family="Unbounded" font-weight="900" font-size="18" fill="#141217">z</text>'
      : "") +
    (m === "thriving"
      ? '<path d="M112 34l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff" stroke="#141217" stroke-width="2"/>'
      : "");
  const sc = lvl <= 2 ? 0.82 : lvl <= 4 ? 0.92 : 1;
  return `<svg viewBox="0 0 132 132" id="petSvg" role="img" aria-label="${esc(S.pet.name)} looks ${m}"><g class="bob" style="transform-box:fill-box"><g transform="translate(66 110) scale(${sc}) translate(-66 -110)"><ellipse cx="66" cy="114" rx="36" ry="6" fill="rgba(20,18,23,.18)"/>${extra}<path d="${body}" fill="${skin || col}" stroke="#141217" stroke-width="3.5" ${m === "ghost" ? 'opacity=".85"' : ""}/><ellipse cx="44" cy="72" rx="7" ry="4" fill="#ff7aa8" opacity=".55"/><ellipse cx="88" cy="72" rx="7" ry="4" fill="#ff7aa8" opacity=".55"/>${eyes}${mouth}</g></g></svg>`;
}

export function bossSVG(frac, dead) {
  const eye = dead
    ? '<path d="M30 40l10 10M40 40l-10 10M60 40l10 10M70 40l-10 10" stroke="#141217" stroke-width="4" stroke-linecap="round"/>'
    : '<path d="M28 38l14 6M72 38l-14 6" stroke="#141217" stroke-width="4" stroke-linecap="round"/><circle cx="36" cy="49" r="5" fill="#141217"/><circle cx="64" cy="49" r="5" fill="#141217"/>';
  const band =
    frac < 0.67 && !dead
      ? '<path d="M18 28l22 10M22 24l6 14" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M18 28l22 10" stroke="#141217" stroke-width="1.5" stroke-dasharray="2 3"/>'
      : "";
  const band2 =
    frac < 0.34 && !dead
      ? '<rect x="58" y="62" width="22" height="8" rx="3" fill="#fff" stroke="#141217" stroke-width="2" transform="rotate(-15 69 66)"/>'
      : "";
  return `<svg viewBox="0 0 100 100"><g ${dead ? 'opacity=".55" transform="rotate(12 50 60)"' : ""}><path d="M22 22l8 16M78 22l-8 16" stroke="#141217" stroke-width="7" stroke-linecap="round"/><path d="M22 22l8 16M78 22l-8 16" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/><path d="M50 22c26 0 38 20 38 42 0 20-14 28-38 28S12 84 12 64c0-22 12-42 38-42z" fill="#7b2cff" stroke="#141217" stroke-width="3.5"/>${eye}<path d="M34 70q16 ${dead ? "-6" : "-12"} 32 0" stroke="#141217" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M40 66l3 6 3-6M54 66l3 6 3-6" fill="#fff" stroke="#141217" stroke-width="1.2"/>${band}${band2}</g></svg>`;
}

export function stkSVG(name, col) {
  const P = {
    star: '<path d="M50 8l12 26 28 3-21 19 6 28-25-14-25 14 6-28L10 37l28-3z"/>',
    heart: '<path d="M50 88S12 64 12 36a20 20 0 0 1 38-9 20 20 0 0 1 38 9c0 28-38 52-38 52z"/>',
    bolt: '<path d="M56 6L18 56h26l-8 38 40-52H50z"/>',
    leaf: '<path d="M18 82C14 40 44 14 86 14c2 42-24 72-68 68z"/><path d="M22 78L70 30" fill="none"/>',
    moon: '<path d="M66 10a40 40 0 1 0 24 62A34 34 0 0 1 66 10z"/>',
    cloud: '<path d="M28 76a18 18 0 0 1-2-36 24 24 0 0 1 46-6 20 20 0 0 1 4 42z"/>',
    flame:
      '<path d="M50 6c6 22 30 30 30 56a30 30 0 0 1-60 0c0-12 6-20 12-26 2 10 6 14 12 18-2-20 2-34 6-48z"/>',
    eye: '<path d="M6 50s16-28 44-28 44 28 44 28-16 28-44 28S6 50 6 50z"/><circle cx="50" cy="50" r="13" fill="#141217"/>',
    ghost:
      '<path d="M18 50a32 32 0 0 1 64 0v40l-10-8-11 8-11-8-11 8-11-8-10 8z"/><circle cx="38" cy="48" r="5" fill="#141217"/><circle cx="62" cy="48" r="5" fill="#141217"/>',
    rocket:
      '<path d="M50 6c18 12 22 34 16 56H34C28 40 32 18 50 6z"/><path d="M34 62L22 78l14-4M66 62l12 16-14-4"/><circle cx="50" cy="34" r="7" fill="#fff"/>',
    crown: '<path d="M12 74L16 30l20 20 14-28 14 28 20-20 4 44z"/>',
    gem: '<path d="M26 14h48l18 24-42 50L8 38z"/><path d="M8 38h84M38 14l-6 24 18 50 18-50-6-24" fill="none"/>',
  };
  return `<svg viewBox="0 0 100 100" fill="${col}" stroke="#141217" stroke-width="4" stroke-linejoin="round">${P[name]}</svg>`;
}

export const CHK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="#141217" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';

export const face = (i) =>
  `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="${["#9fd8ff", "#b49cff", "#ffd23f", "#ff9ad0", "#c6ff3d"][i]}" stroke="#141217" stroke-width="1.8"/><circle cx="9" cy="10" r="1.3" fill="#141217"/><circle cx="15" cy="10" r="1.3" fill="#141217"/><path d="${FACES[i][0]}" stroke="#141217" stroke-width="1.8" fill="${i === 4 ? "#141217" : "none"}" stroke-linecap="round"/></svg>`;

export const LOCK =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  UNLOCK =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/></svg>';
