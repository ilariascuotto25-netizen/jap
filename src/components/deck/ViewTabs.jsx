import { useRef } from "react";

const LIST_ICON = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M6 4H14M6 8H14M6 12H14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="2.5" cy="4" r="1.2" fill="currentColor" /><circle cx="2.5" cy="8" r="1.2" fill="currentColor" /><circle cx="2.5" cy="12" r="1.2" fill="currentColor" />
  </svg>
);
const GRID_ICON = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    {[[1.5, 1.5], [9.5, 1.5], [1.5, 9.5], [9.5, 9.5]].map(([x, y]) => <rect key={x + "," + y} x={x} y={y} width="5" height="5" rx="1.2" stroke="currentColor" strokeWidth="1.6" />)}
  </svg>
);

// List / Grid switch on the deck page. The arrow keys move between the two tabs; the plum pill slides to the chosen one.
export default function ViewTabs({ view, onChoose }) {
  const tabs = { list: useRef(null), grid: useRef(null) };
  const choose = (v, focus) => { onChoose(v); if (focus) tabs[v].current.focus(); };
  const Tab = ({ v, label, icon }) => (
    <button type="button" role="tab" id={"tab-" + v} data-view={v} aria-controls={"view-" + v} aria-label={label + " view"} title={label + " view"}
            aria-selected={view === v ? "true" : "false"} tabIndex={view === v ? 0 : -1} ref={tabs[v]}
            onClick={() => choose(v)} onKeyDown={e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") choose(v === "list" ? "grid" : "list", true); }}>{icon}</button>
  );
  return <div className="view-tabs" role="tablist" aria-label="View"><span className="vt-pill" data-at={view} aria-hidden="true"></span><Tab v="list" label="List" icon={LIST_ICON} /><Tab v="grid" label="Grid" icon={GRID_ICON} /></div>;
}
