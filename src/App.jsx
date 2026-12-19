import { useCallback, useEffect, useRef, useState } from "react";
import { BODIES } from "./data.js";
import Starfield from "./components/Starfield.jsx";
import SolarSystem from "./components/SolarSystem.jsx";
import InfoPanel from "./components/InfoPanel.jsx";

// Step 0 is the welcome view; steps 1..9 pick the Sun..Neptune.
const STEPS = ["Welcome", ...BODIES.map((b) => b.name)];
const TOTAL = STEPS.length;

function stepFromHash() {
  const i = STEPS.findIndex((n) => `#${n.toLowerCase()}` === window.location.hash);
  return i > 0 ? i : 0;
}

export default function App() {
  const [step, setStep] = useState(stepFromHash);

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
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  // Swipe on touch screens.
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
    <div className="app" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <Starfield />

      <header className="topbar">
        <div className="brand">☉ The Solar System</div>
      </header>

      <main className="scene">
        <SolarSystem selected={step - 1} onSelect={(i) => setStep(i + 1)} />
      </main>

      <aside className="panel">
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
