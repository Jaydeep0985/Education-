import { useEffect, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Wand2,
  X,
} from 'lucide-react';
import { ERA_MAP } from '../data';
import { ExpandedNoteAI, NotePage } from '../types/history';
import { downloadNotePosterPng } from '../utils/posterRenderer';
import MindMapSvg from './MindMapSvg';

interface NoteReaderOverlayProps {
  page: NotePage;
  isBookmarked: boolean;
  onToggleBookmark: (pageNumber: number) => void;
  onNavigatePage: (pageNumber: number) => void;
  onClose: () => void;
}

export default function NoteReaderOverlay({
  page,
  isBookmarked,
  onToggleBookmark,
  onNavigatePage,
  onClose,
}: NoteReaderOverlayProps) {
  const era = ERA_MAP[page.era];
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiData, setAiData] = useState<ExpandedNoteAI | null>(null);

  useEffect(() => {
    setSelectedOption(null);
    setAiData(null);
    setAiError(null);
  }, [page.pageNumber]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadNotePosterPng(page);
    } finally {
      setDownloading(false);
    }
  };

  const handleExpandAI = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/notes/expand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titleGu: page.titleGu,
          titleEn: page.titleEn,
          period: page.period,
          era: era.guTitle,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAiError(json.error || 'વિશ્લેષણ લાવવામાં ભૂલ આવી.');
      } else {
        setAiData(json as ExpandedNoteAI);
      }
    } catch {
      setAiError('સર્વર સાથે સંપર્ક થઈ શક્યો નથી.');
    } finally {
      setAiLoading(false);
    }
  };

  const padded = String(page.pageNumber).padStart(2, '0');
  const mcq = page.upscQuestion.prelimsMcq;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-[#030712]/90"
      role="dialog"
      aria-modal="true"
      aria-label={page.titleGu}
    >
      <div className="relative w-full max-w-5xl max-h-[94vh] flex flex-col bg-[#060E20] royal-border rounded-xl overflow-hidden shadow-2xl">
        {/* Compact Sticky Reader Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-[#08132B] border-b border-[#D4AF37]/30 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono-num text-sm font-semibold text-[#F8DF95] whitespace-nowrap shrink-0">
              પેજ {padded} / 100
            </span>
            <span aria-hidden="true" className="text-[#D4AF37]/50">·</span>
            <span className="text-xs sm:text-sm text-[#C7D3EB] truncate">
              {era.guTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onNavigatePage(Math.max(1, page.pageNumber - 1))}
              disabled={page.pageNumber <= 1}
              className="p-2 rounded-lg text-[#E8C55A] hover:bg-[#14274E] disabled:opacity-35 transition-colors"
              aria-label="પાછલું પેજ"
              title="પાછલું પેજ"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigatePage(Math.min(100, page.pageNumber + 1))}
              disabled={page.pageNumber >= 100}
              className="p-2 rounded-lg text-[#E8C55A] hover:bg-[#14274E] disabled:opacity-35 transition-colors"
              aria-label="આગલું પેજ"
              title="આગલું પેજ"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onToggleBookmark(page.pageNumber)}
              className={`p-2 rounded-lg transition-colors ${
                isBookmarked
                  ? 'bg-[#D4AF37]/20 text-[#F8DF95]'
                  : 'text-[#C7D3EB] hover:bg-[#14274E]'
              }`}
              aria-label="બુકમાર્ક કરો"
              title="બુકમાર્ક"
            >
              <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#E8C55A] text-[#050B18] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>PNG ડાઉનલોડ</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-[#C7D3EB] hover:bg-[#14274E] hover:text-white transition-colors"
              aria-label="બંધ કરો"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Luxury Poster Content */}
        <div className="flex-1 overflow-y-auto royal-scrollbar p-5 sm:p-8 space-y-6">
          {/* Poster Hero Banner with Real Generated 3D Artwork */}
          <div className="relative rounded-xl overflow-hidden royal-border min-h-[240px] flex items-end">
            <img
              src={era.imagePath}
              alt={era.guTitle}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#040A17] via-[#040A17]/88 to-[#040A17]/25" />
            <div className="relative z-10 p-6 sm:p-8 max-w-2xl space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#F8DF95]">
                <span className="font-mono-num">{page.period}</span>
                <span aria-hidden="true">·</span>
                <span>{page.paper}</span>
                <span aria-hidden="true">·</span>
                <span>મહત્વ: {page.weightage}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold leading-tight gold-heading">
                {page.titleGu}
              </h1>
              <p className="text-sm text-[#CBD7EE]">{page.titleEn}</p>
              <p className="text-sm sm:text-base text-[#F5EEDB] leading-relaxed pt-1">
                {page.intro}
              </p>
            </div>
          </div>

          {/* 15 Mandatory Structured Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* 1 & 2 */}
            <section className="p-5 rounded-xl bg-[#0A1633] border border-[#D4AF37]/25 space-y-2.5">
              <h2 className="font-display text-base font-bold text-[#F8DF95]">
                01–02. પરિચય અને મૂળભૂત ખ્યાલો
              </h2>
              <p className="text-sm text-[#F0E6CE] leading-relaxed">{page.intro}</p>
              <ul className="space-y-1.5 text-sm text-[#DCE3F2] list-disc pl-5">
                {page.concepts.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </section>

            {/* 3 & 4 */}
            <section className="p-5 rounded-xl bg-[#0A1633] border border-[#D4AF37]/25 space-y-2.5">
              <h2 className="font-display text-base font-bold text-[#F8DF95]">
                03–04. મુખ્ય સિદ્ધાંતો અને વર્ગીકરણ
              </h2>
              <ul className="space-y-1.5 text-sm text-[#F0E6CE] list-disc pl-5">
                {page.principles.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
              <div className="pt-2 border-t border-[#D4AF37]/15">
                <p className="text-xs text-[#E8C55A] mb-1.5">પ્રકારો / વર્ગીકરણ:</p>
                <ul className="space-y-1 text-sm text-[#DCE3F2] list-disc pl-5">
                  {page.classification.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 5 & 6 */}
            <section className="p-5 rounded-xl bg-[#0A1633] border border-[#D4AF37]/25 space-y-2.5">
              <h2 className="font-display text-base font-bold text-[#F8DF95]">
                05–06. ઐતિહાસિક પૃષ્ઠભૂમિ અને તથ્યો
              </h2>
              <p className="text-sm text-[#F0E6CE] leading-relaxed">{page.background}</p>
              <ul className="space-y-1.5 text-sm text-[#DCE3F2] list-disc pl-5">
                {page.keyFacts.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </section>

            {/* 7 */}
            <section className="p-5 rounded-xl bg-[#0A1633] border border-[#D4AF37]/25 space-y-3">
              <h2 className="font-display text-base font-bold text-[#F8DF95]">
                07. કારણો અને અસરો
              </h2>
              <div>
                <p className="text-xs text-[#E8C55A] mb-1">મુખ્ય કારણો</p>
                <ul className="space-y-1 text-sm text-[#F0E6CE] list-disc pl-5">
                  {page.causesEffects.causes.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-2 border-t border-[#D4AF37]/15">
                <p className="text-xs text-[#E8C55A] mb-1">મુખ્ય અસરો</p>
                <ul className="space-y-1 text-sm text-[#DCE3F2] list-disc pl-5">
                  {page.causesEffects.effects.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 8 & 9 */}
            <section className="p-5 rounded-xl bg-[#0A1633] border border-[#D4AF37]/25 space-y-2.5">
              <h2 className="font-display text-base font-bold text-[#F8DF95]">
                08–09. સરકારી યોજનાઓ, નીતિઓ અને સ્ત્રોતો
              </h2>
              <ul className="space-y-1.5 text-sm text-[#F0E6CE] list-disc pl-5">
                {page.schemesPolicies.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
                {page.committeesReports.map((r, i) => (
                  <li key={`r-${i}`}>{r}</li>
                ))}
              </ul>
            </section>

            {/* 10 & 11 */}
            <section className="p-5 rounded-xl bg-[#0A1633] border border-[#D4AF37]/25 space-y-2.5">
              <h2 className="font-display text-base font-bold text-[#F8DF95]">
                10–11. પડકારો, ઉકેલો અને Current Affairs
              </h2>
              <ul className="space-y-1.5 text-sm text-[#DCE3F2] list-disc pl-5">
                {page.challengesSolutions.challenges.map((c, i) => (
                  <li key={i}>
                    <span className="text-[#E8C55A]">પડકાર:</span> {c}
                  </li>
                ))}
                {page.challengesSolutions.solutions.map((s, i) => (
                  <li key={`s-${i}`}>
                    <span className="text-[#F8DF95]">ઉકેલ:</span> {s}
                  </li>
                ))}
              </ul>
              <p className="pt-2 border-t border-[#D4AF37]/15 text-sm text-[#F5EEDB] leading-relaxed">
                <span className="text-[#E8C55A] font-semibold">વર્તમાન સંદર્ભ:</span>{' '}
                {page.currentAffairs}
              </p>
            </section>
          </div>

          {/* Comparison Table & Timeline */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            <section className="lg:col-span-3 p-5 rounded-xl bg-[#0A1633] border border-[#D4AF37]/25 overflow-x-auto">
              <h2 className="font-display text-base font-bold text-[#F8DF95] mb-3">
                તુલનાત્મક કોષ્ટક
              </h2>
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D4AF37]/35 text-[#F8DF95]">
                    {page.table.headers.map((h, i) => (
                      <th key={i} className="py-2 pr-4 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {page.table.rows.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-[#D4AF37]/12 text-[#ECE3CE]"
                    >
                      <td className="py-2.5 pr-4 font-medium text-[#F5EEDB]">
                        {row.col1}
                      </td>
                      <td className="py-2.5 pr-4">{row.col2}</td>
                      <td className="py-2.5">{row.col3}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="lg:col-span-2 p-5 rounded-xl bg-[#0A1633] border border-[#D4AF37]/25">
              <h2 className="font-display text-base font-bold text-[#F8DF95] mb-3">
                મહત્વપૂર્ણ કાળક્રમ
              </h2>
              <ol className="space-y-3">
                {page.timeline.map((t, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-1.5 w-2.5 h-2.5 rotate-45 bg-[#E8C55A] shrink-0" />
                    <div>
                      <div className="font-mono-num text-xs font-semibold text-[#F8DF95]">
                        {t.year}
                      </div>
                      <div className="text-sm text-[#E8DFCB]">{t.event}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* 12 & 13: Prelims vs Mains */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <section className="p-5 rounded-xl bg-[#0B1B3D] border border-[#E8C55A]/35 space-y-2.5">
              <h2 className="font-display text-base font-bold text-[#F8DF95]">
                12. Prelims માટે મહત્વપૂર્ણ મુદ્દાઓ
              </h2>
              <ul className="space-y-1.5 text-sm text-[#F5EEDB] list-disc pl-5">
                {page.prelimsPoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </section>

            <section className="p-5 rounded-xl bg-[#0B1B3D] border border-[#E8C55A]/35 space-y-2.5">
              <h2 className="font-display text-base font-bold text-[#F8DF95]">
                13. Mains માટે વિશ્લેષણ
              </h2>
              <ul className="space-y-1.5 text-sm text-[#F5EEDB] list-disc pl-5">
                {page.mainsAnalysis.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </section>
          </div>

          {/* 14: Visual Mind Map */}
          <section className="p-5 rounded-xl bg-[#08132B] border border-[#D4AF37]/30 space-y-3">
            <h2 className="font-display text-base font-bold text-[#F8DF95]">
              14. ફ્લોચાર્ટ અને માઇન્ડ મેપ
            </h2>
            <MindMapSvg page={page} />
          </section>

          {/* 15: Interactive Prelims MCQ + Mains Prompt + Conclusion */}
          <section className="p-5 sm:p-6 rounded-xl bg-[#0A1633] border border-[#D4AF37]/35 space-y-4">
            <h2 className="font-display text-base font-bold text-[#F8DF95]">
              15. UPSC પ્રશ્નો અને નિષ્કર્ષ
            </h2>
            <div className="space-y-3">
              <p className="text-sm sm:text-base font-medium text-[#F5EEDB]">
                Prelims MCQ: {mcq.question}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {mcq.options.map((opt, idx) => {
                  const chosen = selectedOption === idx;
                  const isCorrect = idx === mcq.answerIndex;
                  let style =
                    'bg-[#0D1E40] border-[#D4AF37]/25 text-[#ECE3CE] hover:border-[#E8C55A]';
                  if (selectedOption !== null) {
                    if (isCorrect) {
                      style = 'bg-emerald-950/70 border-emerald-400 text-emerald-100';
                    } else if (chosen) {
                      style = 'bg-rose-950/70 border-rose-400 text-rose-100';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedOption(idx)}
                      className={`text-left px-4 py-2.5 rounded-lg border text-sm transition-colors ${style}`}
                    >
                      <span className="font-mono-num font-semibold mr-2">
                        ({['A', 'B', 'C', 'D'][idx]})
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>
              {selectedOption !== null && (
                <p className="text-sm text-[#F8DF95] bg-[#12264E] rounded-lg px-4 py-2.5">
                  સમજૂતી: {mcq.explanation}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-[#D4AF37]/20 space-y-2 text-sm">
              <p className="text-[#E8C55A] font-semibold">Mains અભ્યાસ પ્રશ્ન</p>
              <p className="text-[#F5EEDB] leading-relaxed">{page.upscQuestion.mainsPrompt}</p>
              <p className="pt-2 text-[#CBD7EE] leading-relaxed">
                <span className="text-[#F8DF95] font-semibold">નિષ્કર્ષ:</span>{' '}
                {page.upscQuestion.conclusion}
              </p>
            </div>
          </section>

          {/* Optional AI Deeper Analysis (Gemini Interactions API) */}
          <section className="p-5 rounded-xl bg-[#08132B] border border-[#D4AF37]/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-[#F8DF95]">
                  વધારાનું AI ઊંડાણપૂર્વક વિશ્લેષણ
                </h2>
                <p className="text-xs text-[#AEBBD6]">
                  આ વિષય માટે Mains મોડેલ જવાબ, ગુજરાત જોડાણ અને યાદ રાખવાની ટ્રિક મેળવો.
                </p>
              </div>
              <button
                onClick={handleExpandAI}
                disabled={aiLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#14274E] hover:bg-[#1D3566] border border-[#D4AF37]/45 text-[#F8DF95] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                {aiLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Wand2 className="w-3.5 h-3.5" />
                )}
                <span>{aiData ? 'ફરી જનરેટ કરો' : 'વિશ્લેષણ મેળવો'}</span>
              </button>
            </div>

            {aiError && (
              <p className="text-sm text-rose-300 bg-rose-950/40 rounded-lg px-4 py-2.5">
                {aiError}
              </p>
            )}

            {aiData && (
              <div className="space-y-4 pt-2 border-t border-[#D4AF37]/20 text-sm text-[#F0E6CE]">
                <div>
                  <p className="text-xs font-semibold text-[#E8C55A] mb-1.5">
                    વધારાના Prelims તથ્યો
                  </p>
                  <ul className="space-y-1 list-disc pl-5">
                    {aiData.extraPrelimsFacts.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#E8C55A] mb-1">
                    Mains મોડેલ જવાબ
                  </p>
                  <p className="leading-relaxed whitespace-pre-line">
                    {aiData.mainsModelAnswer}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#E8C55A] mb-1">
                      ગુજરાત જોડાણ
                    </p>
                    <p className="leading-relaxed">{aiData.gujaratLink}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#E8C55A] mb-1">
                      વર્તમાન પ્રાસંગિકતા
                    </p>
                    <p className="leading-relaxed">{aiData.currentRelevance}</p>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#12264E] text-[#F8DF95]">
                  <span className="font-semibold">યાદ રાખવાની ટ્રિક:</span>{' '}
                  {aiData.memoryTrick}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
