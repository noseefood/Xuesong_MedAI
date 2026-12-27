import fs from 'fs';
import path from 'path';
import { generateSlug } from '@/lib/utils';

export interface StudyText {
  title: string;
  thumbnail?: string;
  content: string;
  excerpt?: string;
  lang?: 'zh' | 'en';
}

export interface StudyEntry extends StudyText {
  slug: string;
  updatedAt: string;
  english?: StudyText;
}

const MD_IMAGE_RE = /!\[[^\]]*\]\(([^)]+)\)/;

function extractTitle(md: string, fallback: string): string {
  const h1 = md.match(/^\s*#\s+(.+)\s*$/m);
  if (h1?.[1]) return h1[1].trim();

  const line = md
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 0);

  if (line) return line.replace(/^#+\s*/, '').trim();
  return fallback;
}

function extractFirstImage(md: string): string | undefined {
  const m = md.match(MD_IMAGE_RE);
  return m?.[1]?.trim();
}

function extractExcerpt(md: string): string | undefined {
  const paragraph = md
    .replace(/^---[\s\S]*?\n---\s*/, ' ')
    .replace(/^>.*$/gm, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s*#+\s+.*$/gm, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/^\|.*$/gm, '')
    .replace(/[|*_~>#]/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .trim()
    .split(/\r?\n\s*\r?\n/, 1)[0];

  if (!paragraph) return undefined;
  const cleaned = paragraph.replace(/\s+/g, ' ');
  return cleaned.length > 180 ? `${cleaned.slice(0, 180)}…` : cleaned;
}

function readText(filePath: string, fallback: string, lang?: StudyText['lang']): StudyText {
  const content = fs.readFileSync(filePath, 'utf8');
  return {
    title: extractTitle(content, fallback),
    content,
    lang,
    excerpt: extractExcerpt(content),
    thumbnail: extractFirstImage(content),
  };
}

// Pair a note with its optional .en.md translation without duplicating search results.
export function getStudyEntries(directory: string): StudyEntry[] {
  const contentRoot = path.join(process.cwd(), 'content');
  const dirPath = path.join(contentRoot, directory);
  if (!fs.existsSync(dirPath)) return [];

  const pairs = new Map<string, { original?: string; english?: string }>();
  for (const file of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (!file.isFile() || !/\.md$/i.test(file.name)) continue;
    const base = file.name.replace(/(?:\.en)?\.md$/i, '');
    if (/^readme$/i.test(base)) continue;
    const pair = pairs.get(base) ?? {};
    const key = /\.en\.md$/i.test(file.name) ? 'english' : 'original';
    pair[key] = path.join(dirPath, file.name);
    pairs.set(base, pair);
  }

  const entries: StudyEntry[] = [];
  for (const [base, { original, english }] of pairs) {
    const source = original ?? english;
    if (!source) continue;
    const lang = !original ? 'en' : english ? 'zh' : undefined;
    entries.push({
      ...readText(source, base, lang),
      slug: generateSlug(base),
      updatedAt: fs.statSync(source).mtime.toISOString(),
      english: original && english ? readText(english, base, 'en') : undefined,
    });
  }
  return entries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
