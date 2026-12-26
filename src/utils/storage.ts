import { DEFAULT_SECTIONS, DraftRecord, ResumeData } from '../types/resume';
import { cloneResumeData, PRODUCT_MANAGER_PRESET } from '../data/presets';

const STORAGE_KEY_DRAFTS = 'zhijian_resume_drafts_v1';
const STORAGE_KEY_ACTIVE = 'zhijian_resume_active_v1';

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeResumeData(raw: unknown): ResumeData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<ResumeData>;
  if (!obj.basic || typeof obj.basic !== 'object') return null;

  return {
    basic: {
      fullName: String(obj.basic.fullName ?? ''),
      jobTitle: String(obj.basic.jobTitle ?? ''),
      phone: String(obj.basic.phone ?? ''),
      email: String(obj.basic.email ?? ''),
      city: String(obj.basic.city ?? ''),
      website: String(obj.basic.website ?? ''),
      yearsOfExp: String(obj.basic.yearsOfExp ?? ''),
      ageOrStatus: String(obj.basic.ageOrStatus ?? ''),
      photoDataUrl: typeof obj.basic.photoDataUrl === 'string' ? obj.basic.photoDataUrl : undefined,
    },
    summary: String(obj.summary ?? ''),
    experience: Array.isArray(obj.experience) ? obj.experience : [],
    projects: Array.isArray(obj.projects) ? obj.projects : [],
    education: Array.isArray(obj.education) ? obj.education : [],
    skills: Array.isArray(obj.skills) ? obj.skills : [],
    awards: Array.isArray(obj.awards) ? obj.awards : [],
    sections:
      Array.isArray(obj.sections) && obj.sections.length > 0
        ? obj.sections
        : DEFAULT_SECTIONS.map((s) => ({ ...s })),
    style: {
      template: obj.style?.template ?? 'classic',
      font: obj.style?.font ?? 'sans',
      accentColor: obj.style?.accentColor ?? '#1E3A5F',
      density: obj.style?.density ?? 'normal',
      margin: obj.style?.margin ?? 'normal',
      showPhoto: Boolean(obj.style?.showPhoto ?? false),
      fitOnePage: Boolean(obj.style?.fitOnePage ?? false),
      verticalAlign: obj.style?.verticalAlign === 'center' ? 'center' : 'top',
      sidebarWidthMm:
        typeof obj.style?.sidebarWidthMm === 'number' && Number.isFinite(obj.style.sidebarWidthMm)
          ? Math.min(86, Math.max(46, obj.style.sidebarWidthMm))
          : undefined,
    },
  };
}

export function loadInitialWorkspace(): { drafts: DraftRecord[]; activeId: string } {
  try {
    const rawDrafts = localStorage.getItem(STORAGE_KEY_DRAFTS);
    const rawActive = localStorage.getItem(STORAGE_KEY_ACTIVE);
    if (rawDrafts) {
      const parsed = JSON.parse(rawDrafts) as DraftRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const cleaned = parsed
          .map((d) => {
            const data = normalizeResumeData(d.data);
            if (!data) return null;
            return {
              id: String(d.id || createId('draft')),
              title: String(d.title || '未命名简历'),
              updatedAt: Number(d.updatedAt || Date.now()),
              data,
            };
          })
          .filter((d): d is DraftRecord => d !== null);

        if (cleaned.length > 0) {
          const validActive = cleaned.some((d) => d.id === rawActive) ? rawActive! : cleaned[0].id;
          return { drafts: cleaned, activeId: validActive };
        }
      }
    }
  } catch {
    // Ignore storage read errors and fall back to default preset
  }

  const starter: DraftRecord = {
    id: createId('draft'),
    title: '林知夏 · 产品经理简历',
    updatedAt: Date.now(),
    data: cloneResumeData(PRODUCT_MANAGER_PRESET),
  };
  return { drafts: [starter], activeId: starter.id };
}

export function persistWorkspace(drafts: DraftRecord[], activeId: string): void {
  try {
    localStorage.setItem(STORAGE_KEY_DRAFTS, JSON.stringify(drafts));
    localStorage.setItem(STORAGE_KEY_ACTIVE, activeId);
  } catch {
    // Gracefully skip if storage quota is full (e.g. very large photo)
  }
}

export function exportResumeToJson(data: ResumeData, filename: string): void {
  const safeName = filename.trim() || 'resume';
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeName}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatResumeAsPlainText(data: ResumeData): string {
  const lines: string[] = [];
  const { basic } = data;
  lines.push(`${basic.fullName}${basic.jobTitle ? ` | ${basic.jobTitle}` : ''}`);
  const contacts = [basic.phone, basic.email, basic.city, basic.yearsOfExp, basic.website]
    .map((v) => v.trim())
    .filter(Boolean);
  if (contacts.length > 0) {
    lines.push(contacts.join(' · '));
  }
  lines.push('');

  for (const section of data.sections) {
    if (!section.visible) continue;
    if (section.key === 'summary' && data.summary.trim()) {
      lines.push(`【${section.label}】`);
      lines.push(data.summary.trim());
      lines.push('');
    } else if (section.key === 'experience' && data.experience.length > 0) {
      lines.push(`【${section.label}】`);
      for (const item of data.experience) {
        const period = [item.startDate, item.endDate].filter(Boolean).join(' - ');
        lines.push(`${item.company} | ${item.role}${period ? ` (${period})` : ''}`);
        for (const bullet of item.bullets) {
          if (bullet.trim()) lines.push(`- ${bullet.trim()}`);
        }
        lines.push('');
      }
    } else if (section.key === 'projects' && data.projects.length > 0) {
      lines.push(`【${section.label}】`);
      for (const item of data.projects) {
        lines.push(`${item.name}${item.role ? ` | ${item.role}` : ''}${item.period ? ` (${item.period})` : ''}`);
        if (item.techOrMeta.trim()) lines.push(item.techOrMeta.trim());
        for (const bullet of item.bullets) {
          if (bullet.trim()) lines.push(`- ${bullet.trim()}`);
        }
        lines.push('');
      }
    } else if (section.key === 'education' && data.education.length > 0) {
      lines.push(`【${section.label}】`);
      for (const item of data.education) {
        const period = [item.startDate, item.endDate].filter(Boolean).join(' - ');
        lines.push(`${item.school} | ${item.major} · ${item.degree}${period ? ` (${period})` : ''}`);
        if (item.highlights.trim()) lines.push(item.highlights.trim());
      }
      lines.push('');
    } else if (section.key === 'skills' && data.skills.length > 0) {
      lines.push(`【${section.label}】`);
      for (const group of data.skills) {
        if (group.items.trim()) {
          lines.push(`${group.category ? `${group.category}：` : ''}${group.items.trim()}`);
        }
      }
      lines.push('');
    } else if (section.key === 'awards' && data.awards.length > 0) {
      lines.push(`【${section.label}】`);
      for (const award of data.awards) {
        const meta = [award.issuer, award.date].filter(Boolean).join(' · ');
        lines.push(`${award.title}${meta ? `（${meta}）` : ''}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n').trim();
}
