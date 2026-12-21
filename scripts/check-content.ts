// Content checker. Run: npm run check:content  (add --strict to fail on coverage shortfalls)
// Checks: unique ids, sources exist, lastChecked dates, exactly one correct answer, an explanation per option,
// every lesson has a visual, diagram ids exist, lesson checks point to real questions, glossary tags resolve,
// and coverage against Green Associate targets by domain weight.
import fs from 'node:fs';
import path from 'node:path';
import { DIAGRAMS } from '../src/components/diagrams/index';
import { GA_DOMAINS } from '../src/lib/domains';
import type { Card, DiagramRef, DomainSummary, GlossaryEntry, Lesson, NumberFact, Question, Source } from '../src/lib/types';

const ROOT = path.resolve(import.meta.dirname, '..');
const strict = process.argv.includes('--strict');
const read = <T,>(p: string): T => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

const errors: string[] = [];
const warnings: string[] = [];
const err = (m: string) => errors.push(m);

const sources = read<Source[]>('content/sources.json');
const sourceIds = new Set(sources.map((s) => s.id));
const glossary = read<GlossaryEntry[]>('content/ga/glossary.json');
const numbers = read<NumberFact[]>('content/ga/numbers.json');

const lessons: Lesson[] = [];
const questions: Question[] = [];
const cards: Card[] = [];
const summaries: DomainSummary[] = [];
for (const dir of fs.readdirSync(path.join(ROOT, 'content/ga'))) {
  const full = path.join(ROOT, 'content/ga', dir);
  if (!fs.statSync(full).isDirectory()) continue;
  const f = (n: string) => path.join('content/ga', dir, n);
  if (fs.existsSync(path.join(ROOT, f('lessons.json')))) lessons.push(...read<Lesson[]>(f('lessons.json')));
  if (fs.existsSync(path.join(ROOT, f('questions.json')))) questions.push(...read<Question[]>(f('questions.json')));
  if (fs.existsSync(path.join(ROOT, f('cards.json')))) cards.push(...read<Card[]>(f('cards.json')));
  if (fs.existsSync(path.join(ROOT, f('summary.json')))) summaries.push(read<DomainSummary>(f('summary.json')));
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const domainIds = new Set(GA_DOMAINS.map((d) => d.id));
const allIds = new Set<string>();

function checkDiagram(where: string, d?: DiagramRef) {
  if (d && !DIAGRAMS[d.id]) err(`${where}: unknown diagram "${d.id}"`);
}
function checkProvenance(id: string, o: { sources: { id: string; where: string }[]; lastChecked: string; status: string }) {
  if (!o.sources?.length) err(`${id}: no sources`);
  for (const s of o.sources ?? []) {
    if (!sourceIds.has(s.id)) err(`${id}: unknown source "${s.id}"`);
    if (!s.where?.trim()) err(`${id}: source "${s.id}" has no section/page`);
  }
  if (!DATE.test(o.lastChecked)) err(`${id}: bad lastChecked "${o.lastChecked}"`);
  if (o.status !== 'verified' && o.status !== 'unverified') err(`${id}: bad status "${o.status}"`);
}
function checkBase(o: { id: string; exam: string; domain: string; ratingSystem: string }) {
  if (allIds.has(o.id)) err(`duplicate id ${o.id}`);
  allIds.add(o.id);
  if (o.exam !== 'ga' && o.exam !== 'ap-bdc') err(`${o.id}: bad exam`);
  if (!domainIds.has(o.domain as never)) err(`${o.id}: bad domain "${o.domain}"`);
  if (!o.ratingSystem) err(`${o.id}: no ratingSystem`);
}
const glossaryKeys = new Set(glossary.flatMap((g) => [g.term.toLowerCase(), ...(g.abbr ? [g.abbr.toLowerCase()] : [])]));
function checkText(id: string, s: string) {
  for (const m of s.matchAll(/\[\[([^\]]+)\]\]/g)) if (!glossaryKeys.has(m[1].toLowerCase())) err(`${id}: glossary tag [[${m[1]}]] not in glossary`);
  if (/\bv4(\.1)?\b/.test(s) && !/v4(\.1)? (and|or|is|are)|v4\.1 is still|v4 is still|still open|isn't the basis|tests v5|older/.test(s))
    warnings.push(`${id}: mentions v4/v4.1. Make sure it's only to contrast with v5.`);
}

const qIds = new Set(questions.map((q) => q.id));
for (const l of lessons) {
  checkBase(l);
  checkProvenance(l.id, l);
  if (!l.screens.length) err(`${l.id}: no screens`);
  const visuals = l.screens.filter((s) => s.diagram || s.table).length;
  if (!l.screens.some((s) => s.diagram)) err(`${l.id}: lesson has no diagram`);
  if (visuals < Math.ceil(l.screens.filter((s) => s.kind !== 'traps').length * 0.6)) warnings.push(`${l.id}: fewer than 60% of screens have a visual`);
  if (!l.screens.some((s) => s.kind === 'example')) err(`${l.id}: no real-world example screen`);
  if (!l.screens.some((s) => s.kind === 'traps')) err(`${l.id}: no exam traps screen`);
  if (l.check.length !== 3) err(`${l.id}: check must have 3 questions`);
  for (const c of l.check) if (!qIds.has(c)) err(`${l.id}: check question ${c} not found`);
  l.screens.forEach((s, i) => {
    checkDiagram(`${l.id} screen ${i + 1}`, s.diagram);
    s.body.forEach((b) => checkText(`${l.id} screen ${i + 1}`, b));
    if (s.body.join(' ').split(/\s+/).length > 80) warnings.push(`${l.id} screen ${i + 1}: over 80 words`);
  });
}
const lessonIds = new Set(lessons.map((l) => l.id));

for (const q of questions) {
  checkBase(q);
  checkProvenance(q.id, q);
  checkDiagram(q.id, q.diagram);
  if (!lessonIds.has(q.lessonId)) err(`${q.id}: lesson ${q.lessonId} not found`);
  if (!['recall', 'application', 'analysis'].includes(q.level)) err(`${q.id}: bad level`);
  if (q.options.length < 3 || q.options.length > 5) err(`${q.id}: should have 3–5 options`);
  const correct = q.options.filter((o) => o.correct).length;
  if (correct !== 1) err(`${q.id}: has ${correct} correct answers (must be exactly 1)`);
  const texts = new Set(q.options.map((o) => o.text.trim().toLowerCase()));
  if (texts.size !== q.options.length) err(`${q.id}: duplicate option text`);
  for (const o of q.options) {
    if (!o.why?.trim()) err(`${q.id}: option "${o.text}" has no explanation`);
    else if (o.correct && !/^Right/.test(o.why)) err(`${q.id}: correct option's explanation should start "Right"`);
    else if (!o.correct && !/^Wrong/.test(o.why)) err(`${q.id}: wrong option's explanation should start "Wrong"`);
    else if (/^(Right|Wrong)[.:]?\s*$/.test(o.why.trim())) err(`${q.id}: option "${o.text}" needs a reason, not just "${o.why.trim()}"`);
  }
  checkText(q.id, q.stem);
}

for (const c of cards) {
  checkBase(c);
  checkProvenance(c.id, c);
  checkDiagram(c.id, c.frontDiagram);
  if (!lessonIds.has(c.lessonId)) err(`${c.id}: lesson ${c.lessonId} not found`);
  if (!c.front.trim() || !c.back.trim()) err(`${c.id}: empty side`);
}

for (const n of numbers) {
  checkBase(n);
  checkProvenance(n.id, n);
  if (!lessonIds.has(n.lessonId)) err(`${n.id}: lesson ${n.lessonId} not found`);
  if (!n.value?.trim() || !n.meaning?.trim()) err(`${n.id}: empty value or meaning`);
}

const examDay = read<{ lastChecked: string; source: { id: string; where: string }; groups: { items: string[] }[] }>('content/exam-day.json');
checkProvenance('exam-day', { sources: [examDay.source], lastChecked: examDay.lastChecked, status: 'verified' });
if (!examDay.groups.every((g) => g.items.length)) err('exam-day: empty group');

const terms = new Set<string>();
for (const g of glossary) {
  const k = g.term.toLowerCase();
  if (terms.has(k)) err(`glossary: duplicate term ${g.term}`);
  terms.add(k);
  if (!sourceIds.has(g.source.id)) err(`glossary ${g.term}: unknown source`);
  if (!DATE.test(g.lastChecked)) err(`glossary ${g.term}: bad date`);
}

for (const s of summaries) {
  if (!Array.isArray(s.sources) || s.sources.length === 0) err(`summary ${s.domain}: missing sources`);
  if (!s.lastChecked) err(`summary ${s.domain}: missing lastChecked`);
  for (const b of s.blocks) checkDiagram(`summary ${s.domain}`, b.diagram);
}

// ---- Coverage against targets (Green Associate) ----
const TOTALS = { lessons: 40, questions: 300, cards: 150 };
const sum = GA_DOMAINS.reduce((a, d) => a + d.examQuestions, 0);
const rows: string[] = [];
let shortfalls = 0;
for (const d of GA_DOMAINS) {
  const share = d.examQuestions / sum;
  const want = {
    lessons: Math.round(TOTALS.lessons * share),
    questions: Math.ceil(TOTALS.questions * share),
    cards: Math.ceil(TOTALS.cards * share),
  };
  const have = {
    lessons: lessons.filter((l) => l.domain === d.id && l.exam === 'ga').length,
    questions: questions.filter((q) => q.domain === d.id && q.exam === 'ga').length,
    cards: cards.filter((c) => c.domain === d.id && c.exam === 'ga').length,
  };
  const short = have.lessons < want.lessons || have.questions < want.questions || have.cards < want.cards;
  if (short) shortfalls++;
  rows.push(
    `${d.code.padEnd(3)} ${d.name.padEnd(46)} lessons ${String(have.lessons).padStart(2)}/${want.lessons}  questions ${String(have.questions).padStart(3)}/${want.questions}  cards ${String(have.cards).padStart(3)}/${want.cards}${short ? '  ← short' : ''}`,
  );
}
const unverified = [...lessons, ...questions, ...cards].filter((x) => x.status === 'unverified').map((x) => x.id);
const unverifiedGloss = glossary.filter((g) => g.status === 'unverified').map((g) => g.term);
const diagQs = questions.filter((q) => q.diagram).length;

console.log('\nContent coverage (Green Associate)\n' + rows.join('\n'));
console.log(`\nTotals: ${lessons.length} lessons, ${questions.length} questions (${diagQs} diagram-based), ${cards.length} cards, ${glossary.length} glossary terms, ${numbers.length} numbers to know`);
const lv = (l: string) => questions.filter((q) => q.level === l).length;
console.log(`Question levels: recall ${lv('recall')}, application ${lv('application')}, analysis ${lv('analysis')}`);
if (unverified.length || unverifiedGloss.length) console.log(`Unverified: ${[...unverified, ...unverifiedGloss.map((t) => 'glossary:' + t)].join(', ')}`);
if (warnings.length) console.log('\nWarnings:\n  ' + warnings.join('\n  '));
if (errors.length) {
  console.error('\nERRORS:\n  ' + errors.join('\n  '));
  process.exit(1);
}
if (strict && shortfalls) {
  console.error(`\n--strict: ${shortfalls} domain(s) below target.`);
  process.exit(1);
}
console.log('\nContent check passed.' + (shortfalls ? ` (${shortfalls} domain(s) below target; use --strict to fail on this.)` : ''));
