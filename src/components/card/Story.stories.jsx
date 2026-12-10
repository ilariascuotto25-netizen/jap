import Story from "./Story.jsx";
import { figma } from "../../stories/figma.js";

const NI = [["", "Two", " lines, one above the other: two."], ["", "Two", " chopsticks lying on the table: two."], ["One line plus one more line makes ", "two", "."]];

export default {
  title: "Card/Memory story",
  component: Story,
  args: { kanji: "二", stories: NI },
  parameters: { docs: { description: { component: "Memory story: three per kanji, key word in bold. ✓ keeps one (saved on this device), ↻ shows the next. A kept story shows on its own when the card is opened again." } } },
};

export const New = { parameters: figma("194:1456"), name: "Not kept yet" };
export const Kept = { parameters: { ...figma("431:1879"), storage: { "story:二": "0" } } };
