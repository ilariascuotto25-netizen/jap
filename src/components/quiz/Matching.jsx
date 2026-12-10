import { Button } from "../ui/Button.jsx";
import { RoundButton } from "../ui/RoundButton.jsx";
import { QuizProgress, MatchTile, MatchSteps, WhyBox } from "./QuizParts.jsx";
import { shuffle, boardSizes } from "../../lib/quiz.js";
import { buzz } from "../../lib/storage.js";
import { sound } from "../../lib/sounds.js";
import { playClip } from "../../lib/audio.js";

// Matching: boards of up to 4 words. Step 1: each word with its reading (the word plays when matched);
// step 2: the same words, now with furigana, with their meanings. A word counts as right when both steps
// were matched without a wrong try; missed words come back at the end. The board lives in Q.mb.

const answerOf = (it, step) => step === 1 ? it.w.r : it.w.m;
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
  const flags = key => ({ sel: !!(MB.sel && MB.sel.side + MB.sel.i === key), ok: MB.ok.has(key), pop: MB.pop.has(key), bad: MB.bad.has(key), replay: !!MB.audio[key] });

  return (
    <section className="view" id="view-match" aria-label="Matching" hidden={hidden}>
      <div className="top-row"><QuizProgress role="progressbar" aria-labelledby="m-count-top" labelId="m-count-top" label={Q ? (review ? "Review " : "Board ") + (Q.b + 1) + " of " + B : "Board 1 of 2"}
          pctId="m-pct" pct={pct + "%"} fillId="m-fill" fill={pct} />
        <RoundButton kind="close" id="m-close" aria-label="Leave the quiz" aria-haspopup="dialog" onClick={onClose} /></div>
      <p className="q-banner" id="m-banner" hidden={!review}>{!Q ? "" : nm === 1 ? "Second try: the word you missed" : `Second try: the ${nm} words you missed`}</p>
      <MatchSteps step={step} />
      <p className="m-ins" id="m-ins" tabIndex="-1" data-focus>{!MB ? "" : MB.step === 1 ? "Match each word with its reading" : "Now match each word with its meaning"}</p>
      <div className="m-board" id="m-board">{MB && MB.items.map((it, i) => {
        const j = MB.order[i];
        return [
          <MatchTile side="w" i={i} ja key={MB.id + "w" + i} {...flags("w" + i)} furigana={MB.step === 2 ? it.w.r : null} onClick={() => tap("w", i)}>{it.w.w}</MatchTile>,
          <MatchTile side="a" i={j} ja={MB.step === 1} key={MB.id + "a" + j} {...flags("a" + j)} onClick={() => tap("a", j)}>{answerOf(MB.items[j], MB.step)}</MatchTile>,
        ];
      })}</div>
      <div className="spacer"></div>
      <div className="m-foot"><p className={"m-msg " + (MB ? MB.msgCls : "")} id="m-msg" aria-live="polite">{MB ? MB.msg : ""}</p>
        <WhyBox id="m-why" textId="m-why-text" hidden={!MB || !MB.why} text={MB ? MB.why : ""} />
        <p className="m-count" id="m-count">{count}</p></div>
      <div className="deck-nav q-bar q-bar-m"><div className="deck-nav-in"><Button id="m-next" hidden={!MB || !MB.finished} onClick={next}>{MB && MB.nextText || "Next board"}</Button></div></div>
    </section>
  );
}
