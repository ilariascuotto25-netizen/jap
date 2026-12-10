import * as I from "./icons.jsx";

const ICONS = ["ChevronRight", "SectionChevron", "AudioPlay", "BackIcon", "CloseIcon", "CheckIcon", "DoneCheck", "ArrowRight"];

export default {
  title: "Foundations/Icons",
  parameters: { frame: "none", docs: { description: { component: "The app's icons (src/components/icons.jsx). Their fill follows the text colour." } } },
};

export const All = {
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(110px,1fr))", gap: 12 }}>
      {ICONS.map(n => { const C = I[n]; return (
        <div key={n} style={{ background: "var(--card)", borderRadius: 16, boxShadow: "inset 0 0 0 1px var(--line)", padding: "18px 8px 10px", textAlign: "center", color: "var(--brand)" }}>
          <div style={{ height: 32, display: "grid", placeItems: "center" }}><C /></div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 6 }}>{n}</div></div>); })}
      <div style={{ background: "var(--card)", borderRadius: 16, boxShadow: "inset 0 0 0 1px var(--line)", padding: "18px 8px 10px", textAlign: "center" }}>
        <div style={{ height: 32, display: "grid", placeItems: "center" }}><I.AiTag /></div><div style={{ fontSize: 11, color: "var(--muted)", marginTop: 6 }}>AiTag</div></div>
    </div>
  ),
};
