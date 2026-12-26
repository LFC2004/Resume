import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Maximize2, Minus, Plus, RotateCcw } from 'lucide-react';
import {
  BasicInfo,
  DraftRecord,
  EditorTab,
  ResumeData,
  ResumeStyle,
  SectionKey,
} from './types/resume';
import { cloneResumeData } from './data/presets';
import { createId, loadInitialWorkspace, persistWorkspace } from './utils/storage';
import { downloadResumePdf } from './utils/exportPdf';
import { ListSectionKey, moveEntryInResume } from './utils/entryTransfer';
import { EditorContent, ContentPanelKey } from './components/EditorContent';
import { EditorDesign } from './components/EditorDesign';
import { EditorManage } from './components/EditorManage';
import { ResumePreview } from './components/ResumePreview';

const NAV_TABS: Array<{ id: EditorTab; label: string }> = [
  { id: 'content', label: '简历内容' },
  { id: 'design', label: '排版模板' },
  { id: 'manage', label: '草稿管理' },
];

const A4_WIDTH_PX = (210 / 25.4) * 96; // ~793.7px

export default function App() {
  const initial = useMemo(() => loadInitialWorkspace(), []);
  const [drafts, setDrafts] = useState<DraftRecord[]>(initial.drafts);
  const [activeId, setActiveId] = useState<string>(initial.activeId);
  const [activeTab, setActiveTab] = useState<EditorTab>('content');
  const [activeSection, setActiveSection] = useState<ContentPanelKey | null>('basic');
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');

  // Canvas zoom state
  const canvasRef = useRef<HTMLDivElement>(null);
  const [autoFit, setAutoFit] = useState(true);
  const [zoom, setZoom] = useState(0.88);
  const [pageInfo, setPageInfo] = useState<{
    pages: number;
    overflowPx: number;
    heightPx: number;
    fitScale: number;
  }>({
    pages: 1,
    overflowPx: 0,
    heightPx: 1122.52,
    fitScale: 1,
  });

  // Subtle toast & PDF export state
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const activeDraft = useMemo(
    () => drafts.find((d) => d.id === activeId) ?? drafts[0],
    [drafts, activeId]
  );

  // Persist drafts to localStorage
  useEffect(() => {
    persistWorkspace(drafts, activeId);
  }, [drafts, activeId]);

  // Fit A4 sheet nicely in preview pane
  useEffect(() => {
    if (!autoFit) return;
    const el = canvasRef.current;
    if (!el) return;

    const recalc = () => {
      const availableWidth = el.clientWidth - 64;
      if (availableWidth <= 0) return;
      const fitted = Math.min(1, Math.max(0.45, availableWidth / A4_WIDTH_PX));
      setZoom(Number(fitted.toFixed(2)));
    };

    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [autoFit, mobileView]);

  const updateActiveData = useCallback(
    (updater: (prev: ResumeData) => ResumeData) => {
      setDrafts((prev) =>
        prev.map((d) =>
          d.id === activeId ? { ...d, updatedAt: Date.now(), data: updater(d.data) } : d
        )
      );
    },
    [activeId]
  );

  const handleChangeBasic = useCallback(
    (patch: Partial<BasicInfo>) => {
      updateActiveData((prev) => ({
        ...prev,
        basic: { ...prev.basic, ...patch },
      }));
    },
    [updateActiveData]
  );

  const handleChangeSummary = useCallback(
    (summary: string) => {
      updateActiveData((prev) => ({ ...prev, summary }));
    },
    [updateActiveData]
  );

  const handleChangeStyle = useCallback(
    (patch: Partial<ResumeStyle>) => {
      updateActiveData((prev) => ({
        ...prev,
        style: { ...prev.style, ...patch },
      }));
    },
    [updateActiveData]
  );

  const handleCreateFromPreset = useCallback(
    (presetData: ResumeData, title: string) => {
      const next: DraftRecord = {
        id: createId('draft'),
        title,
        updatedAt: Date.now(),
        data: cloneResumeData(presetData),
      };
      setDrafts((prev) => [next, ...prev]);
      setActiveId(next.id);
      setActiveTab('content');
      setActiveSection('basic');
    },
    []
  );

  const handleDuplicateDraft = useCallback(
    (id: string) => {
      const target = drafts.find((d) => d.id === id);
      if (!target) return;
      const copy: DraftRecord = {
        id: createId('draft'),
        title: `${target.title}（副本）`,
        updatedAt: Date.now(),
        data: cloneResumeData(target.data),
      };
      setDrafts((prev) => [copy, ...prev]);
      setActiveId(copy.id);
      notify('已复制一份新草稿');
    },
    [drafts, notify]
  );

  const handleDeleteDraft = useCallback(
    (id: string) => {
      setDrafts((prev) => {
        if (prev.length <= 1) return prev;
        const filtered = prev.filter((d) => d.id !== id);
        if (id === activeId) {
          setActiveId(filtered[0].id);
        }
        return filtered;
      });
      notify('已删除草稿');
    },
    [activeId, notify]
  );

  const handleRenameDraft = useCallback((id: string, title: string) => {
    setDrafts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, title, updatedAt: Date.now() } : d))
    );
  }, []);

  const handleJumpToSection = useCallback((section: SectionKey) => {
    setActiveSection(section === 'summary' ? 'basic' : section);
    setActiveTab('content');
    setMobileView('edit');
  }, []);

  const handleJumpToBasic = useCallback(() => {
    setActiveSection('basic');
    setActiveTab('content');
    setMobileView('edit');
  }, []);

  const handleReorderSection = useCallback(
    (fromKey: SectionKey, toKey: SectionKey, position: 'before' | 'after') => {
      if (fromKey === toKey) return;
      updateActiveData((prev) => {
        const fromIndex = prev.sections.findIndex((s) => s.key === fromKey);
        if (fromIndex === -1) return prev;
        const next = [...prev.sections];
        const [moved] = next.splice(fromIndex, 1);
        const targetIndex = next.findIndex((s) => s.key === toKey);
        if (targetIndex === -1) return prev;
        const insertIndex = position === 'before' ? targetIndex : targetIndex + 1;
        next.splice(insertIndex, 0, moved);
        return { ...prev, sections: next };
      });
    },
    [updateActiveData]
  );

  const handleMoveSectionStep = useCallback(
    (key: SectionKey, direction: -1 | 1, allowedKeys?: SectionKey[]) => {
      updateActiveData((prev) => {
        const visibleEligible = prev.sections.filter(
          (s) => s.visible && (!allowedKeys || allowedKeys.includes(s.key))
        );
        const posInGroup = visibleEligible.findIndex((s) => s.key === key);
        const swapWith = visibleEligible[posInGroup + direction];
        if (!swapWith) return prev;

        const next = [...prev.sections];
        const idxA = next.findIndex((s) => s.key === key);
        const idxB = next.findIndex((s) => s.key === swapWith.key);
        if (idxA === -1 || idxB === -1) return prev;
        const temp = next[idxA];
        next[idxA] = next[idxB];
        next[idxB] = temp;
        return { ...prev, sections: next };
      });
    },
    [updateActiveData]
  );

  const handleMoveEntry = useCallback(
    (
      fromSection: ListSectionKey,
      fromId: string,
      toSection: ListSectionKey,
      toId: string | null,
      position: 'before' | 'after'
    ) => {
      updateActiveData((prev) =>
        moveEntryInResume(prev, fromSection, fromId, toSection, toId, position)
      );
      if (fromSection !== toSection) {
        const targetLabel =
          activeDraft.data.sections.find((s) => s.key === toSection)?.label ?? '目标板块';
        notify(`已将条目移至「${targetLabel}」`);
      }
    },
    [activeDraft.data.sections, notify, updateActiveData]
  );

  const handleMoveEntryStep = useCallback(
    (sectionKey: ListSectionKey, id: string, direction: -1 | 1) => {
      updateActiveData((prev) => {
        const list = [...prev[sectionKey]] as Array<{ id: string }>;
        const idx = list.findIndex((item) => item.id === id);
        const target = idx + direction;
        if (idx === -1 || target < 0 || target >= list.length) return prev;
        const temp = list[idx];
        list[idx] = list[target];
        list[target] = temp;
        return { ...prev, [sectionKey]: list };
      });
    },
    [updateActiveData]
  );

  const handleMeasureHeight = useCallback(
    (heightPx: number, pageHeightPx: number, fitScale = 1) => {
      // Allow 8px rounding slack before flagging page 2
      const overflowPx = Math.max(0, Math.round(heightPx - pageHeightPx - 8));
      const pages = overflowPx > 0 ? Math.ceil((heightPx - 8) / pageHeightPx) : 1;
      setPageInfo((prev) =>
        prev.pages === pages &&
        Math.abs(prev.overflowPx - overflowPx) < 4 &&
        Math.abs(prev.heightPx - heightPx) < 4 &&
        Math.abs(prev.fitScale - fitScale) < 0.005
          ? prev
          : { pages, overflowPx, heightPx, fitScale }
      );
    },
    []
  );

  const handleExportPdf = async () => {
    if (isExporting) return;
    const paperEl = canvasRef.current?.querySelector('.resume-paper') as HTMLElement | null;
    if (!paperEl) {
      notify('未找到简历预览区域，请稍后重试');
      return;
    }

    const exportName = activeDraft.title.trim() || activeDraft.data.basic.fullName || '个人简历';
    setIsExporting(true);
    try {
      const pages = await downloadResumePdf(paperEl, exportName);
      notify(`已开始下载 PDF（共 ${pages} 页）`);
    } catch {
      // Fallback to browser print dialog if canvas export is blocked
      notify('直接导出遇到异常，已尝试唤起浏览器打印保存为 PDF');
      try {
        window.print();
      } catch {
        // Ignore if sandbox blocks print
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F2F3F5] text-zinc-900">
      {/* Top Bar Contract: Exact 3 zones separated by gap-8 */}
      <header className="no-print z-20 flex h-14 shrink-0 items-center justify-between gap-8 border-b border-zinc-200 bg-white px-5 lg:px-7">
        {/* Zone 1: Single text wordmark */}
        <span className="font-serif text-lg font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0">
          纸笺简历
        </span>

        {/* Zone 2: 4 clean single-line nav tabs */}
        <nav
          aria-label="编辑导航"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {tab.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-zinc-900"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-wait disabled:opacity-70 whitespace-nowrap shrink-0"
          >
            {isExporting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                正在生成…
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" />
                导出 PDF
              </>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Edit / Preview Switch & Tab Row */}
      <div className="no-print flex shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-white px-4 py-2 md:hidden">
        <div className="flex min-w-0 items-center gap-3 overflow-x-auto">
          {NAV_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setMobileView('edit');
              }}
              className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                activeTab === tab.id && mobileView === 'edit'
                  ? 'text-zinc-900 underline underline-offset-4'
                  : 'text-zinc-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-1 rounded-md bg-zinc-100 p-0.5">
          <button
            type="button"
            onClick={() => setMobileView('edit')}
            className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
              mobileView === 'edit' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600'
            }`}
          >
            编辑
          </button>
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
              mobileView === 'preview' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600'
            }`}
          >
            预览
          </button>
        </div>
      </div>

      {/* Main Split Drafting Workbench */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Editor Panel */}
        <aside
          className={`no-print workbench-scroll w-full shrink-0 overflow-y-auto border-r border-zinc-200 bg-white p-6 md:block md:w-[400px] lg:w-[450px] ${
            mobileView === 'edit' ? 'block' : 'hidden'
          }`}
        >
          {activeTab === 'content' && (
            <EditorContent
              data={activeDraft.data}
              activeSection={activeSection}
              onSelectSection={setActiveSection}
              onUpdateData={updateActiveData}
              onChangeBasic={handleChangeBasic}
              onChangeSummary={handleChangeSummary}
              onChangeStyle={handleChangeStyle}
            />
          )}

          {activeTab === 'design' && (
            <EditorDesign
              style={activeDraft.data.style}
              onChangeStyle={handleChangeStyle}
            />
          )}

          {activeTab === 'manage' && (
            <EditorManage
              drafts={drafts}
              activeDraft={activeDraft}
              onSelectDraft={(id) => {
                setActiveId(id);
                notify('已切换草稿');
              }}
              onRenameDraft={handleRenameDraft}
              onCreateFromPreset={handleCreateFromPreset}
              onDuplicateDraft={handleDuplicateDraft}
              onDeleteDraft={handleDeleteDraft}
              onImportData={handleCreateFromPreset}
              onNotify={notify}
            />
          )}
        </aside>

        {/* Right Live A4 Canvas */}
        <main
          ref={canvasRef}
          className={`print-canvas-wrapper workbench-scroll relative flex-1 overflow-auto bg-[#F2F3F5] ${
            mobileView === 'preview' ? 'block' : 'hidden md:block'
          }`}
        >
          {/* Quiet Workspace Canvas Toolbar */}
          <div className="no-print sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-zinc-200/70 bg-[#F2F3F5]/95 px-5 py-2.5 backdrop-blur-sm">
            <div className="flex min-w-0 items-center gap-2 text-xs text-zinc-500">
              <span className="truncate font-medium text-zinc-700">{activeDraft.title}</span>
              <span aria-hidden="true">·</span>
              <span className="shrink-0 tabular-nums">
                {activeDraft.data.style.fitOnePage
                  ? pageInfo.fitScale < 0.995
                    ? `A4 单页（已缩至 ${Math.round(pageInfo.fitScale * 100)}%）`
                    : 'A4 单页（已适应）'
                  : pageInfo.pages === 1
                    ? 'A4 单页'
                    : `约 ${pageInfo.pages} 页`}
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = !activeDraft.data.style.fitOnePage;
                  handleChangeStyle({
                    fitOnePage: next,
                    verticalAlign: next ? 'center' : activeDraft.data.style.verticalAlign,
                  });
                  notify(next ? '已开启自适应 A4 一页并均衡上下留白' : '已恢复原始尺寸排版');
                }}
                className={`ml-0.5 inline-flex shrink-0 items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  activeDraft.data.style.fitOnePage
                    ? 'bg-zinc-900 text-white'
                    : pageInfo.pages > 1
                      ? 'bg-white text-zinc-900 shadow-xs ring-1 ring-zinc-300 hover:bg-zinc-50'
                      : 'text-zinc-600 ring-1 ring-zinc-200/90 hover:bg-white hover:text-zinc-900'
                }`}
              >
                <Maximize2 className="h-3 w-3" />
                {activeDraft.data.style.fitOnePage ? '已适应一页' : '适应一页'}
              </button>
              <span aria-hidden="true" className="hidden xl:inline">
                ·
              </span>
              <span className="hidden shrink-0 text-zinc-400 xl:inline">
                可直接拖动板块排序
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="缩小预览"
                onClick={() => {
                  setAutoFit(false);
                  setZoom((z) => Math.max(0.45, Number((z - 0.1).toFixed(2))));
                }}
                className="rounded p-1.5 text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-11 text-center text-xs font-medium text-zinc-700 tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                aria-label="放大预览"
                onClick={() => {
                  setAutoFit(false);
                  setZoom((z) => Math.min(1.3, Number((z + 0.1).toFixed(2))));
                }}
                className="rounded p-1.5 text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setAutoFit(true)}
                className={`ml-1 inline-flex items-center gap-1 rounded px-2 py-1 text-xs transition-colors whitespace-nowrap shrink-0 ${
                  autoFit
                    ? 'bg-white font-medium text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900'
                }`}
              >
                <RotateCcw className="h-3 w-3" />
                适应窗口
              </button>
            </div>
          </div>

          {/* Paper Stage */}
          <div className="flex min-h-[calc(100%-44px)] items-start justify-center px-6 py-6">
            <div
              className="print-scale-frame origin-top transition-transform duration-150 ease-out"
              style={{
                transform: `scale(${zoom})`,
                width: `${A4_WIDTH_PX}px`,
                // Reserve exact scaled layout height so scrollbars and bottom gap match visible paper
                marginBottom: `${Math.round((zoom - 1) * pageInfo.heightPx)}px`,
              }}
            >
              <ResumePreview
                data={activeDraft.data}
                onJumpToSection={handleJumpToSection}
                onJumpToBasic={handleJumpToBasic}
                onReorderSection={handleReorderSection}
                onMoveSectionStep={handleMoveSectionStep}
                onMoveEntry={handleMoveEntry}
                onMoveEntryStep={handleMoveEntryStep}
                onMeasureHeight={handleMeasureHeight}
                previewZoom={zoom}
                onChangeSidebarWidth={(widthMm) =>
                  handleChangeStyle({ sidebarWidthMm: widthMm })
                }
              />
            </div>
          </div>
        </main>
      </div>

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
