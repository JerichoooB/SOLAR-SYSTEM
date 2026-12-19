import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, Loader, OrbitControls, Stars, useTexture } from "@react-three/drei";
import { Bloom, EffectComposer, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { BODIES } from "../data.js";
import { glowTexture, ringTexture } from "./textures.js";
import { ALL_TEXTURES, useMap } from "./useMap.js";
import Earth from "./Earth.jsx";
import AsteroidBelt from "./AsteroidBelt.jsx";
import { MOONS } from "../moons.js";

// Start downloading every image straight away rather than planet by planet.
ALL_TEXTURES.forEach((f) => useTexture.preload(`${import.meta.env.BASE_URL}textures/${f}`));

const [, ...PLANETS] = BODIES;

const ORBIT_SCALE = 30;   // data.orbit (0..1) → orbit radius in scene units
const SLOWDOWN = 3;       // makes each lap SLOWDOWN times longer than data.period
const PICKED_SCALE = 2.6; // how much bigger the picked planet gets
const SUN_RADIUS = 2.4;
const OVERVIEW = new THREE.Vector3(0, 26, 44);

// Look of each planet in 3D. radius is in scene units; tilt is axial tilt in degrees;
// spin is how fast it turns on its axis; map is its image in public/textures.
const LOOK = {
  Mercury: { radius: 0.35, tilt: 0, spin: 0.2, map: "2k_mercury.jpg" },
  Venus:   { radius: 0.6, tilt: 177, spin: 0.1, map: "2k_venus_atmosphere.jpg" },
  Earth:   { radius: 0.64, tilt: 23, spin: 0.5 },
  Mars:    { radius: 0.48, tilt: 25, spin: 0.5, map: "2k_mars.jpg" },
  Jupiter: { radius: 1.4, tilt: 3, spin: 1.0, map: "2k_jupiter.jpg" },
  Saturn:  { radius: 1.2, tilt: 27, spin: 0.9, map: "2k_saturn.jpg",
             ring: { inner: 1.2, outer: 2.3, file: "2k_saturn_ring_alpha.png" } },
  Uranus:  { radius: 0.9, tilt: 98, spin: 0.7, map: "2k_uranus.jpg",
             ring: { inner: 1.6, outer: 1.72, stops: [[0, "rgba(200,240,245,0)"], [0.5, "rgba(200,240,245,.18)"], [1, "rgba(200,240,245,0)"]] } },
  Neptune: { radius: 0.88, tilt: 28, spin: 0.7, map: "2k_neptune.jpg" },
};

const radiusOf = (p) => p.orbit * ORBIT_SCALE;
const speedOf = (p) => (Math.PI * 2) / (p.period * SLOWDOWN);

// Each frame, ease `current` toward `target` at a steady rate whatever the frame rate.
const ease = (dt, rate = 4) => 1 - Math.exp(-dt * rate);

// ---------- Sun ----------
// The Sun's colour goes above 1 (white) so that it, and nothing else, triggers the bloom glow.
const SUN_BRIGHT = new THREE.Color(1.9, 1.6, 1.3);
const SUN_DIM = new THREE.Color(1.1, 0.85, 0.6);

function Sun({ picked, dimmed, onSelect, sim }) {
  const map = useMap("2k_sun.jpg");
  const mesh = useRef();
  const scale = useRef(1);
  useFrame((_, dt) => {
    scale.current += ((picked ? 1.5 : 1) - scale.current) * ease(dt);
    mesh.current.scale.setScalar(scale.current);
    mesh.current.rotation.y += sim.current.dt * 0.05;
  });

  return (
    <group>
      <group ref={mesh}>
        <mesh onClick={(e) => { e.stopPropagation(); onSelect(0); }} {...hoverCursor}>
          <sphereGeometry args={[SUN_RADIUS, 64, 64]} />
          <meshBasicMaterial map={map} color={dimmed ? SUN_DIM : SUN_BRIGHT} toneMapped={false} />
        </mesh>
        {/* A soft halo; the bloom effect adds the bright glow. */}
        <sprite scale={[SUN_RADIUS * 4, SUN_RADIUS * 4, 1]}>
          <spriteMaterial map={glowTexture()} color="#ff9a2a" transparent opacity={0.35}
            blending={THREE.AdditiveBlending} depthWrite={false} />
        </sprite>
      </group>
      <Html center position={[0, -SUN_RADIUS * (picked ? 1.5 : 1) - 0.9, 0]} className={`label3d${picked ? " picked" : ""}`} zIndexRange={[10, 0]}>
        Sun
      </Html>
    </group>
  );
}

// ---------- Orbit line ----------
function OrbitLine({ radius, picked, dimmed }) {
  const geometry = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 256; i++) {
      const a = (i / 256) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [radius]);

  return (
    <line geometry={geometry}>
      <lineBasicMaterial
        color={picked ? "#ffcf5c" : "#ffffff"}
        transparent
        opacity={picked ? 0.7 : dimmed ? 0.04 : 0.09}
      />
    </line>
  );
}

// ---------- Ring (Saturn, Uranus) ----------
// Saturn's ring is a photo strip (file); Uranus's faint ring is drawn in code (stops).
function Ring(props) {
  return props.file ? <PhotoRing {...props} /> : <DrawnRing {...props} />;
}

function PhotoRing({ inner, outer, file }) {
  return <RingMesh inner={inner} outer={outer} texture={useMap(file)} />;
}

function DrawnRing({ inner, outer, stops }) {
  const texture = useMemo(() => ringTexture(stops), [stops]);
  return <RingMesh inner={inner} outer={outer} texture={texture} />;
}

function RingMesh({ inner, outer, texture }) {
  const geometry = useMemo(() => {
    const g = new THREE.RingGeometry(inner, outer, 128, 1);
    // Map the texture across the ring (inner edge → outer edge) instead of across a square.
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
    }
    return g;
  }, [inner, outer]);

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
      {/* Unlit: sunlight hits the rings almost edge-on, which would leave them nearly black. */}
      <meshBasicMaterial map={texture} color="#ffffff" transparent side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

// ---------- Planet ----------
function Planet({ planet, index, picked, dimmed, onSelect, registry, startAngle, sim }) {
  const look = LOOK[planet.name];
  const orbitRadius = radiusOf(planet);
  const orbitGroup = useRef();
  const body = useRef();
  const surface = useRef();
  const scale = useRef(1);
  const label = useRef();
  const select = (e) => { e.stopPropagation(); onSelect(index); };

  useEffect(() => {
    registry.current[index] = body.current;
  }, [registry, index]);

  useFrame((_, dt) => {
    orbitGroup.current.rotation.y = startAngle + sim.current.t * speedOf(planet);
    surface.current.rotation.y += sim.current.dt * look.spin;

    scale.current += ((picked ? PICKED_SCALE : 1) - scale.current) * ease(dt);
    body.current.scale.setScalar(scale.current);
    if (label.current) label.current.position.y = -look.radius * scale.current - 0.7;
  });

  return (
    <group>
      <OrbitLine radius={orbitRadius} picked={picked} dimmed={dimmed} />
      {/* Spinning this group carries the planet around the Sun. */}
      <group ref={orbitGroup}>
        <group position={[orbitRadius, 0, 0]}>
          <group ref={body}>
            <group rotation={[0, 0, THREE.MathUtils.degToRad(look.tilt)]}>
              {planet.name === "Earth" ? (
                <Earth radius={look.radius} spin={look.spin} dimmed={dimmed} onClick={select}
                  hover={hoverCursor} surfaceRef={surface} sim={sim} />
              ) : (
                <TexturedSphere radius={look.radius} file={look.map} dimmed={dimmed} onClick={select}
                  surfaceRef={surface} />
              )}
              {look.ring && <Ring {...look.ring} inner={look.radius * look.ring.inner} outer={look.radius * look.ring.outer} />}
              {/* Moons orbit over the planet's equator, so they share its tilt (Uranus's go round sideways). */}
              {MOONS[planet.name] && planet.name !== "Earth" && (
                <MoonSystem moons={MOONS[planet.name]} look={look} picked={picked} dimmed={dimmed} sim={sim} />
              )}
            </group>
            {/* Our Moon is the exception: its orbit lies close to Earth's path round the Sun, not Earth's equator. */}
            {planet.name === "Earth" && (
              <group rotation={[0, 0, THREE.MathUtils.degToRad(5)]}>
                <MoonSystem moons={MOONS.Earth} look={look} picked={picked} dimmed={dimmed} sim={sim} />
              </group>
            )}
          </group>
          <group ref={label} position={[0, -look.radius - 0.7, 0]}>
            <Html center className={`label3d${picked ? " picked" : ""}${dimmed ? " dimmed" : ""}`} zIndexRange={[10, 0]}>
              <span onClick={() => onSelect(index)}>{planet.name}</span>
            </Html>
          </group>
        </group>
      </group>
    </group>
  );
}

// ---------- Moons ----------
// Not to scale: real moons orbit much further out (our Moon is about 30 Earth widths away),
// which would put them off screen. Here they are spaced evenly just outside the planet,
// or outside its rings. Inner moons go round faster, as real ones do.
function MoonSystem({ moons, look, picked, dimmed, sim }) {
  const map = useMap("2k_moon.jpg");
  const orbits = useRef([]);
  const r = look.radius;
  const first = look.ring?.file ? (look.ring.outer + 0.35) * r : 2.1 * r;
  const step = (moons.length >= 5 ? 0.42 : 0.62) * r;

  const layout = useMemo(
    () =>
      moons.map((m, i) => {
        const distance = first + i * step;
        return {
          ...m,
          distance,
          radius: Math.max(m.size * r, 0.035),
          speed: 0.9 * Math.pow(first / distance, 1.5) * (m.retro ? -1 : 1),
          start: i * 2.4, // spread the moons round their orbits
          incline: THREE.MathUtils.degToRad(((i * 37) % 7) - 3), // a few degrees, varied
          tint: new THREE.Color(m.color),
        };
      }),
    [moons, first, step, r]
  );

  useFrame(() => {
    layout.forEach((m, i) => {
      if (orbits.current[i]) orbits.current[i].rotation.y = m.start + sim.current.t * m.speed;
    });
  });

  return layout.map((m, i) => (
    <group key={m.name} rotation={[m.incline, 0, 0]}>
      <group ref={(el) => (orbits.current[i] = el)}>
        {/* Each moon keeps the same face toward its planet, as most real moons do. */}
        <mesh position={[m.distance, 0, 0]} rotation={[0, Math.PI, 0]} raycast={() => null}>
          <sphereGeometry args={[m.radius, 32, 32]} />
          <meshStandardMaterial
            map={m.smooth ? null : map}
            roughness={1}
            color={dimmed ? m.tint.clone().multiplyScalar(0.55) : m.tint}
          />
        </mesh>
        {picked && (
          <Html center position={[m.distance, -m.radius - 0.18, 0]} className="label3d moon" zIndexRange={[9, 0]}>
            {m.name}
          </Html>
        )}
      </group>
    </group>
  ));
}

// ---------- Simulation clock ----------
// Planets move by this clock rather than real time, so the orbits can be paused or sped up.
// It must be mounted before anything that reads it, so it updates first each frame.
function SimClock({ sim, speed }) {
  useFrame((_, dt) => {
    sim.current.dt = Math.min(dt, 0.1) * speed;
    sim.current.t += sim.current.dt;
  });
  return null;
}

function TexturedSphere({ radius, file, dimmed, onClick, surfaceRef }) {
  const map = useMap(file);
  return (
    <mesh ref={surfaceRef} onClick={onClick} {...hoverCursor}>
      <sphereGeometry args={[radius, 64, 64]} />
      <meshStandardMaterial map={map} roughness={1} metalness={0} color={dimmed ? "#8a8a8a" : "#ffffff"} />
    </mesh>
  );
}

// ---------- Milky Way backdrop ----------
function Backdrop() {
  const map = useMap("2k_stars_milky_way.jpg");
  return (
    <mesh>
      <sphereGeometry args={[900, 64, 64]} />
      <meshBasicMaterial map={map} side={THREE.BackSide} color="#7a7a7a" depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

const hoverCursor = {
  onPointerOver: (e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; },
  onPointerOut: () => { document.body.style.cursor = ""; },
};

// ---------- Camera ----------
// Follows the picked body and flies in close after each pick. Drag and scroll still work.
const UP = new THREE.Vector3(0, 1, 0);
const SIDE_ANGLE = THREE.MathUtils.degToRad(40); // view the planet a little off the Sun's line
const ELEVATION = 0.45;                          // and from a little above its orbit

function CameraRig({ selected, registry }) {
  const controls = useThree((s) => s.controls);
  const camera = useThree((s) => s.camera);
  const flyingUntil = useRef(0);
  const lastAngle = useRef(null);
  const target = useMemo(() => new THREE.Vector3(), []);
  const offset = useMemo(() => new THREE.Vector3(), []);
  const wanted = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    flyingUntil.current = performance.now() + 2500;
    lastAngle.current = null;
  }, [selected]);

  useFrame((_, dt) => {
    if (!controls) return;
    const obj = selected > 0 ? registry.current[selected] : null;
    if (obj) obj.getWorldPosition(target);
    else target.set(0, 0, 0);

    offset.subVectors(camera.position, controls.target);

    // Turn the view with the planet as it orbits, so the side we are looking at stays the same.
    if (obj) {
      const angle = Math.atan2(target.x, target.z);
      if (lastAngle.current !== null) offset.applyAxisAngle(UP, angle - lastAngle.current);
      lastAngle.current = angle;
    }

    if (performance.now() < flyingUntil.current) {
      let distance = OVERVIEW.length();
      if (selected === 0) distance = 20;
      else if (selected > 0) distance = LOOK[BODIES[selected].name].radius * PICKED_SCALE * 6 + 6;

      // Swing round to the planet's sunlit side (or back to the overview angle).
      if (obj) {
        wanted.copy(target).negate().setY(0).normalize().applyAxisAngle(UP, SIDE_ANGLE);
        wanted.y = ELEVATION;
      } else {
        wanted.copy(OVERVIEW);
      }
      wanted.normalize();
      const length = offset.length();
      offset.normalize().lerp(wanted, ease(dt, 2.5)).normalize();
      offset.multiplyScalar(length + (distance - length) * ease(dt, 3));
    }

    // Glide the focus point onto the target, keeping the camera at the same offset from it.
    controls.target.lerp(target, ease(dt, 5));
    camera.position.copy(controls.target).add(offset);
    controls.update();
  });
  return null;
}

// ---------- Whole scene ----------
export default function SolarSystem3D({ selected, onSelect, speed = 1 }) {
  const registry = useRef([]);
  const sim = useRef({ t: 0, dt: 0 });
  const [startAngles] = useState(() => PLANETS.map(() => Math.random() * Math.PI * 2));
  const anyPicked = selected >= 0;

  return (
    <>
    <Canvas
      camera={{ position: OVERVIEW.toArray(), fov: 45, near: 0.1, far: 2000 }}
      dpr={[1, 2]}
      onPointerMissed={() => (document.body.style.cursor = "")}
    >
      <SimClock sim={sim} speed={speed} />
      <color attach="background" args={["#05060d"]} />
      <ambientLight intensity={0.06} />
      <pointLight position={[0, 0, 0]} intensity={3.4} decay={0} color="#fff6ea" />
      <Stars radius={300} depth={80} count={2500} factor={5} saturation={0} fade speed={0.6} />

      <Suspense fallback={null}>
      <Backdrop />
      <Sun picked={selected === 0} dimmed={anyPicked && selected !== 0} onSelect={onSelect} sim={sim} />
      <AsteroidBelt inner={ORBIT_SCALE * 0.48} outer={ORBIT_SCALE * 0.53} sim={sim} dimmed={anyPicked}
        hidden={selected >= BODIES.findIndex((b) => b.name === "Jupiter")} />
      {PLANETS.map((p, i) => (
        <Planet
          key={p.name}
          planet={p}
          index={i + 1}
          picked={selected === i + 1}
          dimmed={anyPicked && selected !== i + 1}
          onSelect={onSelect}
          registry={registry}
          startAngle={startAngles[i]}
          sim={sim}
        />
      ))}
      </Suspense>

      <OrbitControls makeDefault enablePan={false} minDistance={4} maxDistance={140} enableDamping />
      <CameraRig selected={selected} registry={registry} />

      <EffectComposer>
        <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={0.7} radius={0.6} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
    <Loader dataInterpolation={(p) => `Loading planets ${p.toFixed(0)}%`} />
    </>
  );
}
