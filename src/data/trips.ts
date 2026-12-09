// The Atlas. Coordinates are [longitude, latitude].

export type Mode = 'start' | 'drive' | 'flight' | 'train' | 'boat' | 'walk';
export type StopKind = 'place' | 'food' | 'coffee';

export interface Media {
  src: string; // path under /media, without the -800/-1600 suffix and extension
  alt: string;
  video?: boolean;
}

export interface Stop {
  slug: string;
  name: string;
  coords: [number, number];
  kind?: StopKind; // food and coffee stops are pins, not route points
  mode?: Mode; // how you got here from the previous stop
  date?: string;
  notes?: string[];
  media?: Media[];
  song?: { title: string; artist: string; url?: string };
  goBack?: 'yes' | 'maybe' | 'no';
  labelSide?: 'left' | 'right';
  mapLabel?: string; // shorter name for the route map
}

export interface Trip {
  slug: string;
  name: string;
  subtitle: string;
  status: 'logged' | 'upcoming';
  start?: string;
  end?: string;
  marker: [number, number]; // where the stamp sits on the world map
  hero?: Media;
  mapPhoto?: Media; // photo behind the route map; falls back to the hero
  mapFocalPoint?: string; // css object-position for it, like '50% 40%'
  palette?: string[];
  mapFocus?: string[]; // stop slugs the map zooms to
  mapSpan?: number; // minimum degrees of longitude shown
  mapLabels?: { text: string; coords: [number, number]; size?: number }[]; // water and region names
  soundtrack?: { title: string; artist: string; url?: string }[];
  stops: Stop[];
}

export const trips: Trip[] = [
  {
    slug: 'alaska',
    name: 'Alaska',
    subtitle: 'Anchorage, the glaciers, and the Kenai Fjords',
    status: 'logged',
    marker: [-149.9, 61.2],
    mapLabels: [{ text: 'Cook Inlet', coords: [-151.2, 60.55], size: 26 }, { text: 'Gulf of Alaska', coords: [-148.6, 59.62], size: 26 }, { text: 'Kenai Peninsula', coords: [-150.6, 60.25], size: 16 }],
    hero: { src: '/media/trips/alaska/turnagain', alt: 'Dhruti on the railroad tracks along Turnagain Arm, holding a camera, low clouds over the mountains' },
    palette: ['#1c1715', '#3a3738', '#5b5d5e', '#787d82', '#95a0ab', '#b4bfcb', '#d5dee4'],
    stops: [
      { slug: 'anchorage', name: 'Anchorage', coords: [-149.9003, 61.2181], mode: 'start', labelSide: 'left' },
      {
        // TODO confirm where the plane landed on the glacier
        slug: 'glacier-landing', name: 'Glacier landing', coords: [-150.1, 61.55], mode: 'flight', labelSide: 'left',
        media: [
          { src: '/media/trips/alaska/glacier-plane', alt: 'A ski plane parked on a glacier under a high peak' },
          { src: '/media/trips/alaska/snowfield', alt: 'Dhruti standing alone on a wide snowfield' },
          { src: '/media/trips/alaska/glacier-hike', alt: 'Walking across ice and meltwater toward the mountains' },
          { src: '/media/trips/alaska/glacier-parents', alt: 'Two people sitting in the snow below a glacier' },
        ],
      },
      {
        slug: 'turnagain-arm', name: 'Turnagain Arm', coords: [-149.5, 60.957], mode: 'drive', labelSide: 'left',
        media: [
          { src: '/media/trips/alaska/turnagain', alt: 'Dhruti photographing the water from beside the railroad tracks' },
          { src: '/media/trips/alaska/tracks', alt: 'Railroad tracks running along the water under low clouds' },
          { src: '/media/trips/alaska/shore', alt: 'Dhruti sitting on the rocks above flat, silver water' },
        ],
      },
      {
        // TODO confirm: Alyeska Resort in Girdwood
        slug: 'girdwood', name: 'Girdwood', coords: [-149.1665, 60.9701], mode: 'drive', labelSide: 'right',
        media: [
          { src: '/media/trips/alaska/alyeska', alt: 'A timbered hotel beside a pond, mountains behind' },
          { src: '/media/trips/alaska/valley', alt: 'A green valley floor ringed by mountains' },
        ],
      },
      {
        // TODO confirm where the helicopter landed for dog sledding
        slug: 'glacier-sledding', name: 'Dog sledding on the glacier', mapLabel: 'Dog sledding', coords: [-148.95, 60.86], mode: 'flight', labelSide: 'right',
        media: [
          { src: '/media/trips/alaska/heli', alt: 'Dhruti grinning in a helicopter headset, glacier out the window' },
          { src: '/media/trips/alaska/sled', alt: 'A dog team pulling a sled across a white glacier' },
          { src: '/media/trips/alaska/pup', alt: 'Dhruti holding a sled dog puppy' },
          { src: '/media/trips/alaska/camp', alt: 'Snowmobiles parked at the glacier camp' },
        ],
      },
      {
        slug: 'seward', name: 'Seward', coords: [-149.4422, 60.1042], mode: 'drive', labelSide: 'right',
        media: [
          { src: '/media/trips/alaska/harbor', alt: 'Tour boats in the harbor, a mountain behind' },
          { src: '/media/trips/alaska/seward-lawn', alt: 'Dhruti sitting on a lawn with snowy peaks behind' },
        ],
      },
      {
        slug: 'kenai-fjords', name: 'Kenai Fjords', coords: [-149.62, 59.86], mode: 'boat', labelSide: 'left',
        media: [
          { src: '/media/trips/alaska/fjord-bow', alt: 'Dhruti at the boat rail, sea stacks and turquoise water behind' },
          { src: '/media/trips/alaska/whale', alt: 'A whale tail lifting out of the water below a cliff' },
          { src: '/media/trips/alaska/fjord-mom', alt: 'Dhruti and her mom on deck, snowy mountains across the water' },
          { src: '/media/trips/alaska/fjord-rail', alt: 'Looking out from the rail toward a forested sea stack' },
        ],
      },
      { slug: 'iced-coffee', name: 'Iced coffee', kind: 'coffee', coords: [-149.43, 60.12], media: [{ src: '/media/trips/alaska/iced-coffee', alt: 'Dhruti sipping an iced coffee on a deck' }] },
      { slug: 'flatbread', name: 'Flatbread dinner', kind: 'food', coords: [-149.14, 60.985], media: [
        { src: '/media/trips/alaska/flatbread', alt: 'A flatbread topped with tomato and a drizzle of sauce' },
        { src: '/media/trips/alaska/desserts', alt: 'Two desserts on white plates' },
      ] },
    ],
  },
  {
    slug: 'chicago',
    name: 'Chicago',
    subtitle: 'A weekend in the city',
    status: 'logged',
    start: '2026-09-05',
    end: '2026-09-06',
    marker: [-87.63, 41.88],
    mapFocus: ['art-institute', 'the-bean', 'riverwalk', 'lakefront', 'chinatown', 'jazz-fest'],
    mapSpan: 0.035,
    mapLabels: [{ text: 'Lake Michigan', coords: [-87.595, 41.872], size: 30 }, { text: 'The Loop', coords: [-87.6455, 41.8835], size: 18 }],
    hero: { src: '/media/trips/chicago/hero', alt: 'The Chicago skyline in silhouette against an orange sunset over the water' },
    palette: ['#2b231c', '#807775', '#987e70', '#a09089', '#cb987e', '#edad80', '#f5c88c'],
    stops: [
      { slug: 'west-lafayette', name: 'West Lafayette', coords: [-86.9081, 40.4259], mode: 'start', date: '2026-09-05', labelSide: 'right' },
      { slug: 'art-institute', name: 'Art Institute', coords: [-87.6237, 41.8796], mode: 'drive', date: '2026-09-05', labelSide: 'left', media: [
        { src: '/media/trips/chicago/art-gallery', alt: 'Dhruti walking through a gallery between two framed paintings' },
        { src: '/media/trips/chicago/art-statues', alt: 'Marble statues and busts in a dim gallery' },
      ] },
      { slug: 'the-bean', name: 'Cloud Gate', coords: [-87.6233, 41.8827], mode: 'walk', date: '2026-09-05', labelSide: 'right', media: [
        { src: '/media/trips/chicago/bean', alt: 'Cloud Gate reflecting the skyline and the crowd around it' },
      ] },
      { slug: 'riverwalk', name: 'Riverwalk', coords: [-87.6278, 41.8875], mode: 'walk', labelSide: 'left', media: [
        { src: '/media/trips/chicago/riverwalk', alt: 'Dhruti on the riverwalk steps, tour boats below' },
        { src: '/media/trips/chicago/river-night', alt: 'The river at night lined with lit towers' },
      ] },
      { slug: 'lakefront', name: 'Lakefront', coords: [-87.6051, 41.8917], mode: 'walk', labelSide: 'right', media: [
        { src: '/media/trips/chicago/sunset-lake', alt: 'The skyline at sunset from out on the lake' },
        { src: '/media/trips/chicago/lakefront-rail', alt: 'Dhruti leaning on the lakefront railing, towers behind' },
        { src: '/media/trips/chicago/lakefront', alt: 'Dhruti on the lakefront path with autumn trees and towers' },
      ] },
      { slug: 'chinatown', name: 'Chinatown', coords: [-87.6318, 41.8526], mode: 'drive', labelSide: 'left', media: [
        { src: '/media/trips/chicago/chinatown', alt: 'The Chinatown gate with the skyline in the distance' },
      ] },
      { slug: 'jazz-fest', name: 'Chicago Jazz Festival', coords: [-87.6188, 41.8796], mode: 'walk', date: '2026-09-06', labelSide: 'right' },
      { slug: 'dim-sum', name: 'Dim sum', kind: 'food', coords: [-87.6326, 41.8512], media: [{ src: '/media/trips/chicago/dim-sum', alt: 'Bamboo steamers of dumplings with dipping sauces' }] },
      { slug: 'flower-dinner', name: 'Dinner under the flowers', kind: 'food', coords: [-87.634, 41.892], media: [{ src: '/media/trips/chicago/flower-dinner', alt: 'A restaurant ceiling hung with flowers and lanterns' }] },
      { slug: 'drinks', name: 'Warm drinks', kind: 'coffee', coords: [-87.6245, 41.8935], media: [{ src: '/media/trips/chicago/drinks', alt: 'Two frothy drinks in crested mugs on a marble bar' }] },
    ],
  },
  {
    slug: 'florida',
    name: 'Florida',
    subtitle: 'Orlando with the family',
    status: 'upcoming',
    start: '2026-12-21',
    marker: [-81.38, 28.54],
    stops: [
      { slug: 'bwi', name: 'Baltimore', coords: [-76.6684, 39.1754], mode: 'start', date: '2026-12-21', labelSide: 'right' },
      { slug: 'orlando', name: 'Orlando', coords: [-81.3089, 28.4312], mode: 'flight', date: '2026-12-21', labelSide: 'right' },
      { slug: 'epic-universe', name: 'Epic Universe', coords: [-81.4446, 28.4729], mode: 'drive', labelSide: 'left' },
    ],
  },
];

// places you want to go, shown on the world map page
export const bucketList: string[] = [];
