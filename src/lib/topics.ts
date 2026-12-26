// Research topics used to colour publications. The three hues follow the
// TUM CAMP deck system: blue = ultrasound imaging, purple = learning,
// gold = robotics.

export type Topic = 'ultrasound' | 'learning' | 'robotics';

export const TOPICS: Record<Topic, {
  label: string;
  dot: string;
}> = {
  ultrasound: { label: 'Ultrasound', dot: 'bg-accent' },
  learning:   { label: 'Learning',   dot: 'bg-iris' },
  robotics:   { label: 'Robotics',   dot: 'bg-gold' },
};

export const TOPIC_ORDER: Topic[] = ['ultrasound', 'learning', 'robotics'];

// An explicit `theme = {ultrasound | learning | robotics}` in the .bib entry wins;
// otherwise the topic is guessed from the title and keywords.
export function resolveTopic(theme: string | undefined, title: string, keywords: string[]): Topic {
  const t = theme?.replace(/[{}]/g, '').trim().toLowerCase();
  if (t === 'ultrasound' || t === 'learning' || t === 'robotics') return t;
  const text = `${title} ${keywords.join(' ')}`.toLowerCase();
  if (/robot|needle|autonomous|navigation|manipulat/.test(text)) return 'robotics';
  if (/learning|language model|scene graph|gan\b|network|transformer/.test(text)) return 'learning';
  return 'ultrasound';
}
