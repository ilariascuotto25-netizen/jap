import { waitFor, userEvent } from "storybook/test";
import Quiz from "./Quiz.jsx";
import D from "../data/N5/quiz.json";

// The whole quiz page with the real N5 data. Each story starts on Setup and taps its way to its state
// (questions are shuffled, so the play function looks up the right answer for whatever kanji comes up).
const meaning = Object.fromEntries(D.kanji.map(x => [x.k, x.m]));
const $ = s => document.querySelector(s);
const ready = async () => waitFor(() => { if (!$("#start")) throw new Error("loading"); });
const startQuiz = async () => { await ready(); await userEvent.click($("#start")); await waitFor(() => { if ($("#view-question").hidden) throw 0; }); };
const reading = Object.fromEntries(Object.values(D.words).flat().map(w => [w.w, w.r]));
const pause = ms => new Promise(r => setTimeout(r, ms));
const reply = async ok => {
  const k = $("#q-kanji").textContent, right = $("#q-kanji").hidden ? reading[$("#q-word").textContent] : meaning[k];
  const btn = [...document.querySelectorAll("#answers .answer")].find(b => ok ? b.dataset.m === right : b.dataset.m !== right);
  await userEvent.click(btn);
};
const next = async () => userEvent.click($("#next"));
const startMatch = async () => { await ready(); await userEvent.click($("#start")); await waitFor(() => { if ($("#view-match").hidden) throw 0; }); };
const quiet = { "quiz:sound": "0" };
const settings = s => ({ ...quiet, "quiz:N5": JSON.stringify({ source: "all", length: 10, type: "meaning", ...s }) });

export default {
  title: "Pages/Quiz",
  component: Quiz,
  args: { level: "N5" },
  parameters: { frame: "page", storage: settings({}), docs: { description: { component: "The N5 quiz: Setup, Meaning and Reading questions, Matching boards, the second try and the results. Sounds are off in these stories." } } },
};

export const Setup = {};
export const SetupReading = { name: "Setup, Reading picked", parameters: { storage: settings({ type: "reading" }) } };
export const SetupPicked = { name: "Setup, own selection", parameters: { storage: settings({ source: "custom", custom: ["一", "二", "三", "学", "来"], length: "all" }) } };
export const Picker = { name: "Choose kanji", play: async () => { await ready(); await userEvent.click($("#choose-row")); } };

export const Question = { name: "Meaning question", play: startQuiz };
export const Correct = { name: "Answered right", play: async () => { await startQuiz(); await reply(true); } };
export const Wrong = { name: "Answered wrong, with Why?", play: async () => { await startQuiz(); await reply(false); } };
export const ReadingQuestion = { name: "Reading question", parameters: { storage: settings({ type: "reading" }) }, play: startQuiz };
export const SecondTry = {
  name: "Second try",
  play: async () => { await startQuiz(); await reply(false); await next(); for (let i = 1; i < 10; i++) { await reply(true); await next(); } },
};
export const ResultsPerfect = {
  name: "Results, perfect score",
  play: async () => { await startQuiz(); for (let i = 0; i < 10; i++) { await reply(true); await next(); } },
};
export const ResultsMissed = {
  name: "Results, some missed",
  play: async () => {
    await startQuiz();
    for (let i = 0; i < 10; i++) { await reply(i >= 2); await next(); }
    await reply(true); await next(); await reply(false); await next();   // second try: one right, one wrong again
  },
};
export const ReadingCorrect = { name: "Reading, answered right", parameters: { storage: settings({ type: "reading" }) }, play: async () => { await startQuiz(); await reply(true); } };
export const ReadingWrong = { name: "Reading, answered wrong, with Why?", parameters: { storage: settings({ type: "reading" }) }, play: async () => { await startQuiz(); await reply(false); } };
export const ResultsMarked = {
  name: "Results, after Mark all",
  play: async () => { await ResultsMissed.play(); await userEvent.click($("#r-mark")); },
};
export const ResultsNotNow = {
  name: "Results, nothing to mark (or after Not now)",
  play: async () => { await ResultsMissed.play(); await userEvent.click($("#r-notnow")); },
};
export const ResultsAllLearned = {
  name: "Results, perfect score, all already learned",
  parameters: { storage: { ...settings({}), ...Object.fromEntries(D.kanji.map(x => ["learned:" + x.k, "1"])) } },
  play: ResultsPerfect.play,
};
export const ResultsNoneFirst = {
  name: "Results, none right the first time",
  play: async () => { await startQuiz(); for (let i = 0; i < 10; i++) { await reply(false); await next(); } for (let i = 0; i < 10; i++) { await reply(true); await next(); } },
};
export const Leave = { name: "Leave the quiz?", play: async () => { await startQuiz(); await userEvent.click($("#q-close")); } };
export const MatchingBoard = { name: "Matching board", parameters: { storage: settings({ type: "matching" }) }, play: startQuiz };

// Matching: word tile i pairs with answer tile i (the answers are shuffled on screen, not in their data-i)
const tile = (side, i) => $(`#m-board .m-tile[data-side="${side}"][data-i="${i}"]`);
const words = () => document.querySelectorAll('#m-board .m-tile[data-side="w"]').length;
const pairUp = async (w, a) => { await userEvent.click(tile("w", w)); await userEvent.click(tile("a", a)); await pause(450); };
const clearStep = async () => { for (let i = 0; i < words(); i++) await pairUp(i, i); await pause(500); };
const clearBoard = async () => { await waitFor(() => { if (!words()) throw 0; }); await clearStep(); await clearStep(); };
const matching = { storage: settings({ type: "matching" }) };
export const MatchingSelected = { name: "Matching, a word picked", parameters: matching, play: async () => { await startMatch(); await userEvent.click(tile("w", 0)); } };
export const MatchingWrong = { name: "Matching, not a match", parameters: matching, play: async () => { await startMatch(); await userEvent.click(tile("w", 0)); await userEvent.click(tile("a", 1)); } };
export const MatchingMeanings = { name: "Matching, meanings step", parameters: matching, play: async () => { await startMatch(); await clearStep(); } };
export const MatchingDone = { name: "Matching, board done", parameters: matching, play: async () => { await startMatch(); await clearBoard(); } };
export const MatchingResults = {
  name: "Matching, results", parameters: matching,
  play: async () => {
    await startMatch();
    while ($("#view-results").hidden) { await clearBoard(); await waitFor(() => { if ($("#m-next").hidden) throw 0; }); await userEvent.click($("#m-next")); await pause(400); }
  },
};
