import { use, useEffect, useLayoutEffect, useMemo, useRef, useState, Suspense } from "react";
import Page from "../components/Page.jsx";
import NotFound from "./NotFound.jsx";
import useModal from "../hooks/useModal.js";
import { DoneCheck } from "../components/icons.jsx";
import { Confetti } from "../components/quiz/Celebrate.jsx";
import { Setup, Picker } from "../components/quiz/Setup.jsx";
import Matching, { startMatching } from "../components/quiz/Matching.jsx";
import { quizResource } from "../lib/data.js";
import { makeQuiz, shuffle } from "../lib/quiz.js";
import { put, buzz, isLearned } from "../lib/storage.js";
import { sound } from "../lib/sounds.js";
import { playClip } from "../lib/audio.js";
import { Button, DialogButtons } from "../components/ui/Button.jsx";
import { RoundButton } from "../components/ui/RoundButton.jsx";
import { Dialog } from "../components/ui/Dialog.jsx";
import { AnswerOption, Feedback, QuizProgress, ScoreRing, MissedRow, MarkLearned } from "../components/quiz/QuizParts.jsx";

// The current round's kanji, and (reading quiz) the word asked for the current one
const items = Q => Q.round === "main" ? Q.main : Q.review;
const wordOf = Q => Q.round === "main" ? Q.words[Q.i] : Q.missedWord[Q.review[Q.i]];

function QuizView({ level, D }) {
  const L = useMemo(() => makeQuiz(D), [D]);
  const [S, setS] = useState(L.loadSettings);
  const [view, setView] = useState({ name: "setup", n: 0, focus: false });
  const [picking, setPicking] = useState(new Set());
  const [Q, setQ] = useState(null);             // the quiz in progress (meaning, reading or matching)
  const [res, setRes] = useState(null);         // results
  const [leave, setLeave] = useState(false);
  const [leaveRef, onLeaveBackdrop] = useModal(leave, () => setLeave(false));
  const [, rerender] = useState(0);
  const main = useRef(null), next = useRef(null), fb = useRef(null);
  const [fbHeight, setFbHeight] = useState(0);

  // A view change scrolls to the top and focuses its heading (for screen readers)
  const show = (name, focus = true) => setView(v => ({ name, n: v.n + 1, focus }));
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!view.focus) return;
    const f = main.current && main.current.querySelector(`#view-${view.name} [data-focus]`);
    if (f) f.focus({ preventScroll: true });
  }, [view]);

  // A group that's hidden (or the old "New") falls back to All, as on the static page
  const p = L.pools(S.type);
  const offered = src => src === "all" || ((p[src] || []).length > 0 && p[src].length < L.all.length);
  const E = S.source !== "custom" && !offered(S.source) ? { ...S, source: "all" } : S;
  const update = patch => { const n = { ...E, ...patch }; L.saveSettings(n); setS(n); };

  // ---- Meaning / reading questions. Wrong answers come back once, in a second round at the end.
  const ask = q => {
    const k = items(q)[q.i], reading = q.type === "reading";
    show("question");
    return { ...q, ask: { opts: L.options(reading, k, reading ? wordOf(q) : null), picked: null, n: (q.ask ? q.ask.n : 0) + 1 } };
  };
  const start = () => {
    if (E.type === "matching") { setQ(startMatching(L, E)); show("match"); return; }
    const q = { type: E.type, main: L.pickQuestions(E.type, L.chosen(E), L.total(E)), review: [], round: "main", i: 0,
                right: 0, wrongK: new Set(), second: new Set(), missed: [], missedWord: {} };
    if (q.type === "reading") { const used = new Set(); q.words = q.main.map(k => { const w = L.chooseWord(k, used); used.add(w.w); return w; }); }
    setQ(ask(q));
  };
  const answer = m => {
    const q = { ...Q, wrongK: new Set(Q.wrongK), second: new Set(Q.second), missed: [...Q.missed], missedWord: { ...Q.missedWord } };
    const reading = q.type === "reading", k = items(q)[q.i], w = reading ? wordOf(q) : null;
    const right = reading ? w.r : L.byK[k].m, ok = m === right;
    if (reading && w.a) setTimeout(() => playClip(w.a), ok ? 320 : 0);   // say the word on its own, just after the chime
    if (q.round === "main") {
      if (ok) q.right++; else if (!q.wrongK.has(k)) { q.wrongK.add(k); q.missed.push(k); if (reading) q.missedWord[k] = w; }   // missed list: once per kanji
      const st = L.stats(q.type); st[k] = [Date.now(), q.wrongK.has(k) ? 0 : 1]; L.saveStats(q.type, st);   // missed once = comes first next time
    } else if (ok) q.second.add(k);
    if (ok) sound("right");
    buzz(ok ? 10 : [10, 40, 10]);   // Android haptics
    // A wrong answer already shows the right one in green, so the text only says what happens next.
    const body = !ok ? (q.round === "main" ? "You'll see it again at the end of the quiz." : "")
      : !w ? `${k} means ${right}.`
      : (w.s < 0 ? `${w.w} is a special reading.` : `${k} is read ${w.kr} here` + (w.t ? `, its ${w.t} reading.` : "."));
    const why = ok ? "" : reading ? L.whyReading(w, m) : L.whyMeaning(k, m);
    const last = q.i + 1 === items(q).length && !(q.round === "main" && q.missed.length);
    q.ask = { ...q.ask, picked: m, right, ok, body, why, last };
    setQ(q);
  };
  const ak = Q && Q.type !== "matching" ? Q.ask : null, answered = !!ak && ak.picked != null;
  // Next gets focus once the feedback is up; the question view gets room underneath for the footer
  useEffect(() => { if (answered && next.current) next.current.focus({ preventScroll: true }); }, [answered, ak]);
  useLayoutEffect(() => {
    const el = fb.current; if (!el || !answered) return;
    setFbHeight(el.offsetHeight);
    if (!window.ResizeObserver) return;
    const ro = new ResizeObserver(() => setFbHeight(el.offsetHeight));   // a long Why? or a rotated phone
    ro.observe(el); return () => ro.disconnect();
  }, [answered, ak]);
  const nextQuestion = () => {
    const q = { ...Q, i: Q.i + 1 };
    if (q.i < items(q).length) return setQ(ask(q));
    if (q.round === "main" && q.missed.length) return setQ(ask({ ...q, round: "review", review: shuffle(q.missed), i: 0 }));
    results(q);
  };

  // ---- Results: the score counts right answers by the second try; offer to mark the right ones as learned
  function results(q) {
    const n = q.main.length, perfect = n > 0 && q.right === n;
    const total = q.right + q.missed.filter(k => q.second.has(k)).length;
    if (perfect) sound("perfect");
    const toMark = [...new Set(q.main)].filter(k => !q.wrongK.has(k) && !isLearned(k));   // right every time it was asked
    L.saveResult(q.type, q.right, n, q.missed);
    setRes({ q, n, perfect, total, frac: n ? total / n : 0, toMark, learn: toMark.length > 0, done: false, id: Date.now() });
    show("results");
  }
  const markAll = () => { for (const k of res.toMark) put("learned:" + k, "1"); setRes({ ...res, learn: false, done: true }); };

  const qItems = ak ? items(Q) : null, reading = !!ak && Q.type === "reading", qk = qItems && qItems[Q.i], qw = reading && wordOf(Q);
  const fill = qItems ? Math.round((answered ? Q.i + 1 : Q.i) / qItems.length * 100) : 0;
  const what = n => reading ? (n === 1 ? "word" : "words") : "kanji";
  const closeQuiz = () => setLeave(true);

  return (
    <Page sheet="quiz" title={`${level} kanji quiz`} bodyClass="quiz-page">
      <main ref={main}>
        <Setup L={L} level={level} S={E} pools={p} hidden={view.name !== "setup"} update={update} start={start} onSound={() => rerender(n => n + 1)}
               choose={() => { setPicking(new Set(E.source === "custom" ? E.custom : [])); show("pick"); }} />
        <Picker L={L} level={level} hidden={view.name !== "pick"} picking={picking} setPicking={setPicking} back={() => show("setup")}
                use={() => { update({ custom: L.all.filter(k => picking.has(k)), source: "custom", length: "all" }); show("setup"); }} />

        <section className="view" id="view-question" aria-label="Question" hidden={view.name !== "question"} style={answered ? { paddingBottom: fbHeight + 16 + "px" } : undefined}>
          <div className="top-row"><QuizProgress id="q-progress" role="progressbar" aria-valuemin="1" aria-valuemax={qItems ? qItems.length : 10} aria-valuenow={qItems ? Q.i + 1 : 1}
              labelId="q-count" label={qItems ? (Q.round === "review" ? "Second try " : "Question ") + (Q.i + 1) + " of " + qItems.length : "Question 1 of 10"} fillId="q-fill" fill={fill} />
            <RoundButton kind="close" id="q-close" aria-label="Leave the quiz" aria-haspopup="dialog" onClick={closeQuiz} /></div>
          <p className="q-banner" id="q-banner" hidden={!qItems || Q.round !== "review"}>{qItems && Q.round === "review" ? (qItems.length === 1 ? `Second try: the ${what(1)} you missed` : `Second try: the ${qItems.length} ${what(2)} you missed`) : ""}</p>
          <div className="q-card q-prompt-card"><p className="q-prompt" id="q-prompt" tabIndex="-1" data-focus>{reading ? "How do you read this word?" : "What does this kanji mean?"}</p>
            <div className="q-kanji" id="q-kanji" lang="ja" hidden={reading}>{!reading && qk ? qk : ""}</div>
            <div className="q-word" id="q-word" lang="ja" hidden={!reading} style={qw ? { fontSize: (qw.w.length <= 2 ? 80 : qw.w.length === 3 ? 64 : qw.w.length === 4 ? 52 : 44) + "px" } : undefined}>
              {qw && qw.g.map(([t], i) => <span key={i} className={i === qw.s ? "q-target" : undefined}>{t}</span>)}</div>
            <p className="q-hint" id="q-hint" hidden={!reading}>{qw ? qw.m : ""}</p></div>
          <div className="answers" id="answers">
            {ak && ak.opts.map(m => (
              <AnswerOption key={ak.n + "|" + m} label={m} kana={reading} disabled={answered} onClick={() => answer(m)} celebrate={ak.ok}
                            state={!answered ? "" : m === ak.right ? "correct" : m === ak.picked ? "wrong" : "dim"} />
            ))}
          </div>
          <div className="spacer"></div>
          <Feedback hidden={!answered} ok={answered && ak.ok} ref={fb} nextRef={next} onNext={nextQuestion} title={answered ? (ak.ok ? "Correct!" : "Not this one") : ""}
                    body={answered ? ak.body : ""} why={answered ? ak.why : ""} nextLabel={answered && ak.last ? "See results" : "Next"} />
        </section>

        <Matching L={L} Q={Q && Q.type === "matching" ? Q : null} setQ={setQ} hidden={view.name !== "match"} show={show} results={results} onClose={closeQuiz} />

        <section className="view" id="view-results" aria-labelledby="results-title" hidden={view.name !== "results"}>
          <header className="q-head" style={{ marginBottom: "16px" }}><h1 id="results-title" tabIndex="-1" data-focus>Quiz results</h1>
            <RoundButton kind="close" to={`/${level}/index.html`} aria-label={`Close, back to ${level} kanji`} /></header>
          <div className="q-card">
            <ScoreRing total={res ? res.total : 0} n={res ? res.n : undefined} perfect={res && res.perfect} />
            <div className="r-missed" id="r-missed" hidden={!!res && !res.q.missed.length}><h2 className="q-label">Missed the first time</h2><div className="deck-list" id="r-list">
              {res && res.q.missed.map(k => <MissedRow key={k} level={level} kanji={k} meaning={L.byK[k].m} word={res.q.missedWord[k]} twice={!res.q.second.has(k)} />)}</div></div>
            <p className="r-none" id="r-none" hidden={!res || !!res.q.missed.length}><DoneCheck />Perfect score. Well done!</p>
            <MarkLearned kanji={res ? res.toMark : null} hidden={!res || !res.learn} onNotNow={() => setRes({ ...res, learn: false })} onMark={markAll} />
            <p className="r-done" id="r-done" role="status" hidden={!res || !res.done}><DoneCheck /><span id="r-done-text">{res && res.done ? `Marked ${res.toMark.length} kanji as learned.` : ""}</span></p>
          </div>
          <div className="r-foot"><Button id="r-new" onClick={() => show("setup")}>New quiz</Button>
            <Button variant="secondary" to={`/${level}/index.html`}>{`Back to ${level} kanji`}</Button></div>
        </section>

        {/* Leaving mid-quiz asks first (our own dialog: the browser's confirm() can be blocked) */}
        <Dialog id="leave-dialog" aria-labelledby="leave-title" aria-describedby="leave-text" ref={leaveRef} onClick={onLeaveBackdrop}>
          <p className="ad-title" id="leave-title" tabIndex="-1" data-autofocus>Leave the quiz?</p>{/* focus the question, not a button (no button looks picked) */}
          <p className="ad-text" id="leave-text">Your answers so far won't be saved.</p>
          <DialogButtons><Button variant="secondary" id="leave-stay" onClick={() => setLeave(false)}>Keep going</Button>
            <Button to={`/${level}/index.html`}>Leave quiz</Button></DialogButtons></Dialog>
      </main>
      {res && res.perfect && <Confetti key={res.id} />}
    </Page>
  );
}

function QuizData({ level }) {
  const D = use(quizResource(level));
  if (!D) return <NotFound />;
  return <QuizView level={level} D={D} />;
}

// Quiz page for a deck: Meaning ("what does this kanji mean?"), Reading ("how do you read this word?",
// with the word's audio) or Matching (boards of up to 4 words: readings, then meanings)
export default function Quiz({ level }) {
  return <Suspense fallback={null}><QuizData level={level} /></Suspense>;
}
