// Shared content and progress types.
// Every content item carries exam, domain and rating system so a second exam
// (LEED AP BD+C) is new content, not a rewrite.

export type ExamId = 'ga' | 'ap-bdc';

export type DomainId =
  | 'process' // LEED Process
  | 'ip' // Integrative Process, Planning and Assessments
  | 'lt' // Location and Transportation
  | 'ss' // Sustainable Sites
  | 'we' // Water Efficiency
  | 'ea' // Energy and Atmosphere
  | 'mr' // Materials and Resources
  | 'eq'; // Indoor Environmental Quality

/** Which rating system a fact belongs to. 'general' = applies across LEED v5. */
export type RatingSystem = 'general' | 'bdc-nc' | 'bdc-cs' | 'bdc' | 'idc' | 'om';

export type VerifyStatus = 'verified' | 'unverified';

export interface SourceRef {
  /** id from content/sources.json */
  id: string;
  /** section or page inside that source */
  where: string;
}

export interface Provenance {
  sources: SourceRef[];
  /** ISO date YYYY-MM-DD */
  lastChecked: string;
  status: VerifyStatus;
}

export interface ContentBase extends Provenance {
  id: string;
  exam: ExamId;
  domain: DomainId;
  ratingSystem: RatingSystem;
}

/** Reference to a diagram in the diagram kit, with optional props. */
export interface DiagramRef {
  id: string;
  props?: Record<string, unknown>;
}

export type LessonScreenKind = 'concept' | 'example' | 'traps';

export interface LessonScreen {
  kind: LessonScreenKind;
  title: string;
  /** Short paragraphs. Supports **bold** and [[ACRONYM]] glossary taps. */
  body: string[];
  diagram?: DiagramRef;
  /** Optional comparison table */
  table?: { caption: string; head?: string[]; rows: string[][] };
  /** For 'traps' screens */
  traps?: { trap: string; fix: string }[];
}

export interface Lesson extends ContentBase {
  order: number;
  title: string;
  subtitle: string;
  minutes: number;
  screens: LessonScreen[];
  /** Question ids used for the 3-question check at the end */
  check: string[];
}

export type QuestionLevel = 'recall' | 'application' | 'analysis';

export interface QuestionOption {
  text: string;
  correct: boolean;
  /** Why this option is right, or why it is wrong */
  why: string;
}

export interface Question extends ContentBase {
  lessonId: string;
  level: QuestionLevel;
  stem: string;
  diagram?: DiagramRef;
  options: QuestionOption[];
}

export interface Card extends ContentBase {
  lessonId: string;
  front: string;
  back: string;
  frontDiagram?: DiagramRef;
  /** Set on cards built from the numbers-to-know list */
  deck?: 'numbers';
}

/** A key number to remember, shown on /numbers/ and used as a flashcard. */
export interface NumberFact extends ContentBase {
  lessonId: string;
  /** The number itself, e.g. "1.28 gpf" */
  value: string;
  /** What it is, phrased so it works as a flashcard prompt */
  meaning: string;
}

export interface GlossaryEntry {
  term: string;
  /** Short form shown in text, e.g. "GBCI" */
  abbr?: string;
  definition: string;
  exam: ExamId[];
  source: SourceRef;
  lastChecked: string;
  status: VerifyStatus;
}

export interface Source {
  id: string;
  title: string;
  publisher: string;
  edition?: string;
  url?: string;
  note?: string;
}

export interface DomainInfo {
  id: DomainId;
  code: string;
  name: string;
  /** Number of questions per the candidate handbook */
  examQuestions: number;
  colorVar: string;
}

export interface DomainSummary {
  exam: ExamId;
  domain: DomainId;
  title: string;
  blocks: { heading: string; points: string[]; diagram?: DiagramRef }[];
  sources: SourceRef[];
  lastChecked: string;
}
