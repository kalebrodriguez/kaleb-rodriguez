# Kaleb Rodriguez — Personal Website

A personal portfolio for Kaleb Rodriguez that runs as a working retro desktop in
the browser, with a plain one-page version for anyone in a hurry.

**Live:** https://kaleb-rodriguez.tech/

## Two looks, one desktop

The same windows, files, and apps can wear either look. Visitors switch in the
Style manager; `?look=unix` and `?look=xp` link to one directly.

- **Unix**: early-90s workstation, with a menu bar, front panel, and
  four workspaces.
- **XP** (default): 2001-style taskbar, start menu, and task panes.

`#plain` shows everything on one page. `#resume` shows the printable resume.

Changes a visitor makes (files, icon positions, colors) stay in their own
browser's `localStorage`.

## Tech stack

Vite, React 19, TypeScript, and plain CSS. No UI library. The icons and wallpapers
are original SVG and CSS. The terminal font, VT323, is self-hosted. Hosted
on GitHub Pages through GitHub Actions.

## Local development

```bash
npm install
npm run dev        # start the dev server (http://localhost:5173)
```

## Build & quality checks

```bash
npm run lint       # oxlint
npm test           # file system, shell, and game logic
npx tsc -b         # type check
npm run build      # production build -> dist/
npm run preview    # serve the production build locally
```

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`, which lints, type
checks, builds, and publishes `dist/` to GitHub Pages. The site is served from
the custom domain `kaleb-rodriguez.tech` (set by `public/CNAME`), so the Vite
`base` in `vite.config.ts` is `/`.

## Project structure

```
src/
├── data/content.ts    # ALL site content
├── os/                # desktop: windows, files, shell, menus, icons
├── apps/              # browser, files, terminal, editor, paint, mines, mail, style, resume
├── styles/            # base.css (shared), unix.css, xp.css
└── PlainView.tsx      # the one-page version
```

## Updating content

Almost everything is data-driven from **`src/data/content.ts`** — edit that
file and the sections update. No component changes are usually needed.

### Add a new project

Append an entry to the `projects` array in `src/data/content.ts`:

```ts
{
  id: 'project-name',        // becomes the file name and page address
  name: 'Project Name',
  status: 'active',          // active | ongoing | shipped | prototype | concept
  kind: 'Short descriptor',
  summary: 'One or two sentences on what it does and who it is for.',
  detail: 'The longer story.',
  highlights: ['A result worth listing'],
  stack: ['Tech', 'Tags'],
  link: 'https://github.com/kalebrodriguez/repo',
  links: [{ label: 'GitHub repository', href: 'https://github.com/kalebrodriguez/repo' }],
}
```

After changing content, open `#resume` and print it to
`public/Kaleb_Rodriguez_Resume.pdf` so the download matches.

### Public assets

Static files (favicon, Open Graph image) go in
`public/` and are served from the site root.

## Privacy note

This repository contains **only** public-facing portfolio content. No private
source documents, notes, databases, embeddings, credentials, contact numbers,
academic records, or unpublished research data are included. See
[CONTENT_SOURCES.md](./CONTENT_SOURCES.md) for the general categories of
material that informed the copy.

## License

[MIT](./LICENSE) — original website code.
