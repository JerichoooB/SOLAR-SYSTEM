import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { BODIES } from "../data.js";
import { glowTexture, planetTexture, ringTexture } from "./textures.js";

const [, ...PLANETS] = BODIES;

const ORBIT_SCALE = 30;   // data.orbit (0..1) → orbit radius in scene units
const SLOWDOWN = 3;       // makes each lap SLOWDOWN times longer than data.period
const PICKED_SCALE = 2.6; // how much bigger the picked planet gets
const SUN_RADIUS = 2.4;
const OVERVIEW = new THREE.Vector3(0, 26, 44);

// Look of each planet in 3D. radius is in scene units; tilt is axial tilt in degrees;
// spin is how fast it turns on its axis.
const LOOK = {
  Mercury: { radius: 0.35, tilt: 0, spin: 0.2 },
  Venus:   { radius: 0.6, tilt: 177, spin: 0.1 },
  Earth:   { radius: 0.64, tilt: 23, spin: 0.8 },
  Mars:    { radius: 0.48, tilt: 25, spin: 0.8 },
  Jupiter: { radius: 1.4, tilt: 3, spin: 1.6 },
  Saturn:  { radius: 1.2, tilt: 27, spin: 1.5,
             ring: { inner: 1.35, outer: 2.4, stops: [[0, "rgba(200,180,140,0)"], [0.06, "rgba(225,205,160,.9)"], [0.46, "rgba(180,155,110,.6)"], [0.5, "rgba(60,50,40,.2)"], [0.53, "rgba(235,215,170,.85)"], [0.95, "rgba(210,190,150,.6)"], [1, "rgba(210,190,150,0)"]] } },
  Uranus:  { radius: 0.9, tilt: 98, spin: 1.0,
             ring: { inner: 1.5, outer: 1.75, stops: [[0, "rgba(200,240,245,0)"], [0.5, "rgba(200,240,245,.45)"], [1, "rgba(200,240,245,0)"]] } },
  Neptune: { radius: 0.88, tilt: 28, spin: 1.1 },
};

const radiusOf = (p) => p.orbit * ORBIT_SCALE;
const speedOf = (p) => (Math.PI * 2) / (p.period * SLOWDOWN);

// Each frame, ease `current` toward `target` at a steady rate whatever the frame rate.
const ease = (dt, rate = 4) => 1 - Math.exp(-dt * rate);

// ---------- Sun ----------
function Sun({ picked, dimmed, onSelect }) {
  const mesh = useRef();
  const scale = useRef(1);
  useFrame((_, dt) => {
    scale.current += ((picked ? 1.5 : 1) - scale.current) * ease(dt);
    mesh.current.scale.setScalar(scale.current);
    mesh.current.rotation.y += dt * 0.05;
  });

  return (
    <group>
      <group ref={mesh}>
        <mesh onClick={(e) => { e.stopPropagation(); onSelect(0); }} {...hoverCursor}>
          <sphereGeometry args={[SUN_RADIUS, 64, 64]} />
          <meshBasicMaterial map={planetTexture("Sun")} color={dimmed ? "#c9a070" : "#ffffff"} />
        </mesh>
        <sprite scale={[SUN_RADIUS * 6, SUN_RADIUS * 6, 1]}>
          <spriteMaterial map={glowTexture()} color="#ff9a2a" transparent opacity={0.8}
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
        opacity={picked ? 0.75 : dimmed ? 0.07 : 0.16}
      />
    </line>
  );
}

// ---------- Ring (Saturn, Uranus) ----------
function Ring({ inner, outer, stops }) {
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
  const texture = useMemo(() => ringTexture(stops), [stops]);

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
      <meshStandardMaterial map={texture} transparent side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

// ---------- Planet ----------
function Planet({ planet, index, picked, dimmed, onSelect, registry, startAngle }) {
  const look = LOOK[planet.name];
  const orbitRadius = radiusOf(planet);
  const orbitGroup = useRef();
  const body = useRef();
  const surface = useRef();
  const scale = useRef(1);
  const label = useRef();

  useEffect(() => {
    registry.current[index] = body.current;
  }, [registry, index]);

  useFrame(({ clock }, dt) => {
    orbitGroup.current.rotation.y = startAngle + clock.elapsedTime * speedOf(planet);
    surface.current.rotation.y += dt * look.spin;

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
              <mesh ref={surface} onClick={(e) => { e.stopPropagation(); onSelect(index); }} {...hoverCursor}>
                <sphereGeometry args={[look.radius, 48, 48]} />
                <meshStandardMaterial map={planetTexture(planet.name)} roughness={0.9} metalness={0}
                  color={dimmed ? "#8a8a8a" : "#ffffff"} />
              </mesh>
              {look.ring && <Ring {...look.ring} inner={look.radius * look.ring.inner} outer={look.radius * look.ring.outer} />}
            </group>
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

const hoverCursor = {
  onPointerOver: (e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; },
  onPointerOut: () => { document.body.style.cursor = ""; },
};

// ---------- Camera ----------
// Follows the picked body and flies in close after each pick. Drag and scroll still work.
function CameraRig({ selected, registry }) {
  const controls = useThree((s) => s.controls);
  const camera = useThree((s) => s.camera);
  const flyingUntil = useRef(0);
  const target = useMemo(() => new THREE.Vector3(), []);
  const step = useMemo(() => new THREE.Vector3(), []);
  const offset = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    flyingUntil.current = performance.now() + 2200;
  }, [selected]);

  useFrame((_, dt) => {
    if (!controls) return;
    const obj = selected > 0 ? registry.current[selected] : null;
    if (obj) obj.getWorldPosition(target);
    else target.set(0, 0, 0);

    // Slide the camera along with the target so the view keeps its angle.
    step.subVectors(target, controls.target).multiplyScalar(ease(dt, 5));
    controls.target.add(step);
    camera.position.add(step);

    if (performance.now() < flyingUntil.current) {
      let distance = OVERVIEW.length();
      if (selected === 0) distance = 20;
      else if (selected > 0) distance = LOOK[BODIES[selected].name].radius * PICKED_SCALE * 6 + 6;
      offset.subVectors(camera.position, controls.target);
      offset.setLength(offset.length() + (distance - offset.length()) * ease(dt, 3));
      camera.position.copy(controls.target).add(offset);
    }
    controls.update();
  });
  return null;
}

// ---------- Whole scene ----------
export default function SolarSystem3D({ selected, onSelect }) {
  const registry = useRef([]);
  const [startAngles] = useState(() => PLANETS.map(() => Math.random() * Math.PI * 2));
  const anyPicked = selected >= 0;

  return (
    <Canvas
      camera={{ position: OVERVIEW.toArray(), fov: 45, near: 0.1, far: 2000 }}
      dpr={[1, 2]}
      onPointerMissed={() => (document.body.style.cursor = "")}
    >
      <color attach="background" args={["#05060d"]} />
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 0, 0]} intensity={3.2} decay={0} color="#fff4e0" />
      <Stars radius={300} depth={80} count={6000} factor={6} saturation={0} fade speed={0.6} />

      <Sun picked={selected === 0} dimmed={anyPicked && selected !== 0} onSelect={onSelect} />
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
        />
      ))}

      <OrbitControls makeDefault enablePan={false} minDistance={4} maxDistance={140} enableDamping />
      <CameraRig selected={selected} registry={registry} />
    </Canvas>
  );
}
