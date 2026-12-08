import { defineConfig } from 'astro/config';

// static site, trailing slashes off so pages work on any host
export default defineConfig({
  output: 'static',
  build: { format: 'directory' },
});
