import { RoundButton } from "./RoundButton.jsx";

export default {
  title: "Core components/Round button",
  component: RoundButton,
  args: { kind: "back", "aria-label": "Back" },
  argTypes: { kind: { control: "inline-radio", options: ["back", "close"] }, onClick: { action: "click" } },
  parameters: { frame: "none", docs: { description: { component: "Round white 44px button: Back (←) at the top left of a page or slide-up, Close (×) at the top right." } } },
};

export const Back = {};
export const Close = { args: { kind: "close", "aria-label": "Close" } };
export const Pair = { name: "Back and Close in a slide-up", render: () => <div style={{ display: "flex", justifyContent: "space-between", padding: 8, background: "var(--card)", borderRadius: 24 }}><RoundButton kind="back" aria-label="Back" /><RoundButton kind="close" aria-label="Close" /></div> };
