// A letter you write to the you who beat this boss. Sealed until the deadline.

import { $, esc } from "./util.js";
import { S } from "./state.js";
import { today, pk, fmt } from "./dates.js";

export function letterOpen() {
  const L = S.letter;
  return L && today() >= L.opens;
}
export function rLetter() {
  const L = S.letter,
    g = $("#letterGame"),
    t = $("#letterCard");
  if (!L) {
    g.innerHTML = `<h3>letter to future you</h3><p style="margin:6px 0 10px">write to the you who beat this boss. it gets sealed and only opens on the deadline.</p><button class="b-pink" data-x="letterWrite">write it</button>`;
    t.innerHTML = "";
    return;
  }
  const dl = Math.ceil((pk(L.opens) - pk(today())) / 864e5);
  if (!letterOpen()) {
    g.innerHTML = `<div class="row"><h3>sealed letter</h3><span class="sp"></span><span class="chip">opens in ${dl}d</span></div><p style="margin:6px 0 0">written ${esc(fmt(L.written))}. no peeking. that's the point.</p>`;
    t.innerHTML = "";
    return;
  }
  g.innerHTML = `<h3>your letter</h3><p style="white-space:pre-wrap;margin:8px 0 10px">${esc(L.text)}</p><button class="b-pink" data-x="letterWrite">write the next one</button>`;
  t.innerHTML = L.read
    ? ""
    : `<section class="card env tilt2"><div class="row"><div class="sp"><h3>a letter just unsealed</h3><div style="font-size:14px">past you wrote this on ${esc(fmt(L.written))}</div></div><button class="b-pink" data-x="letterRead">open</button></div></section>`;
}
