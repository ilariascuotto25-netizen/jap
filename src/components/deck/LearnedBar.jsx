// A notch at every 10-kanji milestone on the Learned bar
const notches = total => {
  const stops = [];
  for (let m = 10; m < total; m += 10) {
    const p = (m / total * 100).toFixed(3);
    stops.push(`transparent calc(${p}% - 1px), var(--card) calc(${p}% - 1px) calc(${p}% + 1px), transparent calc(${p}% + 1px)`);
  }
  return stops.length ? { "--notches": `linear-gradient(to right, ${stops.join(", ")})` } : undefined;
};

export default function LearnedBar({ id, label, total, n, fillCls = "" }) {
  const pct = Math.round(n / total * 100);
  return (
    <div className="progress" id={id} role="progressbar" aria-valuemin="0" aria-valuemax={total} aria-valuenow={n} aria-label={label}>
      <div className="progress-legend"><span>{label}</span>
        <span className="pl-num"><b className="count">{n}</b>{` of ${total} `}<span className="pct pct-pill" hidden={n === 0}>{pct}%</span></span></div>
      <div className="progress-track" style={notches(total)}><div className={"progress-fill " + fillCls} style={{ width: pct + "%" }}></div></div>
    </div>
  );
}
