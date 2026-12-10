import { waitFor, userEvent } from "storybook/test";
import Quiz from "./Quiz.jsx";
import D from "../data/N5/quiz.json";
import { figma } from "../stories/figma.js";

// The whole quiz page with the real N5 data. Each story starts on Setup and taps its way to its state
// (questions are shuffled, so the play function looks up the right answer for whatever kanji comes up).
const meaning = Object.fromEntries(D.kanji.map(x => [x.k, x.m]));
const $ = s => document.querySelector(s);
const ready = async () => waitFor(() => { if (!$("#start")) throw new Error("loading"); });
const startQuiz = async () => { await ready(); await userEvent.click($("#start")); await waitFor(() => { if ($("#view-question").hidden) throw 0; }); };
const reply = async ok => {
  const k = $("#q-kanji").textContent, right = meaning[k];
  const btn = [...document.querySelectorAll("#answers .answer")].find(b => ok ? b.dataset.m === right : b.dataset.m !== right);
  await userEvent.click(btn);
};
const next = async () => userEvent.click($("#next"));
const quiet = { "quiz:sound": "0" };
const settings = s => ({ ...quiet, "quiz:N5": JSON.stringify({ source: "all", length: 10, type: "meaning", ...s }) });

export default {
  title: "Pages/Quiz",
  component: Quiz,
  args: { level: "N5" },
  parameters: { frame: "page", storage: settings({}), docs: { description: { component: "The N5 quiz: Setup, Meaning and Reading questions, Matching boards, the second try and the results. Sounds are off in these stories." } } },
};

export const Setup = { parameters: figma("190:1179"),};
export const SetupReading = { name: "Setup, Reading picked", parameters: { ...figma("190:4352"), storage: settings({ type: "reading" }) } };
export const SetupPicked = { name: "Setup, own selection", parameters: { ...figma("190:1362"), storage: settings({ source: "custom", custom: ["一", "二", "三", "学", "来"], length: "all" }) } };
export const Picker = { parameters: figma("190:1242"), name: "Choose kanji", play: async () => { await ready(); await userEvent.click($("#choose-row")); } };

export const Question = { parameters: figma("190:4176"), name: "Meaning question", play: startQuiz };
export const Correct = { parameters: figma("190:4200"), name: "Answered right", play: async () => { await startQuiz(); await reply(true); } };
export const Wrong = { parameters: figma("190:4234"), name: "Answered wrong, with Why?", play: async () => { await startQuiz(); await reply(false); } };
export const ReadingQuestion = { name: "Reading question", parameters: { ...figma("190:4413"), storage: settings({ type: "reading" }) }, play: startQuiz };
export const SecondTry = { parameters: figma("190:4271"),
  name: "Second try",
  play: async () => { await startQuiz(); await reply(false); await next(); for (let i = 1; i < 10; i++) { await reply(true); await next(); } },
};
export const ResultsPerfect = { parameters: figma("190:5040"),
  name: "Results, perfect score",
  play: async () => { await startQuiz(); for (let i = 0; i < 10; i++) { await reply(true); await next(); } },
};
export const ResultsMissed = { parameters: figma("190:4918"),
  name: "Results, some missed",
  play: async () => {
    await startQuiz();
    for (let i = 0; i < 10; i++) { await reply(i >= 2); await next(); }
    await reply(true); await next(); await reply(false); await next();   // second try: one right, one wrong again
  },
};
export const Leave = { parameters: figma("190:1428"), name: "Leave the quiz?", play: async () => { await startQuiz(); await userEvent.click($("#q-close")); } };
export const MatchingBoard = { name: "Matching board", parameters: { ...figma("190:4640"), storage: settings({ type: "matching" }) }, play: startQuiz };
