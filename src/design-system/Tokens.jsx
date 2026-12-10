import { useEffect, useState } from "react";

// Shows the app's CSS variables with their live values (light or dark, whichever this computer uses),
// read from the page stylesheet that's loaded, so this page can never drift from the code.
const read = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

export function Swatches({ names }) {
  const [vals, setVals] = useState({});
  useEffect(() => { setVals(Object.fromEntries(names.map(n => [n, read(n)]))); }, [names]);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 12 }}>
      {names.map(n => (
        <div key={n} style={{ background: "var(--card)", borderRadius: 16, boxShadow: "inset 0 0 0 1px var(--line)", overflow: "hidden" }}>
          <div style={{ height: 64, background: `var(${n})`, boxShadow: "inset 0 -1px 0 var(--line)" }} />
          <div style={{ padding: "8px 10px", fontSize: 12, lineHeight: 1.4 }}>
            <div style={{ fontWeight: 600, color: "var(--ink)" }}>{n}</div>
            <div style={{ color: "var(--muted)", wordBreak: "break-all" }}>{vals[n]}</div></div></div>
      ))}
    </div>
  );
}

export function Shadows({ names }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, padding: 8 }}>
      {names.map(n => <div key={n} style={{ width: 140, height: 80, borderRadius: 16, background: "var(--card)", boxShadow: `var(${n})`, display: "grid", placeItems: "center", fontSize: 12, color: "var(--muted)" }}>{n}</div>)}
    </div>
  );
}
