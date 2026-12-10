import Level from "./Level.jsx";
import { progress } from "../stories/progress.js";

export default {
  title: "Pages/Level",
  component: Level,
  args: { level: "N5" },
  parameters: { frame: "page", storage: progress(), docs: { description: { component: "A level's page: hero card into the kanji deck, and the study modules (Kanji now; Grammar and others to come)." } } },
};

export const New = { name: "First visit" };
export const WithProgress = { name: "With progress (12 learned)", parameters: { storage: progress({ learned: 12 }) } };
