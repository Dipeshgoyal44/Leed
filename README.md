# LEED Sprout

A study app for the LEED v5 Green Associate exam. It runs on iPhone from the Home Screen and works offline. There is no login and no tracking; progress stays on the phone (with export/import backup).

## Status

- **Done:** app shell, spaced repetition, sessions, practice, cards, mock exams, progress, settings, backup, offline support. **LEED Process** domain: 8 lessons, 59 questions, 30 cards, a visual summary.
- **Not done yet:** the other 7 Green Associate domains. AP BD+C is planned for later (the data model already supports it).

## Commands

```
npm install
npm run dev            # local preview
npm run check:content  # validate content JSON (add -- --strict to fail on shortfalls)
npm test               # unit tests: spaced repetition, session sizing, scoring, saved data
npm run build          # content check + static export to out/ + service worker
npm run e2e            # iPhone-size browser tests: screens, offline, update keeps progress
```

## Content

Content lives in `content/` as JSON, separate from code. Every lesson, question and card records its sources, a `lastChecked` date and a `status` (`verified` / `unverified`). Source list: `content/sources.json`. All questions are original.
