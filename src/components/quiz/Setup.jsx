import { Link } from "react-router";
import { BackIcon } from "../icons.jsx";
import { soundOn, sound } from "../../lib/sounds.js";
import { put } from "../../lib/storage.js";
import { deckData } from "../../lib/data.js";

const CHEVRON_ICON = (
  <span className="icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M6 3.5l4.5 4.5L6 12.5" stroke="#310A3E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
);
const PICKED_ICON = (
  <svg className="pick-check" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" />
    <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const TYPES = [
  ["meaning", "Meaning", "See a kanji, pick its meaning", "M12 3.5a6 6 0 0 0-3.5 10.9V17h7v-2.6A6 6 0 0 0 12 3.5zM9.5 20.5h5"],
  ["reading", "Reading", "See a word, pick its reading", "M5 9.5h3l4-3.5v12l-4-3.5H5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"],
  ["matching", "Matching", "Match words with readings, then meanings", "M3.5 7a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2zM13.5 14a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2zM10.5 8.5h2a2.5 2.5 0 0 1 2.5 2.5v1"],
];
const SOURCES = [["all", "All"], ["missed", "Missed last time"], ["learned", "Learned"], ["notlearned", "Not learned"]];

// Setup: which kanji (a group or picked ones), quiz type, length, sounds; Start quiz in the footer
export function Setup({ L, level, S, pools, hidden, update, start, choose, onSound }) {
  const custom = S.source === "custom", n = L.chosen(S).length, on = soundOn();
  return (
    <section className="view" id="view-setup" aria-labelledby="setup-title" hidden={hidden}>
      <header className="q-head"><Link className="nav-btn back-btn" to={`/${level}/index.html`} aria-label={`Back to ${level} kanji`}><BackIcon /></Link>
        <h1 id="setup-title" tabIndex="-1" data-focus>Quiz</h1></header>
      <p className="q-sub">{level} kanji</p>
      <div className="q-card">
        <div><h2 className="q-label">Kanji</h2>
          <div className="chips" id="src-chips">{SOURCES.map(([src, label]) => {
            const c = pools[src].length;
            return <button type="button" className="chip" data-src={src} aria-pressed={S.source === src} key={src} disabled={c === 0}
                           hidden={src !== "all" && (c === 0 || c === L.all.length)}   // a group with no kanji, or the same as All, isn't offered
                           onClick={() => update({ source: src, ...(S.length === "all" ? { length: 10 } : {}) })}>{`${label} · `}<span className="n">{c}</span></button>;
          })}</div>
          <button type="button" className={"choose-row" + (custom ? " chosen" : "")} id="choose-row" aria-haspopup="true" onClick={choose}>
            <span className="cr-text"><span className="cr-title" id="choose-title">{custom ? "Selected kanji" : "Pick"}</span>
              <span className="cr-desc" id="choose-desc" lang={custom ? "ja" : "en"}>{custom ? S.custom.join(" ") : "Select specific kanji from the deck"}</span></span>
            <span className="cr-edit" id="choose-edit" hidden={!custom}>Edit</span>{CHEVRON_ICON}</button></div>
        <div><h2 className="q-label" id="type-label">Quiz type</h2>
          <div className="types" role="radiogroup" aria-labelledby="type-label">{TYPES.map(([v, title, desc, d]) => (
            <label className="type-opt" key={v}><input type="radio" name="qtype" value={v} checked={S.type === v} onChange={() => update({ type: v })} /><span className="radio"></span>
              <span className="to-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={d} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg></span>
              <span className="to-text"><span className="to-title">{title}</span><span className="to-desc">{desc}</span></span></label>))}</div></div>
        <div><h2 className="q-label">Length</h2>
          <div className="chips" id="len-chips">
            <button type="button" className="chip" data-len="all" id="len-all" aria-pressed={S.length === "all"} hidden={!custom} onClick={() => update({ length: "all" })}>Selected kanji · <span className="n">{S.custom.length}</span></button>
            {[10, 20].map(v => <button type="button" className="chip" data-len={v} aria-pressed={S.length === v} key={v} onClick={() => update({ length: v })}>{v}</button>)}</div></div>
        <div><h2 className="q-label">Sounds</h2>
          <div className="chips" id="sound-chips">{[["1", "On"], ["0", "Off"]].map(([v, label]) => (
            <button type="button" className="chip" data-sound={v} aria-pressed={(v === "1") === on} key={v}
                    onClick={() => { put("quiz:sound", v); onSound(); if (soundOn()) sound("right"); }}>{label}</button>))}</div></div>
      </div>
      <div className="deck-nav q-foot"><div className="deck-nav-in"><p className="q-summary" id="summary" aria-live="polite">{L.summary(S)}</p>
        <button type="button" className="q-btn" id="start" disabled={n === 0} onClick={start}>Start quiz</button></div></div>
    </section>
  );
}

// Picker: the whole screen for the deck's grid; Use N kanji stays at the bottom
export function Picker({ L, level, hidden, picking, setPicking, back, use }) {
  const toggle = k => setPicking(p => { const s = new Set(p); s.has(k) ? s.delete(k) : s.add(k); return s; });
  return (
    <section className="view" id="view-pick" aria-labelledby="pick-title" hidden={hidden}>
      <header className="q-head"><button type="button" className="nav-btn back-btn" id="pick-back" aria-label="Back to the quiz setup" onClick={back}><BackIcon /></button>
        <h1 id="pick-title" tabIndex="-1" data-focus>Choose kanji</h1></header>
      <p className="q-sub">{`${level} kanji · for the quiz`}</p>
      <div className="pick-bar"><span id="pick-count" aria-live="polite">{picking.size + " selected"}</span>
        <button type="button" className="link-btn" id="pick-all" onClick={() => setPicking(new Set(L.all))}>Select all</button>
        <button type="button" className="link-btn" id="pick-clear" onClick={() => setPicking(new Set())}>Clear</button></div>
      <div className="pick-grid" id="pick-grid">{deckData(level).kanji.map(c => (
        <button type="button" className="pick" data-k={c.k} aria-pressed={picking.has(c.k)} aria-label={`${c.k}, ${c.m}`} key={c.k} onClick={() => toggle(c.k)}>
          <span className="tk" lang="ja">{c.k}</span><span className="tm">{c.m}</span>{PICKED_ICON}</button>))}</div>
      <div className="pick-foot"><button type="button" className="q-btn" id="pick-use" disabled={!picking.size} onClick={use}>{picking.size ? `Use ${picking.size} kanji` : "Select at least one kanji"}</button></div>
    </section>
  );
}
