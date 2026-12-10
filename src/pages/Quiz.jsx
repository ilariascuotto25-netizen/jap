import { use, useEffect, useLayoutEffect, useMemo, useRef, useState, Suspense } from "react";
import { Link } from "react-router";
import Page from "../components/Page.jsx";
import NotFound from "./NotFound.jsx";
import useModal from "../hooks/useModal.js";
import { CloseIcon, DoneCheck } from "../components/icons.jsx";
import { Sparks, Confetti } from "../components/quiz/Celebrate.jsx";
import { Setup, Picker } from "../components/quiz/Setup.jsx";
import Matching, { startMatching } from "../components/quiz/Matching.jsx";
import { quizResource } from "../lib/data.js";
import { makeQuiz, shuffle } from "../lib/quiz.js";
import { put, buzz, isLearned } from "../lib/storage.js";
import { sound } from "../lib/sounds.js";
import { playClip } from "../lib/audio.js";

const CHECK = <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="var(--correct-icon)" /><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const CROSS = <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="var(--wrong-icon)" /><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" /></svg>;
const CHEVRON = <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3.5l4.5 4.5L6 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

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
          <div className="top-row"><div className="progress" id="q-progress" role="progressbar" aria-valuemin="1" aria-valuemax={qItems ? qItems.length : 10} aria-valuenow={qItems ? Q.i + 1 : 1}>
            <div className="progress-legend"><span id="q-count">{qItems ? (Q.round === "review" ? "Second try " : "Question ") + (Q.i + 1) + " of " + qItems.length : "Question 1 of 10"}</span></div>
            <div className="progress-track"><div className="progress-fill" id="q-fill" style={{ width: fill + "%" }}></div></div></div>
            <button type="button" className="nav-btn close-btn" id="q-close" aria-label="Leave the quiz" aria-haspopup="dialog" onClick={closeQuiz}><CloseIcon /></button></div>
          <p className="q-banner" id="q-banner" hidden={!qItems || Q.round !== "review"}>{qItems && Q.round === "review" ? (qItems.length === 1 ? `Second try: the ${what(1)} you missed` : `Second try: the ${qItems.length} ${what(2)} you missed`) : ""}</p>
          <div className="q-card q-prompt-card"><p className="q-prompt" id="q-prompt" tabIndex="-1" data-focus>{reading ? "How do you read this word?" : "What does this kanji mean?"}</p>
            <div className="q-kanji" id="q-kanji" lang="ja" hidden={reading}>{!reading && qk ? qk : ""}</div>
            <div className="q-word" id="q-word" lang="ja" hidden={!reading} style={qw ? { fontSize: (qw.w.length <= 2 ? 80 : qw.w.length === 3 ? 64 : qw.w.length === 4 ? 52 : 44) + "px" } : undefined}>
              {qw && qw.g.map(([t], i) => <span key={i} className={i === qw.s ? "q-target" : undefined}>{t}</span>)}</div>
            <p className="q-hint" id="q-hint" hidden={!reading}>{qw ? qw.m : ""}</p></div>
          <div className="answers" id="answers">
            {ak && ak.opts.map(m => {
              const cls = !answered ? "" : m === ak.right ? "correct" : m === ak.picked ? "wrong" : "dim";
              return (
                <div className="answer-row" key={ak.n + "|" + m}>
                  <button type="button" className={"answer" + (reading ? " kana" : "") + (cls ? " " + cls : "") + (cls === "correct" && ak.ok ? " pop" : "")} data-m={m} disabled={answered} onClick={() => answer(m)}>
                    <span className="a-label" lang={reading ? "ja" : undefined}>{m}</span>
                    <span className="a-icon" aria-hidden="true">{cls === "correct" ? CHECK : cls === "wrong" ? CROSS : null}{cls === "correct" && ak.ok && <Sparks />}</span></button></div>
              );
            })}
          </div>
          <div className="spacer"></div>
          <div className={"feedback deck-nav" + (answered ? (ak.ok ? " ok" : " no") : "")} id="feedback" aria-live="polite" hidden={!answered} ref={fb}>
            <div className="deck-nav-in fb-in"><div className="fb-scroll"><div><p className="fb-title" id="fb-title">{answered ? (ak.ok ? "Correct!" : "Not this one") : ""}</p>
              <p className="fb-body" id="fb-body" hidden={!answered || !ak.body}>{answered ? ak.body : ""}</p></div>
              <div className="ai-box why" id="why" hidden={!answered || !ak.why}><div className="ai-head"><p className="ai-label">Why?</p></div><p className="ai-text why-text" id="why-text">{answered ? ak.why : ""}</p></div>
            </div>
            <button type="button" className="q-btn" id="next" ref={next} onClick={nextQuestion}>{answered && ak.last ? "See results" : "Next"}</button></div></div>
        </section>

        <Matching L={L} Q={Q && Q.type === "matching" ? Q : null} setQ={setQ} hidden={view.name !== "match"} show={show} results={results} onClose={closeQuiz} />

        <section className="view" id="view-results" aria-labelledby="results-title" hidden={view.name !== "results"}>
          <header className="q-head" style={{ marginBottom: "16px" }}><h1 id="results-title" tabIndex="-1" data-focus>Quiz results</h1>
            <Link className="nav-btn close-btn" to={`/${level}/index.html`} aria-label={`Close, back to ${level} kanji`}><CloseIcon /></Link></header>
          <div className="q-card">
            <div className={"r-score" + (res && res.perfect ? " perfect celebrate" : "")}>
              <svg className="r-ring" id="r-ring" viewBox="0 0 110 110" aria-hidden="true" hidden={!!res && res.perfect}><defs><linearGradient id="r-mint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b8e8c2" /><stop offset="1" stopColor="#5fba7a" /></linearGradient></defs>
                <circle className="track" cx="55" cy="55" r="50" fill="none" strokeWidth="10" /><circle className="arc" id="r-arc" cx="55" cy="55" r="50" fill="none" stroke="url(#r-mint)" strokeWidth="10" strokeLinecap="round" transform="rotate(-90 55 55)" strokeDasharray="314.16" strokeDashoffset="314.16"
                  style={res ? { strokeDashoffset: 314.16 * (1 - res.frac), display: res.total ? undefined : "none" } : undefined} />
                <text className="pct" id="r-pct" x="55" y="56" textAnchor="middle" dominantBaseline="central">{res ? Math.round(res.frac * 100) + "%" : ""}</text></svg>
              <img className="r-torii" id="r-torii" src="/img/torii.jpg" alt="" width="256" height="224" hidden={!res || !res.perfect} /><span className="r-text"><span className="r-num" id="r-num">{res ? `${res.total} of ${res.n}` : ""}</span><span className="r-caption">right on the first try</span></span>
            </div>
            <div className="r-missed" id="r-missed" hidden={!!res && !res.q.missed.length}><h2 className="q-label">Missed the first time</h2><div className="deck-list" id="r-list">
              {res && res.q.missed.map(k => {
                const twice = !res.q.second.has(k), w = res.q.missedWord[k];   // reading quiz: the word that was asked, with its reading
                const inner = <><span className={"rk" + (w ? " rk-word" : "")} lang="ja">{w ? w.w : k}</span><span className="rmn" lang={w ? "ja" : undefined}>{w ? `${w.r} · ${w.m}` : L.byK[k].m}</span>
                  <span className="r-note">{twice ? <>Open card{CHEVRON}</> : <span className="tag tag-learned">Right on 2nd try</span>}</span></>;
                // Wrong both times: a link to the card to study it. Right on the second try: just listed.
                return twice ? <Link className="row" to={`/${level}/${k}.html`} key={k}>{inner}</Link> : <div className="row row-static" key={k}>{inner}</div>;
              })}</div></div>
            <p className="r-none" id="r-none" hidden={!res || !!res.q.missed.length}><DoneCheck />Perfect score. Well done!</p>
            <div className="r-learn" id="r-learn" hidden={!res || !res.learn}><h2>Mark as learned?</h2>
              <p id="r-learn-text">{res ? `You got ${res.toMark.length} kanji right on the first try that ${res.toMark.length === 1 ? "isn't" : "aren't"} marked as learned yet.` : ""}</p>
              <div className="r-glyphs" id="r-glyphs">{res && res.toMark.map(k => <span lang="ja" key={k}>{k}</span>)}</div>
              <div className="r-btns"><button type="button" className="q-btn secondary" id="r-notnow" onClick={() => setRes({ ...res, learn: false })}>Not now</button>
                <button type="button" className="q-btn" id="r-mark" onClick={markAll}>{res && res.toMark.length === 1 ? "Mark as learned" : `Mark all${res ? " " + res.toMark.length : ""}`}</button></div></div>
            <p className="r-done" id="r-done" role="status" hidden={!res || !res.done}><DoneCheck /><span id="r-done-text">{res && res.done ? `Marked ${res.toMark.length} kanji as learned.` : ""}</span></p>
          </div>
          <div className="r-foot"><button type="button" className="q-btn" id="r-new" onClick={() => show("setup")}>New quiz</button>
            <Link className="q-btn secondary" to={`/${level}/index.html`}>{`Back to ${level} kanji`}</Link></div>
        </section>

        {/* Leaving mid-quiz asks first (our own dialog: the browser's confirm() can be blocked) */}
        <dialog className="app-dialog" id="leave-dialog" aria-labelledby="leave-title" aria-describedby="leave-text" ref={leaveRef} onClick={onLeaveBackdrop}>
          <p className="ad-title" id="leave-title">Leave the quiz?</p>
          <p className="ad-text" id="leave-text">Your answers so far won't be saved.</p>
          <div className="ad-btns"><button type="button" className="q-btn secondary" id="leave-stay" data-autofocus onClick={() => setLeave(false)}>Keep going</button>
            <Link className="q-btn" to={`/${level}/index.html`}>Leave quiz</Link></div></dialog>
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
