// Transfer progress between devices with a QR code or a link (Sync on the home page).
// Progress lives in each browser (localStorage). The link packs it into a short code after the #, so it
// never reaches a server. Code format (version 1) and the QR maker are unchanged from the static site.
import { get, put } from "./storage.js";

const EPOCH = Date.UTC(2020, 0, 1);

// ---- progress <-> object, for the decks given as {N5: [kanji…]}
export const local = decks => Object.entries(decks).map(([level, kanji]) => {
  const last = get("last:" + level);
  return { level, kanji, learned: kanji.map(k => get("learned:" + k) === "1"),
           seen: kanji.map(k => get("learned:" + k) === "1" || get("seen:" + k) === "1"),
           last: kanji.indexOf(last), at: +get("lastat:" + level) || 0 };
});
export const count = a => a.filter(Boolean).length;
export const summary = d => `${d.level} · ${count(d.learned)} learned · ${count(d.seen)} opened` + (d.last >= 0 ? ` · at ${d.kanji[d.last]}` : "");
export const empty = list => list.every(d => !count(d.seen) && d.last < 0);

// ---- code: bytes <-> base64url
export function encode(list) {
  const b = [1, list.length];
  for (const d of list) {
    const n = d.kanji.length, bits = a => { const out = new Array(Math.ceil(n / 8)).fill(0); a.forEach((on, i) => { if (on) out[i >> 3] |= 128 >> (i & 7); }); return out; };
    const min = d.at ? Math.max(0, Math.round((d.at - EPOCH) / 60000)) : 0;
    b.push(6 - +d.level[1], n >> 8, n & 255, ...bits(d.learned), ...bits(d.seen), (d.last + 1) >> 8, (d.last + 1) & 255,
           min >>> 24, (min >>> 16) & 255, (min >>> 8) & 255, min & 255);
  }
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decode(code, decks) {   // null if the link is damaged, from a newer format, or for decks that changed
    try {
    const s = atob(code.replace(/-/g, "+").replace(/_/g, "/")), b = [...s].map(c => c.charCodeAt(0));
    let p = 0; const next = () => { if (p >= b.length) throw 0; return b[p++]; };
    if (next() !== 1) return null;
    const list = [];
    for (let k = next(); k > 0; k--) {
      const level = "N" + (6 - next()), n = (next() << 8) | next(), kanji = decks[level];
      if (!kanji || kanji.length !== n) return null;
      const bits = () => { const bytes = Array.from({ length: Math.ceil(n / 8) }, next); return kanji.map((_, i) => !!(bytes[i >> 3] & (128 >> (i & 7)))); };
      const learned = bits(), seen = bits(), last = ((next() << 8) | next()) - 1;
      const min = ((next() << 24) >>> 0) + (next() << 16) + (next() << 8) + next();
      if (last >= n) return null;
      list.push({ level, kanji, learned, seen: seen.map((x, i) => x || learned[i]), last, at: min ? EPOCH + min * 60000 : 0 });
    }
    return p === b.length && list.length ? list : null;
  } catch { return null; }
}

export const save = list => {
  for (const d of list) {
    d.kanji.forEach((k, i) => { put("learned:" + k, d.learned[i] ? "1" : null); put("seen:" + k, d.seen[i] ? "1" : null); });
    put("last:" + d.level, d.last >= 0 ? d.kanji[d.last] : null);
    put("lastat:" + d.level, d.at ? String(d.at) : null);
  }
};

// ---- QR code (byte mode, error correction L, versions 1–40): {size, path} for an SVG
export function qr(text) {
  const data = [...new TextEncoder().encode(text)];
  const ECC = [0,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30];
  const BLOCKS = [0,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25];
  const rawModules = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v >= 7) r -= 36; } return r; };
  const dataCodewords = v => Math.floor(rawModules(v) / 8) - ECC[v] * BLOCKS[v];
  let ver = 1;
  while (4 + (ver <= 9 ? 8 : 16) + 8 * data.length > dataCodewords(ver) * 8) if (++ver > 40) throw new Error("too long");
  // bits: byte mode, length, data, terminator, padding
  const bits = [], push = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
  push(4, 4); push(data.length, ver <= 9 ? 8 : 16); data.forEach(x => push(x, 8));
  const cap = dataCodewords(ver) * 8;
  push(0, Math.min(4, cap - bits.length)); push(0, (8 - bits.length % 8) % 8);
  for (let pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) push(pad, 8);
  const words = []; for (let i = 0; i < bits.length; i += 8) words.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  // Reed–Solomon error correction, blocks interleaved
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  const deg = ECC[ver], div = new Array(deg).fill(0); div[deg - 1] = 1;
  for (let i = 0, root = 1; i < deg; i++, root = mul(root, 2)) for (let j = 0; j < deg; j++) { div[j] = mul(div[j], root); if (j + 1 < deg) div[j] ^= div[j + 1]; }
  const rem = d => { const r = new Array(deg).fill(0); for (const x of d) { const f = x ^ r.shift(); r.push(0); div.forEach((c, i) => r[i] ^= mul(c, f)); } return r; };
  const nb = BLOCKS[ver], raw = Math.floor(rawModules(ver) / 8), nShort = nb - raw % nb, shortLen = Math.floor(raw / nb);
  const blocks = []; for (let i = 0, k = 0; i < nb; i++) { const d = words.slice(k, k + shortLen - deg + (i < nShort ? 0 : 1)); k += d.length; const e = rem(d); if (i < nShort) d.push(0); blocks.push(d.concat(e)); }
  const all = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - deg || j >= nShort) all.push(b[i]); });
  // modules
  const size = ver * 4 + 17, M = Array.from({ length: size }, () => new Array(size).fill(false)), F = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (x, y, on) => { M[y][x] = on; F[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const finder = (x, y) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy; if (xx >= 0 && xx < size && yy >= 0 && yy < size) set(xx, yy, d !== 2 && d !== 4); } };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  const pos = []; if (ver > 1) { const n = Math.floor(ver / 7) + 2, step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2; pos.push(6); for (let p = ver * 4 + 10; pos.length < n; p -= step) pos.splice(1, 0, p); }
  pos.forEach((a, i) => pos.forEach((b, j) => { if ((i === 0 && j === 0) || (i === 0 && j === pos.length - 1) || (i === pos.length - 1 && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const format = mask => { const d = (1 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412, bit = i => ((b >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i)); set(8, size - 8, true); };
  format(0);
  if (ver >= 7) { let r = ver; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (ver << 12) | r;
    for (let i = 0; i < 18; i++) { const on = ((b >>> i) & 1) === 1, a = size - 11 + i % 3, c = Math.floor(i / 3); set(a, c, on); set(c, a, on); } }
  for (let right = size - 1, i = 0; right >= 1; right -= 2) { if (right === 6) right = 5;
    for (let v = 0; v < size; v++) for (let j = 0; j < 2; j++) { const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - v : v;
      if (!F[y][x] && i < all.length * 8) { M[y][x] = ((all[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } } }
  // pick the mask that's easiest to scan (fewest long runs and 2×2 blocks, balanced dark/light)
  const masks = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
                 (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
                 (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
  const apply = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && masks[m](x, y)) M[y][x] = !M[y][x]; };
  const penalty = () => { let p = 0, dark = 0;
    for (let y = 0; y < size; y++) for (const horiz of [true, false]) { let run = 1; for (let x = 1; x < size; x++) { const a = horiz ? M[y][x] : M[x][y], b = horiz ? M[y][x - 1] : M[x - 1][y];
      if (a === b) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
    for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) if (M[y][x] === M[y][x + 1] && M[y][x] === M[y + 1][x] && M[y][x] === M[y + 1][x + 1]) p += 3;
    M.forEach(r => r.forEach(c => dark += c)); return p + Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10; };
  let best = 0, bestP = Infinity;
  for (let m = 0; m < 8; m++) { apply(m); format(m); const p = penalty(); if (p < bestP) { bestP = p; best = m; } apply(m); }
  apply(best); format(best);
  let path = ""; M.forEach((r, y) => r.forEach((on, x) => { if (on) path += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  return { size: size + 8, path };
}
