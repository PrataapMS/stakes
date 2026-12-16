// One tooltip for every chart mark with data-tip: shown on hover and on keyboard focus,
// filled with textContent, hidden on leave, blur and scroll. Tooltips never hold anything
// the chart's numbers table doesn't also show.

const tip = document.getElementById("tip");

function show(el, x, y) {
  tip.textContent = el.dataset.tip;
  tip.classList.remove("hide");
  const w = tip.offsetWidth,
    h = tip.offsetHeight;
  tip.style.left = Math.max(6, Math.min(innerWidth - w - 6, x - w / 2)) + "px";
  tip.style.top = (y - h - 12 < 6 ? y + 18 : y - h - 12) + "px";
}
const hide = () => tip.classList.add("hide");

export function wireTips() {
  if (!tip) return;
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest?.("[data-tip]");
    if (el) show(el, e.clientX, e.clientY);
    else hide();
  });
  document.addEventListener("focusin", (e) => {
    const el = e.target.closest?.("[data-tip]");
    if (el) atFocus(el);
    else hide();
  });
  document.addEventListener("focusout", hide);
  // Focusing a mark can scroll the page: a keyboard tooltip follows its mark, a pointer one hides.
  addEventListener(
    "scroll",
    () => {
      const el = document.activeElement?.closest?.("[data-tip]");
      if (el && !tip.classList.contains("hide")) atFocus(el);
      else hide();
    },
    { passive: true },
  );
}

function atFocus(el) {
  const r = el.getBoundingClientRect();
  show(el, r.left + r.width / 2, r.top);
}
