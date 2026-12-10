import { useEffect, useState } from "react";
import useModal from "./useModal.js";
import { DoneCheck } from "../components/icons.jsx";
import { local, count, summary, empty, encode, decode, save, qr } from "../lib/transfer.js";

const SYNC_ICON = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" />
  </svg>
);

const Buttons = ({ children }) => <div className="ad-btns">{children}</div>;
const Sums = ({ list }) => list.map((d, i) => <span key={d.level}>{i > 0 && <br />}{summary(d)}</span>);

// Home header, top right: the "Sync" pill and its dialog (returned separately: the dialog sits at the end of <main>). Opening the app with a #t=… link offers to
// bring that progress in (straight away, Combine or Replace, "This device is ahead", or "Already up to date").
export default function useTransfer(decks, onChange) {
  const [screen, setScreen] = useState(null);   // what the dialog shows; null = closed
  const [ref, onBackdrop] = useModal(!!screen, () => {
    if (screen && screen.kind === "done") onChange();   // refresh the learned counts
    setScreen(null);
  });
  const close = () => ref.current && ref.current.close();

  useEffect(() => {
    const m = location.hash.match(/^#t=([A-Za-z0-9_-]+)$/);
    if (!m) return;
    history.replaceState(null, "", location.pathname);   // the code leaves the address bar
    const incoming = decode(m[1], decks), here = local(decks);
    if (!incoming) return setScreen({ kind: "broken" });
    const mine = Object.fromEntries(here.map(d => [d.level, d]));
    const adds = incoming.some(d => { const m = mine[d.level];
      return d.learned.some((x, i) => x && !m.learned[i]) || d.seen.some((x, i) => x && !m.seen[i]) || (d.last >= 0 && d.last !== m.last && d.at > m.at); });
    if (!adds) {
      const same = incoming.every(d => { const m = mine[d.level];
        return d.learned.every((x, i) => x === m.learned[i]) && d.seen.every((x, i) => x === m.seen[i]) && d.last === m.last; });
      return setScreen({ kind: same ? "same" : "ahead", incoming, here });
    }
    setScreen({ kind: "bring", incoming, here, mine, fresh: empty(here), mode: "combine" });
  }, []);

  const share = () => {
    const list = local(decks), url = location.origin + location.pathname + "#t=" + encode(list);
    setScreen({ kind: "share", url, list, code: qr(url), copied: false });
  };
  const done = result => { save(result); setScreen({ kind: "done", d: result[0] }); };

  const s = screen;
  const compare = s && s.incoming && (
    <div className="t-sums"><p className="t-sum here" lang="ja"><small>On this device</small><Sums list={s.here.filter(d => s.incoming.some(x => x.level === d.level))} /></p>
      <p className="t-sum" lang="ja"><small>From the link</small><Sums list={s.incoming} /></p></div>
  );
  const ok = label => <button type="button" className="q-btn" data-autofocus onClick={close}>{label}</button>;
  let content = null;
  if (s && s.kind === "share") content = <>
    <p className="ad-title" id="t-title">Transfer progress</p>
    <p className="ad-text">Scan this code with the camera of your other device, or copy the link and open it there.</p>
    <svg className="t-qr" viewBox={`0 0 ${s.code.size} ${s.code.size}`} role="img" aria-label="QR code with your progress" shapeRendering="crispEdges"><rect width="100%" height="100%" fill="#fff" /><path d={s.code.path} fill="#1d1b18" /></svg>
    {s.list.map(d => <p className="t-sum" lang="ja" key={d.level}>{summary(d)}</p>)}
    <Buttons><button type="button" className={"q-btn secondary" + (s.copied ? " copied" : "")} id="t-copy" onClick={async () => {
      try { await navigator.clipboard.writeText(s.url); } catch { prompt("Copy this link:", s.url); return; }
      setScreen({ ...s, copied: true });
    }}>{s.copied ? "Link copied" : "Copy link"}</button>{ok("Done")}</Buttons></>;
  else if (s && s.kind === "broken") content = <>
    <p className="ad-title" id="t-title">This link doesn't work</p>
    <p className="ad-text">It may be incomplete or from an older version of the app. Make a new one on the other device.</p><Buttons>{ok("OK")}</Buttons></>;
  else if (s && s.kind === "same") content = <>
    <p className="ad-title" id="t-title">Already up to date</p>
    <p className="ad-text">This device already has all the progress in this link.</p><Buttons>{ok("OK")}</Buttons></>;
  else if (s && s.kind === "ahead") content = <>
    <p className="ad-title" id="t-title">This device is ahead</p>
    <p className="ad-text">It already has everything in this link, plus some more progress.</p>{compare}
    <Buttons><button type="button" className="q-btn secondary" id="t-replace" onClick={() => done(s.incoming)}>Replace</button>{ok("Keep this")}</Buttons></>;
  else if (s && s.kind === "bring") content = <>
    <p className="ad-title" id="t-title">Bring in progress?</p>
    <p className="ad-text">{s.fresh ? "This link has progress from another device:" : "This device already has some progress."}</p>
    {s.fresh ? <p className="t-sum" lang="ja"><Sums list={s.incoming} /></p> : <>{compare}
      <div className="t-opts" role="radiogroup" aria-label="How to bring it in">
        {[["combine", "Combine", "Keep everything learned or opened on either device"], ["replace", "Replace", "Make this device match the other one"]].map(([v, t, d]) => (
          <label className="type-opt" key={v}><input type="radio" name="t-mode" value={v} checked={s.mode === v} onChange={() => setScreen({ ...s, mode: v })} /><span className="radio"></span>
            <span className="to-text"><span className="to-title">{t}</span><span className="to-desc">{d}</span></span></label>))}
      </div></>}
    <Buttons><button type="button" className="q-btn secondary" onClick={close}>Cancel</button>
      <button type="button" className="q-btn" id="t-go" onClick={() => {
        const replace = !s.fresh && s.mode === "replace";
        done(s.incoming.map(d => {
          if (replace) return d;
          const m = s.mine[d.level], newer = d.last >= 0 && (m.last < 0 || d.at >= m.at);
          return { ...d, learned: d.learned.map((x, i) => x || m.learned[i]), seen: d.seen.map((x, i) => x || m.seen[i]),
                   last: newer ? d.last : m.last, at: newer ? d.at : m.at };
        }));
      }}>Bring in</button></Buttons></>;
  else if (s && s.kind === "done") content = <>
    <DoneCheck className="t-done-icon" size={48} />
    <p className="ad-title" id="t-title">Progress brought in</p>
    <p className="ad-text" lang="ja">{`${s.d.level}: ${count(s.d.learned)} kanji learned, ${count(s.d.seen)} opened.` + (s.d.last >= 0 ? ` You'll continue at ${s.d.kanji[s.d.last]}.` : "")}</p>
    <Buttons>{ok("OK")}</Buttons></>;

  const button = <button type="button" className="sync-btn" id="transfer-btn" aria-haspopup="dialog" aria-label="Sync progress between devices" onClick={share}>{SYNC_ICON}<span>Sync</span></button>;
  const dialog = <dialog className="app-dialog t-dialog" id="t-dialog" aria-labelledby="t-title" ref={ref} onClick={onBackdrop}><div id="t-body">{content}</div></dialog>;
  return [button, dialog];
}
