import { useState } from "react";
import { AnswerOption, WhyBox, QuizProgress, Feedback, TypeOption, ChooseRow, MatchTile, MatchSteps, ScoreRing, MissedRow, MarkLearned } from "./QuizParts.jsx";

const P = { sheet: "quiz", bodyClass: "quiz-page", frame: "none" };
const PEN = "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z";

export default {
  title: "Quiz/Quiz parts",
  parameters: { ...P, docs: { description: { component: "Every piece of the quiz on its own: answers in each state, the feedback bar, progress, setup options, Matching tiles and steps, and the results." } } },
};

export const Answers = { name: "Answers, every state", render: () => <div className="answers">
  <AnswerOption label="study" state="correct" celebrate disabled />
  <AnswerOption label="school" state="wrong" disabled />
  <AnswerOption label="letter" state="dim" disabled />
  <AnswerOption label="child" /></div> };
export const KanaAnswers = { name: "Answers, Reading quiz (kana)", render: () => <div className="answers"><AnswerOption kana label="がっこう" /><AnswerOption kana label="がくせい" state="correct" disabled /></div> };
export const Answer = { name: "Answer (controls)", args: { label: "study", state: "", celebrate: false, kana: false }, argTypes: { state: { control: "inline-radio", options: ["", "correct", "wrong", "dim"] } }, render: a => <div className="answers"><AnswerOption {...a} /></div> };
export const Progress = { name: "Progress bar", render: () => <div className="top-row"><QuizProgress label="Question 4 of 10" fill={30} /></div> };
export const ProgressPct = { name: "Progress bar with percentage", render: () => <div className="top-row"><QuizProgress label="Board 1 of 2" pctId="sb-pct" pct="50%" fill={50} /></div> };
export const Right = { name: "Feedback: correct", render: () => <div style={{ position: "relative", minHeight: 200 }}><Feedback ok title="Correct!" body="学 · がく · study" nextLabel="Next" style={{ position: "absolute" }} /></div> };
export const Wrong = { name: "Feedback: wrong, with Why?", render: () => <div style={{ position: "relative", minHeight: 320 }}><Feedback ok={false} title="Not this one" body="学 means study" why="校 (school) shares the 木 radical, but 学 has the child 子 under a roof: a child learning." nextLabel="Next" style={{ position: "absolute" }} /></div> };
export const Why = { name: "Why? box", render: () => <WhyBox text="校 (school) shares the 木 radical, but 学 has the child 子 under a roof." /> };
export const Types = { name: "Quiz type options", render: () => { const [v, setV] = useState("meaning");
  return <div className="types">{[["meaning", "Meaning", "Pick what the kanji means"], ["reading", "Reading", "Pick how a word is read"]].map(([k, t, d]) =>
    <TypeOption key={k} name="sb-type" value={k} title={t} desc={d} icon={PEN} radio={false} checked={v === k} onChange={() => setV(k)} />)}</div>; } };
export const SyncChoice = { name: "Option with a radio, no icon (Sync)", render: () => <div className="types"><TypeOption name="sb-mode" value="merge" title="Combine" desc="Keep both devices' progress" checked onChange={() => {}} /><TypeOption name="sb-mode" value="replace" title="Replace" desc="Use only the other device's" onChange={() => {}} /></div> };
export const Pick = { name: "Pick row", render: () => <ChooseRow onClick={() => {}} /> };
export const Picked = { name: "Pick row, kanji chosen", render: () => <ChooseRow chosen={["学", "校", "生"]} onClick={() => {}} /> };
export const Tiles = { name: "Matching tiles, every state", render: () => <div className="m-board">
  <MatchTile side="w" i={0} ja>学校</MatchTile><MatchTile side="a" i={0} ja>がっこう</MatchTile>
  <MatchTile side="w" i={1} ja sel>先生</MatchTile><MatchTile side="a" i={1} ja bad>がくせい</MatchTile>
  <MatchTile side="w" i={2} ja ok furigana="にほん">日本</MatchTile><MatchTile side="a" i={2} ok replay>Japan</MatchTile></div> };
export const Steps1 = { name: "Matching steps: readings", render: () => <MatchSteps step={1} /> };
export const Steps2 = { name: "Matching steps: meanings", render: () => <MatchSteps step={2} /> };
export const Steps3 = { name: "Matching steps: done", render: () => <MatchSteps step={3} /> };
export const Score = { name: "Score ring (7 of 10)", render: () => <div className="view"><ScoreRing total={7} n={10} /></div> };
export const Perfect = { name: "Score: perfect", render: () => <div className="view"><ScoreRing total={10} n={10} perfect /></div> };
export const Missed = { name: "Missed kanji", render: () => <div className="r-missed"><div className="deck-list">
  <MissedRow level="N5" kanji="校" meaning="school" twice />
  <MissedRow level="N5" kanji="生" meaning="life, birth" />
  <MissedRow level="N5" kanji="学" word={{ w: "学生", r: "がくせい", m: "student" }} twice /></div></div> };
export const Mark = { name: "Mark as learned?", render: () => <div className="view"><MarkLearned kanji={["学", "校", "生"]} onNotNow={() => {}} onMark={() => {}} /></div> };
export const MarkOne = { name: "Mark as learned? (one)", render: () => <div className="view"><MarkLearned kanji={["学"]} onNotNow={() => {}} onMark={() => {}} /></div> };
