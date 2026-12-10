import { use, useEffect, useRef, useState, Suspense } from "react";
import { Link, useNavigate } from "react-router";
import Page from "../components/Page.jsx";
import NotFound from "./NotFound.jsx";
import { ChevronRight, CloseIcon } from "../components/icons.jsx";
import Readings from "../components/card/Readings.jsx";
import Story from "../components/card/Story.jsx";
import LearnButton from "../components/card/LearnButton.jsx";
import { StrokeButton, StrokeSheet } from "../components/card/StrokeOrder.jsx";
import { WordSheets, useWordSheets } from "../components/card/WordSheets.jsx";
import useCardGestures from "../hooks/useCardGestures.js";
import { cardResource } from "../lib/data.js";
import { put } from "../lib/storage.js";
import { useJapaneseVoice } from "../lib/audio.js";

const SEC_CHEV = <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;

// Radicals / Vocabulary: closed, one tinted row with a peek at what's inside; open, a plain label over the tiles or word cards.
// Opening and closing are animated: the content slides to its height while the row eases into the label (.is-open drives the styles).
function Section({ title, count, peek, cls, children }) {
  const ref = useRef(null);
  const toggle = e => {
    e.preventDefault();
    const d = ref.current, body = d.querySelector(":scope > .sec-body");
    const from = d.open ? body.getBoundingClientRect().height : 0;   // a closed section can still report its full height
    body.getAnimations().forEach(a => a.cancel());
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = (to, ms, easing, done) => {
      if (still) return done && done();
      body.style.overflow = "hidden";
      const a = body.animate([{ height: from + "px", opacity: from ? 1 : 0 }, { height: to + "px", opacity: to ? 1 : 0 }], { duration: ms, easing });
      a.onfinish = () => { body.style.overflow = ""; done && done(); };
    };
    if (!d.classList.contains("is-open")) {
      d.open = true; d.classList.add("is-open");
      run(body.scrollHeight, 450, "cubic-bezier(.3,.8,.3,1)");
    } else {
      d.classList.remove("is-open");
      run(0, 380, "cubic-bezier(.3,.8,.3,1)", () => { if (!d.classList.contains("is-open")) d.open = false; });
    }
  };
  return (
    <details className="sec" ref={ref} onToggle={e => e.currentTarget.classList.toggle("is-open", e.currentTarget.open)}>
      <summary onClick={toggle}><span className="sec-text"><span className="sl"><h2>{title}</h2><span className="count">{count}</span></span>
        {peek && <span className="sec-peek" lang="ja">{peek}</span>}</span><span className="sec-btn" aria-hidden="true">{SEC_CHEV}</span></summary>
      <div className={"sec-body " + cls}>{children}</div></details>
  );
}

const SMALL_CHEV = <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M4.5 2.5L8 6L4.5 9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const SMALL_X = <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
const CAP = 5;   // long word lists: 5 words, then "See all"

// Round Back / Next link (chevron only) to a neighbouring card; greyed out at either end of the deck
function NavButton({ level, target, cls, label, onGo }) {
  if (!target) return <span className={"nav-btn " + cls} aria-disabled="true" aria-label={label + ": none"}><ChevronRight /></span>;
  return <Link className={"nav-btn " + cls} to={`/${level}/${target}.html`} aria-label={`${label}: ${target}`} title={`${label}: ${target}`} onClick={onGo}><ChevronRight /></Link>;
}

function CardView({ level, c }) {
  const k = c.kanji, deck = c.deck;
  useJapaneseVoice();
  const words = useWordSheets(c.words);
  const [strokesOpen, setStrokesOpen] = useState(false);
  const [allWords, setAllWords] = useState(false);
  const learn = useRef(null), card = useRef(null);
  const navigate = useNavigate();
  // Opening a card: remember it as where you left off (Continue on the deck page), and as read
  useEffect(() => {
    if (!deck) return;
    put("last:" + deck, k); put("lastat:" + deck, String(Date.now())); put("seen:" + k, "1");
  }, [deck, k]);
  const anyOpen = !!words.sheet || words.listOpen || strokesOpen;
  const hint = useCardGestures({ card, prev: c.prev, next: c.next, level, navigate, learn, anyOpen });

  const frac = c.total > 1 ? (c.position - 1) / (c.total - 1) : 0;
  const shown = c.vocab;
  return (
    <Page sheet="card" title={`${k} kanji card`} bodyClass={"card-page" + (c.prev ? " has-prev" : "") + (c.next ? " has-next" : "")} bodyData={deck ? { deck, kanji: k } : {}}>
      <main>
        {c.total >= 2 && <div className="top-row">
          <div className="position" role="img" aria-label={`Card ${c.position} of ${c.total}`}><span className="position-label" aria-hidden="true">{`${c.position} of ${c.total}`}</span>
            <div className="position-track" aria-hidden="true"><span className="position-dot" style={{ left: `calc((100% - 10px) * ${frac.toFixed(4)})` }}></span></div></div>
          {deck && <Link className="nav-btn close-btn" to={`/${level}/index.html`} aria-label={`Close card, back to ${deck} kanji`}><CloseIcon /></Link>}</div>}
        <div className="card-stack">
          <article className="card" ref={card}>
            <header><div className="kanji" lang="ja">{k}{c.strokes.length > 0 && <StrokeButton onOpen={() => setStrokesOpen(true)} />}</div>
              <div className="info"><span className={c.level === "unrated" ? "lv unrated" : "lv"}>{c.level}</span><div className="meaning">{c.meaning || <span className="none">no meaning in data</span>}</div>
                <Readings readings={c.readings} /></div></header>
            {c.story && <Story kanji={k} stories={c.story} />}
            <div className="sections">
              <Section title="Radicals" count={c.radicals.length} cls="radicals" peek={c.radicals.length ? c.radicals.map(r => r.radical).join("  ") : null}>
                {c.radicals.length ? c.radicals.map((r, i) => (
                  <div className="radical" key={i}><span className="rg" lang="ja">{r.radical}</span><span className="rm">{r.meaning || <span className="none" aria-label="no meaning in data">—</span>}</span></div>
                )) : <p className="none">No radical data.</p>}
              </Section>
              <Section title="Vocabulary" count={shown.length} cls="vocab" peek={shown.length ? <>{shown.slice(0, 3).map(v => v.w).join(" · ")}{shown.length > 3 && <span className="sec-more">{`+${shown.length - 3} more`}</span>}</> : null}>
                {shown.length ? <>
                  {shown.map((v, i) => (
                    <div className={"word" + (!allWords && i >= CAP ? " capped" : "")} data-level={v.level} key={v.id}>
                      <span className="wr" lang="ja">{v.r}</span>
                      <button type="button" className="w word-ja" data-w={v.id} lang="ja" aria-haspopup="dialog" onClick={() => words.openWord(v.id)}>{v.w}</button>
                      <div className="word-en">{v.m}</div></div>
                  ))}
                  <button type="button" className="see-all" hidden={allWords || shown.length <= CAP} onClick={() => setAllWords(true)}>{`See all ${shown.length} words`}</button></>
                : <div className="vempty" style={{ display: "flex" }}><img src="/img/notebook.jpg" alt="" width="120" height="120" />
                    <p className="ve-title">{`No ${c.showLevel} words yet`}</p>
                    <p className="ve-sub">{c.where ? `This kanji has words at ${c.where}.` : "No vocabulary for this kanji."}</p></div>}
              </Section>
            </div>
          </article>
        </div>
        <nav className="deck-nav" aria-label="Cards"><div className="deck-nav-in">
          <NavButton level={level} target={c.prev} cls="nav-back" label="Back" onGo={() => hint.turn("prev")} />
          <LearnButton kanji={k} ref={learn} />
          <NavButton level={level} target={c.next} cls="nav-next" label="Next" onGo={() => hint.turn("next")} /></div></nav>
        <div className="swipe-hint" id="swipe-hint" hidden={!hint.show}><span style={{ transform: "scaleX(-1)", display: "inline-flex" }}>{SMALL_CHEV}</span>
          Swipe to change card{SMALL_CHEV}<button type="button" aria-label="Close the swipe hint" onClick={hint.hide}>{SMALL_X}</button></div>
      </main>
      <WordSheets s={words} />
      {c.strokes.length > 0 && <StrokeSheet kanji={k} strokes={c.strokes} open={strokesOpen} onClose={() => setStrokesOpen(false)} />}
    </Page>
  );
}

function CardData({ level, kanji }) {
  const c = use(cardResource(level, kanji));
  if (!c) return <NotFound />;
  return <CardView level={level} c={c} key={kanji} />;
}

export default function Card({ level, kanji }) {
  return <Suspense fallback={null}><CardData level={level} kanji={kanji} /></Suspense>;
}
