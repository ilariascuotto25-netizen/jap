import LearnButton from "./LearnButton.jsx";
import { figma } from "../../stories/figma.js";

export default {
  title: "Card/Learn button",
  component: LearnButton,
  args: { kanji: "学" },
  render: args => <div style={{ display: "flex", paddingTop: 40 }}><LearnButton {...args} /></div>,
  parameters: { frame: "none", docs: { description: { component: "The Learned pill in the card's bottom bar. Saved per kanji on this device. Tap it: turning on draws the check and spreads a mint drop." } } },
};

export const NotLearned = { parameters: figma("190:1116"),};
export const Learned = { parameters: { ...figma("190:1054"), storage: { "learned:学": "1" } } };
