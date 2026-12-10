import LearnButton from "./LearnButton.jsx";

export default {
  title: "Card/Learn button",
  component: LearnButton,
  args: { kanji: "学" },
  render: args => <div style={{ display: "flex", paddingTop: 40 }}><LearnButton {...args} /></div>,
  parameters: { frame: "none", docs: { description: { component: "The Learned pill in the card's bottom bar. Saved per kanji on this device. Tap it: turning on draws the check and spreads a mint drop." } } },
};

export const NotLearned = {};
export const Learned = { parameters: { storage: { "learned:学": "1" } } };
