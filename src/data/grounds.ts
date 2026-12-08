// Grounds & Plates. Things tried and made at home bases, not on trips.

export type Verdict = 'obsessed' | 'again' | 'fine' | 'skip';
export const verdicts: Record<Verdict, string> = {
  obsessed: 'Obsessed',
  again: 'Would get again',
  fine: 'It was fine',
  skip: 'Skip it',
};

export interface Base {
  slug: string;
  name: string;
  since?: string;
}

export const bases: Base[] = [
  { slug: 'west-lafayette', name: 'West Lafayette' },
  { slug: 'virginia', name: 'Northern Virginia' },
];

export type Roast = 'light' | 'medium' | 'dark';

export interface Bean {
  slug: string;
  name: string;
  roaster: string;
  origin: string; // country name, must match the map
  region?: string;
  process?: string;
  roast: Roast;
  brew?: string;
  notes: string[]; // tasting notes, matched to the flavor wheel
  verdict?: Verdict;
  recipe?: string; // your ratio, grind, time
  base?: string;
  photo?: string;
  sample?: boolean;
}

export const beans: Bean[] = [
  {
    slug: 'sample-ethiopia',
    name: 'Yirgacheffe',
    roaster: 'Roaster name',
    origin: 'Ethiopia',
    region: 'Gedeo zone',
    process: 'Washed',
    roast: 'light',
    brew: 'Pour over',
    notes: ['Jasmine', 'Lemon', 'Black tea'],
    verdict: 'again',
    recipe: '15g coffee, 250g water at 94°C, medium-fine, 3 minutes',
    base: 'west-lafayette',
    sample: true,
  },
];

export interface CafeDrink {
  slug: string;
  cafe: string;
  drink?: string; // the order; leave out until you've noted it
  base: string;
  area?: string;
  verdict?: Verdict;
  note?: string;
  mapUrl?: string;
  sample?: boolean;
}

export const cafeDrinks: CafeDrink[] = [
  { slug: 'vienna-espresso', cafe: 'Vienna Espresso Bar', base: 'west-lafayette' },
  { slug: 'greyhouse', cafe: 'Greyhouse Coffee', base: 'west-lafayette' },
  { slug: 'java-house', cafe: 'Java House', base: 'west-lafayette' },
  { slug: 'chateau-de-chantilly', cafe: 'Chateau de Chantilly', base: 'virginia', area: 'Chantilly' },
  { slug: 'weird-brothers', cafe: 'Weird Brothers Coffee', base: 'virginia', area: 'Herndon' },
  { slug: 'starbucks-va', cafe: 'Starbucks', base: 'virginia' },
];

export interface Recipe {
  slug: string;
  name: string;
  base: string;
  photo?: string;
  verdict: Verdict;
  source?: { label: string; url: string };
  serves?: number;
  macros?: { calories: number; protein: number; carbs: number; fat: number }; // per serving
  ingredients?: string[];
  changes?: string[]; // what you did differently from the source
  note?: string;
  made?: string;
  sample?: boolean;
}

export const recipes: Recipe[] = [
  {
    slug: 'sample-recipe',
    name: 'Recipe name',
    base: 'west-lafayette',
    verdict: 'again',
    source: { label: 'Original recipe', url: '' },
    serves: 2,
    macros: { calories: 520, protein: 38, carbs: 46, fat: 18 },
    ingredients: ['Ingredient one', 'Ingredient two', 'Ingredient three'],
    changes: ['What you changed from the original.'],
    note: 'One or two lines on how it turned out.',
    sample: true,
  },
];

// tasting notes to wheel categories (top ring of the SCA flavor wheel)
export const wheel: { name: string; color: string; notes: string[] }[] = [
  { name: 'Floral', color: '#c98aa0', notes: ['jasmine', 'rose', 'chamomile', 'lavender', 'hibiscus', 'floral', 'black tea'] },
  { name: 'Fruity', color: '#c4563f', notes: ['berry', 'blueberry', 'strawberry', 'raspberry', 'cherry', 'lemon', 'lime', 'orange', 'grapefruit', 'peach', 'apricot', 'apple', 'pear', 'grape', 'pineapple', 'mango', 'stone fruit', 'citrus', 'tropical'] },
  { name: 'Sour', color: '#d8b13c', notes: ['winey', 'fermented', 'sour', 'vinegar', 'boozy'] },
  { name: 'Green', color: '#7d8f4e', notes: ['herbal', 'grassy', 'green', 'pea', 'tomato'] },
  { name: 'Other', color: '#8b8f93', notes: ['earthy', 'musty', 'woody', 'papery'] },
  { name: 'Roasted', color: '#5a3b2a', notes: ['smoky', 'toast', 'malt', 'cereal', 'roasted'] },
  { name: 'Spices', color: '#a2552d', notes: ['cinnamon', 'clove', 'nutmeg', 'cardamom', 'pepper', 'anise', 'spice'] },
  { name: 'Nutty', color: '#93673d', notes: ['almond', 'hazelnut', 'peanut', 'chocolate', 'dark chocolate', 'cocoa', 'nutty', 'milk chocolate'] },
  { name: 'Sweet', color: '#c58a3c', notes: ['caramel', 'honey', 'brown sugar', 'maple', 'molasses', 'vanilla', 'toffee', 'sweet'] },
];

export function noteCategory(note: string): string | undefined {
  const n = note.toLowerCase();
  return wheel.find((w) => w.notes.includes(n))?.name;
}

// coffee producing countries, outlined on the bean map
export const producers = [
  'Ethiopia', 'Kenya', 'Rwanda', 'Burundi', 'Uganda', 'Tanzania', 'Dem. Rep. Congo', 'Yemen', 'India', 'Indonesia',
  'Papua New Guinea', 'Vietnam', 'Laos', 'Thailand', 'China', 'Myanmar', 'Philippines', 'Brazil', 'Colombia', 'Peru', 'Ecuador', 'Bolivia',
  'Guatemala', 'Honduras', 'El Salvador', 'Nicaragua', 'Costa Rica', 'Panama', 'Mexico', 'Jamaica', 'Dominican Rep.', 'Haiti',
  'Cuba', 'Venezuela', 'Malawi', 'Zambia', 'Zimbabwe', 'Cameroon', "Côte d'Ivoire", 'Sierra Leone', 'Madagascar', 'Sri Lanka', 'Nepal', 'Timor-Leste',
];
