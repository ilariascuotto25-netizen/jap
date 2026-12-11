import { userEvent } from "storybook/test";
import Home from "./Home.jsx";
import { progress, syncCode, withSyncLink, N5 } from "../stories/progress.js";

const $ = s => document.querySelector(s);
const tap = sel => async () => { await new Promise(r => setTimeout(r, 300)); await userEvent.click($(sel)); };

export default {
  title: "Pages/Home",
  component: Home,
  parameters: { frame: "page", storage: progress(), docs: { description: { component: "The Manabi home: hero card, levels with how many kanji are learned, upcoming levels, Sync and the credits tab." } } },
};

export const New = { name: "First visit" };
export const WithProgress = { name: "With progress (12 learned)", parameters: { storage: progress({ learned: 12, seen: 20, at: "生" }) } };
export const Credits = { name: "Credits slide-up", play: tap("#credits-link") };
export const SyncShare = { name: "Sync: share progress", parameters: { storage: progress({ learned: 12, seen: 20, at: "生" }) }, play: tap("#transfer-btn") };
export const SyncCopied = { ...SyncShare, name: "Sync: link copied", play: async () => {
  Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => {} }, configurable: true });   // the story frame can't use the real clipboard
  await tap("#transfer-btn")(); await tap("#t-copy")(); } };
export const SyncBringIn = { name: "Sync: bring in progress (fresh device)", beforeEach: withSyncLink(syncCode({ learned: 12, seen: 20, last: 19 })) };
export const SyncCombine = { name: "Sync: combine or replace", parameters: { storage: progress({ learned: 5, seen: 8, at: "大" }) }, beforeEach: withSyncLink(syncCode({ learned: 12, seen: 20, last: 19 })) };
export const SyncAhead = { name: "Sync: this device is ahead", parameters: { storage: progress({ learned: 20, seen: 30, at: "生" }) }, beforeEach: withSyncLink(syncCode({ learned: 5, seen: 8, last: -1 })) };
export const SyncDone = { ...SyncBringIn, name: "Sync: progress brought in", play: tap("#t-go") };
export const SyncSame = { name: "Sync: already up to date", parameters: { storage: progress({ learned: 12, seen: 20, at: "生" }) }, beforeEach: withSyncLink(syncCode({ learned: 12, seen: 20, last: N5.indexOf("生") })) };
export const SyncBroken = { name: "Sync: broken link", beforeEach: withSyncLink("xyz") };
