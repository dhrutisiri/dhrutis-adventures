// Maps are drawn once at build time into plain SVG. No tile server, no API keys.
import {
  geoEqualEarth,
  geoMercator,
  geoPath,
  geoGraticule,
  geoDistance,
  geoBounds,
  type GeoProjection,
} from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import land50 from 'world-atlas/land-50m.json';
import land10 from 'world-atlas/land-10m.json';
import countries110 from 'world-atlas/countries-110m.json';
import countries50 from 'world-atlas/countries-50m.json';
import lakes from '../geo/lakes.json';
import states from '../geo/states.json';
import borders from '../geo/borders.json';
import type { Trip, Stop } from '../data/trips';

const r = (n: number) => Math.round(n * 10) / 10;
const EARTH_MILES = 3958.8;

// trims path coordinates to one decimal to keep the svg small
function trim(d: string | null): string {
  if (!d) return '';
  return d.replace(/-?\d+\.\d+/g, (m) => String(r(parseFloat(m))));
}

// ---------- world map for the Atlas index ----------

export function worldMap(trips: Trip[], width = 1000) {
  const height = Math.round(width * 0.487);
  const proj = geoEqualEarth().fitExtent([[8, 8], [width - 8, height - 8]], { type: 'Sphere' } as any);
  const path = geoPath(proj);
  const land = feature(land50 as any, (land50 as any).objects.land);
  const countryMesh = mesh(countries50 as any, (countries50 as any).objects.countries, (a: any, b: any) => a !== b);
  const bigLakes = { type: 'FeatureCollection', features: (lakes as any).features.filter((f: any) => f.properties.scalerank <= 1) };
  // home base: Lafayette, Indiana. Arcs follow the great circle out to each trip.
  const homeAt: [number, number] = [-86.91, 40.42];
  const [hx, hy] = proj(homeAt)!;
  const markers = trips.map((t) => {
    const [x, y] = proj(t.marker)!;
    const arc = trim(path({ type: 'LineString', coordinates: [homeAt, t.marker] } as any));
    const miles = Math.round(geoDistance(homeAt, t.marker) * EARTH_MILES);
    return { slug: t.slug, name: t.name, status: t.status, x: r(x), y: r(y), arc, miles };
  });
  return {
    width,
    height,
    sphere: trim(path({ type: 'Sphere' } as any)),
    graticule: trim(path(geoGraticule().step([20, 20])())),
    land: trim(path(land as any)),
    borders: trim(path(countryMesh as any)),
    lakes: trim(path(bigLakes as any)),
    markers,
    home: { x: r(hx), y: r(hy) },
  };
}

// ---------- trip route maps ----------


export function routeStops(trip: Trip) {
  return trip.stops.filter((s) => !s.kind || s.kind === 'place');
}

export function tripMiles(trip: Trip): number {
  const s = routeStops(trip);
  let total = 0;
  for (let i = 1; i < s.length; i++) total += geoDistance(s[i - 1].coords, s[i].coords) * EARTH_MILES;
  return Math.round(total);
}

export function tripMap(trip: Trip, width = 1000, height = 640) {
  // a trip can zoom to a few stops (a city weekend); the rest point in from the frame edge
  const focus = trip.mapFocus ? trip.stops.filter((s) => trip.mapFocus!.includes(s.slug)) : trip.stops;
  const pts = focus.map((s) => s.coords);
  // pad tiny trips so a city weekend still shows some ground
  const lons = pts.map((p) => p[0]);
  const lats = pts.map((p) => p[1]);
  const cx = (Math.min(...lons) + Math.max(...lons)) / 2;
  const cy = (Math.min(...lats) + Math.max(...lats)) / 2;
  const minSpan = trip.mapSpan ?? 0.6;
  const extra: [number, number][] = [
    [cx - minSpan, cy - minSpan / 2],
    [cx + minSpan, cy + minSpan / 2],
  ];
  const fitTo = { type: 'MultiPoint', coordinates: [...pts, ...extra] };
  const pad = 90;
  const proj: GeoProjection = geoMercator()
    .fitExtent([[pad, pad], [width - pad, height - pad]], fitTo as any)
    .clipExtent([[0, 0], [width, height]]);
  const path = geoPath(proj);

  // keep only the land polygons near this trip; the full set (Antarctica included) confuses the frame clip
  const [[w0, s0], [e0, n0]] = [proj.invert!([0, height])!, proj.invert!([width, 0])!];
  const allLand = feature(land10 as any, (land10 as any).objects.land) as any;
  const polys: any[] = [];
  for (const f of allLand.features) {
    const g = f.geometry;
    const list = g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates];
    for (const c of list) {
      const [[a, b], [cc, d]] = geoBounds({ type: 'Polygon', coordinates: c } as any);
      if (b < -60) continue;
      const wraps = a > cc;
      const lonHit = wraps || (cc >= w0 - 2 && a <= e0 + 2);
      if (lonHit && d >= s0 - 2 && b <= n0 + 2) polys.push(c);
    }
  }
  const land = { type: 'MultiPolygon', coordinates: polys };
  const lakeD = trim(path(lakes as any));
  const statesD = trim(path(states as any));
  const bordersD = trim(path(borders as any));

  const project = (s: Stop) => {
    const [x, y] = proj(s.coords)!;
    return { x: r(x), y: r(y) };
  };

  const route = routeStops(trip);
  const legs = [] as { d: string; mode: string }[];
  for (let i = 1; i < route.length; i++) {
    const a = project(route[i - 1]);
    const b = project(route[i]);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    // bow each leg to alternating sides, like a hand-drawn line
    const offA = a.x < 0 || a.x > width || a.y < 0 || a.y > height;
    const offB = b.x < 0 || b.x > width || b.y < 0 || b.y > height;
    const bow = offA || offB ? 0 : Math.min(len * 0.22, 90) * (i % 2 ? 1 : -1);
    const mx = (a.x + b.x) / 2 - (dy / len) * bow;
    const my = (a.y + b.y) / 2 + (dx / len) * bow;
    legs.push({ d: `M${a.x},${a.y} Q${r(mx)},${r(my)} ${b.x},${b.y}`, mode: route[i].mode ?? 'drive' });
  }

  let n = 0;
  const pins = trip.stops.map((s) => {
    const p = project(s);
    const isPlace = !s.kind || s.kind === 'place';
    const off = p.x < 0 || p.x > width || p.y < 0 || p.y > height;
    // off-frame stops sit where their leg leaves the frame, with an arrow pointing out along it
    let ex = p.x, ey = p.y, angle = 0;
    if (off) {
      const ri = route.findIndex((x) => x.slug === s.slug);
      const nb = route[ri + 1] ?? route[ri - 1];
      const q = nb ? project(nb) : { x: width / 2, y: height / 2 };
      const m = 44;
      const dx = p.x - q.x, dy = p.y - q.y;
      const ts = [dx > 0 ? (width - m - q.x) / dx : dx < 0 ? (m - q.x) / dx : Infinity, dy > 0 ? (height - m - q.y) / dy : dy < 0 ? (m - q.y) / dy : Infinity];
      const t = Math.min(...ts);
      ex = q.x + dx * t; ey = q.y + dy * t;
      angle = Math.atan2(dy, dx) * 180 / Math.PI;
    }
    return { ...(off ? { x: r(ex), y: r(ey) } : p), off, angle: r(angle), slug: s.slug, name: s.name, label: s.mapLabel ?? s.name, kind: s.kind ?? 'place', number: isPlace ? ++n : undefined, side: s.labelSide ?? 'right' };
  });

  // scale bar: how many px is 10, 50 or 100 miles here
  const scaleMiles = [0.25, 0.5, 1, 2, 5, 10, 25, 50, 100, 250, 500].find((m) => {
    const p0 = proj.invert!([width / 2, height / 2])!;
    const p1 = [p0[0] + (m / EARTH_MILES) * (180 / Math.PI) / Math.cos((p0[1] * Math.PI) / 180), p0[1]] as [number, number];
    const px = proj(p1)![0] - width / 2;
    return px > 70;
  }) ?? 500;
  const p0 = proj.invert!([width / 2, height / 2])!;
  const p1 = [p0[0] + (scaleMiles / EARTH_MILES) * (180 / Math.PI) / Math.cos((p0[1] * Math.PI) / 180), p0[1]] as [number, number];
  const scalePx = r(proj(p1)![0] - width / 2);

  return {
    width,
    height,
    land: trim(path(land as any)),
    lakes: lakeD,
    states: statesD,
    borders: bordersD,
    graticule: trim(path(geoGraticule().step([1, 1])())),
    legs,
    pins,
    scale: { miles: scaleMiles, px: scalePx },
    labels: (trip.mapLabels ?? []).map((l) => { const [x, y] = proj(l.coords)!; return { text: l.text, x: r(x), y: r(y), size: l.size ?? 20 }; }),
  };
}

// ---------- bean map for Grounds & Plates ----------

export function beanMap(origins: string[], producers: string[], width = 1000) {
  const height = Math.round(width * 0.487);
  const proj = geoEqualEarth().fitExtent([[8, 8], [width - 8, height - 8]], { type: 'Sphere' } as any);
  const path = geoPath(proj);
  const countries = (feature(countries110 as any, (countries110 as any).objects.countries) as any).features;
  const belt = {
    type: 'Polygon',
    coordinates: [[[-180, -30], [180, -30], [180, 25], [-180, 25], [-180, -30]].map(([x, y]) => [x, y])],
  };
  // build the belt as a dense polygon so it curves with the projection
  const ring: [number, number][] = [];
  for (let x = -180; x <= 180; x += 5) ring.push([x, 25]);
  for (let x = 180; x >= -180; x -= 5) ring.push([x, -30]);
  ring.push([-180, 25]);
  const beltD = trim(path({ type: 'Polygon', coordinates: [ring] } as any));
  void belt;

  const shapes = countries.map((c: any) => {
    const name = c.properties.name as string;
    const state = origins.includes(name) ? 'logged' : producers.includes(name) ? 'producer' : 'other';
    const centroid = path.centroid(c);
    return { name, state, d: trim(path(c)), cx: r(centroid[0]), cy: r(centroid[1]) };
  });
  return {
    width,
    height,
    sphere: trim(path({ type: 'Sphere' } as any)),
    graticule: trim(path(geoGraticule().step([20, 20])())),
    belt: beltD,
    shapes,
  };
}
