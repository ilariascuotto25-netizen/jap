import { userEvent } from "storybook/test";
import Card from "./Card.jsx";
import { progress } from "../stories/progress.js";

const $ = s => document.querySelector(s);
const wait = ms => new Promise(r => setTimeout(r, ms));

export default {
  title: "Pages/Kanji card",
  component: Card,
  args: { level: "N5", kanji: "学" },
  parameters: { frame: "page", storage: progress(), docs: { description: { component: "The whole kanji card page: position, the card (kanji with stroke order, meaning, readings, memory story, Radicals and Vocabulary), Back / Next and the Learned button." } } },
};

export const New = { name: "学, first time" };
export const Learned = { name: "学, learned, story kept", parameters: { storage: { ...progress(), "learned:学": "1", "story:学": "0" } } };
export const LongReadings = { name: "来, long readings and five radicals", args: { kanji: "来" } };
export const First = { name: "日, first card (no Back)", args: { kanji: "日" } };
export const SectionsOpen = { name: "二, Radicals and Vocabulary open", args: { kanji: "二" },
  play: async () => { await wait(400); for (const s of document.querySelectorAll("details.sec summary")) { await userEvent.click(s); await wait(500); } } };
export const WordOpen = { name: "二, a word's slide-up", args: { kanji: "二" },
  play: async () => { await wait(400); await userEvent.click(document.querySelectorAll("details.sec summary")[1]); await wait(500);
    await userEvent.click([...document.querySelectorAll(".word-ja")].find(b => b.textContent === "二十歳")); } };
export const StrokeOrder = { name: "学, stroke order", play: async () => { await wait(400); await userEvent.click($("#stroke-btn")); } };
