// The Library. One entry per book. Shelf decides where it sits; rating and review are optional.

export type Rating = 'obsessed' | 'reread' | 'glad' | 'struggled' | 'dnf';

export const ratings: Record<Rating, string> = {
  obsessed: 'Obsessed',
  reread: 'Would reread',
  glad: 'Glad I read it',
  struggled: 'Struggled to finish',
  dnf: 'DNF',
};

export type Shelf = 'reading' | 'read' | 'tbr' | 'dnf';

export interface Book {
  slug: string;
  title: string;
  author: string;
  genre: string;
  pages: number;
  shelf: Shelf;
  series?: { name: string; number: number };
  rating?: Rating;
  finished?: string; // yyyy-mm-dd
  progress?: number; // current page, for the reading shelf
  tropes?: string[];
  review?: {
    worked?: string[];
    didnt?: string[];
    line?: string; // keep favorite lines short
    whoFor?: string;
    spoilers?: string[];
  };
  // overrides the automatic "spoilers for books 1–n" note
  spoilerNote?: string;
  pairing?: { coffee?: string; trip?: string; tripNote?: string };
  sample?: boolean;
}

const tog = 'Throne of Glass';
const acotar = 'A Court of Thorns and Roses';
const cc = 'Crescent City';
const emp = 'The Empyrean';
const gb = 'The Green Bone Saga';

export const books: Book[] = [
  {
    slug: 'throne-of-glass',
    title: 'Throne of Glass',
    author: 'Sarah J. Maas',
    genre: 'Fantasy',
    pages: 404,
    shelf: 'read',
    series: { name: tog, number: 1 },
    tropes: ['Assassin heroine', 'Competition', 'Court intrigue'],
    sample: true,
    review: {
      worked: ['Sample text. Your notes on what worked go here, one paragraph each.'],
      didnt: ['Sample text. What did not land for you.'],
      line: 'A favorite line, kept short.',
      whoFor: 'Who you would hand this book to.',
      spoilers: ['Sample text. Anything about the ending or twists goes here, hidden until a reader opens it.'],
    },
    pairing: { trip: 'alaska', tripNote: 'which felt like Terrasen' },
  },
  { slug: 'crown-of-midnight', title: 'Crown of Midnight', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 418, shelf: 'read', series: { name: tog, number: 2 } },
  { slug: 'the-assassins-blade', title: "The Assassin's Blade", author: 'Sarah J. Maas', genre: 'Fantasy', pages: 435, shelf: 'read', series: { name: tog, number: 2.5 }, spoilerNote: 'Prequel novellas. Safe to read on its own.' },
  { slug: 'heir-of-fire', title: 'Heir of Fire', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 565, shelf: 'read', series: { name: tog, number: 3 } },
  { slug: 'queen-of-shadows', title: 'Queen of Shadows', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 648, shelf: 'read', series: { name: tog, number: 4 } },
  { slug: 'empire-of-storms', title: 'Empire of Storms', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 693, shelf: 'read', series: { name: tog, number: 5 } },
  { slug: 'tower-of-dawn', title: 'Tower of Dawn', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 664, shelf: 'read', series: { name: tog, number: 6 } },
  { slug: 'kingdom-of-ash', title: 'Kingdom of Ash', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 980, shelf: 'read', series: { name: tog, number: 7 } },
  // A Court of Thorns and Roses
  { slug: 'a-court-of-thorns-and-roses', title: 'A Court of Thorns and Roses', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 419, shelf: 'read', series: { name: acotar, number: 1 } },
  { slug: 'a-court-of-mist-and-fury', title: 'A Court of Mist and Fury', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 626, shelf: 'read', series: { name: acotar, number: 2 } },
  { slug: 'a-court-of-wings-and-ruin', title: 'A Court of Wings and Ruin', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 699, shelf: 'read', series: { name: acotar, number: 3 } },
  { slug: 'a-court-of-frost-and-starlight', title: 'A Court of Frost and Starlight', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 272, shelf: 'read', series: { name: acotar, number: 3.5 }, spoilerNote: 'Novella set after book 3. Contains spoilers for books 1–3.' },
  { slug: 'a-court-of-silver-flames', title: 'A Court of Silver Flames', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 757, shelf: 'read', series: { name: acotar, number: 4 }, spoilerNote: 'Contains spoilers for books 1–3 and the novella.' },
  // Crescent City
  { slug: 'house-of-earth-and-blood', title: 'House of Earth and Blood', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 803, shelf: 'read', series: { name: cc, number: 1 } },
  { slug: 'house-of-sky-and-breath', title: 'House of Sky and Breath', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 805, shelf: 'read', series: { name: cc, number: 2 } },
  { slug: 'house-of-flame-and-shadow', title: 'House of Flame and Shadow', author: 'Sarah J. Maas', genre: 'Fantasy', pages: 849, shelf: 'read', series: { name: cc, number: 3 }, spoilerNote: 'Contains spoilers for books 1–2, plus Throne of Glass and A Court of Thorns and Roses.' },
  // The Empyrean
  { slug: 'fourth-wing', title: 'Fourth Wing', author: 'Rebecca Yarros', genre: 'Fantasy', pages: 517, shelf: 'read', series: { name: emp, number: 1 } },
  { slug: 'iron-flame', title: 'Iron Flame', author: 'Rebecca Yarros', genre: 'Fantasy', pages: 623, shelf: 'read', series: { name: emp, number: 2 } },
  { slug: 'onyx-storm', title: 'Onyx Storm', author: 'Rebecca Yarros', genre: 'Fantasy', pages: 527, shelf: 'read', series: { name: emp, number: 3 } },
  // The Green Bone Saga
  { slug: 'jade-city', title: 'Jade City', author: 'Fonda Lee', genre: 'Fantasy', pages: 498, shelf: 'read', series: { name: gb, number: 1 } },
  { slug: 'jade-war', title: 'Jade War', author: 'Fonda Lee', genre: 'Fantasy', pages: 590, shelf: 'read', series: { name: gb, number: 2 } },
  { slug: 'jade-legacy', title: 'Jade Legacy', author: 'Fonda Lee', genre: 'Fantasy', pages: 720, shelf: 'read', series: { name: gb, number: 3 } },
  // Standalones
  { slug: 'im-thinking-of-ending-things', title: "I'm Thinking of Ending Things", author: 'Iain Reid', genre: 'Psychological thriller', pages: 224, shelf: 'read' },
];

export function spoilerNote(b: Book): string | undefined {
  if (b.spoilerNote) return b.spoilerNote;
  if (!b.series) return undefined;
  const n = b.series.number;
  if (n < 2 || !Number.isInteger(n)) return undefined;
  return n === 2 ? 'Contains spoilers for book 1.' : `Contains spoilers for books 1–${n - 1}.`;
}

export function seriesLabel(b: Book): string | undefined {
  if (!b.series) return undefined;
  const n = b.series.number;
  return Number.isInteger(n) ? `Book ${n} of ${b.series.name}` : `${b.series.name} prequel`;
}
