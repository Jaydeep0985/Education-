export type EraId = 'ancient' | 'medieval' | 'modern' | 'art' | 'world';

export interface EraMeta {
  id: EraId;
  guTitle: string;
  enTitle: string;
  period: string;
  pageRange: string;
  accentHex: string;
  imagePath: string;
  monumentName: string;
  monumentDesc: string;
}

export interface TimelineEntry {
  year: string;
  event: string;
}

export interface MindMapBranch {
  label: string;
  children: string[];
}

export interface ComparisonRow {
  col1: string;
  col2: string;
  col3: string;
}

export interface NotePage {
  pageNumber: number; // 1..100
  era: EraId;
  titleGu: string;
  titleEn: string;
  period: string;
  weightage: 'ઉચ્ચ' | 'મધ્યમ' | 'મહત્વપૂર્ણ';
  paper: string; // e.g., "GS-1 / Prelims"
  // 15 Mandatory UPSC Sections
  intro: string;                    // 1. વિષયનો પરિચય
  concepts: string[];               // 2. મૂળભૂત ખ્યાલો અને વ્યાખ્યાઓ
  principles: string[];             // 3. મુખ્ય સિદ્ધાંતો
  classification: string[];         // 4. પ્રકારો અને વર્ગીકરણ
  background: string;               // 5. ઐતિહાસિક પૃષ્ઠભૂમિ
  keyFacts: string[];               // 6. મહત્વપૂર્ણ તથ્યો અને આંકડાઓ
  causesEffects: {
    causes: string[];
    effects: string[];
  };                                // 7. કારણો અને અસરો
  schemesPolicies: string[];        // 8. સરકારી યોજનાઓ અને નીતિઓ
  committeesReports: string[];      // 9. સમિતિઓ અને અહેવાલો / ઐતિહાસિક સ્ત્રોતો
  challengesSolutions: {
    challenges: string[];
    solutions: string[];
  };                                // 10. પડકારો અને ઉકેલો
  currentAffairs: string;           // 11. વર્તમાન પ્રવાહો (Current Affairs)
  prelimsPoints: string[];          // 12. Prelims માટે મહત્વપૂર્ણ મુદ્દાઓ
  mainsAnalysis: string[];          // 13. Mains માટે વિશ્લેષણ
  mindMap: {
    center: string;
    branches: MindMapBranch[];
  };                                // 14. ફ્લોચાર્ટ અને માઇન્ડ મેપ
  table: {
    headers: [string, string, string];
    rows: ComparisonRow[];
  };
  timeline: TimelineEntry[];
  upscQuestion: {
    prelimsMcq: {
      question: string;
      options: [string, string, string, string];
      answerIndex: number;
      explanation: string;
    };
    mainsPrompt: string;
    conclusion: string;
  };                                // 15. UPSC પ્રશ્નો અને નિષ્કર્ષ
}

export interface ExpandedNoteAI {
  extraPrelimsFacts: string[];
  mainsModelAnswer: string;
  gujaratLink: string;
  currentRelevance: string;
  memoryTrick: string;
}
