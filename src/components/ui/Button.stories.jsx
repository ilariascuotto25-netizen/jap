import { Button, DialogButtons } from "./Button.jsx";

export default {
  title: "Core components/Button",
  component: Button,
  args: { children: "Start quiz", variant: "primary", disabled: false },
  argTypes: { variant: { control: "inline-radio", options: ["primary", "secondary"] }, onClick: { action: "click" } },
  parameters: { sheet: "quiz", frame: "none", docs: { description: { component: "The main button: plum gradient (primary) or white with a plum label (secondary). Full width in footers and dialogs. Given `to`, it's a link." } } },
};

export const Primary = {};
export const Secondary = { args: { variant: "secondary", children: "Not now" } };
export const Disabled = { args: { disabled: true, children: "Select at least one kanji" } };
export const InADialog = { name: "Two buttons in a dialog", render: () => <div className="app-dialog" style={{ position: "static", display: "block" }}><DialogButtons><Button variant="secondary">Keep going</Button><Button>Leave quiz</Button></DialogButtons></div> };
