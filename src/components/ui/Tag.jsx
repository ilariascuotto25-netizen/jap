// Small rounded labels.
// Tag: "12 learned" (mint), "Coming soon" (grey), "Right on 2nd try". kind picks the colour.
export const Tag = ({ kind = "learned", className, children }) => <span className={"tag tag-" + kind + (className ? " " + className : "")}>{children}</span>;

// The JLPT level next to a kanji's meaning (N5), grey when the kanji has no level
export const LevelPill = ({ level }) => <span className={level === "unrated" ? "lv unrated" : "lv"}>{level}</span>;
