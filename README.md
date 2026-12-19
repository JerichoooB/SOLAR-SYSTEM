# The Solar System

A one-page 3D solar system built with React, Vite and three.js (via React Three Fiber). The eight planets orbit the Sun the whole time, and each press of **Next** picks the next body: it grows, the camera flies in and follows it along its orbit, the others darken, and a side panel shows its description and key facts.

- **Next / Prev**, the dots, the arrow keys, or swiping step through Sun → Neptune
- Click any planet to pick it straight away
- Drag to turn the view, scroll or pinch to zoom
- Each planet has its own link, e.g. `#saturn`

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes a static site to `dist/`.

Planet facts live in `src/data.js`. The 3D scene is in `src/three/`; planet surfaces are painted in code in `src/three/textures.js`, so there are no image files.
