import { cloneElement, isValidElement } from "react";

// Join neighbouring strings into one, so React makes the same text nodes the static pages had
// (separate text nodes can shape a line a pixel differently). Elements get their position as key.
export function merge(parts) {
  const out = [];
  for (const p of parts.flat(Infinity)) {
    if (p === null || p === undefined || p === false || p === "") continue;
    if (typeof p === "string" && typeof out[out.length - 1] === "string") out[out.length - 1] += p;
    else out.push(p);
  }
  return out.map((p, i) => isValidElement(p) && p.key === null ? cloneElement(p, { key: i }) : p);
}
