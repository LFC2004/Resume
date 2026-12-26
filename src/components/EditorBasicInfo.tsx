import { useRef, ChangeEvent } from 'react';
import { Upload, X, User } from 'lucide-react';
import { BasicInfo, ResumeStyle } from '../types/resume';
import { handleIndentKeyDown } from '../utils/textareaIndent';

interface EditorBasicInfoProps {
  basic: BasicInfo;
  summary: string;
  style: ResumeStyle;
  onChangeBasic: (patch: Partial<BasicInfo>) => void;
  onChangeSummary: (value: string) => void;
  onChangeStyle: (patch: Partial<ResumeStyle>) => void;
}

const inputClass =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10';

const labelClass = 'block text-xs font-medium text-zinc-600 mb-1.5';

export function EditorBasicInfo({
  basic,
  summary,
  style,
  onChangeBasic,
  onChangeSummary,
  onChangeStyle,
}: EditorBasicInfoProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeBasic({ photoDataUrl: reader.result });
        onChangeStyle({ showPhoto: true });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-zinc-900">基本信息</h2>
        <p className="mt-1 text-xs text-zinc-500">填写你的核心联络方式与求职意向，右侧纸面将实时更新。</p>
      </div>

      {/* Identity */}
      <div className="space-y-4 border-b border-zinc-100 pb-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="field-name" className={labelClass}>
              姓名
            </label>
            <input
              id="field-name"
              type="text"
              value={basic.fullName}
              onChange={(e) => onChangeBasic({ fullName: e.target.value })}
              placeholder="例如：林知夏"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="field-exp" className={labelClass}>
              工作年限
            </label>
            <input
              id="field-exp"
              type="text"
              value={basic.yearsOfExp}
              onChange={(e) => onChangeBasic({ yearsOfExp: e.target.value })}
              placeholder="例如：5 年经验"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="field-title" className={labelClass}>
            求职岗位 / 个人头衔
          </label>
          <input
            id="field-title"
            type="text"
            value={basic.jobTitle}
            onChange={(e) => onChangeBasic({ jobTitle: e.target.value })}
            placeholder="例如：高级产品经理 · B 端协作平台"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="field-phone" className={labelClass}>
              手机号码
            </label>
            <input
              id="field-phone"
              type="text"
              value={basic.phone}
              onChange={(e) => onChangeBasic({ phone: e.target.value })}
              placeholder="138-0000-0000"
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="field-email" className={labelClass}>
              电子邮箱
            </label>
            <input
              id="field-email"
              type="email"
              value={basic.email}
              onChange={(e) => onChangeBasic({ email: e.target.value })}
              placeholder="name@example.com"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="field-city" className={labelClass}>
              期望城市
            </label>
            <input
              id="field-city"
              type="text"
              value={basic.city}
              onChange={(e) => onChangeBasic({ city: e.target.value })}
              placeholder="例如：上海"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="field-status" className={labelClass}>
              求职状态
            </label>
            <input
              id="field-status"
              type="text"
              value={basic.ageOrStatus}
              onChange={(e) => onChangeBasic({ ageOrStatus: e.target.value })}
              placeholder="例如：随时到岗"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="field-website" className={labelClass}>
            个人主页 / 作品集 / GitHub（选填）
          </label>
          <input
            id="field-website"
            type="text"
            value={basic.website}
            onChange={(e) => onChangeBasic({ website: e.target.value })}
            placeholder="例如：github.com/username"
            className={inputClass}
          />
        </div>
      </div>

      {/* Photo option */}
      <div className="space-y-3 border-b border-zinc-100 pb-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-zinc-800">证件照</span>
            <p className="mt-0.5 text-xs text-zinc-500">可选，建议上传清晰浅底头像</p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-700">
            <input
              type="checkbox"
              checked={style.showPhoto}
              onChange={(e) => onChangeStyle({ showPhoto: e.target.checked })}
              className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900/20"
            />
            显示照片
          </label>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
            {basic.photoDataUrl ? (
              <img
                src={basic.photoDataUrl}
                alt="个人照片预览"
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-6 w-6 text-zinc-300" />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              {basic.photoDataUrl ? '更换照片' : '上传照片'}
            </button>
            {basic.photoDataUrl && (
              <button
                type="button"
                onClick={() => {
                  onChangeBasic({ photoDataUrl: undefined });
                  onChangeStyle({ showPhoto: false });
                }}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 whitespace-nowrap shrink-0"
              >
                <X className="h-3.5 w-3.5" />
                移除
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Personal summary */}
      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <label htmlFor="field-summary" className="text-xs font-medium text-zinc-800">
            个人简介
          </label>
          <span className="text-xs text-zinc-400 tabular-nums">{summary.length} 字</span>
        </div>
        <textarea
          id="field-summary"
          rows={5}
          value={summary}
          onKeyDown={(e) => handleIndentKeyDown(e, summary, onChangeSummary)}
          onChange={(e) => onChangeSummary(e.target.value)}
          placeholder="用 2–4 句话概括你的核心经验、擅长领域与最具代表性的业务成果……"
          className={`${inputClass} resize-y leading-relaxed`}
        />
        <p className="text-xs text-zinc-500">
          建议包含：从业年限 · 核心方向 · 量化代表成果（Enter 换行，Tab 缩进）
        </p>
      </div>
    </div>
  );
}
