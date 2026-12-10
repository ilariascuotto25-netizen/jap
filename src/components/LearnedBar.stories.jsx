import LearnedBar from "./deck/LearnedBar.jsx";

export default {
  title: "Deck/Learned bar",
  component: LearnedBar,
  args: { id: "lb", label: "Learned", total: 79, n: 12, fillCls: "learned-fill" },
  argTypes: { n: { control: { type: "range", min: 0, max: 79 } } },
  parameters: { sheet: "deck", frame: "none", docs: { description: { component: "Progress through a deck, with a notch every 10 kanji and the percentage once there is one. Drag n to try it." } } },
};

export const None = { args: { n: 0 } };
export const Some = { name: "12 of 79", args: { n: 12 } };
export const Done = { name: "All learned", args: { n: 79 } };
