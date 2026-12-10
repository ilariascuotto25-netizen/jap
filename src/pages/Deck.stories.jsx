import Deck from "./Deck.jsx";
import { progress } from "../stories/progress.js";

const grid = s => ({ ...s, "view:N5": "grid" });

export default {
  title: "Pages/Deck",
  component: Deck,
  args: { level: "N5" },
  parameters: { frame: "page", storage: progress(), docs: { description: { component: "The kanji deck: List or Grid, the Learned bar with a notch every 10, where you left off (Continue) and Quiz. Learned kanji get a check, opened ones a tint, the current one an outline." } } },
};

export const New = { name: "List, first visit" };
export const ListProgress = { name: "List, 12 learned", parameters: { storage: progress({ learned: 12, seen: 20, at: "生" }) } };
export const GridProgress = { name: "Grid, 12 learned", parameters: { storage: grid(progress({ learned: 12, seen: 20, at: "生" })) } };
export const AllLearned = { name: "Grid, all learned", parameters: { storage: grid(progress({ learned: 79, at: "日" })) } };
