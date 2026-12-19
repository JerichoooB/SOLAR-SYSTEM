import { MOONS } from "../moons.js";

export default function InfoPanel({ body }) {
  // `key` restarts the fade-in each time the planet changes.
  if (!body) {
    return (
      <div className="info fade" key="welcome">
        <div className="kind">Welcome</div>
        <h2>Our Solar System</h2>
        <p className="desc">
          One star, eight planets, and 4.6 billion years of history, all moving around
          the Sun right now.
        </p>
        <p className="desc">
          Press <strong>Next</strong> to visit each one in turn, or click any planet to
          jump straight to it.
        </p>
      </div>
    );
  }

  return (
    <div className="info fade" key={body.name}>
      <div className="kind">{body.kind}</div>
      <h2>{body.name}</h2>
      <p className="desc">{body.desc}</p>
      <div className="stats">
        {Object.entries(body.stats).map(([k, v]) => (
          <div className="stat" key={k}>
            <div className="k">{k}</div>
            <div className="v">{v}</div>
          </div>
        ))}
      </div>
      {MOONS[body.name] && (
        <div className="moons">
          <div className="k">{body.name === "Earth" ? "Moon shown" : "Major moons shown"}</div>
          <div className="moon-list">
            {MOONS[body.name].map((m) => (
              <span className="moon-chip" key={m.name}>
                <span className="moon-dot" style={{ background: m.color }} />
                {m.name}
              </span>
            ))}
          </div>
        </div>
      )}
      <p className="fact">
        <strong>Did you know?</strong> {body.fact}
      </p>
    </div>
  );
}
