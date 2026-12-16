// Wrapped cards: three 1080 × 1920 story images drawn on a canvas, shared with the Web Share
// API where the phone can share files, saved as PNG everywhere else.

import { S } from "../state.js";
import { open, toast } from "../juice.js";
import { petSVG } from "../svg.js";
import { saveFile } from "../backup.js";
import { wrapData } from "./wrapped.js";
import { hk } from "./clock.js";

const W = 1080,
  H = 1920,
  INK = "#141217",
  HEAD = "Unbounded, system-ui, sans-serif",
  BODY = '"DM Sans", system-ui, sans-serif';
let cards = []; // [{ name, blob, url }]

const pc = (v) => (v === null ? "–" : Math.round(v * 100) + "%");

/** Wrap text to a width; returns the lines. */
function lines(ctx, text, max) {
  const out = [];
  let cur = "";
  for (const w of String(text).split(/\s+/)) {
    const t = cur ? cur + " " + w : w;
    if (ctx.measureText(t).width > max && cur) out.push(cur), (cur = w);
    else cur = t;
  }
  if (cur) out.push(cur);
  return out;
}

function frame(ctx, bg, label, n) {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 12;
  ctx.strokeRect(40, 40, W - 80, H - 80);
  ctx.fillStyle = INK;
  ctx.font = `700 44px ${BODY}`;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(label, 110, 180);
  ctx.font = `900 44px ${HEAD}`;
  ctx.fillText("stakes", 110, H - 120);
  ctx.font = `500 36px ${BODY}`;
  ctx.textAlign = "right";
  ctx.fillText(`${n}/3`, W - 110, H - 120);
  ctx.textAlign = "left";
}

function text(ctx, t, y, font, max = W - 220) {
  ctx.font = font;
  for (const l of lines(ctx, t, max)) {
    ctx.fillText(l, 110, y);
    y += parseInt(font.match(/(\d+)px/)[1], 10) * 1.15;
  }
  return y;
}

/** The pet as an image: a standalone SVG needs its namespace and a size. */
const pet = (lvl) =>
  new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    const svg = petSVG("thriving", lvl).replace(
      "<svg ",
      '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" ',
    );
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });

/** Draw the three cards for `kind` and return them as PNG blobs. */
export async function draw(kind) {
  try {
    await Promise.all([
      document.fonts.load(`900 100px Unbounded`),
      document.fonts.load(`700 40px "DM Sans"`),
    ]);
  } catch (e) {}
  const d = wrapData(S, kind, hk()),
    img = await pet(d.level),
    out = [];
  const make = async (bg, fn, n) => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    frame(ctx, bg, d.label, n);
    fn(ctx);
    const blob = await new Promise((r) => c.toBlob(r, "image/png"));
    out.push({ name: `stakes-${kind}-${n}.png`, blob });
  };
  await make(
    "#c6ff3d",
    (ctx) => {
      let y = text(ctx, `my ${d.kind} in habits`, 420, `900 72px ${HEAD}`);
      ctx.font = `900 300px ${HEAD}`;
      ctx.fillText(pc(d.pct), 100, y + 300);
      y = text(ctx, "of my habits, done.", y + 420, `700 60px ${BODY}`);
      y = text(ctx, `${d.done} check-ins`, y + 80, `500 56px ${BODY}`);
      y = text(
        ctx,
        `${d.passed} day${d.passed === 1 ? "" : "s"} passed`,
        y + 10,
        `500 56px ${BODY}`,
      );
      text(
        ctx,
        `${d.perfect} perfect day${d.perfect === 1 ? "" : "s"}`,
        y + 10,
        `500 56px ${BODY}`,
      );
    },
    1,
  );
  await make(
    "#ff9ad0",
    (ctx) => {
      let y = text(ctx, "top habit", 420, `900 72px ${HEAD}`);
      if (d.top) {
        ctx.font = `200px ${BODY}`;
        ctx.fillText(d.top.icon, 100, y + 220);
        y = text(ctx, d.top.name, y + 400, `900 84px ${HEAD}`);
        y = text(
          ctx,
          `${pc(d.top.pct)} done · ${d.top.streak} day${d.top.streak === 1 ? "" : "s"} in a row`,
          y + 40,
          `700 56px ${BODY}`,
        );
      } else y = text(ctx, "the first one is coming.", y + 120, `700 60px ${BODY}`);
      y = text(ctx, "streak", y + 160, `700 48px ${BODY}`);
      ctx.font = `900 220px ${HEAD}`;
      ctx.fillText(`${d.streak}d`, 100, y + 200);
      text(ctx, `best ever: ${d.best} day${d.best === 1 ? "" : "s"}`, y + 300, `500 52px ${BODY}`);
    },
    2,
  );
  await make(
    "#9fd8ff",
    (ctx) => {
      let y = text(ctx, `level ${d.level}`, 420, `900 120px ${HEAD}`);
      y = text(ctx, d.rank, y + 20, `700 64px ${BODY}`);
      if (img) ctx.drawImage(img, (W - 560) / 2, y + 40, 560, 560);
      y += 680;
      if (d.boss) {
        y = text(ctx, `boss: ${d.boss.name}`, y, `900 60px ${HEAD}`);
        text(
          ctx,
          d.boss.dead
            ? "slain. victory lap."
            : `${d.boss.hp}/${d.boss.max} HP left · ${d.boss.left} days to go`,
          y + 20,
          `700 52px ${BODY}`,
        );
      }
    },
    3,
  );
  return out;
}

/** Open the Wrapped sheet with the three cards for `kind`. */
export async function wrapOpen(kind) {
  open(`<h2>wrapped</h2><p class="lbl">drawing your cards…</p>`);
  cards.forEach((c) => c.url && URL.revokeObjectURL(c.url));
  cards = (await draw(kind)).map((c) => ({ ...c, url: URL.createObjectURL(c.blob) }));
  const files = cards.map((c) => new File([c.blob], c.name, { type: "image/png" }));
  const share = !!(navigator.canShare && navigator.canShare({ files }));
  open(
    `<h2>your ${kind}, wrapped</h2><p class="lbl">story-sized. private habits and your reset answers stay off the cards.</p><div class="wraps">${cards
      .map(
        (c, i) =>
          `<figure><img src="${c.url}" alt="wrapped card ${i + 1} of 3" width="216" height="384"><button class="b-flat" data-x="wrSave" data-i="${i}">save</button></figure>`,
      )
      .join(
        "",
      )}</div>${share ? `<button class="b-lime" style="width:100%;margin-top:12px" data-x="wrShare">share all 3</button>` : ""}<button class="b-flat" style="width:100%;margin-top:8px" data-x="close">done</button>`,
  );
}

/** Handle wr* actions. Returns true when handled. */
export async function wrapAct(x, b) {
  if (x === "wrOpen") {
    await wrapOpen(b.dataset.k === "month" ? "month" : "week");
    return true;
  }
  if (x === "wrSave") {
    const c = cards[+b.dataset.i];
    if (c) await saveFile(c.name, c.blob, "image/png", "wrapped card");
    return true;
  }
  if (x === "wrShare") {
    const files = cards.map((c) => new File([c.blob], c.name, { type: "image/png" }));
    try {
      await navigator.share({ files, title: "my stakes wrapped" });
    } catch (e) {
      if (e && e.name !== "AbortError")
        toast("couldn't open sharing here. save them instead.", true);
    }
    return true;
  }
  return false;
}
