import { useState } from "react";
import { Chip } from "./Chip.jsx";

export default {
  title: "Core components/Chip",
  component: Chip,
  args: { children: "All", count: 79, pressed: true, disabled: false },
  argTypes: { onClick: { action: "click" } },
  render: args => <div className="chips"><Chip {...args} /></div>,
  parameters: { sheet: "quiz", bodyClass: "quiz-page", frame: "none", docs: { description: { component: "A pill that's on or off, in the quiz setup. An optional count follows a dot." } } },
};

export const On = {};
export const Off = { args: { pressed: false, children: "Missed last time", count: 4 } };
export const NoCount = { name: "Without a count", args: { children: "10", count: undefined } };
export const Disabled = { args: { pressed: false, disabled: true, children: "Learned", count: 0 } };
export const Group = { name: "A group (pick one)", render: () => { const [v, setV] = useState(10);
  return <div className="chips">{[10, 20].map(n => <Chip key={n} pressed={v === n} onClick={() => setV(n)}>{n}</Chip>)}</div>; } };
