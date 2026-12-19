# The Solar System

A one-page React + Vite site: the eight planets orbit the Sun the whole time, and each press of **Next** picks the next body. The picked planet grows and glows on its orbit while the others fade back, and a side panel shows its description and key facts.

- **Next / Prev**, the dots, the arrow keys, or swiping step through Sun → Neptune
- Click any planet to pick it straight away
- Each planet has its own link, e.g. `#saturn`

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes a static site to `dist/`.

Planet facts live in `src/data.js`.
