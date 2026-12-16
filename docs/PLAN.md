# LEED Sprout: research notes and build plan

Status: **waiting for your OK** before any app code is written.
Visual sample: open `docs/sample-lesson.html` (one lesson, 6 screens, 5 questions).

## 1. What I checked, and where (16 Dec 2026)

| Source | How I read it |
|---|---|
| Green Associate Candidate Handbook, "Updated September 2026" | usgbc.gitbook.io (full text) |
| LEED AP with Specialty Candidate Handbook, "Updated October 2026" | usgbc.gitbook.io (full text) |
| LEED v5 Reference Guide BD+C, July 2026 Edition | the PDF you sent (551 pages) |
| Guide to LEED Certification: Commercial | usgbc.org |
| LEED Rating System Selection Guidance | usgbc.org |
| LEED v5 product page | usgbc.org/leed/v5 |
| LEED Core Concepts Guide, 5th Ed. (2026) | **could not open**: the page redirects to a login |
| Foundations of LEED (2023) | **could not open**: same login redirect |
| USGBC Help Center "LEED v5 exam information" | **blocked**: it redirects to a host this environment doesn't allow |

### Confirmed (matches your brief)
- **GA exam:** 100 multiple-choice questions with one correct answer each, delivered in 2 hours. The handbook says to "commit 2 hours 20 minutes". Scored and unscored questions are mixed at random. Score range 125–200, pass at 170. English only; translations "expected to be available in 2027". Exposure to LEED is recommended, not required.
- **GA domain counts:** 15 / 15 / 11 / 11 / 10 / 9 / 8 / 6, which add to 85. The handbook doesn't explain the other 15. The app will say exactly that and won't guess why.
- **GA question levels:** the handbook names three: **Recall, Application, Analysis**. The app's question types will use these same three labels.
- **Points and levels:** 110 points in total. Certified 40–49, Silver 50–59, Gold 60–79, Platinum 80+, "with additional requirements for v5 projects" (Guide to LEED Certification).
- **Platinum (BD+C New Construction):** all prerequisites, at least 80 points, and: EAc1 Electrification 5 pts, EAc3 Enhanced Energy Efficiency 8 pts, EAc4 Renewable Energy 100% of site energy, MRc2 Reduce Embodied Carbon 20% reduction. Core and Shell has different numbers: 4 pts, 5 pts, 100% of base building energy, 20%.
- **Project Priorities:** "The historical Innovation credit category has evolved in LEED v5 to become the Project Priorities (PR) credit category." Regional Priority is now one *pathway* inside PRc1 (up to 9 pts), alongside project-type credits, exemplary performance, pilot credits and innovative strategies. PRc2 LEED AP is worth 1 pt and needs an AP *with specialty*; APs without a specialty don't qualify.
- **Three impact areas:** decarbonization, quality of life, ecological conservation and restoration. Every v5 credit and prerequisite links to at least one of them.
- **AP eligibility:** 18 or older, and an active Green Associate credential at registration. When she earns the AP, her Green Associate credential "expires and is replaced by" it.

### Different from your brief (please note)
1. **Combined GA + AP exam: not offered for v5 right now.** The AP handbook says: "Combined exam: the LEED v5 beta exams will not be available in a combined format." Its eligibility footnote still mentions the combination exam, so the exam info screen will show both lines and say it's unclear after beta.
2. **LEED AP BD+C v5 is still in beta.** Data collection ran 30 Jun–27 Oct 2026. The testing-only phase runs 28 Oct 2026–Feb 2027. Final exams are "expected to be published in February 2027". Beta candidates don't get a score straight away.
   - Format: 100 multiple-choice questions in 2 hours, with 2 h 10 min total including the optional tutorial. Pass is 170.
   - The AP handbook doesn't state a scaled score range, so the app won't show one.
3. **The "half / quarter / quarter" impact-area split is not in any official source I could read.** The scorecard tags many credits with two or three impact areas, so a clean percentage split doesn't follow from it. I'll leave it out.
4. **Both exams can be taken online** (Prometric remote proctoring) as well as at a test centre. Your brief only mentioned centres for the combined exam.

### AP BD+C v5 domains (for Phase 2, from the AP handbook)
LEED Process 7 · IP 8 · LT 8 · SS 9 · WE 9 · EA 18 · MR 13 · EQ 13. These also add to 85. The AP references are the BD+C Reference Guide (July 2026), Foundations of LEED, Guide to LEED Certification: Commercial, and the Addenda Database. **Your PDF is the main AP reference**, which is very helpful.

### Copyright
The Reference Guide forbids copying or redistributing its text. The app will only paraphrase facts and numbers, with a page reference. The PDF is not committed to the repo.

## 2. How the app teaches

- **Path:** the first 5 lessons are general ("green building and LEED", "USGBC vs GBCI", "rating systems and the 40/60 rule", "how a project earns its rating", "impact areas"). Then the domains go heaviest first: EA, rest of LEED Process, MR, EQ, WE, LT, SS, IP. That makes about 40 lessons in total.
- **Lesson shape (about 5 min):** 4–6 screens with one idea each and a diagram on most, then a real project situation, exam traps, and a 3-question check.
- **Questions:** Recall, Application and Analysis. About 20% are based on diagrams (site plans, flow diagrams, charts). Every option has its own "why it's right" or "why it's wrong". After each answer the app asks "How sure were you?" (Guessed / Fairly / Certain). A lucky guess is treated as a miss for scheduling.
- **Spaced repetition:** a miss or lucky guess comes back after 1 → 3 → 7 → 14 days. A miss at any stage starts the ladder again at 1. After a confident correct answer on the 14-day review, the item counts as mastered, with a light 30-day check. Reviews mix domains.
- **Today's session:** her daily minutes are split in this order:
  1. due reviews (up to 50% of the time)
  2. the next lesson, if at least 5 minutes are left
  3. new questions to fill the rest

  Each item has a time estimate (question 1 min, card 0.3 min, lesson screen 0.6 min). If she has a backlog, reviews take priority and the app says so kindly.
- **Mock tests:** a 30-question test and a full 100-question, 2-hour test, both weighted by domain. Each one is saved after every answer, so it can be resumed if the phone locks. Results show percent by domain, never a made-up scaled score.
- **"Ready to book?":** an estimate, labelled as an estimate. It looks for at least 80% on the last two full mocks and at least 70% mastery in every domain.

## 3. Screens
1. **Today:** greeting, minutes chosen, a "Start today's session" button, and a gentle streak ("4 of the last 7 days"). Missed days aren't counted against her.
2. **Learn:** the path grouped by domain, with progress rings, plus the domain "visual summary" pages and the glossary (searchable, also opened by tapping any acronym).
3. **Practice:** by domain, weak spots, my mistakes, and lucky guesses.
4. **Cards:** due cards and browse by domain. Some cards have a diagram on the front.
5. **Mock:** 30-question test or full exam, with flag and review, and resume.
6. **Progress:** mastery per domain (bar chart), mock history, and the "ready to book?" estimate.
7. **Settings:** daily minutes (5/10/15/20/30/45), text size, theme (system, light or dark), exam (Green Associate or AP BD+C), optional exam date, backup export/import, an "Add to Home Screen" guide, exam info, and About & sources.

## 4. Build (after your OK)
- Next.js static export, TypeScript and Tailwind. A hand-written service worker precaches every page and content file. Manifest and apple-touch-icon included. Deployed to Vercel.
- **Data:** saved in IndexedDB under a schema version, with migrations that only add data and never delete it. Content IDs never change. A reminder to export a backup appears every 2 weeks.
- **Content:** in `content/<exam>/` as JSON, separate from the code.
  - Every lesson, question and card has `exam`, `domain`, `ratingSystem`, `source`, `lastChecked` and `status` (`verified` or `unverified`).
  - Diagrams are inline SVG components from one shared kit (same colours, line widths and icons).
- **Checks:** a `npm run check:content` script checks IDs, sources, exactly one correct answer, an explanation for every option, a diagram in every lesson, domain counts against targets, and the glossary.
- **Tests:** Vitest for spaced repetition, session sizing, scoring and saved data. Playwright at iPhone SE and iPhone 15 Pro Max sizes, offline, and after a simulated update.
- **Order:** app shell + the LEED Process domain in full → your review → the other 7 domains → a second fact-check pass with a list of anything unverified → deploy.
