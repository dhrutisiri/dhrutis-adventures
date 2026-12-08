# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Three audiences, in this order of care: Dhruti herself (a personal record she keeps and shares now and then), friends and family following along, and strangers who share her interests in fantasy books, travel and coffee and find the site online.

## Product Purpose
"Dhruti's Adventures: Stories Through My Lens" is a personal site where Dhruti keeps her book reviews, her trips, and the cafés and food she returns to. Success: a visitor gets to know Dhruti first, then wanders into whichever section pulls them, and the site feels like hers rather than a template.

## Positioning
Only Dhruti can tell these stories: her own photos, her own ratings and verdicts, the trips she actually took, mapped stop by stop.

## Operating Context
Visitors arrive from a link (Instagram, a message from her, search) on phone or laptop, usually in a relaxed moment. Dhruti updates content by editing typed data files (src/data/*.ts) in the GitHub repo; Vercel redeploys on push.

## Capabilities and Constraints
- Astro static site; data in src/data/books.ts, trips.ts, grounds.ts, site.ts.
- Sections: Home (about Dhruti leads), The Library (book reviews, mostly fantasy), The Atlas (trip maps rendered at build time with d3-geo), Grounds & Plates (coffee, cafés, her kitchen).
- Open: book ratings, café orders and verdicts, Alaska dates, map pin corrections, custom domain.

## Brand Commitments
- Name and tagline: "Dhruti's Adventures: Stories Through My Lens".
- One underlying world across every page: forest, castle, mountain, stag. Pages must read as one site.
- The Library must match the rest of the site, not become its own artistic set piece.
- Voice: grounded, specific, warm, concise; no generic enthusiasm or AI-sounding copy.

## Evidence on Hand
- Her photos: public/media/home/* (landscapes, autumn, river fog, canyon, cathedral, dunes, moonrise, her portrait hero and cut-out), public/media/trips/alaska, public/media/trips/chicago.
- Generated fantasy scenes (castle on cliffs, golden stag, aurora cabin, river valley) exist in Gamma but are not yet in the repo.
- Two reference images she sent are signed by other artists: mood only, never shipped.
- No AI images of Dhruti herself.

## Product Principles
1. Dhruti first: the person leads, the sections follow.
2. Real over invented: her photos and words tell the stories; generated art only sets mood.
3. One world, many rooms: every section is a room in the same forest-and-castle place.
4. Never plain: the site should feel crafted, something she couldn't have thrown together.

## Accessibility & Inclusion
Respect reduced motion; readable contrast on dark grounds; works on phones.
