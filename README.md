# Portfolio

Personal portfolio of Normann Blum, frontend developer from Essen, Germany.

**Live:** [normann-blum.de](https://normann-blum.de)

## About

A one-page portfolio in the style of a notebook, with a dot grid that reacts to the mouse and a contact form on a spiral notepad. It works on screens from 320px wide, with mouse, touch and keyboard, in German and English.

**Built with:** Angular 21 (standalone components, signals), TypeScript, SCSS, ngx-translate, Playwright, Karma and Jasmine

## Getting started

Requires Node.js 22 or newer.

```bash
npm install
npm start          # http://localhost:4200
```

## Commands

| Command | Purpose |
| --- | --- |
| `npm start` | Development server |
| `npm run build` | Production build in `dist/portfolio/browser` |
| `npm test` | Unit tests |
| `npm run e2e` | Build and browser tests in Chromium and WebKit |

The browser tests need their browsers once: `npx playwright install chromium webkit`. They load the build from disk and block all external requests, so they never send a real mail.

## Structure

| Folder | Content |
| --- | --- |
| `src/app/main-content` | Sections of the homepage |
| `src/app/shared` | Header, footer, legal pages, dot grid, scroll directive |
| `src/styles` | Variables, mixins and fonts |
| `src/assets/i18n` | Texts in German and English |
| `e2e` | Browser tests |

## Contact form

The form sends its data to `src/app/sendMail.php`. This file is not part of the build and is uploaded to the server separately. The server only accepts requests from the live site, so sending does not work locally.

## Icons

Most skill icons come from [Simple Icons](https://simpleicons.org) (CC0). The logos are trademarks of their owners.
