import { ComparisonRow, EraId, MindMapBranch, NotePage, TimelineEntry } from '../types/history';

export interface CompactNoteSeed {
  n: number;
  era: EraId;
  t: string;      // Gujarati title
  e: string;      // English title
  p: string;      // Period
  w?: 'ઉચ્ચ' | 'મધ્યમ' | 'મહત્વપૂર્ણ';
  paper?: string;
  intro: string;
  concepts: string[];
  principles: string[];
  cls: string[];
  bg: string;
  facts: string[];
  causes: string[];
  effects: string[];
  policies: string[];
  sources: string[];
  challenges: string[];
  solutions: string[];
  ca: string;
  prelims: string[];
  mains: string[];
  headers: [string, string, string];
  rows: [string, string, string][];
  tl: [string, string][];
  mcq: [string, [string, string, string, string], number, string];
  mainsQ: string;
  conc: string;
}

export function buildNotePage(s: CompactNoteSeed): NotePage {
  const rows: ComparisonRow[] = s.rows.map(([col1, col2, col3]) => ({ col1, col2, col3 }));
  const timeline: TimelineEntry[] = s.tl.map(([year, event]) => ({ year, event }));
  const branches: MindMapBranch[] = [
    { label: 'મૂળ ખ્યાલો', children: s.concepts.slice(0, 2) },
    { label: 'વર્ગીકરણ', children: s.cls.slice(0, 2) },
    { label: 'કારણો', children: s.causes.slice(0, 2) },
    { label: 'અસરો', children: s.effects.slice(0, 2) },
    { label: 'Prelims તથ્યો', children: s.prelims.slice(0, 2) },
    { label: 'Mains દ્રષ્ટિકોણ', children: s.mains.slice(0, 2) },
  ];

  return {
    pageNumber: s.n,
    era: s.era,
    titleGu: s.t,
    titleEn: s.e,
    period: s.p,
    weightage: s.w ?? 'ઉચ્ચ',
    paper: s.paper ?? 'GS-1 · Prelims & Mains',
    intro: s.intro,
    concepts: s.concepts,
    principles: s.principles,
    classification: s.cls,
    background: s.bg,
    keyFacts: s.facts,
    causesEffects: {
      causes: s.causes,
      effects: s.effects,
    },
    schemesPolicies: s.policies,
    committeesReports: s.sources,
    challengesSolutions: {
      challenges: s.challenges,
      solutions: s.solutions,
    },
    currentAffairs: s.ca,
    prelimsPoints: s.prelims,
    mainsAnalysis: s.mains,
    mindMap: {
      center: s.t,
      branches,
    },
    table: {
      headers: s.headers,
      rows,
    },
    timeline,
    upscQuestion: {
      prelimsMcq: {
        question: s.mcq[0],
        options: s.mcq[1],
        answerIndex: s.mcq[2],
        explanation: s.mcq[3],
      },
      mainsPrompt: s.mainsQ,
      conclusion: s.conc,
    },
  };
}
