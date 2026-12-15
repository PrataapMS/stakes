// Boot. Load the save, draw once, then wire the optional extras: the graph's
// resize observer, the minute tick, the service worker and account sync.
//
// Everything below the first render is optional. The app is fully playable if
// none of it runs (invariant 5).

import { $ } from "./util.js";
import { KEY, S, setS, norm, load, onSync, setCloud, setSync, push } from "./state.js";
import { claude_use } from "./caps.js";
import { render } from "./render/index.js";
import { rGraph, rLog } from "./render/log.js";
import { rPet } from "./pet.js";
import { rPings } from "./render/today.js";
import { rNear } from "./render/today.js";
import { letterOpen } from "./letter.js";
import { confront } from "./flows.js";
import { startOnboarding } from "./daily/onboard.js";
import { wakeDaily } from "./daily/act.js";
import { mcOpen } from "./daily/mcheck.js";
import "./events.js";

load();
onSync(() => rLog());

wakeDaily();
render();
if (!S.setup.done && !S.daily.on) startOnboarding();
else {
  confront();
  if ($("#ov").classList.contains("hide")) mcOpen(true);
  if (letterOpen() && !S.letter.read) $("#dotToday").classList.remove("hide");
}

new ResizeObserver(() => rGraph()).observe($("#graph"));

setInterval(() => {
  const a = document.activeElement;
  if (!a || !a.dataset || a.dataset.pg === undefined) {
    rPings();
    rNear();
  }
}, 60000);

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && $("#ov").classList.contains("hide")) {
    wakeDaily();
    render();
    rPet(true);
    confront();
    if ($("#ov").classList.contains("hide")) mcOpen(true);
  }
});

try {
  if ("serviceWorker" in navigator && location.protocol === "https:")
    navigator.serviceWorker.register("sw.js").catch(() => {});
} catch (e) {}

/* ---------- account sync (only inside Claude; silent everywhere else) ---------- */
(async () => {
  const db = await claude_use("db"),
    user = await claude_use("user");
  if (!db || !user) return;
  try {
    const id = await user.id();
    if (!id) return;
    const cloud = db.doc("data/users/" + id + "/stakes");
    setCloud(cloud);
    const t = setTimeout(
      () => setSync("saved on this device. account sync not reachable yet."),
      10000,
    );
    const snap = await cloud.get();
    clearTimeout(t);
    if (snap.exists) {
      const o = snap.data();
      if (o.at > S.at) {
        try {
          setS(norm(JSON.parse(o.json)));
          localStorage.setItem(KEY, JSON.stringify(S));
        } catch (e) {}
        if (
          (S.setup.done || S.daily.on) &&
          !$("#ov").classList.contains("hide") &&
          /set up your game|build your character/.test($("#sheet").innerHTML)
        )
          $("#ov").classList.add("hide");
        render();
        wakeDaily();
        confront();
      } else if (o.at < S.at) push();
    } else if (S.at) push();
    setSync("synced to your account, so it follows you across devices.");
  } catch (e) {
    setCloud(null);
  }
})();
