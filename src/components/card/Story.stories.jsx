import { userEvent, within } from "storybook/test";
import Story from "./Story.jsx";

const NI = [["", "Two", " lines, one above the other: two."], ["", "Two", " chopsticks lying on the table: two."], ["One line plus one more line makes ", "two", "."]];

export default {
  title: "Card/Memory story",
  component: Story,
  args: { kanji: "二", stories: NI },
  parameters: { docs: { description: { component: "Memory story: three per kanji, key word in bold. ✓ keeps one (saved on this device), ↻ shows the next. Right after ✓ the row stays (\"You kept this story\", tap ✓ again to undo); a kept story shows on its own when the card is opened again." } } },
};

export const New = { name: "Not kept yet" };
export const Another = { name: "Another story (2 of 3)", play: async ({ canvasElement }) => { await userEvent.click(within(canvasElement).getByLabelText("Show another story")); } };
export const JustKept = { name: "Just kept (before coming back)", play: async ({ canvasElement }) => { await userEvent.click(within(canvasElement).getByLabelText("Keep this story")); } };
export const Kept = { name: "Kept (coming back later)", parameters: { storage: { "story:二": "0" } } };
