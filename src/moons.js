// The major moons shown for each planet (most giants have many more tiny ones).
//
// size:  moon radius as a fraction of its planet's radius. Small moons are enlarged
//        so they stay visible; the big ones are roughly to scale.
// color: tint over a cratered surface. smooth: no craters (thick haze or fresh ice).
// retro: orbits backwards, against the planet's spin.
// Orbit distances are not to scale: they are spaced out evenly so every moon fits on screen.
export const MOONS = {
  Earth: [
    { name: "Moon", size: 0.27, color: "#ffffff" },
  ],
  Mars: [
    { name: "Phobos", size: 0.1, color: "#8a7a6a" },
    { name: "Deimos", size: 0.08, color: "#a09080" },
  ],
  Jupiter: [
    { name: "Io", size: 0.1, color: "#f2d65a" },
    { name: "Europa", size: 0.09, color: "#f4ead8", smooth: true },
    { name: "Ganymede", size: 0.13, color: "#b0a594" },
    { name: "Callisto", size: 0.12, color: "#6e655c" },
  ],
  Saturn: [
    { name: "Mimas", size: 0.05, color: "#d8d8d8" },
    { name: "Enceladus", size: 0.06, color: "#ffffff", smooth: true },
    { name: "Tethys", size: 0.07, color: "#e6e6e6" },
    { name: "Dione", size: 0.07, color: "#d0d0d0" },
    { name: "Rhea", size: 0.08, color: "#cfcfcf" },
    { name: "Titan", size: 0.14, color: "#d9a24a", smooth: true },
    { name: "Iapetus", size: 0.08, color: "#8f8577" },
  ],
  Uranus: [
    { name: "Miranda", size: 0.06, color: "#bdbdbd" },
    { name: "Ariel", size: 0.08, color: "#d6d6d6" },
    { name: "Umbriel", size: 0.08, color: "#7a7a7a" },
    { name: "Titania", size: 0.1, color: "#c8c0b8" },
    { name: "Oberon", size: 0.1, color: "#b0a69c" },
  ],
  Neptune: [
    { name: "Proteus", size: 0.06, color: "#8a8a8a" },
    { name: "Triton", size: 0.12, color: "#e8d8d0", retro: true },
    { name: "Nereid", size: 0.05, color: "#9a9a9a" },
  ],
};
