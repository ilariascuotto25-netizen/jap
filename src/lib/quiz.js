// Quiz logic, unchanged from the static quiz page, as plain functions (no DOM).
// Settings, history and the last result are kept in this browser (localStorage).
import { get, put, isLearned } from "./storage.js";

export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Matching: boards of at most 4 words, as even as possible (10 -> 4 + 3 + 3)
export const boardSizes = n => { const b = Math.ceil(n / 4), base = Math.floor(n / b); return Array.from({ length: b }, (_, i) => base + (i < n % b ? 1 : 0)); };

export function makeQuiz(D) {
  const all = D.kanji.map(x => x.k);
  const byK = Object.fromEntries(D.kanji.map(x => [x.k, x]));
  const allWords = Object.values(D.words).flat(), allReadings = allWords.map(w => w.r);   // fallback wrong answers

  // "Why?" after a wrong answer (AI feature 2). Reading explanations were written at build time with each
  // wrong answer; the Meaning one reuses the kanji's memory story (the kept one if any).
  const story = k => { const st = byK[k] && byK[k].st; if (!st) return "";
    let i = +get("story:" + k); if (!(i >= 0 && i < st.length)) i = 0; return st[i]; };
  const otherWord = (r, not) => allWords.find(o => o.r === r && o.w !== not);
  const whyMeaning = (k, picked) => {
    const o = D.kanji.find(x => x.m === picked), s = story(k);
    return (o ? `You picked “${picked}”: that's ${o.k}. ` : "") + `${k} means ${byK[k].m}.` + (s ? ` Remember: ${s}` : "");
  };
  const whyReading = (w, picked) => {
    const own = w.d.find(([x]) => x === picked); if (own) return own[1];
    const o = otherWord(picked, w.w);
    return o ? `${picked} is the reading of ${o.w} (${o.m}). ${w.w} is ${w.r}.` : "";
  };

  // Settings, remembered per deck. length: 10, 20, or "all" (one question per selected kanji; only for a picked selection)
  const loadSettings = () => {
    let saved = {}; try { saved = JSON.parse(get("quiz:" + D.level)) || {}; } catch {}
    const S = { source: saved.source || "all", custom: (saved.custom || []).filter(k => byK[k]),
                length: [10, 20, "all"].includes(saved.length) ? saved.length : 10,
                type: ["reading", "matching"].includes(saved.type) ? saved.type : "meaning" };
    if (S.source === "custom" && !S.custom.length) S.source = "all";
    if (S.source !== "custom" && S.length === "all") S.length = 10;
    return S;
  };
  const saveSettings = S => put("quiz:" + D.level, JSON.stringify(S));

  // Kanji groups for the chips; "missed" = missed in your last quiz of this type
  const lastMissed = type => { try { const m = JSON.parse(get("quizmissed:" + D.level + ":" + type)) || []; return all.filter(k => m.includes(k)); } catch { return []; } };
  const pools = type => ({ all, missed: lastMissed(type), learned: all.filter(isLearned), notlearned: all.filter(k => !isLearned(k)) });
  const chosen = S => S.source === "custom" ? S.custom : pools(S.type)[S.source] || all;
  const total = S => S.length === "all" ? chosen(S).length : S.length;   // number of questions (words, for Matching)

  // History per quiz type: knowing a kanji's meaning and its readings are different things
  const statKey = type => "quizstat:" + D.level + (type === "meaning" ? "" : ":" + type);
  const stats = type => { try { return JSON.parse(get(statKey(type))) || {}; } catch { return {}; } };
  const saveStats = (type, st) => put(statKey(type), JSON.stringify(st));
  // Which kanji the questions use. With more kanji than questions: the ones you got wrong last time first,
  // then ones never quizzed, then the ones quizzed longest ago (ties at random). With fewer: every kanji
  // once, then again in a new order, never the same one twice in a row.
  function pickQuestions(type, pool, n) {
    if (pool.length >= n) {
      const st = stats(type), rank = k => { const s = st[k]; return !s ? [1, 0] : s[1] ? [2, s[0]] : [0, s[0]]; };
      const ordered = shuffle(pool).sort((a, b) => { const x = rank(a), y = rank(b); return x[0] - y[0] || x[1] - y[1]; });
      return shuffle(ordered.slice(0, n));
    }
    const out = [];
    while (out.length < n) {
      let round = shuffle(pool);
      if (pool.length > 1 && round[0] === out[out.length - 1]) round.push(round.shift());
      out.push(...round.slice(0, n - out.length));
    }
    return out;
  }
  // Reading quiz: which word to ask for a kanji. Prefer a word whose reading of the kanji hasn't come up
  // lately (so 日 is にち, then び, then か), and never the same word twice in one quiz.
  const histKey = "readhist:" + D.level;
  function chooseWord(k, usedInQuiz) {
    let hist = {}; try { hist = JSON.parse(get(histKey)) || {}; } catch {}
    const recent = hist[k] || [], ws = D.words[k];
    // Words that show the kanji's own reading first; special readings (今日) only when nothing else is left
    const unused = ws.filter(w => !usedInQuiz.has(w.w)), split = unused.filter(w => w.s >= 0);
    const fresh = split.length ? split : unused.length ? unused : ws;
    const score = w => { const i = recent.lastIndexOf(w.kr || w.w); return i < 0 ? -1 : i; };   // never asked first
    const best = shuffle(fresh).sort((a, b) => score(a) - score(b))[0];
    hist[k] = recent.concat(best.kr || best.w).slice(-6); put(histKey, JSON.stringify(hist));
    return best;
  }
  // Four answers: the right one and three wrong ones, shuffled
  function options(reading, k, word) {
    const right = reading ? word.r : byK[k].m, wrong = [];
    if (reading) {
      // the word's own wrong answers first, then readings of other words about as long
      for (const [x] of shuffle(word.d)) if (wrong.length < 3) wrong.push(x);
      for (const x of shuffle(allReadings)) if (wrong.length < 3 && x !== right && !wrong.includes(x) && Math.abs(x.length - right.length) <= 1) wrong.push(x);
    } else for (const x of shuffle(D.kanji)) if (x.k !== k && x.m !== right && !wrong.includes(x.m) && wrong.length < 3) wrong.push(x.m);
    return shuffle([right, ...wrong]);
  }
  const summary = S => {
    const n = chosen(S).length, q = total(S), sizes = boardSizes(Math.max(q, 3));
    return n === 0 ? "No kanji in this group yet"
      : S.type === "matching" ? (sizes.length === 1 ? `1 board of ${sizes[0]} words` : `${sizes.length} boards of ${Math.max(...sizes) === Math.min(...sizes) ? sizes[0] : Math.min(...sizes) + "–" + Math.max(...sizes)} words`) + `, from ${n} kanji`
      : q === n ? `${q} question${q > 1 ? "s" : ""}, one per kanji`
      : q > n ? (n === 1 ? `${q} questions on 1 kanji` : `${q} questions from ${n} kanji (each asked more than once)`)
      : `${q} questions from ${n} kanji (missed and new ones first)`;
  };
  const saveResult = (type, score, n, missed) => {
    put("quizlast:" + D.level, JSON.stringify({ date: new Date().toISOString(), type, score, total: n }));
    put("quizmissed:" + D.level + ":" + type, JSON.stringify(missed));   // for "Missed last time" (empty = chip hidden)
  };
  return { all, byK, whyMeaning, whyReading, loadSettings, saveSettings, pools, chosen, total, stats, saveStats,
           pickQuestions, chooseWord, options, summary, saveResult };
}
