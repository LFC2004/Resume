import { useState, useEffect } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  ListOrdered,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  AwardItem,
  BasicInfo,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeData,
  ResumeStyle,
  SectionKey,
  SkillGroup,
} from '../types/resume';
import { createId } from '../utils/storage';
import { handleIndentKeyDown } from '../utils/textareaIndent';
import { EditorBasicInfo } from './EditorBasicInfo';

export type ContentPanelKey = 'basic' | Exclude<SectionKey, 'summary'>;

interface EditorContentProps {
  data: ResumeData;
  activeSection: ContentPanelKey | null;
  onSelectSection: (section: ContentPanelKey) => void;
  onUpdateData: (updater: (prev: ResumeData) => ResumeData) => void;
  onChangeBasic: (patch: Partial<BasicInfo>) => void;
  onChangeSummary: (value: string) => void;
  onChangeStyle: (patch: Partial<ResumeStyle>) => void;
}

const inputClass =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10';

const labelClass = 'block text-xs font-medium text-zinc-500 mb-1';

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  const temp = next[index];
  next[index] = next[target];
  next[target] = temp;
  return next;
}

function shortLabel(key: SectionKey, label: string): string {
  const trimmed = label.trim();
  if (trimmed.length <= 2) return trimmed;
  switch (key) {
    case 'summary':
      return '简介';
    case 'experience':
      return '工作';
    case 'projects':
      return '项目';
    case 'education':
      return '教育';
    case 'skills':
      return '技能';
    case 'awards':
      return '荣誉';
  }
}

export function EditorContent({
  data,
  activeSection,
  onSelectSection,
  onUpdateData,
  onChangeBasic,
  onChangeSummary,
  onChangeStyle,
}: EditorContentProps) {
  const [selectedKey, setSelectedKey] = useState<ContentPanelKey>(activeSection ?? 'basic');
  const [showOrderPanel, setShowOrderPanel] = useState(false);
  const [openEntryIds, setOpenEntryIds] = useState<Record<string, boolean>>({});
  const [editingTitle, setEditingTitle] = useState(false);

  useEffect(() => {
    if (activeSection) {
      setSelectedKey(activeSection);
      setShowOrderPanel(false);
      setEditingTitle(false);
    }
  }, [activeSection]);

  const currentSection =
    selectedKey === 'basic'
      ? null
      : (data.sections.find((s) => s.key === selectedKey) ?? null);

  const selectTab = (key: ContentPanelKey) => {
    setSelectedKey(key);
    setShowOrderPanel(false);
    setEditingTitle(false);
    onSelectSection(key);
  };

  const isEntryOpen = (id: string, index: number, total: number) => {
    if (id in openEntryIds) return openEntryIds[id];
    // By default keep only the first entry open so long resumes stay scannable
    return total <= 1 || index === 0;
  };

  const toggleEntry = (id: string, current: boolean) => {
    setOpenEntryIds((prev) => ({ ...prev, [id]: !current }));
  };

  const setAllEntriesForList = (ids: string[], open: boolean) => {
    setOpenEntryIds((prev) => {
      const next = { ...prev };
      for (const id of ids) next[id] = open;
      return next;
    });
  };

  const getCount = (key: SectionKey): number => {
    switch (key) {
      case 'summary':
        return data.summary.trim() ? 1 : 0;
      case 'experience':
        return data.experience.length;
      case 'projects':
        return data.projects.length;
      case 'education':
        return data.education.length;
      case 'skills':
        return data.skills.length;
      case 'awards':
        return data.awards.length;
    }
  };

  const toggleVisibility = (key: SectionKey) => {
    onUpdateData((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.key === key ? { ...s, visible: !s.visible } : s)),
    }));
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    onUpdateData((prev) => ({
      ...prev,
      sections: moveItem(prev.sections, index, direction),
    }));
  };

  const updateSectionLabel = (key: SectionKey, label: string) => {
    onUpdateData((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.key === key ? { ...s, label } : s)),
    }));
  };

  // --- CRUD Handlers ---
  const addExperience = () => {
    const item: ExperienceItem = {
      id: createId('exp'),
      company: '',
      role: '',
      location: '',
      startDate: '',
      endDate: '至今',
      bullets: [''],
    };
    onUpdateData((prev) => ({ ...prev, experience: [item, ...prev.experience] }));
    setOpenEntryIds((prev) => ({ ...prev, [item.id]: true }));
  };

  const updateExperience = (id: string, patch: Partial<ExperienceItem>) => {
    onUpdateData((prev) => ({
      ...prev,
      experience: prev.experience.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const deleteExperience = (id: string) => {
    onUpdateData((prev) => ({
      ...prev,
      experience: prev.experience.filter((item) => item.id !== id),
    }));
  };

  const addProject = () => {
    const item: ProjectItem = {
      id: createId('proj'),
      name: '',
      role: '',
      period: '',
      techOrMeta: '',
      link: '',
      bullets: [''],
    };
    onUpdateData((prev) => ({ ...prev, projects: [item, ...prev.projects] }));
    setOpenEntryIds((prev) => ({ ...prev, [item.id]: true }));
  };

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    onUpdateData((prev) => ({
      ...prev,
      projects: prev.projects.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const deleteProject = (id: string) => {
    onUpdateData((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item.id !== id),
    }));
  };

  const addEducation = () => {
    const item: EducationItem = {
      id: createId('edu'),
      school: '',
      degree: '学士',
      major: '',
      startDate: '',
      endDate: '',
      highlights: '',
    };
    onUpdateData((prev) => ({ ...prev, education: [item, ...prev.education] }));
    setOpenEntryIds((prev) => ({ ...prev, [item.id]: true }));
  };

  const updateEducation = (id: string, patch: Partial<EducationItem>) => {
    onUpdateData((prev) => ({
      ...prev,
      education: prev.education.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const deleteEducation = (id: string) => {
    onUpdateData((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }));
  };

  const addSkill = () => {
    const item: SkillGroup = {
      id: createId('skill'),
      category: '',
      items: '',
    };
    onUpdateData((prev) => ({ ...prev, skills: [...prev.skills, item] }));
    setOpenEntryIds((prev) => ({ ...prev, [item.id]: true }));
  };

  const updateSkill = (id: string, patch: Partial<SkillGroup>) => {
    onUpdateData((prev) => ({
      ...prev,
      skills: prev.skills.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const deleteSkill = (id: string) => {
    onUpdateData((prev) => ({
      ...prev,
      skills: prev.skills.filter((item) => item.id !== id),
    }));
  };

  const addAward = () => {
    const item: AwardItem = {
      id: createId('award'),
      title: '',
      issuer: '',
      date: '',
    };
    onUpdateData((prev) => ({ ...prev, awards: [item, ...prev.awards] }));
    setOpenEntryIds((prev) => ({ ...prev, [item.id]: true }));
  };

  const updateAward = (id: string, patch: Partial<AwardItem>) => {
    onUpdateData((prev) => ({
      ...prev,
      awards: prev.awards.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const deleteAward = (id: string) => {
    onUpdateData((prev) => ({
      ...prev,
      awards: prev.awards.filter((item) => item.id !== id),
    }));
  };

  // Compact list header helper for Expand All / Collapse All
  const renderListControls = (ids: string[], onAdd: () => void, addText: string) => {
    const anyCollapsed = ids.some((id, idx) => !isEntryOpen(id, idx, ids.length));
    return (
      <div className="flex items-center justify-between gap-2 pb-1">
        {ids.length > 1 ? (
          <button
            type="button"
            onClick={() => setAllEntriesForList(ids, anyCollapsed)}
            className="text-xs text-zinc-500 transition-colors hover:text-zinc-900"
          >
            {anyCollapsed ? '展开全部' : '收起全部'}
          </button>
        ) : (
          <span className="text-xs text-zinc-400">共 {ids.length} 条</span>
        )}
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1 rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          {addText}
        </button>
      </div>
    );
  };

  // Clean collapsible entry card row (replaces always-expanded giant forms)
  const renderEntryRow = (
    id: string,
    index: number,
    total: number,
    title: string,
    meta: string,
    onMoveUp: () => void,
    onMoveDown: () => void,
    onDelete: () => void,
    children: React.ReactNode
  ) => {
    const open = isEntryOpen(id, index, total);
    return (
      <div
        key={id}
        className={`rounded-lg transition-colors ${
          open ? 'bg-zinc-50/80 ring-1 ring-zinc-200' : 'bg-white ring-1 ring-zinc-200/80 hover:bg-zinc-50/60'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => toggleEntry(id, open)}
            className="flex min-w-0 flex-1 items-center gap-2 text-left"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform ${
                open ? 'rotate-0 text-zinc-800' : '-rotate-90'
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-zinc-900">
                {title || '未命名条目'}
              </div>
              {meta && (
                <div className="mt-0.5 truncate text-xs text-zinc-500 tabular-nums">{meta}</div>
              )}
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-0.5">
            {total > 1 && (
              <>
                <button
                  type="button"
                  aria-label="上移"
                  disabled={index === 0}
                  onClick={onMoveUp}
                  className="rounded p-1 text-zinc-400 hover:bg-white hover:text-zinc-900 disabled:opacity-25"
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="下移"
                  disabled={index === total - 1}
                  onClick={onMoveDown}
                  className="rounded p-1 text-zinc-400 hover:bg-white hover:text-zinc-900 disabled:opacity-25"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              aria-label="删除"
              onClick={onDelete}
              className="rounded p-1 text-zinc-400 hover:bg-white hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {open && <div className="space-y-3 border-t border-zinc-200/70 px-3 pb-3.5 pt-3">{children}</div>}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Sticky Compact Section Switcher */}
      <div className="sticky -top-6 z-10 -mx-6 -mt-6 space-y-2.5 border-b border-zinc-200 bg-white/95 px-6 pb-3 pt-4 backdrop-blur-sm">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-zinc-900">编辑内容</h2>
          <button
            type="button"
            onClick={() => setShowOrderPanel((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showOrderPanel
                ? 'bg-zinc-900 text-white'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
            }`}
          >
            <ListOrdered className="h-3.5 w-3.5" />
            顺序与显隐
          </button>
        </div>

        {/* Single-row segmented section tabs (的基本 replaces duplicate 简介) */}
        <div className="grid grid-cols-6 gap-1 rounded-lg bg-zinc-100 p-1">
          <button
            type="button"
            onClick={() => selectTab('basic')}
            className={`flex flex-col items-center justify-center rounded-md py-1.5 text-xs transition-colors whitespace-nowrap ${
              !showOrderPanel && selectedKey === 'basic'
                ? 'bg-white font-semibold text-zinc-900 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <span>基本</span>
          </button>
          {data.sections
            .filter((s) => s.key !== 'summary')
            .map((section) => {
              const panelKey = section.key as Exclude<SectionKey, 'summary'>;
              const active = !showOrderPanel && selectedKey === panelKey;
              const count = getCount(section.key);
              return (
                <button
                  key={section.key}
                  type="button"
                  onClick={() => selectTab(panelKey)}
                  className={`flex flex-col items-center justify-center rounded-md py-1.5 text-xs transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white font-semibold text-zinc-900 shadow-xs'
                      : section.visible
                        ? 'text-zinc-600 hover:text-zinc-900'
                        : 'text-zinc-400 line-through'
                  }`}
                >
                  <span>{shortLabel(section.key, section.label)}</span>
                  <span className="mt-0.5 text-[10px] leading-none text-zinc-400 tabular-nums">
                    {count}
                  </span>
                </button>
              );
            })}
        </div>
      </div>

      {/* Collapsible Section Order & Visibility View */}
      {showOrderPanel ? (
        <div className="space-y-3">
          <p className="text-xs text-zinc-500">
            调整模块在简历上的前后顺序，或隐藏暂时不用的模块（也可直接在右侧纸面拖动排序）。
          </p>
          <div className="divide-y divide-zinc-100 rounded-lg ring-1 ring-zinc-200">
            {data.sections.map((section, idx) => (
              <div
                key={section.key}
                className="flex items-center justify-between gap-2 bg-white px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="w-4 text-xs text-zinc-400 tabular-nums">{idx + 1}</span>
                  <span
                    className={`truncate text-sm font-medium ${
                      section.visible ? 'text-zinc-900' : 'text-zinc-400 line-through'
                    }`}
                  >
                    {section.label}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    aria-label="上移模块"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-25"
                  >
                    <ChevronUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="下移模块"
                    disabled={idx === data.sections.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-25"
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={section.visible ? '隐藏模块' : '显示模块'}
                    onClick={() => toggleVisibility(section.key)}
                    className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                  >
                    {section.visible ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowOrderPanel(false)}
            className="w-full rounded-lg border border-zinc-200 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            返回编辑「{currentSection ? currentSection.label : '基本信息与简介'}」
          </button>
        </div>
      ) : selectedKey === 'basic' || !currentSection ? (
        <EditorBasicInfo
          basic={data.basic}
          summary={data.summary}
          style={data.style}
          onChangeBasic={onChangeBasic}
          onChangeSummary={onChangeSummary}
          onChangeStyle={onChangeStyle}
        />
      ) : (
        <div className="space-y-4">
          {/* Active Section Title Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-2.5">
            <div className="min-w-0 flex-1">
              {editingTitle ? (
                <input
                  type="text"
                  autoFocus
                  value={currentSection.label}
                  onBlur={() => setEditingTitle(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === 'Escape') setEditingTitle(false);
                  }}
                  onChange={(e) => updateSectionLabel(currentSection.key, e.target.value)}
                  className="w-40 rounded-md border border-zinc-900 px-2 py-0.5 text-sm font-semibold text-zinc-900 focus:outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingTitle(true)}
                  title="点击修改模块标题"
                  className="text-left text-sm font-semibold text-zinc-900 underline-offset-4 hover:underline"
                >
                  {currentSection.label}
                </button>
              )}
              {!currentSection.visible && (
                <span className="ml-2 text-xs text-zinc-400">已隐藏</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => toggleVisibility(currentSection.key)}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 whitespace-nowrap shrink-0"
            >
              {currentSection.visible ? (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  显示中
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  已隐藏
                </>
              )}
            </button>
          </div>

          {/* EXPERIENCE */}
          {currentSection.key === 'experience' && (
            <div className="space-y-2.5">
              {renderListControls(
                data.experience.map((e) => e.id),
                addExperience,
                '添加经历'
              )}
              {data.experience.length === 0 ? (
                <p className="py-8 text-center text-xs text-zinc-400">
                  暂无工作经历，点击右上角「添加经历」开始填写
                </p>
              ) : (
                data.experience.map((item, idx) => {
                  const titleLine = [item.company.replace(/\n/g, ' '), item.role.replace(/\n/g, ' ')]
                    .filter(Boolean)
                    .join(' · ');
                  const period = [item.startDate, item.endDate].filter(Boolean).join(' – ');
                  const bulletCount = item.bullets.filter((b) => b.trim()).length;
                  const meta = [period, item.location, `${bulletCount} 条成果`]
                    .filter(Boolean)
                    .join(' · ');

                  return renderEntryRow(
                    item.id,
                    idx,
                    data.experience.length,
                    titleLine,
                    meta,
                    () =>
                      onUpdateData((prev) => ({
                        ...prev,
                        experience: moveItem(prev.experience, idx, -1),
                      })),
                    () =>
                      onUpdateData((prev) => ({
                        ...prev,
                        experience: moveItem(prev.experience, idx, 1),
                      })),
                    () => deleteExperience(item.id),
                    <>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>公司名称</label>
                          <textarea
                            rows={Math.max(1, Math.min(4, item.company.split('\n').length))}
                            value={item.company}
                            onKeyDown={(e) =>
                              handleIndentKeyDown(e, item.company, (nextVal) =>
                                updateExperience(item.id, { company: nextVal })
                              )
                            }
                            onChange={(e) =>
                              updateExperience(item.id, { company: e.target.value })
                            }
                            placeholder="例如：云杉科技"
                            className={`${inputClass} resize-y leading-snug`}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>职位名称</label>
                          <textarea
                            rows={Math.max(1, Math.min(4, item.role.split('\n').length))}
                            value={item.role}
                            onKeyDown={(e) =>
                              handleIndentKeyDown(e, item.role, (nextVal) =>
                                updateExperience(item.id, { role: nextVal })
                              )
                            }
                            onChange={(e) =>
                              updateExperience(item.id, { role: e.target.value })
                            }
                            placeholder="例如：产品经理"
                            className={`${inputClass} resize-y leading-snug`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className={labelClass}>开始</label>
                          <input
                            type="text"
                            value={item.startDate}
                            onChange={(e) =>
                              updateExperience(item.id, { startDate: e.target.value })
                            }
                            placeholder="2022.05"
                            className={`${inputClass} tabular-nums`}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>结束</label>
                          <input
                            type="text"
                            value={item.endDate}
                            onChange={(e) =>
                              updateExperience(item.id, { endDate: e.target.value })
                            }
                            placeholder="至今"
                            className={`${inputClass} tabular-nums`}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>城市</label>
                          <input
                            type="text"
                            value={item.location}
                            onChange={(e) =>
                              updateExperience(item.id, { location: e.target.value })
                            }
                            placeholder="上海"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div className="space-y-2 pt-1">
                        <label className="block text-xs font-medium text-zinc-500">
                          工作成果（Enter 换行 · Tab 缩进 · Shift+Tab 取消）
                        </label>
                        {item.bullets.map((bullet, bIdx) => (
                          <div key={bIdx} className="flex items-start gap-1.5">
                            <textarea
                              rows={2}
                              value={bullet}
                              onKeyDown={(e) =>
                                handleIndentKeyDown(e, bullet, (nextVal) => {
                                  const next = [...item.bullets];
                                  next[bIdx] = nextVal;
                                  updateExperience(item.id, { bullets: next });
                                })
                              }
                              onChange={(e) => {
                                const next = [...item.bullets];
                                next[bIdx] = e.target.value;
                                updateExperience(item.id, { bullets: next });
                              }}
                              placeholder="动作 + 方法 + 可量化结果"
                              className={`${inputClass} resize-y text-xs leading-relaxed`}
                            />
                            <button
                              type="button"
                              aria-label="删除要点"
                              onClick={() => {
                                const next = item.bullets.filter((_, i) => i !== bIdx);
                                updateExperience(item.id, {
                                  bullets: next.length > 0 ? next : [''],
                                });
                              }}
                              className="mt-2 rounded p-1 text-zinc-400 hover:bg-white hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            updateExperience(item.id, { bullets: [...item.bullets, ''] })
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-900"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          添加一条成果
                        </button>
                      </div>
                    </>
                  );
                })
              )}
            </div>
          )}

          {/* PROJECTS */}
          {currentSection.key === 'projects' && (
            <div className="space-y-2.5">
              {renderListControls(
                data.projects.map((p) => p.id),
                addProject,
                '添加项目'
              )}
              {data.projects.length === 0 ? (
                <p className="py-8 text-center text-xs text-zinc-400">
                  暂无项目经历，点击右上角「添加项目」开始填写
                </p>
              ) : (
                data.projects.map((item, idx) => {
                  const titleLine = [item.name.replace(/\n/g, ' '), item.role.replace(/\n/g, ' ')]
                    .filter(Boolean)
                    .join(' · ');
                  const bulletCount = item.bullets.filter((b) => b.trim()).length;
                  const meta = [item.period, `${bulletCount} 条亮点`].filter(Boolean).join(' · ');

                  return renderEntryRow(
                    item.id,
                    idx,
                    data.projects.length,
                    titleLine,
                    meta,
                    () =>
                      onUpdateData((prev) => ({
                        ...prev,
                        projects: moveItem(prev.projects, idx, -1),
                      })),
                    () =>
                      onUpdateData((prev) => ({
                        ...prev,
                        projects: moveItem(prev.projects, idx, 1),
                      })),
                    () => deleteProject(item.id),
                    <>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>项目名称</label>
                          <textarea
                            rows={Math.max(1, Math.min(4, item.name.split('\n').length))}
                            value={item.name}
                            onKeyDown={(e) =>
                              handleIndentKeyDown(e, item.name, (nextVal) =>
                                updateProject(item.id, { name: nextVal })
                              )
                            }
                            onChange={(e) => updateProject(item.id, { name: e.target.value })}
                            placeholder="例如：协作引擎 2.0"
                            className={`${inputClass} resize-y leading-snug`}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>担任角色</label>
                          <textarea
                            rows={Math.max(1, Math.min(4, item.role.split('\n').length))}
                            value={item.role}
                            onKeyDown={(e) =>
                              handleIndentKeyDown(e, item.role, (nextVal) =>
                                updateProject(item.id, { role: nextVal })
                              )
                            }
                            onChange={(e) => updateProject(item.id, { role: e.target.value })}
                            placeholder="例如：核心负责人"
                            className={`${inputClass} resize-y leading-snug`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>项目时间</label>
                          <input
                            type="text"
                            value={item.period}
                            onChange={(e) => updateProject(item.id, { period: e.target.value })}
                            placeholder="2024.01 – 2024.08"
                            className={`${inputClass} tabular-nums`}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>关键词 / 技术栈</label>
                          <input
                            type="text"
                            value={item.techOrMeta}
                            onChange={(e) =>
                              updateProject(item.id, { techOrMeta: e.target.value })
                            }
                            placeholder="React · TypeScript"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>项目链接（选填）</label>
                        <input
                          type="text"
                          value={item.link}
                          onChange={(e) => updateProject(item.id, { link: e.target.value })}
                          placeholder="github.com/..."
                          className={inputClass}
                        />
                      </div>

                      <div className="space-y-2 pt-1">
                        <label className="block text-xs font-medium text-zinc-500">
                          项目亮点（Enter 换行 · Tab 缩进 · Shift+Tab 取消）
                        </label>
                        {item.bullets.map((bullet, bIdx) => (
                          <div key={bIdx} className="flex items-start gap-1.5">
                            <textarea
                              rows={2}
                              value={bullet}
                              onKeyDown={(e) =>
                                handleIndentKeyDown(e, bullet, (nextVal) => {
                                  const next = [...item.bullets];
                                  next[bIdx] = nextVal;
                                  updateProject(item.id, { bullets: next });
                                })
                              }
                              onChange={(e) => {
                                const next = [...item.bullets];
                                next[bIdx] = e.target.value;
                                updateProject(item.id, { bullets: next });
                              }}
                              placeholder="背景难点、个人方案与最终产出"
                              className={`${inputClass} resize-y text-xs leading-relaxed`}
                            />
                            <button
                              type="button"
                              aria-label="删除要点"
                              onClick={() => {
                                const next = item.bullets.filter((_, i) => i !== bIdx);
                                updateProject(item.id, {
                                  bullets: next.length > 0 ? next : [''],
                                });
                              }}
                              className="mt-2 rounded p-1 text-zinc-400 hover:bg-white hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            updateProject(item.id, { bullets: [...item.bullets, ''] })
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-900"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          添加一条亮点
                        </button>
                      </div>
                    </>
                  );
                })
              )}
            </div>
          )}

          {/* EDUCATION */}
          {currentSection.key === 'education' && (
            <div className="space-y-2.5">
              {renderListControls(
                data.education.map((e) => e.id),
                addEducation,
                '添加学历'
              )}
              {data.education.length === 0 ? (
                <p className="py-8 text-center text-xs text-zinc-400">
                  暂无教育背景，点击右上角「添加学历」开始填写
                </p>
              ) : (
                data.education.map((item, idx) => {
                  const titleLine = [item.school, item.major].filter(Boolean).join(' · ');
                  const period = [item.startDate, item.endDate].filter(Boolean).join(' – ');
                  const meta = [item.degree, period].filter(Boolean).join(' · ');

                  return renderEntryRow(
                    item.id,
                    idx,
                    data.education.length,
                    titleLine,
                    meta,
                    () =>
                      onUpdateData((prev) => ({
                        ...prev,
                        education: moveItem(prev.education, idx, -1),
                      })),
                    () =>
                      onUpdateData((prev) => ({
                        ...prev,
                        education: moveItem(prev.education, idx, 1),
                      })),
                    () => deleteEducation(item.id),
                    <>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>学校名称</label>
                          <input
                            type="text"
                            value={item.school}
                            onChange={(e) =>
                              updateEducation(item.id, { school: e.target.value })
                            }
                            placeholder="例如：浙江大学"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>学历</label>
                          <input
                            type="text"
                            value={item.degree}
                            onChange={(e) =>
                              updateEducation(item.id, { degree: e.target.value })
                            }
                            placeholder="学士 / 硕士 / 博士"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className={labelClass}>专业</label>
                          <input
                            type="text"
                            value={item.major}
                            onChange={(e) =>
                              updateEducation(item.id, { major: e.target.value })
                            }
                            placeholder="软件工程"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>入学</label>
                          <input
                            type="text"
                            value={item.startDate}
                            onChange={(e) =>
                              updateEducation(item.id, { startDate: e.target.value })
                            }
                            placeholder="2018.09"
                            className={`${inputClass} tabular-nums`}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>毕业</label>
                          <input
                            type="text"
                            value={item.endDate}
                            onChange={(e) =>
                              updateEducation(item.id, { endDate: e.target.value })
                            }
                            placeholder="2022.06"
                            className={`${inputClass} tabular-nums`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>成绩与荣誉（选填）</label>
                        <textarea
                          rows={2}
                          value={item.highlights}
                          onKeyDown={(e) =>
                            handleIndentKeyDown(e, item.highlights, (nextVal) =>
                              updateEducation(item.id, { highlights: nextVal })
                            )
                          }
                          onChange={(e) =>
                            updateEducation(item.id, { highlights: e.target.value })
                          }
                          placeholder="GPA 3.8/4.0 · 奖学金 · 主修课程"
                          className={`${inputClass} resize-y text-xs leading-relaxed`}
                        />
                      </div>
                    </>
                  );
                })
              )}
            </div>
          )}

          {/* SKILLS */}
          {currentSection.key === 'skills' && (
            <div className="space-y-2.5">
              {renderListControls(
                data.skills.map((s) => s.id),
                addSkill,
                '添加分类'
              )}
              {data.skills.length === 0 ? (
                <p className="py-8 text-center text-xs text-zinc-400">
                  暂无技能分类，点击右上角「添加分类」开始填写
                </p>
              ) : (
                data.skills.map((group, idx) =>
                  renderEntryRow(
                    group.id,
                    idx,
                    data.skills.length,
                    group.category || '技能分类',
                    group.items.replace(/\n/g, ' '),
                    () =>
                      onUpdateData((prev) => ({
                        ...prev,
                        skills: moveItem(prev.skills, idx, -1),
                      })),
                    () =>
                      onUpdateData((prev) => ({
                        ...prev,
                        skills: moveItem(prev.skills, idx, 1),
                      })),
                    () => deleteSkill(group.id),
                    <>
                      <div>
                        <label className={labelClass}>分类名称</label>
                        <input
                          type="text"
                          value={group.category}
                          onChange={(e) => updateSkill(group.id, { category: e.target.value })}
                          placeholder="例如：核心技术"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>技能内容</label>
                        <textarea
                          rows={2}
                          value={group.items}
                          onKeyDown={(e) =>
                            handleIndentKeyDown(e, group.items, (nextVal) =>
                              updateSkill(group.id, { items: nextVal })
                            )
                          }
                          onChange={(e) => updateSkill(group.id, { items: e.target.value })}
                          placeholder="用顿号或逗号分隔，支持 Enter 换行与 Tab 缩进"
                          className={`${inputClass} resize-y text-xs leading-relaxed`}
                        />
                      </div>
                    </>
                  )
                )
              )}
            </div>
          )}

          {/* AWARDS */}
          {currentSection.key === 'awards' && (
            <div className="space-y-2.5">
              {renderListControls(
                data.awards.map((a) => a.id),
                addAward,
                '添加荣誉'
              )}
              {data.awards.length === 0 ? (
                <p className="py-8 text-center text-xs text-zinc-400">
                  暂无荣誉证书，点击右上角「添加荣誉」开始填写
                </p>
              ) : (
                data.awards.map((award, idx) =>
                  renderEntryRow(
                    award.id,
                    idx,
                    data.awards.length,
                    award.title.replace(/\n/g, ' '),
                    [award.issuer.replace(/\n/g, ' '), award.date.replace(/\n/g, ' ')].filter(Boolean).join(' · '),
                    () =>
                      onUpdateData((prev) => ({
                        ...prev,
                        awards: moveItem(prev.awards, idx, -1),
                      })),
                    () =>
                      onUpdateData((prev) => ({
                        ...prev,
                        awards: moveItem(prev.awards, idx, 1),
                      })),
                    () => deleteAward(award.id),
                    <>
                      <div>
                        <label className={labelClass}>奖项或证书名称</label>
                        <textarea
                          rows={Math.max(1, Math.min(4, award.title.split('\n').length))}
                          value={award.title}
                          onKeyDown={(e) =>
                            handleIndentKeyDown(e, award.title, (nextVal) =>
                              updateAward(award.id, { title: nextVal })
                            )
                          }
                          onChange={(e) => updateAward(award.id, { title: e.target.value })}
                          placeholder="Enter 换行 · Tab 缩进"
                          className={`${inputClass} resize-y leading-snug`}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className={labelClass}>颁发机构</label>
                          <textarea
                            rows={Math.max(1, Math.min(4, award.issuer.split('\n').length))}
                            value={award.issuer}
                            onKeyDown={(e) =>
                              handleIndentKeyDown(e, award.issuer, (nextVal) =>
                                updateAward(award.id, { issuer: nextVal })
                              )
                            }
                            onChange={(e) => updateAward(award.id, { issuer: e.target.value })}
                            placeholder="颁发机构"
                            className={`${inputClass} resize-y leading-snug`}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>获得时间</label>
                          <textarea
                            rows={Math.max(1, Math.min(4, award.date.split('\n').length))}
                            value={award.date}
                            onKeyDown={(e) =>
                              handleIndentKeyDown(e, award.date, (nextVal) =>
                                updateAward(award.id, { date: nextVal })
                              )
                            }
                            onChange={(e) => updateAward(award.id, { date: e.target.value })}
                            placeholder="2024.01（Enter 换行）"
                            className={`${inputClass} resize-y leading-snug tabular-nums`}
                          />
                        </div>
                      </div>
                    </>
                  )
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
