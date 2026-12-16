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
import { rHabits, rHeartsCoins, rInvite, rRisk, rRemindSet } from "../daily/today.js";
import { rTasks } from "../daily/tasks.js";
import { rHabitsTab } from "../daily/grid.js";
import { rBossH } from "../daily/boss.js";
import { rBounties } from "../daily/bountyCard.js";
import { rReview } from "../daily/reviewCard.js";
import { rShop, applyTheme } from "../daily/shop.js";
import { S } from "../state.js";

export function render() {
  // The reset loop (quests, checks, project boss, ideas) unlocks with its setup.
  document.body.classList.toggle("reset-off", !S.setup.done);
  applyTheme();
  rHud();
  rHeartsCoins();
  rPet();
  rInvite();
  rRisk();
  rHabits();
  rBossH();
  rTasks();
  rBounties();
  rReview();
  rHabitsTab();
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
  rShop();
  rRemindSet();
  rThreads();
  rIdeas();
}

export { rGraph, rLog };
