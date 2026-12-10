# Manabi 学び

Learn the JLPT N5 kanji: meanings, readings, vocabulary with native audio, stroke order and quizzes.
React + Vite, installable as an app (PWA) that works offline. Deployed by Vercel from GitHub.

## Commands
- `npm install` once, then `npm run dev` for the dev server
- `npm run build` makes `dist/`; `npm run preview` serves it (with the service worker, to test offline)

## Where things are
- `src/pages`: Home, Level, Deck (`/N5/index.html`), Card (`/N5/<kanji>.html`), Quiz (`/N5/quiz.html`)
- `src/components`, `src/hooks`, `src/lib`: the pieces; progress is kept in localStorage as before
- `src/styles`: each page's stylesheet
- `src/data`, `public/audio`, `public/img`: content, written by `export_react.py` in the Python project
- `src/sw.js`: offline (the app and all kanji data are saved on first visit; audio and fonts once used)
- `vite.config.js`: the app manifest (name, icons, colours); `vercel.json`: page routes and caching
