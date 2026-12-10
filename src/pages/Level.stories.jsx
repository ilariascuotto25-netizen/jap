import Level from "./Level.jsx";
import { progress } from "../stories/progress.js";
import { figma } from "../stories/figma.js";

export default {
  title: "Pages/Level",
  component: Level,
  args: { level: "N5" },
  parameters: { frame: "page", storage: progress(), docs: { description: { component: "A level's page: hero card into the kanji deck, and the study modules (Kanji now; Grammar and others to come)." } } },
};

export const New = { parameters: figma("400:2051"), name: "First visit" };
export const WithProgress = { name: "With progress (12 learned)", parameters: { ...figma("400:2051"), storage: progress({ learned: 12 }) } };
