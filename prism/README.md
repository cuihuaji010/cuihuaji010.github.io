# Hanwen Cui's homepage

Adapted from [PRISM](https://github.com/xyjoey/PRISM) at `f2748db`. The upstream MIT license is included in this directory.

Use Node.js 22 or newer. Run `npm ci` and `npm run dev` from this directory. The homepage is at `/`, and the Chinese entry point is at `/zh/`.

English and Chinese content live in `content/` and `content_zh/`. `npm run build` exports a standalone static website to `out/`.

GitHub Pages serves the repository root from `main`. After a build, copy the contents of `out/` into the repository root and commit the exported files together with the source changes. Keep the root `.nojekyll` file so Pages serves `_next/` assets.
