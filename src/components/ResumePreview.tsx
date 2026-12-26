import { useEffect, useLayoutEffect, useRef, useState, DragEvent, ReactNode } from 'react';
import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import {
  DensityMode,
  FontMode,
  MarginMode,
  ResumeData,
  SectionConfig,
  SectionKey,
} from '../types/resume';
import { ListSectionKey } from '../utils/entryTransfer';

export type { ListSectionKey };

const LIST_SECTION_KEYS: SectionKey[] = ['experience', 'projects', 'education', 'skills', 'awards'];

function isListSectionKey(key: SectionKey): key is ListSectionKey {
  return LIST_SECTION_KEYS.includes(key);
}

interface ResumePreviewProps {
  data: ResumeData;
  onJumpToSection: (section: SectionKey) => void;
  onJumpToBasic: () => void;
  onReorderSection: (
    fromKey: SectionKey,
    toKey: SectionKey,
    position: 'before' | 'after'
  ) => void;
  onMoveSectionStep: (key: SectionKey, direction: -1 | 1, allowedKeys?: SectionKey[]) => void;
  onMoveEntry: (
    fromSection: ListSectionKey,
    fromId: string,
    toSection: ListSectionKey,
    toId: string | null,
    position: 'before' | 'after'
  ) => void;
  onMoveEntryStep: (sectionKey: ListSectionKey, id: string, direction: -1 | 1) => void;
  onMeasureHeight?: (heightPx: number, pageHeightPx: number, fitScale?: number) => void;
  previewZoom?: number;
  onChangeSidebarWidth?: (widthMm: number | undefined) => void;
}

const MM_TO_PX = 96 / 25.4;
const A4_HEIGHT_PX = 297 * MM_TO_PX;

const MARGIN_Y_MM: Record<MarginMode, number> = {
  narrow: 11,
  normal: 14,
  wide: 18,
};

const MARGIN_CLASSES: Record<MarginMode, string> = {
  narrow: 'px-[12mm] py-[11mm]',
  normal: 'px-[16mm] py-[14mm]',
  wide: 'px-[20mm] py-[18mm]',
};

const FONT_CLASSES: Record<FontMode, string> = {
  sans: 'font-sans',
  serif: 'font-serif',
  kai: 'font-kai',
  xiaowei: 'font-xiaowei',
  mono: 'font-mono',
  editorial: 'font-editorial',
};

const BANNER_BODY_Y_MM: Record<MarginMode, { top: number; bottom: number }> = {
  narrow: { top: 8, bottom: 10 },
  normal: { top: 9, bottom: 12 },
  wide: { top: 10, bottom: 14 },
};

function computeBestFitScale(
  el: HTMLElement,
  availableHeightPx: number
): { scale: number; visualHeightPx: number } {
  if (availableHeightPx <= 0) return { scale: 1, visualHeightPx: el.scrollHeight };

  const prevWidth = el.style.width;
  const prevTransform = el.style.transform;
  const prevOrigin = el.style.transformOrigin;
  const prevFlex = el.style.flex;

  el.style.flex = '0 0 auto';
  el.style.width = '100%';
  el.style.transform = 'none';
  el.style.transformOrigin = 'top left';

  const naturalH = el.scrollHeight;
  if (naturalH <= availableHeightPx - 1) {
    el.style.flex = prevFlex;
    el.style.width = prevWidth;
    el.style.transform = prevTransform;
    el.style.transformOrigin = prevOrigin;
    return { scale: 1, visualHeightPx: naturalH };
  }

  let lo = 0.68;
  let hi = 1.0;
  let bestVisualH = naturalH;
  for (let i = 0; i < 8; i++) {
    const mid = (lo + hi) / 2;
    el.style.width = `${(100 / mid).toFixed(3)}%`;
    el.style.transform = `scale(${mid})`;
    const scaledH = el.scrollHeight * mid;
    if (scaledH <= availableHeightPx - 1) {
      lo = mid;
      bestVisualH = scaledH;
    } else {
      hi = mid;
    }
  }

  const best = Math.max(0.68, Math.min(1, Math.floor(lo * 1000) / 1000));
  el.style.width = `${(100 / best).toFixed(3)}%`;
  el.style.transform = `scale(${best})`;
  bestVisualH = el.scrollHeight * best;

  el.style.flex = prevFlex;
  el.style.width = prevWidth;
  el.style.transform = prevTransform;
  el.style.transformOrigin = prevOrigin;

  return { scale: best, visualHeightPx: bestVisualH };
}

const FULL_BLEED_PADDING: Record<
  MarginMode,
  {
    bannerHeader: string;
    bannerBody: string;
    splitMain: string;
    splitRail: string;
  }
> = {
  narrow: {
    bannerHeader: 'px-[12mm] py-[10mm]',
    bannerBody: 'px-[12mm] pt-[8mm] pb-[11mm]',
    splitMain: 'pl-[12mm] pr-[7mm] py-[11mm]',
    splitRail: 'px-[6mm] py-[11mm]',
  },
  normal: {
    bannerHeader: 'px-[16mm] py-[11mm]',
    bannerBody: 'px-[16mm] pt-[9mm] pb-[12mm]',
    splitMain: 'pl-[15mm] pr-[8mm] py-[14mm]',
    splitRail: 'px-[6.5mm] py-[14mm]',
  },
  wide: {
    bannerHeader: 'px-[20mm] py-[13mm]',
    bannerBody: 'px-[20mm] pt-[10mm] pb-[14mm]',
    splitMain: 'pl-[18mm] pr-[9mm] py-[18mm]',
    splitRail: 'px-[7mm] py-[18mm]',
  },
};

type SectionLayout = 'classic' | 'sidebar-main' | 'sidebar-side' | 'compact' | 'timeline';

const DENSITY_TOKENS: Record<
  DensityMode,
  { sectionGap: string; entryGap: string; bodyText: string; leading: string; bulletGap: string }
> = {
  compact: {
    sectionGap: 'space-y-3.5',
    entryGap: 'space-y-2.5',
    bodyText: 'text-[11.5px]',
    leading: 'leading-[1.52]',
    bulletGap: 'space-y-0.5',
  },
  normal: {
    sectionGap: 'space-y-5',
    entryGap: 'space-y-3.5',
    bodyText: 'text-[12.5px]',
    leading: 'leading-[1.6]',
    bulletGap: 'space-y-1',
  },
  relaxed: {
    sectionGap: 'space-y-6',
    entryGap: 'space-y-4',
    bodyText: 'text-[13px]',
    leading: 'leading-[1.7]',
    bulletGap: 'space-y-1.5',
  },
};

const SIDEBAR_LEFT_KEYS: SectionKey[] = ['education', 'skills', 'awards'];
const SIDEBAR_MAIN_KEYS: SectionKey[] = ['summary', 'experience', 'projects'];

function hasSectionContent(section: SectionConfig, data: ResumeData): boolean {
  switch (section.key) {
    case 'summary':
      return Boolean(data.summary.trim());
    case 'experience':
      return data.experience.length > 0;
    case 'projects':
      return data.projects.length > 0;
    case 'education':
      return data.education.length > 0;
    case 'skills':
      return data.skills.some((s) => s.category.trim() || s.items.trim());
    case 'awards':
      return data.awards.some((a) => a.title.trim());
  }
}

function shouldShowDot(prevText: string, nextText: string): boolean {
  if (!nextText) return false;
  if (prevText.endsWith('\n')) return false;
  if (nextText.startsWith('\n')) return false;
  return true;
}

export function ResumePreview({
  data,
  onJumpToSection,
  onJumpToBasic,
  onReorderSection,
  onMoveSectionStep,
  onMoveEntry,
  onMoveEntryStep,
  onMeasureHeight,
  previewZoom = 1,
  onChangeSidebarWidth,
}: ResumePreviewProps) {
  const paperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const sideContentRef = useRef<HTMLDivElement>(null);
  const bannerHeaderRef = useRef<HTMLElement>(null);
  const { basic, style, sections } = data;
  const density = DENSITY_TOKENS[style.density];
  const marginClass = MARGIN_CLASSES[style.margin];
  const bleedPad = FULL_BLEED_PADDING[style.margin];
  const isSplitFrame = style.template === 'split' || style.template === 'split-timeline';
  const isFullBleed = style.template === 'banner' || isSplitFrame;
  const fitOnePage = Boolean(style.fitOnePage);
  const isCentered = style.verticalAlign === 'center';
  const defaultSideWidthMm = style.template === 'sidebar' ? 58 : 62;
  const sidebarWidthMm = Math.min(86, Math.max(46, style.sidebarWidthMm ?? defaultSideWidthMm));
  const [resizingDivider, setResizingDivider] = useState(false);
  const fontClass = FONT_CLASSES[style.font] ?? 'font-sans';
  const accent = style.accentColor;

  const [fitState, setFitState] = useState<{
    scale: number;
    visualHeightPx: number | null;
    sideScale: number;
    sideVisualHeightPx: number | null;
  }>({
    scale: 1,
    visualHeightPx: null,
    sideScale: 1,
    sideVisualHeightPx: null,
  });

  // Section-level drag state
  const [dragKey, setDragKey] = useState<SectionKey | null>(null);
  const [dragGroup, setDragGroup] = useState<'all' | 'left' | 'main' | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    key: SectionKey;
    position: 'before' | 'after';
  } | null>(null);

  // Entry-level drag state (items inside a section)
  const [dragEntry, setDragEntry] = useState<{
    sectionKey: ListSectionKey;
    id: string;
  } | null>(null);
  const [dropEntryTarget, setDropEntryTarget] = useState<{
    sectionKey: ListSectionKey;
    id: string;
    position: 'before' | 'after';
  } | null>(null);
  const [dropEntrySection, setDropEntrySection] = useState<ListSectionKey | null>(null);

  const didDragRef = useRef(false);

  const visibleSections = sections.filter((s) => s.visible);
  const activeClassicSections = visibleSections.filter((s) => hasSectionContent(s, data));
  const activeLeftSections = visibleSections.filter(
    (s) => SIDEBAR_LEFT_KEYS.includes(s.key) && hasSectionContent(s, data)
  );
  const activeMainSections = visibleSections.filter(
    (s) => SIDEBAR_MAIN_KEYS.includes(s.key) && hasSectionContent(s, data)
  );

  const contactItems = [
    basic.phone,
    basic.email,
    basic.city,
    basic.yearsOfExp,
    basic.ageOrStatus,
    basic.website,
  ]
    .map((v) => v.trim())
    .filter(Boolean);

  useLayoutEffect(() => {
    if (!fitOnePage) {
      setFitState((prev) =>
        prev.scale === 1 &&
        prev.visualHeightPx === null &&
        prev.sideScale === 1 &&
        prev.sideVisualHeightPx === null
          ? prev
          : { scale: 1, visualHeightPx: null, sideScale: 1, sideVisualHeightPx: null }
      );
      return;
    }

    const recalcFit = () => {
      const mainEl = contentRef.current;
      if (!mainEl) return;

      const padY = MARGIN_Y_MM[style.margin] * MM_TO_PX;
      let availableMainH = A4_HEIGHT_PX - padY * 2;
      if (style.template === 'banner') {
        const headerH = bannerHeaderRef.current?.offsetHeight ?? 0;
        const bodyY = BANNER_BODY_Y_MM[style.margin];
        availableMainH = A4_HEIGHT_PX - headerH - (bodyY.top + bodyY.bottom) * MM_TO_PX;
      }

      const mainRes = computeBestFitScale(mainEl, availableMainH);

      let sideScale = 1;
      let sideVisualHeightPx: number | null = null;
      if (isSplitFrame && sideContentRef.current) {
        const sideRes = computeBestFitScale(sideContentRef.current, A4_HEIGHT_PX - padY * 2);
        sideScale = sideRes.scale;
        sideVisualHeightPx = sideRes.scale < 1 ? sideRes.visualHeightPx : null;
      }

      setFitState((prev) => {
        const nextMainVis = mainRes.scale < 1 ? mainRes.visualHeightPx : null;
        if (
          Math.abs(prev.scale - mainRes.scale) < 0.002 &&
          prev.visualHeightPx === nextMainVis &&
          Math.abs(prev.sideScale - sideScale) < 0.002 &&
          prev.sideVisualHeightPx === sideVisualHeightPx
        ) {
          return prev;
        }
        return {
          scale: mainRes.scale,
          visualHeightPx: nextMainVis,
          sideScale,
          sideVisualHeightPx,
        };
      });
    };

    recalcFit();
    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) recalcFit();
      });
    }
    return () => {
      cancelled = true;
    };
  }, [data, fitOnePage, style.margin, style.template]);

  useEffect(() => {
    const el = paperRef.current;
    if (!el || !onMeasureHeight) return;

    const measure = () => {
      if (fitOnePage) {
        const reportedScale = isSplitFrame
          ? Math.min(fitState.scale, fitState.sideScale)
          : fitState.scale;
        onMeasureHeight(A4_HEIGHT_PX, A4_HEIGHT_PX, reportedScale);
        return;
      }
      onMeasureHeight(el.scrollHeight, A4_HEIGHT_PX, 1);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [data, fitOnePage, fitState.scale, fitState.sideScale, onMeasureHeight, style.template]);

  const showPhoto = style.showPhoto && Boolean(basic.photoDataUrl);

  const clearAllDrag = () => {
    setDragKey(null);
    setDragGroup(null);
    setDropTarget(null);
    setDragEntry(null);
    setDropEntryTarget(null);
    setDropEntrySection(null);
  };

  // --- Section Drag Handlers ---
  const handleSectionDragStart = (
    e: DragEvent<HTMLElement>,
    key: SectionKey,
    group: 'all' | 'left' | 'main'
  ) => {
    didDragRef.current = true;
    setDragEntry(null);
    setDropEntryTarget(null);
    setDropEntrySection(null);
    setDragKey(key);
    setDragGroup(group);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `section:${key}`);
  };

  const handleSectionDragOver = (
    e: DragEvent<HTMLElement>,
    targetKey: SectionKey,
    group: 'all' | 'left' | 'main'
  ) => {
    // Allow dropping a dragged entry onto ANY other list section (cross-section move!)
    if (dragEntry) {
      if (isListSectionKey(targetKey) && targetKey !== dragEntry.sectionKey) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (dropEntrySection !== targetKey) {
          setDropEntrySection(targetKey);
        }
      }
      return;
    }

    if (!dragKey || dragGroup !== group || dragKey === targetKey) {
      if (dropTarget?.key === targetKey) setDropTarget(null);
      return;
    }
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const rect = e.currentTarget.getBoundingClientRect();
    const position: 'before' | 'after' = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
    if (dropTarget?.key !== targetKey || dropTarget?.position !== position) {
      setDropTarget({ key: targetKey, position });
    }
  };

  const handleSectionDrop = (
    e: DragEvent<HTMLElement>,
    targetKey: SectionKey,
    group: 'all' | 'left' | 'main'
  ) => {
    // Handle dropping an entry directly onto a section area (append to end)
    if (dragEntry) {
      if (isListSectionKey(targetKey) && targetKey !== dragEntry.sectionKey) {
        e.preventDefault();
        e.stopPropagation();
        onMoveEntry(dragEntry.sectionKey, dragEntry.id, targetKey, null, 'after');
      }
      clearAllDrag();
      return;
    }

    e.preventDefault();
    if (!dragKey || dragGroup !== group || dragKey === targetKey) {
      clearAllDrag();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const position: 'before' | 'after' = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
    onReorderSection(dragKey, targetKey, position);
    clearAllDrag();
  };

  // --- Entry Drag Handlers (supports BOTH within-section AND cross-section) ---
  const handleEntryDragStart = (
    e: DragEvent<HTMLElement>,
    sectionKey: ListSectionKey,
    id: string
  ) => {
    e.stopPropagation();
    didDragRef.current = true;
    setDragKey(null);
    setDragGroup(null);
    setDropTarget(null);
    setDropEntrySection(null);
    setDragEntry({ sectionKey, id });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `entry:${sectionKey}:${id}`);
  };

  const handleEntryDragOver = (
    e: DragEvent<HTMLElement>,
    targetSection: ListSectionKey,
    targetId: string
  ) => {
    if (!dragEntry) return;
    if (dragEntry.sectionKey === targetSection && dragEntry.id === targetId) return;

    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    if (dropEntrySection !== (targetSection !== dragEntry.sectionKey ? targetSection : null)) {
      setDropEntrySection(targetSection !== dragEntry.sectionKey ? targetSection : null);
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const position: 'before' | 'after' = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
    if (
      dropEntryTarget?.sectionKey !== targetSection ||
      dropEntryTarget?.id !== targetId ||
      dropEntryTarget?.position !== position
    ) {
      setDropEntryTarget({ sectionKey: targetSection, id: targetId, position });
    }
  };

  const handleEntryDrop = (
    e: DragEvent<HTMLElement>,
    targetSection: ListSectionKey,
    targetId: string
  ) => {
    if (!dragEntry) return;
    e.preventDefault();
    e.stopPropagation();
    if (dragEntry.sectionKey === targetSection && dragEntry.id === targetId) {
      clearAllDrag();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const position: 'before' | 'after' = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
    onMoveEntry(dragEntry.sectionKey, dragEntry.id, targetSection, targetId, position);
    clearAllDrag();
  };

  const handleDragEnd = () => {
    clearAllDrag();
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 80);
  };

  const handleSectionTitleClick = (key: SectionKey) => {
    if (didDragRef.current) return;
    onJumpToSection(key);
  };

  // Wrapper for individual draggable entry inside a section
  const renderDraggableEntry = (
    sectionKey: ListSectionKey,
    id: string,
    index: number,
    total: number,
    children: ReactNode,
    options?: { handleOffsetClass?: string }
  ) => {
    const isDragging = dragEntry?.sectionKey === sectionKey && dragEntry.id === id;
    const isDropBefore =
      dropEntryTarget?.sectionKey === sectionKey &&
      dropEntryTarget.id === id &&
      dropEntryTarget.position === 'before';
    const isDropAfter =
      dropEntryTarget?.sectionKey === sectionKey &&
      dropEntryTarget.id === id &&
      dropEntryTarget.position === 'after';
    const canReorderWithin = total > 1;

    return (
      <div
        key={id}
        draggable
        onDragStart={(e) => handleEntryDragStart(e, sectionKey, id)}
        onDragOver={(e) => handleEntryDragOver(e, sectionKey, id)}
        onDrop={(e) => handleEntryDrop(e, sectionKey, id)}
        onDragEnd={handleDragEnd}
        className={`resume-entry group/entry relative cursor-grab rounded-[2px] outline-1 outline-dashed outline-offset-3 outline-transparent transition-opacity active:cursor-grabbing hover:outline-zinc-300/90 ${
          isDragging ? 'opacity-35' : ''
        }`}
      >
        {isDropBefore && (
          <div
            aria-hidden="true"
            className="no-print pointer-events-none absolute -top-1.5 inset-x-0 z-30 flex items-center"
          >
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: accent }}
            />
            <span className="h-[2px] flex-1" style={{ backgroundColor: accent }} />
          </div>
        )}
        {isDropAfter && (
          <div
            aria-hidden="true"
            className="no-print pointer-events-none absolute -bottom-1.5 inset-x-0 z-30 flex items-center"
          >
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: accent }}
            />
            <span className="h-[2px] flex-1" style={{ backgroundColor: accent }} />
          </div>
        )}

        <div
          className={`no-print pointer-events-none absolute ${options?.handleOffsetClass ?? '-left-5'} top-0.5 z-20 flex flex-col items-center gap-0 rounded bg-white/95 p-0.5 text-zinc-400 opacity-0 shadow-xs ring-1 ring-zinc-200 transition-opacity group-hover/entry:pointer-events-auto group-hover/entry:opacity-100`}
          onClick={(e) => e.stopPropagation()}
        >
          {canReorderWithin && (
            <button
              type="button"
              disabled={index === 0}
              aria-label="上移此条"
              title="上移此条"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onMoveEntryStep(sectionKey, id, -1);
              }}
              className="rounded p-0.5 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30"
            >
              <ChevronUp className="h-2.5 w-2.5" />
            </button>
          )}
          <span
            title="按住拖动排序，或跨板块移入其他模块"
            className="cursor-grab py-0.5 active:cursor-grabbing"
          >
            <GripVertical className="h-2.5 w-2.5" />
          </span>
          {canReorderWithin && (
            <button
              type="button"
              disabled={index === total - 1}
              aria-label="下移此条"
              title="下移此条"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onMoveEntryStep(sectionKey, id, 1);
              }}
              className="rounded p-0.5 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30"
            >
              <ChevronDown className="h-2.5 w-2.5" />
            </button>
          )}
        </div>

        {children}
      </div>
    );
  };

  // Renders inner content of a section with per-entry drag support
  const renderSectionBody = (section: SectionConfig, layout: SectionLayout) => {
    const isCompact = layout === 'compact';
    const isSide = layout === 'sidebar-side';
    const isTimeline = layout === 'timeline';
    const entryOpts = isTimeline ? { handleOffsetClass: '-left-10' } : undefined;
    const renderTimelineNode = () =>
      isTimeline ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-[20.5px] top-[5.5px] h-2 w-2 rounded-full border-2 bg-white"
          style={{ borderColor: accent }}
        />
      ) : null;

    if (section.key === 'summary') {
      if (!data.summary.trim()) return null;
      return (
        <p
          className={`${density.bodyText} ${density.leading} text-zinc-700 whitespace-pre-wrap break-words`}
        >
          {data.summary}
        </p>
      );
    }

    if (section.key === 'experience') {
      if (data.experience.length === 0) return null;
      return (
        <div className={density.entryGap}>
          {data.experience.map((item, idx) => {
            const period = [item.startDate, item.endDate].filter(Boolean).join(' – ');
            const validBullets = item.bullets.filter((b) => b.trim().length > 0);
            const companyText = item.company || '公司名称';
            return renderDraggableEntry(
              'experience',
              item.id,
              idx,
              data.experience.length,
              <>
                {renderTimelineNode()}
                <div className="flex items-baseline justify-between gap-2">
                  <div className="min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
                    <span
                      className={`${isCompact ? 'text-[12.5px]' : layout === 'sidebar-main' ? 'text-[13px]' : 'text-[13.5px]'} font-semibold text-zinc-900`}
                    >
                      {companyText}
                    </span>
                    {item.role && (
                      <>
                        {shouldShowDot(companyText, item.role) && (
                          <span aria-hidden="true" className="mx-1 text-zinc-400">
                            ·
                          </span>
                        )}
                        <span className={`${density.bodyText} text-zinc-600`}>
                          {item.role}
                        </span>
                      </>
                    )}
                    {item.location && (
                      <>
                        {shouldShowDot(item.role || companyText, item.location) && (
                          <span aria-hidden="true" className="mx-1 text-zinc-400">
                            ·
                          </span>
                        )}
                        <span className={`${density.bodyText} text-zinc-600`}>
                          {item.location}
                        </span>
                      </>
                    )}
                  </div>
                  {period && (
                    <span className="shrink-0 text-[11px] text-zinc-500 tabular-nums whitespace-nowrap">
                      {period}
                    </span>
                  )}
                </div>
                {validBullets.length > 0 && (
                  <ul
                    className={`mt-1.5 list-disc pl-4 ${density.bulletGap} ${density.bodyText} ${density.leading} text-zinc-700 marker:text-zinc-400`}
                  >
                    {validBullets.map((b, i) => (
                      <li key={i} className="whitespace-pre-wrap break-words">
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </>,
              entryOpts
            );
          })}
        </div>
      );
    }

    if (section.key === 'projects') {
      if (data.projects.length === 0) return null;
      return (
        <div className={density.entryGap}>
          {data.projects.map((item, idx) => {
            const validBullets = item.bullets.filter((b) => b.trim().length > 0);
            const nameText = item.name || '项目名称';
            return renderDraggableEntry(
              'projects',
              item.id,
              idx,
              data.projects.length,
              <>
                {renderTimelineNode()}
                <div className="flex items-baseline justify-between gap-2">
                  <div className="min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
                    <span
                      className={`${isCompact ? 'text-[12.5px]' : layout === 'sidebar-main' ? 'text-[13px]' : 'text-[13.5px]'} font-semibold text-zinc-900`}
                    >
                      {nameText}
                    </span>
                    {item.role && (
                      <>
                        {shouldShowDot(nameText, item.role) && (
                          <span aria-hidden="true" className="mx-1 text-zinc-400">
                            ·
                          </span>
                        )}
                        <span className={`${density.bodyText} text-zinc-600`}>
                          {item.role}
                        </span>
                      </>
                    )}
                  </div>
                  {item.period && (
                    <span className="shrink-0 text-[11px] text-zinc-500 tabular-nums whitespace-nowrap">
                      {item.period}
                    </span>
                  )}
                </div>
                {(item.techOrMeta || item.link) && (
                  <div className="mt-0.5 text-[11.5px] text-zinc-500 whitespace-pre-wrap break-words">
                    {item.techOrMeta}
                    {item.techOrMeta && item.link && ' · '}
                    {item.link && (
                      <span
                        style={{ color: accent }}
                        className="underline decoration-zinc-300 underline-offset-2"
                      >
                        {item.link}
                      </span>
                    )}
                  </div>
                )}
                {validBullets.length > 0 && (
                  <ul
                    className={`mt-1.5 list-disc pl-4 ${density.bulletGap} ${density.bodyText} ${density.leading} text-zinc-700 marker:text-zinc-400`}
                  >
                    {validBullets.map((b, i) => (
                      <li key={i} className="whitespace-pre-wrap break-words">
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </>,
              entryOpts
            );
          })}
        </div>
      );
    }

    if (section.key === 'education') {
      if (data.education.length === 0) return null;
      return (
        <div className={density.entryGap}>
          {data.education.map((item, idx) => {
            const period = [item.startDate, item.endDate].filter(Boolean).join(' – ');
            return renderDraggableEntry(
              'education',
              item.id,
              idx,
              data.education.length,
              isSide ? (
                <div>
                  <div className="text-[12.5px] font-semibold text-zinc-900 whitespace-pre-wrap break-words">
                    {item.school || '学校名称'}
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-zinc-600 whitespace-pre-wrap break-words">
                    {[item.major, item.degree].filter(Boolean).join(' · ')}
                  </div>
                  {period && (
                    <div className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">{period}</div>
                  )}
                  {item.highlights && (
                    <div className="mt-1 text-[11px] leading-relaxed text-zinc-600 whitespace-pre-wrap break-words">
                      {item.highlights}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {renderTimelineNode()}
                  <div className="flex items-baseline justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <span
                        className={`${isCompact ? 'text-[12.5px]' : 'text-[13.5px]'} font-semibold text-zinc-900 whitespace-pre-wrap break-words`}
                      >
                        {item.school || '学校名称'}
                      </span>
                      {(item.major || item.degree) && (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-zinc-400">
                            ·
                          </span>
                          <span
                            className={`${density.bodyText} text-zinc-600 whitespace-pre-wrap break-words`}
                          >
                            {[item.major, item.degree].filter(Boolean).join(' · ')}
                          </span>
                        </>
                      )}
                    </div>
                    {period && (
                      <span className="shrink-0 text-[11.5px] text-zinc-500 tabular-nums whitespace-nowrap">
                        {period}
                      </span>
                    )}
                  </div>
                  {item.highlights && (
                    <p
                      className={`mt-1 ${density.bodyText} leading-relaxed text-zinc-600 whitespace-pre-wrap break-words`}
                    >
                      {item.highlights}
                    </p>
                  )}
                </>
              ),
              entryOpts
            );
          })}
        </div>
      );
    }

    if (section.key === 'skills') {
      const valid = data.skills.filter((s) => s.category.trim() || s.items.trim());
      if (valid.length === 0) return null;
      return (
        <div className={isSide ? 'space-y-2.5' : 'space-y-1.5'}>
          {valid.map((group, idx) =>
            renderDraggableEntry(
              'skills',
              group.id,
              idx,
              valid.length,
              <div className={`${density.bodyText} ${density.leading} text-zinc-700`}>
                {group.category && (
                  <span
                    className={`${isSide ? 'block' : ''} font-semibold text-zinc-900 whitespace-pre-wrap break-words`}
                  >
                    {group.category}
                    {isSide ? '' : '：'}
                  </span>
                )}
                <span className="whitespace-pre-wrap break-words">{group.items}</span>
              </div>,
              entryOpts
            )
          )}
        </div>
      );
    }

    if (section.key === 'awards') {
      const valid = data.awards.filter((a) => a.title.trim());
      if (valid.length === 0) return null;
      return (
        <div className="space-y-1.5">
          {valid.map((award, idx) =>
            renderDraggableEntry(
              'awards',
              award.id,
              idx,
              valid.length,
              <div className={`flex items-baseline justify-between gap-2 ${density.bodyText}`}>
                <div className="min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere] text-zinc-800">
                  <span className="font-medium text-zinc-900">
                    {award.title}
                  </span>
                  {award.issuer && !isSide && (
                    <>
                      {shouldShowDot(award.title, award.issuer) && (
                        <span aria-hidden="true" className="mx-1 text-zinc-400">
                          ·
                        </span>
                      )}
                      <span className="text-zinc-500">{award.issuer}</span>
                    </>
                  )}
                  {award.issuer && isSide && (
                    <div className="text-[11px] text-zinc-500">{award.issuer}</div>
                  )}
                </div>
                {award.date && (
                  <span className="shrink-0 text-right text-[11px] leading-snug text-zinc-500 tabular-nums whitespace-pre-wrap">
                    {award.date}
                  </span>
                )}
              </div>,
              entryOpts
            )
          )}
        </div>
      );
    }

    return null;
  };

  // Reusable draggable section wrapper with screen-only hover outline, grip, & quick arrows
  const renderDraggableSection = (
    section: SectionConfig,
    idx: number,
    siblings: SectionConfig[],
    group: 'all' | 'left' | 'main',
    layout: SectionLayout,
    children: ReactNode
  ) => {
    const isDragging = dragKey === section.key;
    const isDropBefore = dropTarget?.key === section.key && dropTarget.position === 'before';
    const isDropAfter = dropTarget?.key === section.key && dropTarget.position === 'after';
    const isCrossEntryTarget =
      Boolean(dragEntry) &&
      isListSectionKey(section.key) &&
      dropEntrySection === section.key &&
      dragEntry?.sectionKey !== section.key;
    const canMoveUp = idx > 0;
    const canMoveDown = idx < siblings.length - 1;
    const allowedKeys = siblings.map((s) => s.key);

    return (
      <section
        key={section.key}
        draggable
        onDragStart={(e) => handleSectionDragStart(e, section.key, group)}
        onDragOver={(e) => handleSectionDragOver(e, section.key, group)}
        onDrop={(e) => handleSectionDrop(e, section.key, group)}
        onDragEnd={handleDragEnd}
        style={isCrossEntryTarget ? { outlineColor: accent } : undefined}
        className={`group/sec relative cursor-grab rounded-[2px] outline-1 outline-offset-4 outline-transparent transition-opacity active:cursor-grabbing ${
          layout === 'compact' ? 'grid grid-cols-[24mm_1fr] gap-5 py-3 first:pt-1' : ''
        } ${layout === 'sidebar-side' ? 'border-t border-zinc-200 pt-3' : ''} ${
          layout === 'timeline' ? 'pl-5' : ''
        } ${
          isDragging ? 'opacity-40' : isCrossEntryTarget ? 'outline-dashed outline-2 bg-zinc-50/40' : 'hover:outline-zinc-300/70'
        }`}
      >
        {isCrossEntryTarget && (
          <div
            aria-hidden="true"
            className="no-print pointer-events-none absolute -top-3.5 left-0 z-20 rounded px-1.5 py-0.5 text-[10px] font-medium text-white shadow-xs"
            style={{ backgroundColor: accent }}
          >
            松开移入「{section.label}」
          </div>
        )}
        {isDropBefore && (
          <div
            aria-hidden="true"
            className="no-print pointer-events-none absolute -top-2 inset-x-0 z-20 flex items-center"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: accent }}
            />
            <span className="h-[2px] flex-1" style={{ backgroundColor: accent }} />
          </div>
        )}
        {isDropAfter && (
          <div
            aria-hidden="true"
            className="no-print pointer-events-none absolute -bottom-2 inset-x-0 z-20 flex items-center"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: accent }}
            />
            <span className="h-[2px] flex-1" style={{ backgroundColor: accent }} />
          </div>
        )}

        {/* Screen-only hover section drag handle & up/down quick buttons */}
        <div
          className="no-print pointer-events-none absolute -top-3.5 right-0 z-10 flex items-center gap-0.5 rounded-md bg-white/95 px-1 py-0.5 text-zinc-500 opacity-0 shadow-sm ring-1 ring-zinc-200 transition-opacity group-hover/sec:pointer-events-auto group-hover/sec:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          <span
            title="按住上下拖动整个板块"
            className="inline-flex cursor-grab items-center gap-0.5 px-1 text-[10px] text-zinc-500 active:cursor-grabbing"
          >
            <GripVertical className="h-3 w-3" />
            拖动板块
          </span>
          <button
            type="button"
            disabled={!canMoveUp}
            aria-label={`上移${section.label}`}
            title="上移板块"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onMoveSectionStep(section.key, -1, allowedKeys);
            }}
            className="rounded p-0.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30"
          >
            <ChevronUp className="h-3 w-3" />
          </button>
          <button
            type="button"
            disabled={!canMoveDown}
            aria-label={`下移${section.label}`}
            title="下移板块"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onMoveSectionStep(section.key, 1, allowedKeys);
            }}
            className="rounded p-0.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30"
          >
            <ChevronDown className="h-3 w-3" />
          </button>
        </div>

        {children}
      </section>
    );
  };

  const mainScaleStyle =
    fitOnePage && fitState.scale < 1
      ? {
          width: `${(100 / fitState.scale).toFixed(3)}%`,
          transform: `scale(${fitState.scale})`,
          transformOrigin: 'top left' as const,
        }
      : undefined;

  const mainReserveStyle =
    fitOnePage && fitState.scale < 1 && fitState.visualHeightPx !== null
      ? { height: `${Math.ceil(fitState.visualHeightPx)}px` }
      : undefined;

  const sideScaleStyle =
    fitOnePage && fitState.sideScale < 1
      ? {
          width: `${(100 / fitState.sideScale).toFixed(3)}%`,
          transform: `scale(${fitState.sideScale})`,
          transformOrigin: 'top left' as const,
        }
      : undefined;

  const sideReserveStyle =
    fitOnePage && fitState.sideScale < 1 && fitState.sideVisualHeightPx !== null
      ? { height: `${Math.ceil(fitState.sideVisualHeightPx)}px` }
      : undefined;

  const handleDividerPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    side: 'left' | 'right'
  ) => {
    if (!onChangeSidebarWidth) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startWidth = sidebarWidthMm;
    const effectiveScale =
      previewZoom * (side === 'left' && fitOnePage ? fitState.scale : 1);
    const pxPerMm = Math.max(0.5, effectiveScale * MM_TO_PX);
    setResizingDivider(true);

    const handleMove = (ev: PointerEvent) => {
      const deltaX = ev.clientX - startX;
      const deltaMm = deltaX / pxPerMm;
      const rawNext = side === 'left' ? startWidth + deltaMm : startWidth - deltaMm;
      const clamped = Math.min(86, Math.max(46, Math.round(rawNext * 2) / 2));
      onChangeSidebarWidth(clamped);
    };

    const handleUp = () => {
      setResizingDivider(false);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const renderDividerHandle = (side: 'left' | 'right') => {
    if (!onChangeSidebarWidth) return null;
    const posClass = side === 'left' ? '-right-[6px]' : '-left-[6px]';
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={side === 'left' ? '拖动调整左栏宽度' : '拖动调整右栏宽度'}
        title="左右拖动调整分界线位置，双击恢复默认"
        draggable={false}
        onPointerDown={(e) => handleDividerPointerDown(e, side)}
        onDoubleClick={(e) => {
          e.stopPropagation();
          onChangeSidebarWidth(undefined);
        }}
        onClick={(e) => e.stopPropagation()}
        className={`no-print group/divider absolute inset-y-0 ${posClass} z-30 flex w-[12px] cursor-col-resize items-center justify-center select-none touch-none`}
      >
        <span
          aria-hidden="true"
          className={`h-full transition-all ${
            resizingDivider
              ? 'w-[2px] opacity-100'
              : 'w-[2px] opacity-0 group-hover/divider:opacity-65'
          }`}
          style={{ backgroundColor: accent }}
        />
        {resizingDivider && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-12 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium text-white shadow-sm whitespace-nowrap tabular-nums"
            style={{ backgroundColor: accent }}
          >
            {Math.round(sidebarWidthMm)} mm
          </span>
        )}
      </div>
    );
  };

  const wrapFitMain = (node: ReactNode, fillCenter = true) => {
    const stretch = !fillCenter && !(fitOnePage && fitState.scale < 1);
    return (
      <div
        className={`flex flex-1 flex-col ${
          fillCenter && isCentered ? 'justify-center' : 'justify-start'
        }`}
      >
        <div style={mainReserveStyle} className={stretch ? 'flex flex-1 flex-col' : undefined}>
          <div
            ref={contentRef}
            style={mainScaleStyle}
            className={stretch ? 'flex flex-1 flex-col' : undefined}
          >
            {node}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      ref={paperRef}
      data-fit-one-page={fitOnePage ? 'true' : undefined}
      style={fitOnePage ? { height: '297mm' } : undefined}
      className={`resume-paper relative flex flex-col ${fontClass} ${isFullBleed ? '' : marginClass} shadow-[0_12px_40px_rgba(24,24,27,0.08)] ring-1 ring-zinc-900/5`}
    >
      {/* Visual 1-page guide line (screen only, never printed) */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none absolute inset-x-0 border-t border-dashed border-zinc-300/80"
        style={{ top: '297mm' }}
      >
        <span className="absolute right-2 -top-5 text-[10px] text-zinc-400">
          第一页 A4 边界
        </span>
      </div>

      {/* TEMPLATE 1: Classic Monograph (典雅单栏) */}
      {style.template === 'classic' &&
        wrapFitMain(
          <div className={density.sectionGap}>
          <header
            onClick={onJumpToBasic}
            className="group cursor-pointer border-b pb-5 transition-opacity hover:opacity-85"
            style={{ borderColor: accent }}
          >
            <div className="flex items-start justify-between gap-6">
              <div className="min-w-0 flex-1">
                <h1
                  className="text-[28px] font-bold tracking-tight text-zinc-900"
                  style={{ color: accent }}
                >
                  {basic.fullName || '你的姓名'}
                </h1>
                {basic.jobTitle && (
                  <p className="mt-1 text-[14px] font-medium text-zinc-700 whitespace-pre-wrap break-words">
                    {basic.jobTitle}
                  </p>
                )}
                {contactItems.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-zinc-600 tabular-nums">
                    {contactItems.map((item, idx) => (
                      <span key={idx} className="inline-flex items-center gap-2.5">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-zinc-300">
                            ·
                          </span>
                        )}
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {showPhoto && (
                <img
                  src={basic.photoDataUrl}
                  alt={basic.fullName || '证件照'}
                  className="h-[88px] w-[72px] shrink-0 rounded-sm object-cover ring-1 ring-zinc-200"
                />
              )}
            </div>
          </header>

          {activeClassicSections.map((section, idx) => {
            const body = renderSectionBody(section, 'classic');
            if (!body) return null;
            return renderDraggableSection(
              section,
              idx,
              activeClassicSections,
              'all',
              'classic',
              <>
                <button
                  type="button"
                  onClick={() => handleSectionTitleClick(section.key)}
                  className="mb-2.5 flex w-full items-center justify-between border-b border-zinc-200 pb-1 text-left transition-colors hover:border-zinc-400"
                >
                  <h2
                    className="text-[13px] font-semibold tracking-wide"
                    style={{ color: accent }}
                  >
                    {section.label}
                  </h2>
                </button>
                {body}
              </>
            );
          })}
          </div>
        )}

      {/* TEMPLATE 2: Swiss Two-Column (现代双栏) */}
      {style.template === 'sidebar' &&
        wrapFitMain(
          <div
            style={{ gridTemplateColumns: `${sidebarWidthMm}mm 1fr` }}
            className={`grid gap-[6mm] ${
              fitOnePage && fitState.scale < 1 ? '' : 'min-h-full flex-1'
            }`}
          >
          {/* Left Rail */}
          <aside className="relative flex flex-col gap-3.5 border-r border-zinc-200 pr-[4mm]">
            {renderDividerHandle('left')}
            <div onClick={onJumpToBasic} className="cursor-pointer space-y-2.5 hover:opacity-85">
              <div className="flex items-center gap-3">
                {showPhoto && (
                  <img
                    src={basic.photoDataUrl}
                    alt={basic.fullName || '证件照'}
                    className="h-[68px] w-[54px] shrink-0 rounded-sm object-cover ring-1 ring-zinc-200"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <h1
                    className="text-[20px] font-bold leading-tight tracking-tight"
                    style={{ color: accent }}
                  >
                    {basic.fullName || '你的姓名'}
                  </h1>
                  {basic.jobTitle && (
                    <p className="mt-1 text-[11px] font-medium leading-snug text-zinc-600 whitespace-pre-wrap break-words">
                      {basic.jobTitle}
                    </p>
                  )}
                </div>
              </div>

              {contactItems.length > 0 && (
                <div className="space-y-1 border-t border-zinc-200 pt-2.5 text-[11px] text-zinc-600 tabular-nums">
                  {contactItems.map((item, i) => (
                    <div key={i} className="break-all leading-snug">
                      {item}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {activeLeftSections.map((section, idx) => {
              const body = renderSectionBody(section, 'sidebar-side');
              if (!body) return null;
              return renderDraggableSection(
                section,
                idx,
                activeLeftSections,
                'left',
                'sidebar-side',
                <>
                  <button
                    type="button"
                    onClick={() => handleSectionTitleClick(section.key)}
                    className="mb-2 block w-full text-left"
                  >
                    <h2
                      className="text-[12px] font-semibold tracking-wide"
                      style={{ color: accent }}
                    >
                      {section.label}
                    </h2>
                  </button>
                  {body}
                </>
              );
            })}
          </aside>

          {/* Right Main Column */}
          <main className={density.sectionGap}>
            {activeMainSections.map((section, idx) => {
              const body = renderSectionBody(section, 'sidebar-main');
              if (!body) return null;
              return renderDraggableSection(
                section,
                idx,
                activeMainSections,
                'main',
                'sidebar-main',
                <>
                  <button
                    type="button"
                    onClick={() => handleSectionTitleClick(section.key)}
                    className="mb-2.5 flex w-full items-center justify-between border-b pb-1 text-left"
                    style={{ borderColor: accent }}
                  >
                    <h2
                      className="text-[13px] font-semibold tracking-wide"
                      style={{ color: accent }}
                    >
                      {section.label}
                    </h2>
                  </button>
                  {body}
                </>
              );
            })}
          </main>
          </div>,
          false
        )}

      {/* TEMPLATE 3: Compact Executive (极简紧凑) */}
      {style.template === 'compact' &&
        wrapFitMain(
          <div className="space-y-4">
          <header
            onClick={onJumpToBasic}
            className="cursor-pointer border-b-2 pb-3 transition-opacity hover:opacity-85"
            style={{ borderColor: accent }}
          >
            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <h1 className="text-[24px] font-bold tracking-tight" style={{ color: accent }}>
                    {basic.fullName || '你的姓名'}
                  </h1>
                  {basic.jobTitle && (
                    <span className="text-[13px] font-medium text-zinc-600 whitespace-pre-wrap break-words">
                      {basic.jobTitle}
                    </span>
                  )}
                </div>
                {contactItems.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 text-[11px] text-zinc-600 tabular-nums">
                    {contactItems.map((item, idx) => (
                      <span key={idx} className="inline-flex items-center gap-2">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-zinc-300">
                            /
                          </span>
                        )}
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {showPhoto && (
                <img
                  src={basic.photoDataUrl}
                  alt={basic.fullName || '证件照'}
                  className="h-[72px] w-[58px] shrink-0 rounded-sm object-cover ring-1 ring-zinc-200"
                />
              )}
            </div>
          </header>

          <div className="divide-y divide-zinc-100">
            {activeClassicSections.map((section, idx) => {
              const body = renderSectionBody(section, 'compact');
              if (!body) return null;
              return renderDraggableSection(
                section,
                idx,
                activeClassicSections,
                'all',
                'compact',
                <>
                  <button
                    type="button"
                    onClick={() => handleSectionTitleClick(section.key)}
                    className="pt-0.5 text-left"
                  >
                    <h2
                      className="text-[12px] font-semibold tracking-wide"
                      style={{ color: accent }}
                    >
                      {section.label}
                    </h2>
                  </button>
                  <div className="min-w-0">{body}</div>
                </>
              );
            })}
          </div>
          </div>
        )}

      {/* TEMPLATE 4: Editorial Banner (深色页眉) */}
      {style.template === 'banner' && (
        <div className="flex flex-1 flex-col">
          <header
            ref={bannerHeaderRef}
            onClick={onJumpToBasic}
            className={`cursor-pointer ${bleedPad.bannerHeader} text-white transition-opacity hover:opacity-95`}
            style={{ backgroundColor: accent }}
          >
            <div className="flex items-center justify-between gap-6">
              <div className="min-w-0 flex-1">
                <h1 className="text-[28px] font-bold tracking-tight text-white">
                  {basic.fullName || '你的姓名'}
                </h1>
                {basic.jobTitle && (
                  <p className="mt-1 text-[14px] font-medium text-white/85 whitespace-pre-wrap break-words">
                    {basic.jobTitle}
                  </p>
                )}
                {contactItems.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-white/80 tabular-nums">
                    {contactItems.map((item, idx) => (
                      <span key={idx} className="inline-flex items-center gap-2.5">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-white/40">
                            ·
                          </span>
                        )}
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {showPhoto && (
                <img
                  src={basic.photoDataUrl}
                  alt={basic.fullName || '证件照'}
                  className="h-[88px] w-[72px] shrink-0 rounded-sm object-cover ring-2 ring-white/30"
                />
              )}
            </div>
          </header>

          <div className={`${bleedPad.bannerBody} flex flex-1 flex-col`}>
            {wrapFitMain(
              <div className={density.sectionGap}>
                {activeClassicSections.map((section, idx) => {
                  const body = renderSectionBody(section, 'classic');
                  if (!body) return null;
                  return renderDraggableSection(
                    section,
                    idx,
                    activeClassicSections,
                    'all',
                    'classic',
                    <>
                      <button
                        type="button"
                        onClick={() => handleSectionTitleClick(section.key)}
                        className="mb-2.5 flex w-full items-center gap-2 border-b border-zinc-200 pb-1 text-left transition-colors hover:border-zinc-400"
                      >
                        <span
                          className="text-[11px] font-semibold tabular-nums"
                          style={{ color: accent, opacity: 0.72 }}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h2
                          className="text-[13px] font-semibold tracking-wide"
                          style={{ color: accent }}
                        >
                          {section.label}
                        </h2>
                      </button>
                      {body}
                    </>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TEMPLATE 5: Editorial Centered (书刊居中) */}
      {style.template === 'editorial' &&
        wrapFitMain(
          <div className={density.sectionGap}>
          <header
            onClick={onJumpToBasic}
            className="cursor-pointer text-center transition-opacity hover:opacity-85"
          >
            {showPhoto && (
              <div className="mb-3 flex justify-center">
                <img
                  src={basic.photoDataUrl}
                  alt={basic.fullName || '证件照'}
                  className="h-[82px] w-[66px] rounded-sm object-cover ring-1 ring-zinc-200"
                />
              </div>
            )}
            <h1
              className="text-[29px] font-bold tracking-tight"
              style={{ color: accent }}
            >
              {basic.fullName || '你的姓名'}
            </h1>
            {basic.jobTitle && (
              <p className="mt-1 text-[13.5px] font-medium text-zinc-600 whitespace-pre-wrap break-words">
                {basic.jobTitle}
              </p>
            )}
            {contactItems.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11.5px] text-zinc-600 tabular-nums">
                {contactItems.map((item, idx) => (
                  <span key={idx} className="inline-flex items-center gap-2.5">
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-zinc-300">
                        ·
                      </span>
                    )}
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            )}
            <div className="mt-4 space-y-[3px]">
              <div className="h-[1.5px] w-full" style={{ backgroundColor: accent }} />
              <div className="h-px w-full bg-zinc-200" />
            </div>
          </header>

          {activeClassicSections.map((section, idx) => {
            const body = renderSectionBody(section, 'classic');
            if (!body) return null;
            return renderDraggableSection(
              section,
              idx,
              activeClassicSections,
              'all',
              'classic',
              <>
                <button
                  type="button"
                  onClick={() => handleSectionTitleClick(section.key)}
                  className="mb-3 flex w-full items-center gap-3.5 text-center transition-opacity hover:opacity-80"
                >
                  <span aria-hidden="true" className="h-px flex-1 bg-zinc-200" />
                  <h2
                    className="shrink-0 text-[13px] font-semibold tracking-[0.14em]"
                    style={{ color: accent }}
                  >
                    {section.label}
                  </h2>
                  <span aria-hidden="true" className="h-px flex-1 bg-zinc-200" />
                </button>
                {body}
              </>
            );
          })}
          </div>
        )}

      {/* TEMPLATE 6: Vertical Timeline (脉络时间轴) */}
      {style.template === 'timeline' &&
        wrapFitMain(
          <div className={density.sectionGap}>
          <header
            onClick={onJumpToBasic}
            className="cursor-pointer border-b border-zinc-200 pb-4 transition-opacity hover:opacity-85"
          >
            <div className="flex items-start justify-between gap-6">
              <div className="min-w-0 flex-1">
                <h1
                  className="text-[27px] font-bold tracking-tight"
                  style={{ color: accent }}
                >
                  {basic.fullName || '你的姓名'}
                </h1>
                {basic.jobTitle && (
                  <p className="mt-1 text-[13.5px] font-medium text-zinc-700 whitespace-pre-wrap break-words">
                    {basic.jobTitle}
                  </p>
                )}
                {contactItems.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-zinc-600 tabular-nums">
                    {contactItems.map((item, idx) => (
                      <span key={idx} className="inline-flex items-center gap-2.5">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-zinc-300">
                            ·
                          </span>
                        )}
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {showPhoto && (
                <img
                  src={basic.photoDataUrl}
                  alt={basic.fullName || '证件照'}
                  className="h-[84px] w-[68px] shrink-0 rounded-sm object-cover ring-1 ring-zinc-200"
                />
              )}
            </div>
          </header>

          {activeClassicSections.map((section, idx) => {
            const body = renderSectionBody(section, 'timeline');
            if (!body) return null;
            return renderDraggableSection(
              section,
              idx,
              activeClassicSections,
              'all',
              'timeline',
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-[3px] top-1.5 w-px bg-zinc-200"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[0.5px] top-[5px] h-2 w-2 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <button
                  type="button"
                  onClick={() => handleSectionTitleClick(section.key)}
                  className="mb-2.5 flex w-full items-center justify-between border-b border-zinc-100 pb-1 text-left transition-colors hover:border-zinc-300"
                >
                  <h2
                    className="text-[13px] font-semibold tracking-wide"
                    style={{ color: accent }}
                  >
                    {section.label}
                  </h2>
                </button>
                {body}
              </>
            );
          })}
          </div>
        )}

      {/* TEMPLATE 7 & 8: Refined Split Right Rail (雅致右栏) & Split Timeline (右栏脉络) */}
      {isSplitFrame && (() => {
        const useLeftTimeline = style.template === 'split-timeline';
        const mainLayout: SectionLayout = useLeftTimeline ? 'timeline' : 'classic';
        return (
        <div
          style={{ gridTemplateColumns: `1fr ${sidebarWidthMm}mm` }}
          className="grid min-h-[297mm] flex-1"
        >
          {/* Left Main Column */}
          <main className={`${bleedPad.splitMain} flex flex-col`}>
            {wrapFitMain(
              <div className={density.sectionGap}>
                <header
                  onClick={onJumpToBasic}
                  className="cursor-pointer border-b pb-3 transition-opacity hover:opacity-85"
                  style={{ borderColor: accent }}
                >
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <h1
                      className="text-[25px] font-bold leading-tight tracking-tight"
                      style={{ color: accent }}
                    >
                      {basic.fullName || '你的姓名'}
                    </h1>
                    {basic.jobTitle && (
                      <span className="text-[13px] font-medium text-zinc-600 whitespace-pre-wrap break-words">
                        {basic.jobTitle}
                      </span>
                    )}
                  </div>
                  {contactItems.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] leading-snug text-zinc-600 tabular-nums">
                      {contactItems.map((item, idx) => (
                        <span key={idx} className="inline-flex items-center gap-2">
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-zinc-300">
                              ·
                            </span>
                          )}
                          <span>{item}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </header>

                {activeMainSections.map((section, idx) => {
                  const body = renderSectionBody(section, mainLayout);
                  if (!body) return null;
                  return renderDraggableSection(
                    section,
                    idx,
                    activeMainSections,
                    'main',
                    mainLayout,
                    <>
                      {useLeftTimeline && (
                        <>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-0 left-[3px] top-1.5 w-px bg-zinc-200"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -left-[0.5px] top-[5px] h-2 w-2 rounded-full"
                            style={{ backgroundColor: accent }}
                          />
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSectionTitleClick(section.key)}
                        className={`mb-2.5 flex w-full items-center justify-between border-b pb-1 text-left transition-colors ${
                          useLeftTimeline
                            ? 'border-zinc-100 hover:border-zinc-300'
                            : 'border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        <h2
                          className="text-[13px] font-semibold tracking-wide"
                          style={{ color: accent }}
                        >
                          {section.label}
                        </h2>
                      </button>
                      {body}
                    </>
                  );
                })}
              </div>
            )}
          </main>

          {/* Right Tinted Rail */}
          <aside
            className={`${bleedPad.splitRail} relative flex flex-col border-l border-zinc-200/80 bg-[#F6F7F9]`}
          >
            {renderDividerHandle('right')}
            <div style={sideReserveStyle}>
              <div
                ref={sideContentRef}
                style={sideScaleStyle}
                className="flex flex-col gap-3.5 [&>section:first-child]:border-t-0 [&>section:first-child]:pt-0"
              >
                {showPhoto && (
                  <div
                    onClick={onJumpToBasic}
                    className="flex cursor-pointer justify-center pb-0.5 hover:opacity-85"
                  >
                    <img
                      src={basic.photoDataUrl}
                      alt={basic.fullName || '证件照'}
                      className="h-[82px] w-[66px] rounded-sm object-cover ring-1 ring-zinc-300/80"
                    />
                  </div>
                )}

                {activeLeftSections.map((section, idx) => {
                  const body = renderSectionBody(section, 'sidebar-side');
                  if (!body) return null;
                  return renderDraggableSection(
                    section,
                    idx,
                    activeLeftSections,
                    'left',
                    'sidebar-side',
                    <>
                      <button
                        type="button"
                        onClick={() => handleSectionTitleClick(section.key)}
                        className="mb-2 block w-full text-left"
                      >
                        <h2
                          className="text-[12px] font-semibold tracking-wide"
                          style={{ color: accent }}
                        >
                          {section.label}
                        </h2>
                      </button>
                      {body}
                    </>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
        );
      })()}
    </div>
  );
}
