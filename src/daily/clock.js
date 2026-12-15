// The current habit day, after the player's own day boundary (1 a.m. is still last night).
import { S } from "../state.js";
import { hday } from "../dates.js";

export const hk = () => hday(S.daily.profile.start);
