# The Solar System

A one-page 3D solar system built with React, Vite and three.js (via React Three Fiber), using real planet imagery. The eight planets orbit the Sun the whole time, and each press of **Next** picks the next body: it grows, the camera flies to its sunlit side and follows it along its orbit, the others darken, and a side panel shows its description and key facts.

- **Next / Prev**, the dots, the arrow keys, or swiping step through Sun → Neptune
- Click any planet to pick it straight away
- Drag to turn the view, scroll or pinch to zoom
- Pause or speed up the orbits (1×, 5×, 20×) with the buttons, or press Space to pause

Also in the scene: the major moons of every planet that has them (22 in all, listed in `src/moons.js`), the asteroid belt between Mars and Jupiter, and a bloom glow on the Sun.
- Each planet has its own link, e.g. `#saturn`

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes a static site to `dist/`.

Planet facts live in `src/data.js`. The 3D scene is in `src/three/`.

## Image credits

Planet, ring and Milky Way images in `public/textures/` are from [Solar System Scope](https://www.solarsystemscope.com/textures/), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and based on NASA imagery. The page shows this credit in the corner of the 3D view.
