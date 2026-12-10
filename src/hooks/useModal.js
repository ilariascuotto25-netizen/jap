import { useEffect, useRef } from "react";

// A <dialog> shown as a modal while `open` is true. Closing it any way (×, Esc, a tap on the backdrop)
// calls onClose, so the page's state always matches what's on screen.
export default function useModal(open, onClose) {
  const ref = useRef(null), closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const d = ref.current; if (!d) return;
    const h = () => closeRef.current && closeRef.current();
    d.addEventListener("close", h);
    return () => d.removeEventListener("close", h);
  }, []);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) {
      if (d.showModal) d.showModal();
      const a = d.querySelector("[data-autofocus]"); if (a) a.focus();
    } else if (!open && d.open) d.close();
  }, [open]);
  // a tap outside the sheet (on the backdrop) closes it
  const onBackdrop = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
  return [ref, onBackdrop];
}
