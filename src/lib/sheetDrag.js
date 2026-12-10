// Shared by every slide-up (<dialog class="sheet">): the sheet follows the finger and the backdrop fades
// with it (--shown, 1 = fully open, 0 = gone). Let go and it settles open or closed, depending on how far
// it went and how fast the finger was moving.

const OPEN_EASE = "cubic-bezier(.2,1.1,.35,1)";   // a light spring back into place
const CLOSE_EASE = "cubic-bezier(.4,0,.8,.4)";    // speeds up as it leaves

// Finger speed in px/ms over the last ~80 ms (positive = moving down)
export function tracker() {
  let pts = [];
  return {
    add(y, t) { pts.push([y, t]); while (pts.length > 2 && t - pts[0][1] > 80) pts.shift(); },
    speed() { if (pts.length < 2) return 0; const a = pts[0], b = pts[pts.length - 1]; return (b[0] - a[0]) / Math.max(1, b[1] - a[1]); },
    reset() { pts = []; },
  };
}

// Put the sheet `down` px below its open place, with no animation (while the finger is on it)
export function follow(d, down) {
  const h = d.offsetHeight || 1;
  d.style.animation = "none"; d.style.transition = "none";
  d.style.transform = `translateY(${Math.max(0, down)}px)`;
  d.style.setProperty("--shown", String(Math.max(0, Math.min(1, 1 - down / h))));
}

// Animate to fully open, or out of sight and then close the dialog
export function settle(d, open) {
  if (open) {
    d.style.transition = `transform .32s ${OPEN_EASE}, --shown .32s ease-out`;
    d.style.transform = "translateY(0)"; d.style.setProperty("--shown", "1");
    // back to the stylesheet, except the slide-up animation (it would replay); closing clears that too
    setTimeout(() => { if (!d.open || d.style.transform !== "translateY(0px)") return;   // not if a new drag began
      d.style.removeProperty("transition"); d.style.removeProperty("transform"); d.style.removeProperty("--shown"); }, 340);
  } else {
    d.style.transition = `transform .22s ${CLOSE_EASE}, --shown .22s linear`;
    d.style.transform = "translateY(100%)"; d.style.setProperty("--shown", "0");
    setTimeout(() => { if (d.open) d.close(); }, 220);
  }
}

// Back to the stylesheet (so the next opening plays its normal slide-up)
export function clear(d) {
  d.style.removeProperty("animation"); d.style.removeProperty("transition");
  d.style.removeProperty("transform"); d.style.removeProperty("--shown");
}

// The scrolling list the touch started in, if any (inside the sheet)
function scrollerOf(t, d) {
  for (let n = t; n && n !== d; n = n.parentElement) {
    const o = getComputedStyle(n).overflowY;
    if ((o === "auto" || o === "scroll") && n.scrollHeight > n.clientHeight) return n;
  }
  return null;
}

// Drag down to close, on an open sheet. Inside a scrolled list the drag only starts once the list is
// back at its top, so scrolling still works. Returns a cleanup function.
export function dragToClose(d) {
  const sp = tracker();
  let y0 = 0, down = 0, state = "idle", list = null;   // idle → maybe → drag (or "no")
  const start = e => {
    if (e.touches.length !== 1) { state = "no"; return; }
    y0 = e.touches[0].clientY; down = 0; sp.reset(); sp.add(y0, e.timeStamp);
    list = scrollerOf(e.target, d); state = "maybe";
  };
  const move = e => {
    if (state === "no" || state === "idle") return;
    const y = e.touches[0].clientY, dy = y - y0;
    sp.add(y, e.timeStamp);
    if (state === "maybe") {
      if (Math.abs(dy) < 8) return;
      if (dy < 0 || (list && list.scrollTop > 0)) { state = "no"; return; }   // scrolling the list
      state = "drag"; y0 = y;
    }
    e.preventDefault();
    down = y - y0; follow(d, down);
  };
  const end = () => {
    if (state !== "drag") { state = "idle"; return; }
    state = "idle";
    settle(d, !(down > d.offsetHeight * 0.3 || sp.speed() > 0.5));
  };
  d.addEventListener("touchstart", start, { passive: true });
  d.addEventListener("touchmove", move, { passive: false });
  d.addEventListener("touchend", end);
  d.addEventListener("touchcancel", end);
  return () => {
    d.removeEventListener("touchstart", start); d.removeEventListener("touchmove", move);
    d.removeEventListener("touchend", end); d.removeEventListener("touchcancel", end);
  };
}
