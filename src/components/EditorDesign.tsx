import { Check, Maximize2 } from 'lucide-react';
import {
  ACCENT_COLORS,
  DensityMode,
  FontMode,
  MarginMode,
  ResumeStyle,
  TemplateId,
  VerticalAlignMode,
} from '../types/resume';

interface EditorDesignProps {
  style: ResumeStyle;
  onChangeStyle: (patch: Partial<ResumeStyle>) => void;
}

const TEMPLATES: Array<{ id: TemplateId; name: string; desc: string }> = [
  { id: 'classic', name: '典雅单栏', desc: '层次清晰，通用各类行业' },
  { id: 'sidebar', name: '现代双栏', desc: '左栏紧凑，右栏突出成果' },
  { id: 'compact', name: '极简紧凑', desc: '高密度排版，适合多经历' },
  { id: 'banner', name: '深色页眉', desc: '整幅色块头图，醒目干练' },
  { id: 'editorial', name: '书刊居中', desc: '居中双线刊头，沉稳雅致' },
  { id: 'timeline', name: '脉络时间轴', desc: '纵向时间连线，经历清晰' },
  { id: 'split', name: '雅致右栏', desc: '左主右辅浅底，阅读顺畅' },
  { id: 'split-timeline', name: '右栏脉络', desc: '左轴脉络清晰，右栏雅致紧凑' },
];

const DENSITY_OPTIONS: Array<{ id: DensityMode; label: string }> = [
  { id: 'compact', label: '紧凑' },
  { id: 'normal', label: '标准' },
  { id: 'relaxed', label: '舒展' },
];

const MARGIN_OPTIONS: Array<{ id: MarginMode; label: string }> = [
  { id: 'narrow', label: '窄边距' },
  { id: 'normal', label: '标准' },
  { id: 'wide', label: '宽边距' },
];

const ALIGN_OPTIONS: Array<{ id: VerticalAlignMode; label: string }> = [
  { id: 'top', label: '靠上对齐' },
  { id: 'center', label: '上下居中' },
];

const FONT_OPTIONS: Array<{ id: FontMode; label: string; sample: string; fontClass: string }> = [
  { id: 'sans', label: '现代黑体', sample: '清晰利落，互联网与商业', fontClass: 'font-sans' },
  { id: 'serif', label: '典雅宋体', sample: '沉稳书卷，金融法务学术', fontClass: 'font-serif' },
  { id: 'kai', label: '温润文楷', sample: '柔和雅致，教育文化咨询', fontClass: 'font-kai' },
  { id: 'xiaowei', label: '小薇雅韵', sample: '笔锋清朗，设计品牌公关', fontClass: 'font-xiaowei' },
  { id: 'mono', label: '极客等宽', sample: '数字齐整，研发数据架构', fontClass: 'font-mono' },
  { id: 'editorial', label: '刊物混排', sample: '英文优雅，外企与管培', fontClass: 'font-editorial' },
];

function TemplateThumbnail({ id, accent }: { id: TemplateId; accent: string }) {
  if (id === 'classic') {
    return (
      <div className="flex h-[74px] w-full flex-col gap-1.5 rounded bg-white p-2 ring-1 ring-inset ring-zinc-200">
        <div className="h-2 w-10 rounded-xs" style={{ backgroundColor: accent }} />
        <div className="h-1 w-16 rounded-xs bg-zinc-300" />
        <div className="h-px w-full" style={{ backgroundColor: accent, opacity: 0.4 }} />
        <div className="h-1.5 w-8 rounded-xs" style={{ backgroundColor: accent, opacity: 0.7 }} />
        <div className="space-y-1">
          <div className="h-1 w-full rounded-xs bg-zinc-200" />
          <div className="h-1 w-5/6 rounded-xs bg-zinc-200" />
        </div>
        <div className="h-1 w-4/5 rounded-xs bg-zinc-200" />
      </div>
    );
  }

  if (id === 'sidebar') {
    return (
      <div className="grid h-[74px] w-full grid-cols-3 gap-1.5 rounded bg-white p-2 ring-1 ring-inset ring-zinc-200">
        <div className="col-span-1 flex flex-col gap-1 border-r border-zinc-200 pr-1.5">
          <div className="flex items-center gap-1">
            <div className="h-4 w-3.5 shrink-0 rounded-xs bg-zinc-200" />
            <div className="h-1.5 w-full rounded-xs" style={{ backgroundColor: accent }} />
          </div>
          <div className="mt-0.5 h-1 w-full rounded-xs bg-zinc-200" />
          <div className="h-1 w-4/5 rounded-xs bg-zinc-200" />
          <div className="mt-1 h-1 w-full rounded-xs bg-zinc-200" />
          <div className="h-1 w-3/4 rounded-xs bg-zinc-200" />
        </div>
        <div className="col-span-2 flex flex-col gap-1.5">
          <div className="h-1.5 w-9 rounded-xs" style={{ backgroundColor: accent, opacity: 0.75 }} />
          <div className="h-1 w-full rounded-xs bg-zinc-200" />
          <div className="h-1 w-11/12 rounded-xs bg-zinc-200" />
          <div className="mt-0.5 h-1.5 w-9 rounded-xs" style={{ backgroundColor: accent, opacity: 0.75 }} />
          <div className="h-1 w-full rounded-xs bg-zinc-200" />
        </div>
      </div>
    );
  }

  if (id === 'compact') {
    return (
      <div className="flex h-[74px] w-full flex-col gap-1 rounded bg-white p-2 ring-1 ring-inset ring-zinc-200">
        <div className="flex items-end justify-between border-b pb-1" style={{ borderColor: accent }}>
          <div className="h-2 w-10 rounded-xs" style={{ backgroundColor: accent }} />
          <div className="h-1 w-10 rounded-xs bg-zinc-300" />
        </div>
        <div className="grid grid-cols-4 gap-1 pt-0.5">
          <div className="h-1 w-full rounded-xs bg-zinc-300" />
          <div className="col-span-3 h-1 w-full rounded-xs bg-zinc-200" />
          <div className="h-1 w-full rounded-xs bg-zinc-300" />
          <div className="col-span-3 h-1 w-5/6 rounded-xs bg-zinc-200" />
          <div className="h-1 w-full rounded-xs bg-zinc-300" />
          <div className="col-span-3 h-1 w-full rounded-xs bg-zinc-200" />
          <div className="h-1 w-full rounded-xs bg-zinc-300" />
          <div className="col-span-3 h-1 w-2/3 rounded-xs bg-zinc-200" />
        </div>
      </div>
    );
  }

  if (id === 'banner') {
    return (
      <div className="flex h-[74px] w-full flex-col overflow-hidden rounded bg-white ring-1 ring-inset ring-zinc-200">
        <div className="flex items-center justify-between px-2 py-2" style={{ backgroundColor: accent }}>
          <div className="space-y-1">
            <div className="h-2 w-11 rounded-xs bg-white" />
            <div className="h-1 w-14 rounded-xs bg-white/60" />
          </div>
          <div className="h-5 w-4 rounded-xs bg-white/25" />
        </div>
        <div className="flex flex-col gap-1 p-2">
          <div className="h-1.5 w-10 rounded-xs" style={{ backgroundColor: accent, opacity: 0.7 }} />
          <div className="h-1 w-full rounded-xs bg-zinc-200" />
          <div className="h-1 w-4/5 rounded-xs bg-zinc-200" />
          <div className="mt-0.5 h-1.5 w-10 rounded-xs" style={{ backgroundColor: accent, opacity: 0.7 }} />
          <div className="h-1 w-5/6 rounded-xs bg-zinc-200" />
        </div>
      </div>
    );
  }

  if (id === 'editorial') {
    return (
      <div className="flex h-[74px] w-full flex-col items-center gap-1 rounded bg-white p-2 ring-1 ring-inset ring-zinc-200">
        <div className="h-2 w-12 rounded-xs" style={{ backgroundColor: accent }} />
        <div className="h-1 w-16 rounded-xs bg-zinc-300" />
        <div className="w-full space-y-0.5 py-0.5">
          <div className="h-px w-full" style={{ backgroundColor: accent, opacity: 0.6 }} />
          <div className="h-px w-full bg-zinc-200" />
        </div>
        <div className="flex w-full flex-col items-start gap-1">
          <div className="mx-auto h-1.5 w-8 rounded-xs" style={{ backgroundColor: accent, opacity: 0.7 }} />
          <div className="h-1 w-full rounded-xs bg-zinc-200" />
          <div className="h-1 w-11/12 rounded-xs bg-zinc-200" />
          <div className="h-1 w-3/4 rounded-xs bg-zinc-200" />
        </div>
      </div>
    );
  }

  if (id === 'timeline') {
    return (
      <div className="flex h-[74px] w-full flex-col gap-1.5 rounded bg-white p-2 ring-1 ring-inset ring-zinc-200">
        <div className="flex items-end justify-between border-b border-zinc-200 pb-1">
          <div className="h-2 w-10 rounded-xs" style={{ backgroundColor: accent }} />
          <div className="h-1 w-12 rounded-xs bg-zinc-300" />
        </div>
        <div className="relative flex flex-1 flex-col justify-between pl-3">
          <div className="absolute inset-y-0.5 left-1 w-px bg-zinc-200" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="relative flex items-center gap-1.5">
              <span
                className="absolute -left-[10px] h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: accent }}
              />
              <div className="h-1 w-full rounded-xs bg-zinc-200" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (id === 'split-timeline') {
    return (
      <div className="grid h-[74px] w-full grid-cols-3 overflow-hidden rounded bg-white ring-1 ring-inset ring-zinc-200">
        <div className="col-span-2 flex flex-col gap-1.5 p-2">
          <div className="flex items-baseline gap-1 border-b border-zinc-200 pb-1">
            <div className="h-2 w-9 rounded-xs" style={{ backgroundColor: accent }} />
            <div className="h-1 w-10 rounded-xs bg-zinc-300" />
          </div>
          <div className="relative flex flex-1 flex-col justify-between pl-2.5">
            <div className="absolute inset-y-0.5 left-[3px] w-px bg-zinc-200" />
            {[0, 1, 2].map((i) => (
              <div key={i} className="relative flex items-center">
                <span
                  className="absolute -left-[9px] h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <div className="h-1 w-full rounded-xs bg-zinc-200" />
              </div>
            ))}
          </div>
        </div>
        <div className="col-span-1 flex flex-col gap-1 border-l border-zinc-200 bg-zinc-100/80 p-2">
          <div className="mx-auto h-4 w-3.5 rounded-xs bg-zinc-300/80" />
          <div className="mt-0.5 h-1 w-full rounded-xs bg-zinc-300/70" />
          <div className="h-1 w-4/5 rounded-xs bg-zinc-300/70" />
          <div className="mt-0.5 h-1 w-full rounded-xs bg-zinc-300/70" />
          <div className="h-1 w-3/4 rounded-xs bg-zinc-300/70" />
        </div>
      </div>
    );
  }

  // split (雅致右栏)
  return (
    <div className="grid h-[74px] w-full grid-cols-3 overflow-hidden rounded bg-white ring-1 ring-inset ring-zinc-200">
      <div className="col-span-2 flex flex-col gap-1.5 p-2">
        <div className="h-2 w-12 rounded-xs" style={{ backgroundColor: accent }} />
        <div className="h-1 w-16 rounded-xs bg-zinc-300" />
        <div className="mt-0.5 h-1.5 w-9 rounded-xs" style={{ backgroundColor: accent, opacity: 0.7 }} />
        <div className="h-1 w-full rounded-xs bg-zinc-200" />
        <div className="h-1 w-5/6 rounded-xs bg-zinc-200" />
        <div className="h-1 w-full rounded-xs bg-zinc-200" />
      </div>
      <div className="col-span-1 flex flex-col gap-1 border-l border-zinc-200 bg-zinc-100/80 p-2">
        <div className="mx-auto h-5 w-4 rounded-xs bg-zinc-300/80" />
        <div className="mt-1 h-1 w-full rounded-xs bg-zinc-300/70" />
        <div className="h-1 w-4/5 rounded-xs bg-zinc-300/70" />
        <div className="mt-1 h-1 w-full rounded-xs bg-zinc-300/70" />
        <div className="h-1 w-3/4 rounded-xs bg-zinc-300/70" />
      </div>
    </div>
  );
}

export function EditorDesign({ style, onChangeStyle }: EditorDesignProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-zinc-900">排版模板与视觉风格</h2>
        <p className="mt-1 text-xs text-zinc-500">
          8 款 A4 打印级版式，切换后所有文字内容完整保留。
        </p>
      </div>

      {/* Template Picker Grid */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-700">版式模板</span>
          <span className="text-xs text-zinc-400 tabular-nums">{TEMPLATES.length} 款</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {TEMPLATES.map((tpl) => {
            const active = style.template === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onChangeStyle({ template: tpl.id })}
                className={`flex flex-col gap-2 rounded-lg p-2 text-left transition-colors ${
                  active
                    ? 'bg-zinc-50 ring-2 ring-zinc-900'
                    : 'bg-white ring-1 ring-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <TemplateThumbnail id={tpl.id} accent={style.accentColor} />
                <div className="px-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-semibold text-zinc-900">
                      {tpl.name}
                    </span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0 text-zinc-900" />}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-zinc-500">{tpl.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent Ink Color (16 curated print inks + custom picker) */}
      <div className="space-y-2.5 border-t border-zinc-100 pt-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-700">主色油墨</span>
          <span className="text-xs text-zinc-400 tabular-nums">{ACCENT_COLORS.length} 色</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {ACCENT_COLORS.map((color) => {
            const active = style.accentColor.toLowerCase() === color.hex.toLowerCase();
            return (
              <button
                key={color.hex}
                type="button"
                onClick={() => onChangeStyle({ accentColor: color.hex })}
                className={`flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors ${
                  active
                    ? 'bg-zinc-100 ring-1 ring-zinc-900'
                    : 'ring-1 ring-transparent hover:bg-zinc-50'
                }`}
              >
                <span
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: color.hex }}
                >
                  {active && <Check className="h-2.5 w-2.5 text-white" />}
                </span>
                <span className="text-xs text-zinc-700 whitespace-nowrap">{color.name}</span>
              </button>
            );
          })}
        </div>

        {/* Custom Color Picker */}
        <label className="flex cursor-pointer items-center justify-between rounded-lg bg-zinc-50 px-2.5 py-2 ring-1 ring-zinc-200 transition-colors hover:bg-zinc-100/80">
          <div className="flex items-center gap-2">
            <span className="relative h-5 w-5 shrink-0 overflow-hidden rounded-full ring-1 ring-zinc-300">
              <span
                aria-hidden="true"
                className="block h-full w-full"
                style={{ backgroundColor: style.accentColor }}
              />
              <input
                type="color"
                aria-label="自定义主色"
                value={
                  /^#[0-9a-fA-F]{6}$/.test(style.accentColor)
                    ? style.accentColor
                    : '#1E3A5F'
                }
                onChange={(e) => onChangeStyle({ accentColor: e.target.value.toUpperCase() })}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </span>
            <span className="text-xs font-medium text-zinc-700">自定义色值</span>
          </div>
          <span className="font-mono text-[11px] text-zinc-500 uppercase tabular-nums">
            {style.accentColor}
          </span>
        </label>
      </div>

      {/* Font Pairing */}
      <div className="space-y-2.5 border-t border-zinc-100 pt-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-700">字体风格</span>
          <span className="text-xs text-zinc-400 tabular-nums">{FONT_OPTIONS.length} 款</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {FONT_OPTIONS.map((font) => {
            const active = style.font === font.id;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() => onChangeStyle({ font: font.id })}
                className={`rounded-lg p-2.5 text-left transition-colors ${
                  active
                    ? 'bg-zinc-50 ring-2 ring-zinc-900'
                    : 'bg-white ring-1 ring-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-sm font-semibold text-zinc-900 ${font.fontClass}`}>
                    {font.label}
                  </span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-zinc-900" />}
                </div>
                <p className={`mt-0.5 text-[11px] leading-snug text-zinc-500 ${font.fontClass}`}>
                  {font.sample}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Density & Margin */}
      <div className="space-y-4 border-t border-zinc-100 pt-5">
        <div className="space-y-2">
          <span className="block text-xs font-medium text-zinc-700">行距与密度</span>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1">
            {DENSITY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeStyle({ density: opt.id })}
                className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  style.density === opt.id
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-zinc-700">页边距</span>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1">
            {MARGIN_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeStyle({ margin: opt.id })}
                className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  style.margin === opt.id
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {(style.template === 'sidebar' ||
          style.template === 'split' ||
          style.template === 'split-timeline') && (() => {
          const isLeftRail = style.template === 'sidebar';
          const defaultWidth = isLeftRail ? 58 : 62;
          const currentWidth = style.sidebarWidthMm ?? defaultWidth;
          return (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-700">
                  {isLeftRail ? '左栏宽度' : '右栏宽度'}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-zinc-500 tabular-nums">
                    {currentWidth.toFixed(0)} mm
                  </span>
                  {Math.abs(currentWidth - defaultWidth) >= 0.5 && (
                    <button
                      type="button"
                      onClick={() => onChangeStyle({ sidebarWidthMm: undefined })}
                      className="text-[11px] text-zinc-500 underline underline-offset-2 hover:text-zinc-900"
                    >
                      重置
                    </button>
                  )}
                </div>
              </div>
              <input
                type="range"
                min={46}
                max={86}
                step={1}
                value={currentWidth}
                aria-label={isLeftRail ? '调整左栏宽度' : '调整右栏宽度'}
                onChange={(e) => onChangeStyle({ sidebarWidthMm: Number(e.target.value) })}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-900"
              />
              <p className="text-[11px] text-zinc-400">
                也可直接在右侧预览画布上左右拖动中缝分界线（双击恢复默认）。
              </p>
            </div>
          );
        })()}
      </div>

      {/* Auto-fit & Vertical Balance */}
      <div className="space-y-4 border-t border-zinc-100 pt-5">
        <div className="space-y-2">
          <span className="block text-xs font-medium text-zinc-700">页面适应</span>
          <button
            type="button"
            onClick={() => onChangeStyle({ fitOnePage: !style.fitOnePage })}
            className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
              style.fitOnePage
                ? 'bg-zinc-900 text-white'
                : 'bg-zinc-50 text-zinc-800 ring-1 ring-zinc-200 hover:bg-zinc-100'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Maximize2 className="h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold">自适应 A4 一页</div>
                <div
                  className={`mt-0.5 text-[11px] leading-snug ${
                    style.fitOnePage ? 'text-white/75' : 'text-zinc-500'
                  }`}
                >
                  内容超出时自动按比例收进单页，保留完整边距
                </div>
              </div>
            </div>
            <span
              className={`shrink-0 text-[11px] font-medium ${
                style.fitOnePage ? 'text-white' : 'text-zinc-400'
              }`}
            >
              {style.fitOnePage ? '已开启' : '未开启'}
            </span>
          </button>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-zinc-700">垂直分布</span>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-100 p-1">
            {ALIGN_OPTIONS.map((opt) => {
              const active = (style.verticalAlign ?? 'top') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeStyle({ verticalAlign: opt.id })}
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-zinc-400">
            单页内容未满时选择「上下居中」，可让顶部与底部留白对称均衡。
          </p>
        </div>
      </div>
    </div>
  );
}
