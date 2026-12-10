import { soundOn, sound } from "../../lib/sounds.js";
import { put } from "../../lib/storage.js";
import { deckData } from "../../lib/data.js";
import { Button } from "../ui/Button.jsx";
import { RoundButton } from "../ui/RoundButton.jsx";
import { Chip } from "../ui/Chip.jsx";
import { TypeOption, ChooseRow } from "./QuizParts.jsx";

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
      <header className="q-head"><RoundButton kind="back" to={`/${level}/index.html`} aria-label={`Back to ${level} kanji`} />
        <h1 id="setup-title" tabIndex="-1" data-focus>Quiz</h1></header>
      <p className="q-sub">{level} kanji</p>
      <div className="q-card">
        <div><h2 className="q-label">Kanji</h2>
          <div className="chips" id="src-chips">{SOURCES.map(([src, label]) => {
            const c = pools[src].length;
            return <Chip data-src={src} pressed={S.source === src} key={src} disabled={c === 0} count={c}
                         hidden={src !== "all" && (c === 0 || c === L.all.length)}   // a group with no kanji, or the same as All, isn't offered
                         onClick={() => update({ source: src, ...(S.length === "all" ? { length: 10 } : {}) })}>{label}</Chip>;
          })}</div>
          <ChooseRow chosen={custom ? S.custom : null} onClick={choose} /></div>
        <div><h2 className="q-label" id="type-label">Quiz type</h2>
          <div className="types" role="radiogroup" aria-labelledby="type-label">{TYPES.map(([v, title, desc, d]) => (
            <TypeOption key={v} name="qtype" value={v} title={title} desc={desc} icon={d} checked={S.type === v} onChange={() => update({ type: v })} />))}</div></div>
        <div><h2 className="q-label">Length</h2>
          <div className="chips" id="len-chips">
            <Chip data-len="all" id="len-all" pressed={S.length === "all"} hidden={!custom} count={S.custom.length} onClick={() => update({ length: "all" })}>Selected kanji</Chip>
            {[10, 20].map(v => <Chip data-len={v} pressed={S.length === v} key={v} onClick={() => update({ length: v })}>{v}</Chip>)}</div></div>
        <div><h2 className="q-label">Sounds</h2>
          <div className="chips" id="sound-chips">{[["1", "On"], ["0", "Off"]].map(([v, label]) => (
            <Chip data-sound={v} pressed={(v === "1") === on} key={v}
                  onClick={() => { put("quiz:sound", v); onSound(); if (soundOn()) sound("right"); }}>{label}</Chip>))}</div></div>
      </div>
      <div className="deck-nav q-foot"><div className="deck-nav-in"><p className="q-summary" id="summary" aria-live="polite">{L.summary(S)}</p>
        <Button id="start" disabled={n === 0} onClick={start}>Start quiz</Button></div></div>
    </section>
  );
}

// Picker: the whole screen for the deck's grid; Use N kanji stays at the bottom
export function Picker({ L, level, hidden, picking, setPicking, back, use }) {
  const toggle = k => setPicking(p => { const s = new Set(p); s.has(k) ? s.delete(k) : s.add(k); return s; });
  return (
    <section className="view" id="view-pick" aria-labelledby="pick-title" hidden={hidden}>
      <header className="q-head"><RoundButton kind="back" id="pick-back" aria-label="Back to the quiz setup" onClick={back} />
        <h1 id="pick-title" tabIndex="-1" data-focus>Choose kanji</h1></header>
      <p className="q-sub">{`${level} kanji · for the quiz`}</p>
      <div className="pick-bar"><span id="pick-count" aria-live="polite">{picking.size + " selected"}</span>
        <button type="button" className="link-btn" id="pick-all" onClick={() => setPicking(new Set(L.all))}>Select all</button>
        <button type="button" className="link-btn" id="pick-clear" onClick={() => setPicking(new Set())}>Clear</button></div>
      <div className="pick-grid" id="pick-grid">{deckData(level).kanji.map(c => (
        <button type="button" className="pick" data-k={c.k} aria-pressed={picking.has(c.k)} aria-label={`${c.k}, ${c.m}`} key={c.k} onClick={() => toggle(c.k)}>
          <span className="tk" lang="ja">{c.k}</span><span className="tm">{c.m}</span>{PICKED_ICON}</button>))}</div>
      <div className="pick-foot"><Button id="pick-use" disabled={!picking.size} onClick={use}>{picking.size ? `Use ${picking.size} kanji` : "Select at least one kanji"}</Button></div>
    </section>
  );
}
