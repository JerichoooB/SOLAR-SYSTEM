// Every body in the tour.
// orbit: orbit size, 0..1 (Neptune is ~1)
// period: relative time per lap
export const BODIES = [
  {
    name: "Sun", kind: "Star",
    desc: "The Sun is a yellow dwarf star at the heart of our solar system. It holds 99.86% of the system's mass, and its gravity keeps everything else in orbit.",
    stats: { "Diameter": "1,392,700 km", "Surface temp": "5,500 °C", "Age": "4.6 billion yrs", "Type": "G2V star" },
    fact: "Light from the Sun takes about 8 minutes and 20 seconds to reach Earth.",
  },
  {
    name: "Mercury", kind: "Planet 1 · Rocky", orbit: 0.20, period: 4,
    desc: "The smallest planet and the closest to the Sun. Mercury has almost no atmosphere, so its temperature swings wildly between day and night.",
    stats: { "Diameter": "4,879 km", "From Sun": "57.9 million km", "Day length": "59 Earth days", "Year": "88 Earth days", "Moons": "0", "Avg temp": "167 °C" },
    fact: "A day on Mercury (sunrise to sunrise) lasts 176 Earth days, longer than its year.",
  },
  {
    name: "Venus", kind: "Planet 2 · Rocky", orbit: 0.28, period: 7,
    desc: "Venus is wrapped in thick clouds of sulfuric acid. Its carbon dioxide atmosphere traps heat, making it the hottest planet in the solar system.",
    stats: { "Diameter": "12,104 km", "From Sun": "108.2 million km", "Day length": "243 Earth days", "Year": "225 Earth days", "Moons": "0", "Avg temp": "464 °C" },
    fact: "Venus spins backwards compared with most planets, so the Sun rises in the west.",
  },
  {
    name: "Earth", kind: "Planet 3 · Rocky", orbit: 0.36, period: 11,
    desc: "Our home is the only place known to support life. Liquid water covers about 71% of its surface, and its atmosphere shields us from harmful radiation.",
    stats: { "Diameter": "12,742 km", "From Sun": "149.6 million km", "Day length": "24 hours", "Year": "365.25 days", "Moons": "1", "Avg temp": "15 °C" },
    fact: "Earth is the densest planet in the solar system.",
  },
  {
    name: "Mars", kind: "Planet 4 · Rocky", orbit: 0.44, period: 16,
    desc: "The Red Planet gets its color from iron oxide (rust) in its soil. It has the tallest volcano and the deepest canyon in the solar system.",
    stats: { "Diameter": "6,779 km", "From Sun": "227.9 million km", "Day length": "24 h 37 min", "Year": "687 Earth days", "Moons": "2", "Avg temp": "−65 °C" },
    fact: "Olympus Mons on Mars is about 2.5 times taller than Mount Everest.",
  },
  {
    name: "Jupiter", kind: "Planet 5 · Gas giant", orbit: 0.58, period: 28,
    desc: "The largest planet is a gas giant made mostly of hydrogen and helium. Its Great Red Spot is a storm bigger than Earth that has raged for centuries.",
    stats: { "Diameter": "139,820 km", "From Sun": "778.5 million km", "Day length": "9 h 56 min", "Year": "11.9 Earth years", "Moons": "95", "Avg temp": "−110 °C" },
    fact: "More than 1,300 Earths could fit inside Jupiter.",
  },
  {
    name: "Saturn", kind: "Planet 6 · Gas giant", orbit: 0.72, period: 40,
    desc: "Saturn is famous for its dazzling rings, made of billions of chunks of ice and rock. It is a gas giant, like Jupiter, but much less dense.",
    stats: { "Diameter": "116,460 km", "From Sun": "1.43 billion km", "Day length": "10 h 34 min", "Year": "29.4 Earth years", "Moons": "146", "Avg temp": "−140 °C" },
    fact: "Saturn is less dense than water. In a big enough bathtub, it would float.",
  },
  {
    name: "Uranus", kind: "Planet 7 · Ice giant", orbit: 0.85, period: 55,
    desc: "Uranus is an ice giant that rotates on its side, likely after a huge collision long ago. Methane in its atmosphere gives it a pale blue-green color.",
    stats: { "Diameter": "50,724 km", "From Sun": "2.87 billion km", "Day length": "17 h 14 min", "Year": "84 Earth years", "Moons": "28", "Avg temp": "−195 °C" },
    fact: "Each pole on Uranus gets about 42 years of continuous sunlight, then 42 years of darkness.",
  },
  {
    name: "Neptune", kind: "Planet 8 · Ice giant", orbit: 0.98, period: 70,
    desc: "The most distant planet is a dark, cold ice giant with the fastest winds in the solar system, reaching more than 2,000 km/h.",
    stats: { "Diameter": "49,244 km", "From Sun": "4.5 billion km", "Day length": "16 h 6 min", "Year": "165 Earth years", "Moons": "16", "Avg temp": "−200 °C" },
    fact: "Neptune was found by mathematics: astronomers predicted where it should be before anyone saw it.",
  },
];
