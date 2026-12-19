import { useCallback, useEffect, useRef, useState } from "react";
import { BODIES } from "./data.js";
import Starfield from "./components/Starfield.jsx";
import Overview from "./components/Overview.jsx";
import BodySlide from "./components/BodySlide.jsx";

const NAMES = ["Overview", ...BODIES.map((b) => b.name)];
const TOTAL = NAMES.length;

function indexFromHash() {
  const i = NAMES.findIndex((n) => `#${n.toLowerCase()}` === window.location.hash);
  return i > 0 ? i : 0;
}

export default function App() {
  const [current, setCurrent] = useState(indexFromHash);

  const goTo = useCallback((i) => {
    if (i >= 0 && i < TOTAL) setCurrent(i);
  }, []);
  const next = useCallback(() => setCurrent((c) => (c === TOTAL - 1 ? 0 : c + 1)), []);
  const prev = useCallback(() => setCurrent((c) => Math.max(0, c - 1)), []);

  // Keep the URL in sync so a page can be linked to directly.
  useEffect(() => {
    window.history.replaceState(null, "", `#${NAMES[current].toLowerCase()}`);
  }, [current]);

  // Arrow keys.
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
    if (Math.abs(dx) > 60) dx < 0 ? goTo(current + 1) : prev();
    touchX.current = null;
  };

  const slideClass = (i) => `slide${i === current ? " active" : ""}${i < current ? " left" : ""}`;
  const isLast = current === TOTAL - 1;

  return (
    <div className="app" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <Starfield />

      <header className="topbar">
        <div className="brand">☉ The Solar System</div>
        <div className="counter">{current + 1} / {TOTAL}</div>
      </header>

      <main id="stage">
        <Overview className={slideClass(0)} onSelect={goTo} />
        {BODIES.map((b, i) => (
          <BodySlide key={b.name} body={b} className={slideClass(i + 1)} />
        ))}
      </main>

      <nav className="controls">
        <button className="nav-btn" onClick={prev} disabled={current === 0}>
          ← Prev
        </button>
        <div className="dots">
          {NAMES.map((n, i) => (
            <button
              key={n}
              className={`dot${i === current ? " active" : ""}`}
              title={n}
              aria-label={`Go to ${n}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <button className="nav-btn primary" onClick={next}>
          {isLast ? "Back to start ↺" : `Next: ${NAMES[current + 1]} →`}
        </button>
      </nav>
    </div>
  );
}
