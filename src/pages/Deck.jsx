import { useMemo, useState, useRef } from "react";
import { Link } from "react-router";
import Page from "../components/Page.jsx";
import NotFound from "./NotFound.jsx";
import { BackIcon, CheckIcon } from "../components/icons.jsx";
import { deckData } from "../lib/data.js";
import { get, put } from "../lib/storage.js";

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

// A notch at every 10-kanji milestone on the Learned bar
const notches = total => {
  const stops = [];
  for (let m = 10; m < total; m += 10) {
    const p = (m / total * 100).toFixed(3);
    stops.push(`transparent calc(${p}% - 1px), var(--card) calc(${p}% - 1px) calc(${p}% + 1px), transparent calc(${p}% + 1px)`);
  }
  return stops.length ? { "--notches": `linear-gradient(to right, ${stops.join(", ")})` } : undefined;
};

export function LearnedBar({ id, label, total, n, fillCls = "" }) {
  const pct = Math.round(n / total * 100);
  return (
    <div className="progress" id={id} role="progressbar" aria-valuemin="0" aria-valuemax={total} aria-valuenow={n} aria-label={label}>
      <div className="progress-legend"><span>{label}</span>
        <span className="pl-num"><b className="count">{n}</b>{` of ${total} `}<span className="pct pct-pill" hidden={n === 0}>{pct}%</span></span></div>
      <div className="progress-track" style={notches(total)}><div className={"progress-fill " + fillCls} style={{ width: pct + "%" }}></div></div>
    </div>
  );
}

// Deck page: title with List/Grid tabs, where you left off, how many are learned, every kanji
export default function Deck({ level }) {
  const deck = deckData(level);
  const [view, setView] = useState(() => get("view:" + level) === "grid" ? "grid" : "list");
  const tabs = { list: useRef(null), grid: useRef(null) };
  const state = useMemo(() => {
    if (!deck) return null;
    const last = get("last:" + level), learned = new Set(), read = new Set();
    for (const { k } of deck.kanji) {
      if (get("learned:" + k) === "1") learned.add(k);
      if (learned.has(k) || get("seen:" + k) === "1") read.add(k);
    }
    return { last: deck.kanji.some(x => x.k === last) ? last : null, learned, read };
  }, [deck, level]);
  if (!deck) return <NotFound />;

  const total = deck.kanji.length, n = state.learned.size, next = Math.min(total, (Math.floor(n / 10) + 1) * 10);
  const first = deck.kanji[0].k;
  const choose = (v, focus) => { setView(v); put("view:" + level, v); if (focus) tabs[v].current.focus(); };
  const item = k => ({
    className: (state.learned.has(k) ? " learned" : "") + (state.read.has(k) ? " read" : "") + (k === state.last ? " current" : ""),
    current: k === state.last ? { "aria-current": "page" } : {},
  });
  const Tab = ({ v, label, icon }) => (
    <button type="button" role="tab" id={"tab-" + v} data-view={v} aria-controls={"view-" + v} aria-label={label + " view"} title={label + " view"}
            aria-selected={view === v ? "true" : "false"} tabIndex={view === v ? 0 : -1} ref={tabs[v]}
            onClick={() => choose(v)} onKeyDown={e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") choose(v === "list" ? "grid" : "list", true); }}>{icon}</button>
  );
  return (
    <Page sheet="deck" title={`${level} kanji`} bodyClass="deck-page">
      <main>
        <header className="deck-head"><div className="deck-title"><Link className="nav-btn back-btn" to={`/${level}/level.html`} aria-label={`Back to ${level} JLPT`}><BackIcon /></Link><h1>{level} kanji</h1></div>
          <div className="view-tabs" role="tablist" aria-label="View"><Tab v="list" label="List" icon={LIST_ICON} /><Tab v="grid" label="Grid" icon={GRID_ICON} /></div></header>
        <div className="deck-bars"><LearnedBar id="deck-learned" label="Learned" total={total} n={n} fillCls="learned-fill" />
          <p className="deck-hint" id="deck-hint">{n >= total ? "Every kanji in this deck is learned!" : `${next - n} more to your ${n < 10 ? "first" : "next"} milestone (${next})`}</p></div>
        <div className="deck-actions">
          <Link className="act act-primary" id="continue-btn" to={`/${level}/${state.last || first}.html`}>{state.last ? "Continue · " + state.last : "Start · " + first}</Link>
          <Link className="act" id="quiz-btn" to={`/${level}/quiz.html`}>Quiz</Link></div>
        <div className="deck-list" id="view-list" role="tabpanel" aria-labelledby="tab-list" hidden={view !== "list"}>
          {deck.kanji.map(({ k, m2 }) => { const it = item(k); return (
            <Link className={"row" + it.className} to={`/${level}/${k}.html`} data-kanji={k} key={k} {...it.current}>
              <span className="rk" lang="ja">{k}</span><span className="rmn">{m2}</span>
              <span className="row-check" title="Learned"><CheckIcon size={24} /></span></Link>); })}
        </div>
        <div className="deck-grid" id="view-grid" role="tabpanel" aria-labelledby="tab-grid" hidden={view !== "grid"}>
          {deck.kanji.map(({ k, m }) => { const it = item(k); return (
            <Link className={"tile" + it.className} to={`/${level}/${k}.html`} data-kanji={k} key={k} {...it.current}>
              <span className="tk" lang="ja">{k}</span><span className="tm">{m}</span>
              <span className="tile-check" aria-label="learned"><CheckIcon size={16} /></span></Link>); })}
        </div>
      </main>
    </Page>
  );
}
