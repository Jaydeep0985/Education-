import { useMemo, useState } from 'react';
import { Bookmark, Download, Loader2, Search, X } from 'lucide-react';
import { ALL_PAGES, ERA_MAP, ERAS } from '../data';
import { EraId, NotePage } from '../types/history';
import { downloadBatchZip } from '../utils/posterRenderer';

interface GalleryDrawerProps {
  open: boolean;
  bookmarks: number[];
  onClose: () => void;
  onOpenPage: (page: NotePage) => void;
  onToggleBookmark: (pageNumber: number) => void;
}

export default function GalleryDrawer({
  open,
  bookmarks,
  onClose,
  onOpenPage,
  onToggleBookmark,
}: GalleryDrawerProps) {
  const [filterEra, setFilterEra] = useState<EraId | 'all' | 'saved'>('all');
  const [query, setQuery] = useState('');
  const [zipStatus, setZipStatus] = useState<{ cur: number; total: number } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_PAGES.filter((p) => {
      if (filterEra === 'saved' && !bookmarks.includes(p.pageNumber)) return false;
      if (filterEra !== 'all' && filterEra !== 'saved' && p.era !== filterEra) return false;
      if (!q) return true;
      return (
        p.titleGu.toLowerCase().includes(q) ||
        p.titleEn.toLowerCase().includes(q) ||
        p.period.toLowerCase().includes(q) ||
        String(p.pageNumber) === q
      );
    });
  }, [filterEra, query, bookmarks]);

  if (!open) return null;

  const handleBatchDownload = async () => {
    if (filtered.length === 0 || zipStatus) return;
    const label =
      filterEra === 'all'
        ? 'UPSC-History-100-Notes'
        : `UPSC-History-${filterEra}-Notes`;
    setZipStatus({ cur: 0, total: filtered.length });
    try {
      await downloadBatchZip(filtered, label, (cur, total) =>
        setZipStatus({ cur, total })
      );
    } finally {
      setZipStatus(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col bg-[#050B18]/97"
      role="dialog"
      aria-modal="true"
      aria-label="100 Visual Notes Gallery"
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 sm:px-8 py-4 border-b border-[#D4AF37]/30 bg-[#08132B] shrink-0">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold gold-heading">
            100 વિઝ્યુઅલ નોટ્સ ગેલેરી
          </h2>
          <p className="text-xs text-[#B8C6E0]">
            દરેક પેજ અલગ હાઇ-રિઝોલ્યુશન PNG પોસ્ટર તરીકે વાંચો અને ડાઉનલોડ કરો ({filtered.length} પેજ)
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleBatchDownload}
            disabled={!!zipStatus || filtered.length === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#E8C55A] text-[#050B18] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {zipStatus ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>
                  ZIP {zipStatus.cur}/{zipStatus.total}
                </span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>બેચ ZIP ({filtered.length})</span>
              </>
            )}
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#C7D3EB] hover:bg-[#14274E] hover:text-white transition-colors"
            aria-label="ગેલેરી બંધ કરો"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 py-3.5 bg-[#060E20] border-b border-[#D4AF37]/15 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto royal-scrollbar pb-0.5">
          <button
            onClick={() => setFilterEra('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              filterEra === 'all'
                ? 'bg-[#D4AF37] text-[#050B18]'
                : 'text-[#C7D3EB] hover:bg-[#14274E]'
            }`}
          >
            બધા (100)
          </button>
          {ERAS.map((e) => (
            <button
              key={e.id}
              onClick={() => setFilterEra(e.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                filterEra === e.id
                  ? 'bg-[#D4AF37] text-[#050B18]'
                  : 'text-[#C7D3EB] hover:bg-[#14274E]'
              }`}
            >
              {e.guTitle}
            </button>
          ))}
          <button
            onClick={() => setFilterEra('saved')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              filterEra === 'saved'
                ? 'bg-[#D4AF37] text-[#050B18]'
                : 'text-[#C7D3EB] hover:bg-[#14274E]'
            }`}
          >
            સાચવેલા ({bookmarks.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="વિષય અથવા પેજ નંબર શોધો..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0A1633] border border-[#D4AF37]/30 text-sm text-[#F5EEDB] placeholder:text-[#8E9EBF] focus:outline-none focus:border-[#E8C55A]"
          />
        </div>
      </div>

      {/* 100-Page Royal Poster Grid */}
      <div className="flex-1 overflow-y-auto royal-scrollbar p-5 sm:p-8">
        {filtered.length === 0 ? (
          <div className="py-24 text-center text-[#AEBBD6] text-sm">
            કોઈ વિષય મળ્યો નથી. અન્ય ફિલ્ટર અથવા શબ્દ અજમાવો.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 max-w-[1440px] mx-auto">
            {filtered.map((p) => {
              const era = ERA_MAP[p.era];
              const saved = bookmarks.includes(p.pageNumber);
              const padded = String(p.pageNumber).padStart(2, '0');
              return (
                <article
                  key={p.pageNumber}
                  onClick={() => onOpenPage(p)}
                  className="group cursor-pointer rounded-xl overflow-hidden bg-[#0A1633] border border-[#D4AF37]/30 hover:border-[#F8DF95] transition-colors flex flex-col"
                >
                  <div className="relative h-28 overflow-hidden bg-[#060E20]">
                    <img
                      src={era.imagePath}
                      alt={era.guTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-right group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A1633] via-[#0A1633]/40 to-transparent" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBookmark(p.pageNumber);
                      }}
                      className="absolute top-2.5 right-2.5 p-1.5 rounded-md bg-[#050B18]/80 text-[#E8C55A] hover:text-[#FFF3C4]"
                      aria-label="બુકમાર્ક"
                    >
                      <Bookmark
                        className="w-3.5 h-3.5"
                        fill={saved ? 'currentColor' : 'none'}
                      />
                    </button>
                    <span className="absolute bottom-2 left-3 font-mono-num text-xs font-semibold text-[#F8DF95]">
                      પેજ {padded} · {era.guTitle}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col gap-1.5">
                    <h3 className="font-display text-base font-bold text-[#F5EEDB] group-hover:text-[#F8DF95] transition-colors line-clamp-2">
                      {p.titleGu}
                    </h3>
                    <p className="text-xs text-[#9BAAC9] line-clamp-1">{p.titleEn}</p>
                    <p className="text-xs text-[#D5CEBC] line-clamp-2 mt-auto pt-2">
                      {p.intro}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
