import { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Grid2X2,
  Pause,
  Play,
} from 'lucide-react';
import RoyalMuseumStage, { CameraPreset } from './components/RoyalMuseumStage';
import GalleryDrawer from './components/GalleryDrawer';
import NoteReaderOverlay from './components/NoteReaderOverlay';
import { ERA_MAP, ERAS, getPageByNumber } from './data';
import { EraId, NotePage } from './types/history';

const BOOKMARK_KEY = 'upsc_history_gu_bookmarks_v1';

export default function App() {
  const [activeEra, setActiveEra] = useState<EraId>('ancient');
  const [activePageNumber, setActivePageNumber] = useState<number>(1);
  const [readerOpen, setReaderOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');
  const [autoRotate, setAutoRotate] = useState(true);
  const [bookmarks, setBookmarks] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARK_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage errors
    }
  }, [bookmarks]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (readerOpen) setReaderOpen(false);
        else if (galleryOpen) setGalleryOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [readerOpen, galleryOpen]);

  const activePage: NotePage = getPageByNumber(activePageNumber);
  const activeEraMeta = ERA_MAP[activeEra];

  const handleSelectEra = (era: EraId) => {
    setActiveEra(era);
    const firstPageMap: Record<EraId, number> = {
      ancient: 1,
      medieval: 26,
      modern: 46,
      art: 76,
      world: 89,
    };
    setActivePageNumber(firstPageMap[era]);
  };

  const handleSelectPageFrom3D = (pageNumber: number) => {
    const page = getPageByNumber(pageNumber);
    setActivePageNumber(page.pageNumber);
    setActiveEra(page.era);
    setReaderOpen(true);
  };

  const handleOpenPage = (page: NotePage) => {
    setActivePageNumber(page.pageNumber);
    setActiveEra(page.era);
    setGalleryOpen(false);
    setReaderOpen(true);
  };

  const handleNavigateReader = (n: number) => {
    const page = getPageByNumber(n);
    setActivePageNumber(page.pageNumber);
    setActiveEra(page.era);
  };

  const handleToggleBookmark = (pageNumber: number) => {
    setBookmarks((prev) =>
      prev.includes(pageNumber)
        ? prev.filter((id) => id !== pageNumber)
        : [...prev, pageNumber]
    );
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050B18] text-[#F5EEDB]">
      {/* Full-Viewport 3D Royal Museum Stage */}
      <RoyalMuseumStage
        activeEra={activeEra}
        activePageNumber={activePageNumber}
        cameraPreset={cameraPreset}
        autoRotate={autoRotate}
        onSelectPage={handleSelectPageFrom3D}
      />

      {/* Minimal 3-Zone Top Bar Contract (No backdrop-filter over WebGL) */}
      <header className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between gap-8 px-6 py-4 bg-[#050B18]/88 border-b border-[#D4AF37]/25">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setReaderOpen(false);
            setGalleryOpen(false);
          }}
          className="font-display text-lg font-bold tracking-tight gold-heading whitespace-nowrap shrink-0"
        >
          UPSC ઇતિહાસ
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#CBD7EE]">
          <button
            onClick={() => handleSelectEra('ancient')}
            className="hover:text-[#F8DF95] transition-colors whitespace-nowrap shrink-0"
          >
            પ્રાચીન
          </button>
          <button
            onClick={() => handleSelectEra('medieval')}
            className="hover:text-[#F8DF95] transition-colors whitespace-nowrap shrink-0"
          >
            મધ્યકાલીન
          </button>
          <button
            onClick={() => handleSelectEra('modern')}
            className="hover:text-[#F8DF95] transition-colors whitespace-nowrap shrink-0"
          >
            આધુનિક
          </button>
          <button
            onClick={() => handleSelectEra('art')}
            className="hover:text-[#F8DF95] transition-colors whitespace-nowrap shrink-0"
          >
            કલા-સંસ્કૃતિ
          </button>
          <button
            onClick={() => handleSelectEra('world')}
            className="hover:text-[#F8DF95] transition-colors whitespace-nowrap shrink-0"
          >
            વિશ્વ
          </button>
        </nav>

        <button
          onClick={() => setGalleryOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#E8C55A] text-[#050B18] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Grid2X2 className="w-3.5 h-3.5" />
          <span>100 નોટ્સ</span>
        </button>
      </header>

      {/* Quiet Top-Left Active Monument Caption (Single minimal overlay, zero occlusion) */}
      <div className="fixed top-[78px] left-6 z-10 pointer-events-none max-w-xs sm:max-w-sm">
        <div className="text-xs text-[#E8C55A] font-medium">
          {activeEraMeta.guTitle} · {activeEraMeta.pageRange}
        </div>
        <div className="font-display text-lg sm:text-xl font-bold gold-heading mt-0.5">
          {activeEraMeta.monumentName}
        </div>
        <div className="text-xs text-[#C7D3EB] mt-0.5">
          પેજ {String(activePage.pageNumber).padStart(2, '0')} · {activePage.titleGu}
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center transition-transform duration-300 ${
          dockCollapsed ? 'translate-y-[calc(100%-30px)]' : 'translate-y-0'
        }`}
        style={{ maxWidth: 'min(940px, 94vw)' }}
      >
        <button
          onClick={() => setDockCollapsed((c) => !c)}
          className="flex items-center gap-1.5 px-3.5 py-1 rounded-t-lg bg-[#08132B]/95 border border-b-0 border-[#D4AF37]/35 text-[11px] font-medium text-[#E8C55A] hover:text-[#FFF3C4] transition-colors whitespace-nowrap shrink-0"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>કંટ્રોલ્સ બતાવો</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>કંટ્રોલ્સ છુપાવો</span>
            </>
          )}
        </button>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-4 py-2.5 rounded-xl bg-[#08132B]/95 royal-border shadow-2xl">
          {/* Era Selector */}
          <div className="flex items-center gap-1">
            {ERAS.map((e) => (
              <button
                key={e.id}
                onClick={() => handleSelectEra(e.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  activeEra === e.id
                    ? 'bg-[#D4AF37] text-[#050B18]'
                    : 'text-[#CBD7EE] hover:bg-[#14274E]'
                }`}
              >
                {e.guTitle.split(' ')[0]}
              </button>
            ))}
          </div>

          <span className="hidden sm:inline-block w-px h-5 bg-[#D4AF37]/25" />

          {/* Camera Views */}
          <div className="flex items-center gap-1">
            {(['hero', 'closeup', 'gallery'] as CameraPreset[]).map((preset) => (
              <button
                key={preset}
                onClick={() => setCameraPreset(preset)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  cameraPreset === preset
                    ? 'bg-[#1D3566] text-[#F8DF95] border border-[#D4AF37]/45'
                    : 'text-[#AEBBD6] hover:bg-[#14274E]'
                }`}
              >
                {preset === 'hero' ? 'મુખ્ય' : preset === 'closeup' ? 'નજીકથી' : 'સંપૂર્ણ'}
              </button>
            ))}
          </div>

          <span className="hidden sm:inline-block w-px h-5 bg-[#D4AF37]/25" />

          {/* Rotate Toggle */}
          <button
            onClick={() => setAutoRotate((r) => !r)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-[#E8C55A] hover:bg-[#14274E] transition-colors whitespace-nowrap shrink-0"
            aria-label={autoRotate ? 'રોટેશન થોભાવો' : 'રોટેશન શરૂ કરો'}
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>

          {/* Open Current Poster Reader */}
          <button
            onClick={() => setReaderOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#D4AF37] hover:bg-[#E8C55A] text-[#050B18] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>નોંધ વાંચો</span>
          </button>
        </div>
      </div>

      {/* 100-Page Gallery Drawer */}
      <GalleryDrawer
        open={galleryOpen}
        bookmarks={bookmarks}
        onClose={() => setGalleryOpen(false)}
        onOpenPage={handleOpenPage}
        onToggleBookmark={handleToggleBookmark}
      />

      {/* Full-Screen High-Res Poster Reader & PNG Exporter */}
      {readerOpen && (
        <NoteReaderOverlay
          page={activePage}
          isBookmarked={bookmarks.includes(activePage.pageNumber)}
          onToggleBookmark={handleToggleBookmark}
          onNavigatePage={handleNavigateReader}
          onClose={() => setReaderOpen(false)}
        />
      )}
    </div>
  );
}
