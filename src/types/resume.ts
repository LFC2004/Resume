export type SectionKey = 'summary' | 'experience' | 'projects' | 'education' | 'skills' | 'awards';

export type TemplateId =
  | 'classic'
  | 'sidebar'
  | 'compact'
  | 'banner'
  | 'editorial'
  | 'timeline'
  | 'split'
  | 'split-timeline';
export type FontMode = 'sans' | 'serif' | 'kai' | 'xiaowei' | 'mono' | 'editorial';
export type DensityMode = 'compact' | 'normal' | 'relaxed';
export type MarginMode = 'narrow' | 'normal' | 'wide';
export type VerticalAlignMode = 'top' | 'center';
export type EditorTab = 'content' | 'design' | 'manage';

export interface BasicInfo {
  fullName: string;
  jobTitle: string;
  phone: string;
  email: string;
  city: string;
  website: string;
  yearsOfExp: string;
  ageOrStatus: string;
  photoDataUrl?: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  period: string;
  techOrMeta: string;
  link: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  major: string;
  startDate: string;
  endDate: string;
  highlights: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
}

export interface SectionConfig {
  key: SectionKey;
  label: string;
  visible: boolean;
}

export interface ResumeStyle {
  template: TemplateId;
  font: FontMode;
  accentColor: string;
  density: DensityMode;
  margin: MarginMode;
  showPhoto: boolean;
  fitOnePage?: boolean;
  verticalAlign?: VerticalAlignMode;
  sidebarWidthMm?: number;
}

export interface ResumeData {
  basic: BasicInfo;
  summary: string;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  awards: AwardItem[];
  sections: SectionConfig[];
  style: ResumeStyle;
}

export interface DraftRecord {
  id: string;
  title: string;
  updatedAt: number;
  data: ResumeData;
}

export const ACCENT_COLORS = [
  { name: '墨黑', hex: '#18181B' },
  { name: '炭灰', hex: '#3F3F46' },
  { name: '青灰', hex: '#334155' },
  { name: '岩蓝', hex: '#2C3E50' },
  { name: '藏青', hex: '#1E3A5F' },
  { name: '靛蓝', hex: '#1D4ED8' },
  { name: '海蓝', hex: '#0369A1' },
  { name: '青黛', hex: '#0F766E' },
  { name: '松绿', hex: '#1F4D3E' },
  { name: '苔绿', hex: '#365314' },
  { name: '赭石', hex: '#78350F' },
  { name: '焦糖', hex: '#9A3412' },
  { name: '绛红', hex: '#7F1D1D' },
  { name: '绯红', hex: '#9F1239' },
  { name: '黛紫', hex: '#4C1D95' },
  { name: '梅紫', hex: '#701A75' },
] as const;

export const DEFAULT_SECTIONS: SectionConfig[] = [
  { key: 'summary', label: '个人简介', visible: true },
  { key: 'experience', label: '工作经历', visible: true },
  { key: 'projects', label: '项目经历', visible: true },
  { key: 'education', label: '教育背景', visible: true },
  { key: 'skills', label: '专业技能', visible: true },
  { key: 'awards', label: '荣誉与证书', visible: true },
];
