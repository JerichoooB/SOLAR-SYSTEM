import { useMemo } from "react";
import { BODIES } from "../data.js";

const [SUN, ...PLANETS] = BODIES;

// The whole animated scene. `selected` is the picked body's index in BODIES,
// or -1 when nothing is picked.
export default function SolarSystem({ selected, onSelect }) {
  // Random starting positions, fixed for the life of the page.
  const delays = useMemo(() => PLANETS.map((p) => -Math.random() * p.period), []);
  const anyPicked = selected >= 0;

  return (
    <div className={`orrery${anyPicked ? " has-pick" : ""}`}>
      <button
        className={`sun${selected === 0 ? " picked" : ""}`}
        aria-label="Sun"
        style={{ background: SUN.color }}
        onClick={() => onSelect(0)}
      >
        <span className="label">Sun</span>
      </button>

      {PLANETS.map((p, i) => {
        const picked = selected === i + 1;
        const size = picked ? p.big : p.dot;
        const timing = { animationDuration: `${p.period}s`, animationDelay: `${delays[i]}s` };

        return (
          <div
            key={p.name}
            className={`orbit${picked ? " picked" : ""}`}
            style={{ width: `${p.orbit * 100}%`, height: `${p.orbit * 100}%`, ...timing }}
          >
            {/* Counter-rotates so the planet's lighting, rings and label stay upright. */}
            <div className="upright" style={timing}>
              <button
                className={`planet${picked ? " picked" : ""}`}
                aria-label={p.name}
                style={{ width: size, height: size, background: p.color }}
                onClick={() => onSelect(i + 1)}
              >
                <span className="shade" />
                {p.ring && (
                  <span
                    className={`ring${p.ring.tilt ? " tilted" : ""}`}
                    style={{
                      width: `${p.ring.w * 100}%`,
                      height: `${p.ring.w * 100}%`,
                      background: p.ring.color,
                    }}
                  />
                )}
                <span className="label">{p.name}</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
