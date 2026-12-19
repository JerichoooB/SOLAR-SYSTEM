export default function BodySlide({ body, className }) {
  const size = `min(${body.size}px, 60vw)`;

  return (
    <section className={className}>
      <div className="planet-visual">
        <div
          className="sphere"
          style={{ width: size, height: size, background: body.color, boxShadow: body.glow }}
        />
        {body.ring && (
          <div
            className={`ring${body.ring.tilt ? " tilted" : ""}`}
            style={{
              width: `calc(${size} * ${body.ring.w})`,
              height: `calc(${size} * ${body.ring.w})`,
              background: body.ring.color,
            }}
          />
        )}
      </div>

      <div className="info">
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
        <p className="fact">
          <strong>Did you know?</strong> {body.fact}
        </p>
      </div>
    </section>
  );
}
