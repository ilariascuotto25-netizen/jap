import { userEvent } from "storybook/test";
import Home from "./Home.jsx";
import { progress, syncCode, withSyncLink } from "../stories/progress.js";
import { figma } from "../stories/figma.js";

const $ = s => document.querySelector(s);
const tap = sel => async () => { await new Promise(r => setTimeout(r, 300)); await userEvent.click($(sel)); };

export default {
  title: "Pages/Home",
  component: Home,
  parameters: { frame: "page", storage: progress(), docs: { description: { component: "The Manabi home: hero card, levels with how many kanji are learned, upcoming levels, Sync and the credits tab." } } },
};

export const New = { parameters: figma("387:2044"), name: "First visit" };
export const WithProgress = { name: "With progress (12 learned)", parameters: { ...figma("387:2044"), storage: progress({ learned: 12, seen: 20, at: "生" }) } };
export const Credits = { parameters: figma("443:1864"), name: "Credits slide-up", play: tap("#credits-link") };
export const SyncShare = { name: "Sync: share progress", parameters: { ...figma("423:2587"), storage: progress({ learned: 12, seen: 20, at: "生" }) }, play: tap("#transfer-btn") };
export const SyncBringIn = { parameters: figma("423:2675"), name: "Sync: bring in progress (fresh device)", beforeEach: withSyncLink(syncCode({ learned: 12, seen: 20, last: 19 })) };
export const SyncCombine = { name: "Sync: combine or replace", parameters: { ...figma("423:2719"), storage: progress({ learned: 5, seen: 8, at: "大" }) }, beforeEach: withSyncLink(syncCode({ learned: 12, seen: 20, last: 19 })) };
export const SyncAhead = { name: "Sync: this device is ahead", parameters: { ...figma("423:2807"), storage: progress({ learned: 20, seen: 30, at: "生" }) }, beforeEach: withSyncLink(syncCode({ learned: 5, seen: 8, last: -1 })) };
export const SyncBroken = { parameters: figma("423:2895"), name: "Sync: broken link", beforeEach: withSyncLink("xyz") };
