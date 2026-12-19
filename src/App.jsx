import { useCallback, useEffect, useRef, useState } from "react";
import { BODIES } from "./data.js";
import SolarSystem3D from "./three/SolarSystem3D.jsx";
import InfoPanel from "./components/InfoPanel.jsx";

// Step 0 is the welcome view; steps 1..9 pick the Sun..Neptune.
const STEPS = ["Welcome", ...BODIES.map((b) => b.name)];
const TOTAL = STEPS.length;
const SPEEDS = [1, 5, 20];

function stepFromHash() {
  const i = STEPS.findIndex((n) => `#${n.toLowerCase()}` === window.location.hash);
  return i > 0 ? i : 0;
}

export default function App() {
  const [step, setStep] = useState(stepFromHash);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => setStep((s) => (s + 1) % TOTAL), []);
  const prev = useCallback(() => setStep((s) => Math.max(0, s - 1)), []);

  useEffect(() => {
    const { pathname, search } = window.location;
    const hash = step === 0 ? "" : `#${STEPS[step].toLowerCase()}`;
    window.history.replaceState(null, "", pathname + search + hash);
  }, [step]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      // Space pauses, unless a button has focus (then Space presses that button).
      if (e.key === " " && e.target.tagName !== "BUTTON") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  // Swipe on the info panel (on the 3D view, a drag turns the camera instead).
  const touchX = useRef(null);
  const onTouchStart = (e) => (touchX.current = e.touches[0].clientX);
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 60) (dx < 0 ? next : prev)();
    touchX.current = null;
  };

  const isLast = step === TOTAL - 1;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">☉ The Solar System</div>
      </header>

      <main className="scene">
        <SolarSystem3D selected={step - 1} onSelect={(i) => setStep(i + 1)} speed={paused ? 0 : speed} />
        <div className="time-controls" role="group" aria-label="Orbit speed">
          <button
            className="time-btn"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play orbits" : "Pause orbits"}
            title={paused ? "Play (Space)" : "Pause (Space)"}
          >
            {paused ? "▶" : "❚❚"}
          </button>
          {SPEEDS.map((s) => (
            <button
              key={s}
              className={`time-btn${!paused && speed === s ? " active" : ""}`}
              onClick={() => { setSpeed(s); setPaused(false); }}
              aria-pressed={!paused && speed === s}
            >
              {s}×
            </button>
          ))}
        </div>
        <div className="hint">Drag to turn · scroll or pinch to zoom · Space to pause</div>
        <a className="credit" href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noreferrer">
          Planet images: Solar System Scope, CC BY 4.0
        </a>
      </main>

      <aside className="panel" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <InfoPanel body={BODIES[step - 1]} />

        <nav className="controls">
          <div className="dots">
            {STEPS.map((n, i) => (
              <button
                key={n}
                className={`dot${i === step ? " active" : ""}`}
                title={n}
                aria-label={`Go to ${n}`}
                onClick={() => setStep(i)}
              />
            ))}
          </div>
          <div className="buttons">
            <button className="nav-btn" onClick={prev} disabled={step === 0}>
              ← Prev
            </button>
            <button className="nav-btn primary" onClick={next}>
              {isLast ? "Back to start ↺" : `Next: ${STEPS[step + 1]} →`}
            </button>
          </div>
        </nav>
      </aside>
    </div>
  );
}
