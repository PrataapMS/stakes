// One render pass. Every r*() in the app is called from here, in screen order.

import { rHud, rChest, rNear, rLevers, rSide, rPings, rClose } from "./today.js";
import { rGame } from "./game.js";
import { rLog, rGraph } from "./log.js";
import { rIdeas } from "./ideas.js";
import { rPet } from "../pet.js";
import { rBoss } from "../boss.js";
import { rLetter } from "../letter.js";
import { rThreads } from "../threads.js";
import { rDig } from "../excavation.js";

export function render() {
  rHud();
  rPet();
  rChest();
  rLetter();
  rBoss();
  rNear();
  rLevers();
  rSide();
  rPings();
  rClose();
  rGame();
  rDig();
  rLog();
  rThreads();
  rIdeas();
}

export { rGraph, rLog };
