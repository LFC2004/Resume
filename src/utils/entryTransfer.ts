import {
  AwardItem,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeData,
  SkillGroup,
} from '../types/resume';
import { createId } from './storage';

export type ListSectionKey = 'experience' | 'projects' | 'education' | 'skills' | 'awards';

type AnyEntry = ExperienceItem | ProjectItem | EducationItem | SkillGroup | AwardItem;

function splitPeriod(period: string): { startDate: string; endDate: string } {
  const parts = period
    .split(/\s*[–—\-~至]\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return { startDate: parts[0], endDate: parts[1] };
  }
  if (parts.length === 1) {
    return { startDate: parts[0], endDate: '' };
  }
  return { startDate: '', endDate: '' };
}

function joinPeriod(startDate: string, endDate: string): string {
  return [startDate.trim(), endDate.trim()].filter(Boolean).join(' – ');
}

function convertEntryToTarget(
  fromSection: ListSectionKey,
  item: AnyEntry,
  toSection: ListSectionKey
): AnyEntry {
  // Normalize source fields
  let title = '';
  let subtitle = '';
  let extra = '';
  let startDate = '';
  let endDate = '';
  let period = '';
  let link = '';
  let lines: string[] = [];

  if (fromSection === 'experience') {
    const exp = item as ExperienceItem;
    title = exp.company;
    subtitle = exp.role;
    extra = exp.location;
    startDate = exp.startDate;
    endDate = exp.endDate;
    period = joinPeriod(exp.startDate, exp.endDate);
    lines = exp.bullets.filter((b) => b.trim().length > 0);
  } else if (fromSection === 'projects') {
    const proj = item as ProjectItem;
    title = proj.name;
    subtitle = proj.role;
    extra = proj.techOrMeta;
    period = proj.period;
    const split = splitPeriod(proj.period);
    startDate = split.startDate;
    endDate = split.endDate;
    link = proj.link;
    lines = proj.bullets.filter((b) => b.trim().length > 0);
  } else if (fromSection === 'education') {
    const edu = item as EducationItem;
    title = edu.school;
    subtitle = edu.major;
    extra = edu.degree;
    startDate = edu.startDate;
    endDate = edu.endDate;
    period = joinPeriod(edu.startDate, edu.endDate);
    lines = edu.highlights ? [edu.highlights] : [];
  } else if (fromSection === 'skills') {
    const skill = item as SkillGroup;
    title = skill.category;
    lines = skill.items ? [skill.items] : [];
  } else if (fromSection === 'awards') {
    const award = item as AwardItem;
    title = award.title;
    subtitle = award.issuer;
    period = award.date;
    endDate = award.date;
  }

  // Construct destination shape preserving all meaningful content
  if (toSection === 'experience') {
    return {
      id: createId('exp'),
      company: title,
      role: subtitle,
      location: extra,
      startDate,
      endDate,
      bullets: lines.length > 0 ? lines : [''],
    } satisfies ExperienceItem;
  }

  if (toSection === 'projects') {
    return {
      id: createId('proj'),
      name: title,
      role: subtitle,
      period,
      techOrMeta: extra,
      link,
      bullets: lines.length > 0 ? lines : [''],
    } satisfies ProjectItem;
  }

  if (toSection === 'education') {
    return {
      id: createId('edu'),
      school: title,
      degree: extra,
      major: subtitle,
      startDate,
      endDate,
      highlights: lines.join('\n'),
    } satisfies EducationItem;
  }

  if (toSection === 'skills') {
    const mergedItems = [subtitle, extra, ...lines].filter(Boolean).join('\n');
    return {
      id: createId('skill'),
      category: title || '技能',
      items: mergedItems,
    } satisfies SkillGroup;
  }

  // awards
  const issuerParts = [subtitle, extra, lines.join('；')].filter(Boolean);
  return {
    id: createId('award'),
    title: title || lines[0] || '',
    issuer: issuerParts.join(' · '),
    date: period || endDate || startDate,
  } satisfies AwardItem;
}

export function moveEntryInResume(
  prev: ResumeData,
  fromSection: ListSectionKey,
  fromId: string,
  toSection: ListSectionKey,
  toId: string | null,
  position: 'before' | 'after'
): ResumeData {
  if (fromSection === toSection) {
    if (!toId || fromId === toId) return prev;
    const list = [...prev[fromSection]] as AnyEntry[];
    const fromIndex = list.findIndex((item) => item.id === fromId);
    if (fromIndex === -1) return prev;
    const [moved] = list.splice(fromIndex, 1);
    const targetIndex = list.findIndex((item) => item.id === toId);
    if (targetIndex === -1) return prev;
    const insertIndex = position === 'before' ? targetIndex : targetIndex + 1;
    list.splice(insertIndex, 0, moved);
    return { ...prev, [fromSection]: list };
  }

  // Cross-section transfer
  const sourceList = [...prev[fromSection]] as AnyEntry[];
  const fromIndex = sourceList.findIndex((item) => item.id === fromId);
  if (fromIndex === -1) return prev;

  const [moved] = sourceList.splice(fromIndex, 1);
  const converted = convertEntryToTarget(fromSection, moved, toSection);

  const destList = [...prev[toSection]] as AnyEntry[];
  if (toId) {
    const targetIndex = destList.findIndex((item) => item.id === toId);
    if (targetIndex !== -1) {
      const insertIndex = position === 'before' ? targetIndex : targetIndex + 1;
      destList.splice(insertIndex, 0, converted);
    } else {
      destList.push(converted);
    }
  } else {
    destList.push(converted);
  }

  return {
    ...prev,
    [fromSection]: sourceList,
    [toSection]: destList,
  };
}
