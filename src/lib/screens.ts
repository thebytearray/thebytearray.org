// Bare app screens. Convertit's are cut out of its store screenshots by
// `npm run screens`; Convertit Pro's are drawn by `npm run screens:pro`.
import type { ImageMetadata } from 'astro';
import { apps, type AppSlug } from '../data/apps';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/apps/*/screens/*.png', { eager: true });

/** One screen by file name, e.g. getScreen('convertit-pro', 'trim'). */
export function getScreen(slug: AppSlug, name: string): ImageMetadata {
  const file = files[`../assets/apps/${slug}/screens/${name}.png`];
  if (!file) throw new Error(`No screen "${name}" for ${slug}. Run \`npm run screens\`.`);
  return file.default;
}

// The screens that stand for each app in its page header, front phone first.
const lead: Partial<Record<AppSlug, [string, string]>> = {
  convertit: ['library', 'convert'],
  'convertit-pro': ['compress-video', 'tools'],
};

/** Two screens for an app. Apps without store artwork already have bare screenshots. */
export function getLeadScreens(slug: AppSlug): ImageMetadata[] {
  const names = lead[slug];
  if (names) return names.map((name) => getScreen(slug, name));
  return apps.find((app) => app.slug === slug)!.screenshots.slice(0, 2).map((shot) => shot.src);
}
