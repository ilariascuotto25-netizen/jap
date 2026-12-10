import { useState } from "react";
import { Sparks, Confetti } from "./Celebrate.jsx";

const Replay = ({ children }) => {
  const [n, setN] = useState(0);
  return <><button type="button" className="q-btn secondary" onClick={() => setN(n + 1)}>Play again</button><div key={n}>{children}</div></>;
};

export default {
  title: "Quiz/Celebrations",
  parameters: { sheet: "quiz", frame: "none", docs: { description: { component: "Small celebrations: sparks from a right answer's check, confetti on a perfect score. Both are skipped with reduced motion." } } },
};

export const SparksOnCheck = {
  name: "Sparks",
  render: () => <Replay><div style={{ position: "relative", width: 24, height: 24, margin: "60px auto" }}>
    <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#5fba7a" /><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    <span className="a-icon" style={{ position: "absolute", inset: 0 }}><Sparks /></span></div></Replay>,
};
export const PerfectConfetti = { name: "Confetti", render: () => <Replay><div style={{ height: 400 }} /><Confetti /></Replay> };
