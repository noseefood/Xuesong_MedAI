import fs from 'fs';
import path from 'path';
import { parse } from 'smol-toml';
import { optimizedImage } from './utils';

function joinUrl(...parts: string[]) {
  const url = parts
    .filter(Boolean)
    .join("/")
    .replace(/\/+/g, "/")
    .replace(/\/$/, "");

  return url.startsWith("/") ? url : `/${url}`;
}

export interface BlogGalleryImage {
  /** Public URL path starting with '/' (Next.js basePath will be applied automatically). */
  src: string;
  /** Optional lightweight thumbnail URL. Falls back to src when missing. */
  thumbSrc?: string;
  smallSrc?: string;
  filename: string;
  caption: string;
}

export interface BlogGalleryEntry {
  /** Folder name such as '2025-12-25' or '2025-12'. */
  key: string;
  /** Display label (kept as folder name to avoid locale/date parsing surprises). */
  label: string;
  images: BlogGalleryImage[];
}

const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
const DATE_FOLDER_RE = /^\d{4}(?:-\d{2}){0,2}$/;

function isImageFile(name: string) {
  return IMAGE_EXTS.has(path.extname(name).toLowerCase());
}

function getDefaultCaption(filename: string) {
  return path
    .basename(filename, path.extname(filename))
    .replace(/-\d{4}$/, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getThumbFilename(filename: string) {
  return `${path.basename(filename, path.extname(filename))}.webp`;
}

function getGalleryCaptions(publicDirName: string) {
  const captionsPath = path.join(process.cwd(), 'content', `${publicDirName}.captions.toml`);
  if (!fs.existsSync(captionsPath)) return {};

  try {
    const parsed = parse(fs.readFileSync(captionsPath, 'utf-8')) as { captions?: Record<string, string> };
    return parsed.captions ?? {};
  } catch (error) {
    console.error(`Error loading gallery captions from ${captionsPath}:`, error);
    return {};
  }
}

function sortGalleryFolders(a: string, b: string) {
  const aIsDate = DATE_FOLDER_RE.test(a);
  const bIsDate = DATE_FOLDER_RE.test(b);

  if (aIsDate && bIsDate) return a < b ? 1 : a > b ? -1 : 0;
  if (aIsDate) return -1;
  if (bIsDate) return 1;
  return a.localeCompare(b);
}

/**
 * Reads a gallery directory under /public and groups images by date-folder.
 * Example structure:
 *   public/blogs/2025-12-25/a.jpg
 *   public/blogs/2025-12-25/b.png
 */
export function getBlogGalleryEntries(publicDirName: string): BlogGalleryEntry[] {
  const publicRoot = path.join(process.cwd(), 'public');
  const dirPath = path.join(publicRoot, publicDirName);
  const captions = getGalleryCaptions(publicDirName);

  if (!fs.existsSync(dirPath)) return [];

  const folders = fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort(sortGalleryFolders);

  return folders
    .map((folder) => {
      const folderPath = path.join(dirPath, folder);
      const files = fs
        .readdirSync(folderPath, { withFileTypes: true })
        .filter((f) => f.isFile() && isImageFile(f.name))
        .map((f) => f.name)
        .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

      const images: BlogGalleryImage[] = files.map((filename) => ({
        filename,
        caption: captions[`${folder}/${filename}`] ?? captions[filename] ?? getDefaultCaption(filename),
        src: joinUrl(
          publicDirName,
          encodeURIComponent(folder),
          encodeURIComponent(filename),
        ),
        ...(() => {
          const thumbFilename = getThumbFilename(filename);
          const thumbPath = path.join(publicRoot, `${publicDirName}-thumbs`, folder, thumbFilename);
          if (!fs.existsSync(thumbPath)) return {};

          const thumbSrc = joinUrl(`${publicDirName}-thumbs`, encodeURIComponent(folder), encodeURIComponent(thumbFilename));
          return {
            thumbSrc,
            smallSrc: publicDirName === 'blogs' ? optimizedImage(thumbSrc, 360) : undefined,
          };
        })(),
      }));

      return {
        key: folder,
        label: folder,
        images,
      } as BlogGalleryEntry;
    })
    .filter((e) => e.images.length > 0);
}
