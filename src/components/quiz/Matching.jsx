import { CloseIcon } from "../icons.jsx";
import { shuffle, boardSizes } from "../../lib/quiz.js";
import { buzz } from "../../lib/storage.js";
import { sound } from "../../lib/sounds.js";
import { playClip } from "../../lib/audio.js";

// Matching: boards of up to 4 words. Step 1: each word with its reading (the word plays when matched);
// step 2: the same words, now with furigana, with their meanings. A word counts as right when both steps
// were matched without a wrong try; missed words come back at the end. The board lives in Q.mb.

const answerOf = (it, step) => step === 1 ? it.w.r : it.w.m;
const TICK = <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3L9.5 3.8" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
let boardId = 0;

const newBoard = (items, step, missed = new Set()) => ({
  id: ++boardId, items, step, missed, done: items.map(() => false), sel: null, lock: false,
  order: shuffle(items.map((_, i) => i)), ok: new Set(), pop: new Set(), bad: new Set(), audio: {},
  msg: "", msgCls: "", why: "", finished: false,
});

export function startMatching(L, E) {
  const n = Math.max(L.total(E), 3), kanji = L.pickQuestions(E.type, L.chosen(E), n), used = new Set();
  const words = kanji.map(k => { const w = L.chooseWord(k, used); used.add(w.w); return { k, w }; });
  const Q = { type: "matching", main: kanji, boards: [], b: 0, round: "main", right: 0, wrongK: new Set(),
              second: new Set(), missed: [], missedWord: {} };
  let i = 0; for (const size of boardSizes(n)) { Q.boards.push(words.slice(i, i + size)); i += size; }
  Q.mb = newBoard(Q.boards[0], 1);
  return Q;
}

export default function Matching({ L, Q, setQ, hidden, show, results, onClose }) {
  const MB = Q && Q.mb;
  // a later change to this board only, if it's still on screen
  const later = (ms, f) => { const id = MB.id; setTimeout(() => setQ(q => q && q.mb && q.mb.id === id ? { ...q, mb: f(q.mb, q) } : q), ms); };
  const set = mb => setQ({ ...Q, mb });

  const tap = (side, i) => {
    const key = side + i;
    if (MB.ok.has(key)) { if (MB.audio[key]) playClip(MB.audio[key]); return; }   // replay a matched reading
    if (MB.lock) return;
    if (!MB.sel || MB.sel.side === side) {        // pick (or change) the first tile
      if (MB.sel && MB.sel.side + MB.sel.i === key) return set({ ...MB, sel: null, msg: "", msgCls: "" });
      return set({ ...MB, sel: { side, i }, msg: side === "a" ? "Now tap its word" : MB.step === 1 ? "Now tap its reading" : "Now tap its meaning", msgCls: "" });
    }
    const w = MB.sel.side === "w" ? MB.sel : { side, i }, a = w === MB.sel ? { side, i } : MB.sel;
    const it = MB.items[w.i], mb = { ...MB, sel: null };
    if (answerOf(it, MB.step) === answerOf(MB.items[a.i], MB.step)) {   // same text counts, so duplicates can't trap you
      mb.ok = new Set(MB.ok).add("w" + w.i).add("a" + a.i); mb.pop = new Set(MB.pop).add("w" + w.i).add("a" + a.i);
      mb.done = MB.done.map((d, j) => d || j === w.i); mb.msg = ""; mb.msgCls = ""; mb.why = "";
      sound("match");
      later(450, m => { const pop = new Set(m.pop); pop.delete("w" + w.i); pop.delete("a" + a.i); return { ...m, pop }; });
      if (MB.step === 1 && it.w.a) { mb.audio = { ...MB.audio, ["a" + a.i]: it.w.a }; setTimeout(() => playClip(it.w.a), 220); }
      if (mb.done.every(Boolean)) return stepDone(mb);
      return set(mb);
    }
    const other = MB.items[a.i];   // the word the tapped answer belongs to
    Object.assign(mb, { missed: new Set(MB.missed).add(w.i), lock: true, bad: new Set(["w" + w.i, "a" + a.i]), msg: "Not a match, try again", msgCls: "no",
      why: MB.step === 1 ? `${other.w.r} is the reading of ${other.w.w} (${other.w.m}). ${it.w.w} is ${it.w.r}.`
                         : `“${other.w.m}” is ${other.w.w}. ${it.w.w} means “${it.w.m}”.` });
    buzz([10, 40, 10]);
    later(650, m => ({ ...m, bad: new Set(), lock: false }));
    set(mb);
  };

  function stepDone(mb) {
    if (mb.step === 1) {
      set({ ...mb, msg: "Readings done!", msgCls: "ok", lock: true });
      later(800, m => ({ ...newBoard(m.items, 2, m.missed) }));
      return;
    }
    const q = { ...Q, wrongK: new Set(Q.wrongK), second: new Set(Q.second), missed: [...Q.missed], missedWord: { ...Q.missedWord } };
    const review = q.round === "review", st = L.stats("matching");
    mb.items.forEach((it, i) => {
      const miss = mb.missed.has(i);
      if (review) { if (!miss) q.second.add(it.k); return; }
      if (miss) { if (!q.wrongK.has(it.k)) { q.wrongK.add(it.k); q.missed.push(it.k); q.missedWord[it.k] = it.w; } }
      else q.right++;
      st[it.k] = [Date.now(), q.wrongK.has(it.k) ? 0 : 1];
    });
    if (!review) L.saveStats("matching", st);
    const lastBoard = q.b + 1 === q.boards.length;
    q.mb = { ...mb, finished: true, msg: "Board done!", msgCls: "ok", lock: true,
             nextText: !lastBoard ? "Next board" : !review && q.missed.length ? "Second try" : "See results" };
    setQ(q);
  }

  const next = () => {
    const q = { ...Q, b: Q.b + 1 };
    if (q.b < q.boards.length) { q.mb = newBoard(q.boards[q.b], 1); show("match"); return setQ(q); }
    if (q.round === "main" && q.missed.length) {
      const items = shuffle(q.missed).map(k => ({ k, w: q.missedWord[k] }));
      Object.assign(q, { round: "review", boards: [], b: 0 });
      for (const size of boardSizes(items.length)) q.boards.push(items.splice(0, size));
      q.mb = newBoard(q.boards[0], 1); show("match");
      return setQ(q);
    }
    results(q);
  };

  const B = Q ? Q.boards.length : 2, review = Q && Q.round === "review";
  const step = MB ? (MB.finished ? 3 : MB.step) : 1;
  const pct = MB ? Math.round((Q.b * 2 + MB.step - 1) / (B * 2) * 100) : 0;
  const nm = Q ? Q.boards.flat().length : 0;
  const d = MB ? MB.done.filter(Boolean).length : 0, n = MB ? MB.items.length : 0;
  const count = !MB ? "" : MB.finished ? `${n - MB.missed.size} of ${n} matched on the first try`
    : (MB.step === 2 ? "Readings done · " : "") + `${d} of ${n} ${MB.step === 2 ? "meanings" : "matched"}`;
  const tileCls = key => (MB.sel && MB.sel.side + MB.sel.i === key ? " sel" : "") + (MB.ok.has(key) ? " ok" : "") + (MB.pop.has(key) ? " pop" : "")
    + (MB.bad.has(key) ? " bad" : "") + (MB.audio[key] ? " replay" : "");
  const Dot = ({ k }) => <span className={"m-dot" + (step > k ? " done" : step === k ? " on" : "")} id={"m-dot" + k}>{step > k ? TICK : k}</span>;

  return (
    <section className="view" id="view-match" aria-label="Matching" hidden={hidden}>
      <div className="top-row"><div className="progress" role="progressbar" aria-labelledby="m-count-top">
        <div className="progress-legend"><span id="m-count-top">{Q ? (review ? "Review " : "Board ") + (Q.b + 1) + " of " + B : "Board 1 of 2"}</span><span id="m-pct">{pct + "%"}</span></div>
        <div className="progress-track"><div className="progress-fill" id="m-fill" style={{ width: pct + "%" }}></div></div></div>
        <button type="button" className="nav-btn close-btn" id="m-close" aria-label="Leave the quiz" aria-haspopup="dialog" onClick={onClose}><CloseIcon /></button></div>
      <p className="q-banner" id="m-banner" hidden={!review}>{!Q ? "" : nm === 1 ? "Second try: the word you missed" : `Second try: the ${nm} words you missed`}</p>
      <div className="m-steps" id="m-steps" role="img" aria-label={step > 2 ? "Both steps done" : `Step ${step} of 2: ${step === 1 ? "readings" : "meanings"}`}>
        <Dot k={1} /><span className={"m-lab" + (step === 1 ? " on" : "")} id="m-lab1">Readings</span>
        <span className={"m-line" + (step > 1 ? " done" : "")} id="m-line"></span><Dot k={2} /><span className={"m-lab" + (step === 2 ? " on" : "")} id="m-lab2">Meanings</span></div>
      <p className="m-ins" id="m-ins" tabIndex="-1" data-focus>{!MB ? "" : MB.step === 1 ? "Match each word with its reading" : "Now match each word with its meaning"}</p>
      <div className="m-board" id="m-board">{MB && MB.items.map((it, i) => {
        const j = MB.order[i];
        return [
          <button type="button" className={"m-tile word" + tileCls("w" + i)} data-side="w" data-i={i} lang="ja" key={MB.id + "w" + i} onClick={() => tap("w", i)}>
            {it.w.w}{MB.step === 2 && <span className="m-furi">{it.w.r}</span>}</button>,
          <button type="button" className={"m-tile" + tileCls("a" + j)} data-side="a" data-i={j} lang={MB.step === 1 ? "ja" : undefined} key={MB.id + "a" + j} onClick={() => tap("a", j)}>
            {answerOf(MB.items[j], MB.step)}</button>,
        ];
      })}</div>
      <div className="spacer"></div>
      <div className="m-foot"><p className={"m-msg " + (MB ? MB.msgCls : "")} id="m-msg" aria-live="polite">{MB ? MB.msg : ""}</p>
        <div className="ai-box why" id="m-why" hidden={!MB || !MB.why}><div className="ai-head"><p className="ai-label">Why?</p></div><p className="ai-text why-text" id="m-why-text">{MB ? MB.why : ""}</p></div>
        <p className="m-count" id="m-count">{count}</p></div>
      <div className="deck-nav q-bar q-bar-m"><div className="deck-nav-in"><button type="button" className="q-btn" id="m-next" hidden={!MB || !MB.finished} onClick={next}>{MB && MB.nextText || "Next board"}</button></div></div>
    </section>
  );
}
