// A small pill that can be on or off (quiz setup: which kanji, length, sounds). `count` adds a number after a dot.
export const Chip = ({ pressed, count, children, ...rest }) => (
  <button type="button" className="chip" aria-pressed={pressed} {...rest}>{children}{count != null && <>{" · "}<span className="n">{count}</span></>}</button>
);
