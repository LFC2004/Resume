import { useRef, useState, ChangeEvent } from 'react';
import {
  Copy,
  Download,
  FilePlus2,
  Trash2,
  Upload,
  Check,
  FileText,
} from 'lucide-react';
import { DraftRecord, ResumeData } from '../types/resume';
import { PRESET_LIST } from '../data/presets';
import {
  exportResumeToJson,
  formatResumeAsPlainText,
  normalizeResumeData,
} from '../utils/storage';

interface EditorManageProps {
  drafts: DraftRecord[];
  activeDraft: DraftRecord;
  onSelectDraft: (id: string) => void;
  onRenameDraft: (id: string, title: string) => void;
  onCreateFromPreset: (presetData: ResumeData, title: string) => void;
  onDuplicateDraft: (id: string) => void;
  onDeleteDraft: (id: string) => void;
  onImportData: (data: ResumeData, title: string) => void;
  onNotify: (message: string) => void;
}

export function EditorManage({
  drafts,
  activeDraft,
  onSelectDraft,
  onRenameDraft,
  onCreateFromPreset,
  onDuplicateDraft,
  onDeleteDraft,
  onImportData,
  onNotify,
}: EditorManageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const normalized = normalizeResumeData(parsed);
        if (!normalized) {
          onNotify('文件格式不正确，请选择本工具导出的 JSON 文件');
          return;
        }
        const title = file.name.replace(/\.json$/i, '') || '导入的简历';
        onImportData(normalized, title);
        onNotify('已导入简历数据并新建草稿');
      } catch {
        onNotify('解析 JSON 失败，请检查文件内容');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleCopyPlainText = async () => {
    const text = formatResumeAsPlainText(activeDraft.data);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      onNotify('已复制纯文本版简历，可直接粘贴到招聘平台');
      window.setTimeout(() => setCopiedText(false), 2000);
    } catch {
      onNotify('复制失败，请手动选中预览文字复制');
    }
  };

  const formatTime = (timestamp: number) => {
    const d = new Date(timestamp);
    return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-base font-semibold text-zinc-900">草稿与导入导出</h2>
        <p className="mt-1 text-xs text-zinc-500">
          所有内容自动保存在当前浏览器本地，支持备份 JSON 与切换多份定向简历。
        </p>
      </div>

      {/* Current Draft Rename & Backup */}
      <div className="space-y-3 border-b border-zinc-100 pb-6">
        <label htmlFor="draft-title" className="block text-xs font-medium text-zinc-700">
          当前草稿名称
        </label>
        <input
          id="draft-title"
          type="text"
          value={activeDraft.title}
          onChange={(e) => onRenameDraft(activeDraft.id, e.target.value)}
          className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
        />

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              exportResumeToJson(activeDraft.data, activeDraft.title);
              onNotify('已下载 JSON 备份文件');
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            导出 JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-50 whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            导入 JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        <button
          type="button"
          onClick={handleCopyPlainText}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 whitespace-nowrap"
        >
          {copiedText ? (
            <>
              <Check className="h-3.5 w-3.5 text-zinc-900" />
              已复制纯文本简历
            </>
          ) : (
            <>
              <FileText className="h-3.5 w-3.5" />
              复制纯文本版（便于粘贴至招聘网站）
            </>
          )}
        </button>
      </div>

      {/* Saved Drafts */}
      <div className="space-y-3 border-b border-zinc-100 pb-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-700">本地草稿</span>
          <span className="text-xs text-zinc-400 tabular-nums">{drafts.length} 份</span>
        </div>

        <div className="divide-y divide-zinc-100 rounded-lg ring-1 ring-zinc-200">
          {drafts.map((draft) => {
            const isActive = draft.id === activeDraft.id;
            const confirming = confirmDeleteId === draft.id;
            return (
              <div
                key={draft.id}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 ${
                  isActive ? 'bg-zinc-50' : 'bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectDraft(draft.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div
                    className={`truncate text-sm ${
                      isActive ? 'font-semibold text-zinc-900' : 'font-medium text-zinc-700'
                    }`}
                  >
                    {draft.title || '未命名简历'}
                  </div>
                  <div className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                    {formatTime(draft.updatedAt)}
                    {isActive && ' · 当前编辑'}
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-1">
                  {confirming ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteDraft(draft.id);
                          setConfirmDeleteId(null);
                        }}
                        className="rounded bg-red-600 px-2 py-1 text-xs font-medium text-white hover:bg-red-700 whitespace-nowrap"
                      >
                        确认删除
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded px-2 py-1 text-xs text-zinc-500 hover:bg-zinc-100 whitespace-nowrap"
                      >
                        取消
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        aria-label="复制草稿"
                        onClick={() => onDuplicateDraft(draft.id)}
                        className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      {drafts.length > 1 && (
                        <button
                          type="button"
                          aria-label="删除草稿"
                          onClick={() => setConfirmDeleteId(draft.id)}
                          className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Presets */}
      <div className="space-y-3">
        <span className="block text-xs font-medium text-zinc-700">从模板新建草稿</span>
        <div className="space-y-2">
          {PRESET_LIST.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onCreateFromPreset(preset.data, preset.name);
                onNotify(`已新建「${preset.name}」`);
              }}
              className="flex w-full items-center justify-between gap-3 rounded-lg bg-white px-3.5 py-2.5 text-left ring-1 ring-zinc-200 transition-colors hover:bg-zinc-50"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-zinc-900">{preset.name}</div>
                <div className="mt-0.5 text-xs text-zinc-500">{preset.subtitle}</div>
              </div>
              <FilePlus2 className="h-4 w-4 shrink-0 text-zinc-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
