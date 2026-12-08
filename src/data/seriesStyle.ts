// How each series looks on the shelf: leather colors, foil, and the tooled motif on the spine.

export type Motif = 'antlers' | 'stars' | 'crescent' | 'wing' | 'jade' | 'leaf';

export interface SeriesStyle {
  cloths: string[];
  foil: string;
  motif: Motif;
  plaque?: string; // shorter name for the shelf plaque
}

export const seriesStyles: Record<string, SeriesStyle> = {
  'Throne of Glass': { cloths: ['#1d3a27', '#214430', '#1a3323', '#244a32'], foil: '#d4af5a', motif: 'antlers' },
  'A Court of Thorns and Roses': { cloths: ['#1b2340', '#212a4c', '#1a1f38', '#252f55'], foil: '#cdb27a', motif: 'stars', plaque: 'A Court of Thorns and Roses' },
  'Crescent City': { cloths: ['#3a1520', '#431925', '#331219', '#4a1d28'], foil: '#d6a85a', motif: 'crescent' },
  'The Empyrean': { cloths: ['#25211e', '#2c2723', '#211d1a'], foil: '#c58b4a', motif: 'wing' },
  'The Green Bone Saga': { cloths: ['#16453c', '#1b5045', '#123b33'], foil: '#d8c27c', motif: 'jade' },
};

export const standaloneStyle: SeriesStyle = { cloths: ['#4a1d1d', '#3e3424', '#2b3446', '#3b2a3d'], foil: '#c9a24a', motif: 'leaf' };

export function styleFor(seriesName?: string): SeriesStyle {
  return (seriesName && seriesStyles[seriesName]) || standaloneStyle;
}

// Small tooled ornaments, drawn in a 24x24 box with strokes in currentColor.
export const motifPaths: Record<Motif, string> = {
  antlers:
    'M12 21v-6M12 15c-1.5-1-2.5-2.5-2.5-4.5M12 15c1.5-1 2.5-2.5 2.5-4.5M9.5 10.5C7 9.5 5.5 7 5.5 3.5M9.5 10.5 6.5 9M7.4 6.5 4.5 5.5M14.5 10.5C17 9.5 18.5 7 18.5 3.5M14.5 10.5 17.5 9M16.6 6.5 19.5 5.5M10 21h4',
  stars:
    'M3 20 9 11l3 4 3-6 6 11ZM6 6l.8 1.6L8.4 8.4 6.8 9.2 6 10.8 5.2 9.2 3.6 8.4 5.2 7.6ZM17.5 3l.6 1.2 1.2.6-1.2.6-.6 1.2-.6-1.2-1.2-.6 1.2-.6ZM12 2.5l.4.9.9.4-.9.4-.4.9-.4-.9-.9-.4.9-.4Z',
  crescent:
    'M15.5 3.5A8.5 8.5 0 1 0 20.5 17 7 7 0 1 1 15.5 3.5ZM18 7l.5 1 1 .5-1 .5-.5 1-.5-1-1-.5 1-.5Z',
  wing:
    'M3 18C7 17 10 14 12 8c1 4 4 7 9 8-3 1-6 0-8-2 0 3 1 5 3 6-4 0-6-2-7-5-1 2-3 3-6 3ZM12 8l-1-4 2 2Z',
  jade:
    'M12 2.5 21.5 12 12 21.5 2.5 12ZM12 6.5 17.5 12 12 17.5 6.5 12ZM10 10h4v4h-4Z',
  leaf:
    'M12 21V9M12 9c0-4 3-6 6-6 0 4-2 7-6 7M12 13c0-3-2.5-5-5.5-5 0 3 2 6 5.5 6M9 21h6',
};

export function roman(n: number): string {
  const map: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
}
