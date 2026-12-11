import { Link } from "react-router";
import { Sparks } from "./Celebrate.jsx";
import { Button } from "../ui/Button.jsx";
import { Tag } from "../ui/Tag.jsx";

const CHECK = <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="var(--correct-icon)" /><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const CROSS = <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="var(--wrong-icon)" /><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" /></svg>;
const CHEVRON = <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3.5l4.5 4.5L6 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const TICK = <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3L9.5 3.8" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;

// One answer in a Meaning or Reading question. state: "" (not answered), "correct", "wrong" or "dim" (another answer).
// celebrate: the right one was picked (check pops, sparks fly). kana: the Reading quiz's kana answers.
export const AnswerOption = ({ label, state = "", celebrate, kana, disabled, onClick }) => (
  <div className="answer-row">
    <button type="button" className={"answer" + (kana ? " kana" : "") + (state ? " " + state : "") + (state === "correct" && celebrate ? " pop" : "")} data-m={label} disabled={disabled} onClick={onClick}>
      <span className="a-label" lang={kana ? "ja" : undefined}>{label}</span>
      <span className="a-icon" aria-hidden="true">{state === "correct" ? CHECK : state === "wrong" ? CROSS : null}{state === "correct" && celebrate && <Sparks />}</span></button></div>
);

// "Why?" after a wrong answer (AI): the explanation in a lilac box
export const WhyBox = ({ id, textId, text, hidden }) => (
  <div className="ai-box why" id={id} hidden={hidden}><div className="ai-head"><p className="ai-label">Why?</p></div><p className="ai-text why-text" id={textId}>{text}</p></div>
);

// The quiz's progress bar: a label (and optionally a percentage) over a filling track. Extra props go on the bar (id, role, aria-*).
export const QuizProgress = ({ label, labelId, pct, pctId, fill, fillId, ...rest }) => (
  <div className="progress" {...rest}>
    <div className="progress-legend"><span id={labelId}>{label}</span>{pctId && <span id={pctId}>{pct}</span>}</div>
    <div className="progress-track"><div className="progress-fill" id={fillId} style={{ width: fill + "%" }}></div></div></div>
);

// The bar under an answered question: Correct! / Not this one, a line, Why?, and Next
export function Feedback({ ok, title, body, why, nextLabel, onNext, hidden, ref, nextRef, style }) {
  return (
    <div className={"feedback deck-nav" + (!hidden ? (ok ? " ok" : " no") : "")} id="feedback" aria-live="polite" hidden={hidden} ref={ref} style={style}>
      <div className="deck-nav-in fb-in"><div className="fb-scroll"><div><p className="fb-title" id="fb-title">{title}</p>
        <p className="fb-body" id="fb-body" hidden={hidden || !body}>{body}</p></div>
        <WhyBox id="why" textId="why-text" hidden={hidden || !why} text={why} />
      </div>
      <Button id="next" ref={nextRef} onClick={onNext}>{nextLabel}</Button></div></div>
  );
}

// A selectable card: a quiz type (with an icon, no radio: the outline and tint show the choice) or a Sync choice
// (Combine / Replace, with a radio). It is a real radio input either way, so keys and screen readers work the same.
export const TypeOption = ({ name, value, title, desc, icon, checked, onChange, radio = true }) => (
  <label className="type-opt"><input type="radio" name={name} value={value} checked={checked} onChange={onChange} />{radio && <span className="radio"></span>}
    {icon && <span className="to-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={icon} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg></span>}
    <span className="to-text"><span className="to-title">{title}</span><span className="to-desc">{desc}</span></span></label>
);

const ROW_CHEVRON = (
  <span className="icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M6 3.5l4.5 4.5L6 12.5" stroke="#310A3E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
);

// "Pick · Select specific kanji from the deck", or once picked, the chosen kanji with Edit
export const ChooseRow = ({ chosen, onClick }) => {
  const custom = !!(chosen && chosen.length);
  return (
    <button type="button" className={"choose-row" + (custom ? " chosen" : "")} id="choose-row" aria-haspopup="true" onClick={onClick}>
      <span className="cr-text"><span className="cr-title" id="choose-title">{custom ? "Selected kanji" : "Pick"}</span>
        <span className="cr-desc" id="choose-desc" lang={custom ? "ja" : "en"}>{custom ? chosen.join(" ") : "Select specific kanji from the deck"}</span></span>
      <span className="cr-edit" id="choose-edit" hidden={!custom}>Edit</span>{ROW_CHEVRON}</button>
  );
};

// A tile on a Matching board. side "w": the word (with furigana in step 2); "a": a reading or meaning.
// state flags: sel (picked), ok (matched), pop (just matched), bad (not a match), replay (tap to hear it again)
export const MatchTile = ({ side, i, word, furigana, ja, sel, ok, pop, bad, replay, onClick, children }) => (
  <button type="button" className={"m-tile" + (side === "w" ? " word" : "") + (sel ? " sel" : "") + (ok ? " ok" : "") + (pop ? " pop" : "") + (bad ? " bad" : "") + (replay ? " replay" : "")}
          data-side={side} data-i={i} lang={ja ? "ja" : undefined} onClick={onClick}>
    {children}{furigana && <span className="m-furi">{furigana}</span>}</button>
);

// Matching's two steps: ① Readings — ② Meanings. step 3 = both done.
export function MatchSteps({ step }) {
  const Dot = ({ k }) => <span className={"m-dot" + (step > k ? " done" : step === k ? " on" : "")} id={"m-dot" + k}>{step > k ? TICK : k}</span>;
  return (
    <div className="m-steps" id="m-steps" role="img" aria-label={step > 2 ? "Both steps done" : `Step ${step} of 2: ${step === 1 ? "readings" : "meanings"}`}>
      <Dot k={1} /><span className={"m-lab" + (step === 1 ? " on" : "")} id="m-lab1">Readings</span>
      <span className={"m-line" + (step > 1 ? " done" : "")} id="m-line"></span><Dot k={2} /><span className={"m-lab" + (step === 2 ? " on" : "")} id="m-lab2">Meanings</span></div>
  );
}

// The results score: a mint ring with the percentage, or the torii for a perfect score; "9 of 10 right on the first try"
export const ScoreRing = ({ total, n, perfect }) => {
  const has = n != null, frac = n ? total / n : 0;
  return (
    <div className={"r-score" + (perfect ? " perfect celebrate" : "")}>
      <svg className="r-ring" id="r-ring" viewBox="0 0 110 110" aria-hidden="true" hidden={!!perfect}><defs><linearGradient id="r-mint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b8e8c2" /><stop offset="1" stopColor="#5fba7a" /></linearGradient></defs>
        <circle className="track" cx="55" cy="55" r="50" fill="none" strokeWidth="10" /><circle className="arc" id="r-arc" cx="55" cy="55" r="50" fill="none" stroke="url(#r-mint)" strokeWidth="10" strokeLinecap="round" transform="rotate(-90 55 55)" strokeDasharray="314.16" strokeDashoffset="314.16"
          style={has ? { strokeDashoffset: 314.16 * (1 - frac), display: total ? undefined : "none" } : undefined} />
        <text className="pct" id="r-pct" x="55" y="56" textAnchor="middle" dominantBaseline="central">{has ? Math.round(frac * 100) + "%" : ""}</text></svg>
      <img className="r-torii" id="r-torii" src="/img/torii.jpg" alt="" width="256" height="224" hidden={!has || !perfect} /><span className="r-text"><span className="r-num" id="r-num">{has ? `${total} of ${n}` : ""}</span><span className="r-caption">right on the first try</span></span>
    </div>
  );
};

// A kanji missed the first time. Wrong twice: a link to its card. Right on the second try: just listed, with a tag.
// word: in the Reading quiz, the word that was asked (shown with its reading)
export function MissedRow({ level, kanji, meaning, word, twice }) {
  const inner = <><span className={"rk" + (word ? " rk-word" : "")} lang="ja">{word ? word.w : kanji}</span><span className="rmn" lang={word ? "ja" : undefined}>{word ? `${word.r} · ${word.m}` : meaning}</span>
    <span className="r-note">{twice ? <>Open card{CHEVRON}</> : <Tag>Right on 2nd try</Tag>}</span></>;
  return twice ? <Link className="row" to={`/${level}/${kanji}.html`}>{inner}</Link> : <div className="row row-static">{inner}</div>;
}

// After the results: offer to mark the kanji answered right first time as learned
export const MarkLearned = ({ kanji, hidden, onNotNow, onMark }) => (
  <div className="r-learn" id="r-learn" hidden={hidden}><h2>Mark as learned?</h2>
    <p id="r-learn-text">{kanji ? `You got ${kanji.length} kanji right on the first try that ${kanji.length === 1 ? "isn't" : "aren't"} marked as learned yet.` : ""}</p>
    <div className="r-glyphs" id="r-glyphs">{kanji && kanji.map(k => <span lang="ja" key={k}>{k}</span>)}</div>
    <div className="r-btns"><Button variant="secondary" id="r-notnow" onClick={onNotNow}>Not now</Button>
      <Button id="r-mark" onClick={onMark}>{kanji && kanji.length === 1 ? "Mark as learned" : `Mark all${kanji ? " " + kanji.length : ""}`}</Button></div></div>
);
