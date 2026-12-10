import { useState } from "react";

function Rows({ label, items, keep }) {
  if (!items.length) return <div className="rrow"><span className="rl">{label}</span><span className="rv"><span className="none">none</span></span></div>;
  return items.map((r, i) => (
    <div className={"rrow" + (keep != null && i >= keep ? " rx" : "")} key={i}><span className="rl">{i === 0 ? label : ""}</span>
      <span className="rv"><span lang="ja">{r.kana}</span><span className="ro">{r.romaji}</span></span></div>
  ));
}

const CHEV = <svg viewBox="0 0 10 8" aria-hidden="true"><path d="M1 2l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;

// Up to 5 readings show as they are. More: 2 On and 2 Kun, then "+N more" opens the rest in place.
export default function Readings({ readings }) {
  const [open, setOpen] = useState(false);
  const { on, kun } = readings;
  if (on.length + kun.length <= 5) return <div className="readings"><Rows label="On" items={on} /><Rows label="Kun" items={kun} /></div>;
  const more = `+${Math.max(on.length - 2, 0) + Math.max(kun.length - 2, 0)} more`;
  return (
    <div className={"readings long" + (open ? " open" : "")}><Rows label="On" items={on} keep={2} /><Rows label="Kun" items={kun} keep={2} />
      <button type="button" className="rmore" aria-expanded={open} data-more={more} onClick={() => setOpen(!open)}>
        <span className="rmore-l">{open ? "Show fewer" : more}</span>{CHEV}</button></div>
  );
}
