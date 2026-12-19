import { useMemo } from "react";
import { BODIES } from "../data.js";

const [SUN, ...PLANETS] = BODIES;

export default function Overview({ className, onSelect }) {
  // Random starting positions, fixed for the life of the page.
  const delays = useMemo(() => PLANETS.map((p) => -Math.random() * p.period), []);

  return (
    <section className={`${className} overview`}>
      <div className="overview-text">
        <h1>Our Solar System</h1>
        <p>
          One star, eight planets, and 4.6 billion years of history. Click a planet, or
          press <strong>Next</strong> to visit each one.
        </p>
      </div>

      <div className="orrery">
        <button
          className="sun-core"
          title="Sun"
          aria-label="Sun"
          style={{ background: SUN.color, boxShadow: "0 0 30px 8px rgba(255,170,40,.6)" }}
          onClick={() => onSelect(1)}
        />
        {PLANETS.map((p, i) => (
          <div
            key={p.name}
            className="orbit"
            style={{
              width: `${p.orbit * 100}%`,
              height: `${p.orbit * 100}%`,
              animationDuration: `${p.period}s`,
              animationDelay: `${delays[i]}s`,
            }}
          >
            <button
              className="planet-dot"
              title={p.name}
              aria-label={p.name}
              style={{ width: p.dot, height: p.dot, background: p.color }}
              onClick={() => onSelect(i + 2)}
            />
            <span className="label">{p.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
