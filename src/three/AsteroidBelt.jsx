import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const COUNT = 1800;

// The main asteroid belt between Mars and Jupiter: a couple of thousand small rocks,
// drawn in one go as instances of the same shape.
// `hidden` fades it out: when the camera is out by an outer planet looking back toward
// the Sun, the belt sits right in front of the camera and reads as clutter round the planet.
export default function AsteroidBelt({ inner, outer, sim, dimmed, hidden }) {
  const mesh = useRef();
  const group = useRef();
  const material = useRef();

  const rocks = useMemo(() => {
    // Seeded, so the belt looks the same on every visit.
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    return Array.from({ length: COUNT }, () => {
      const angle = rand() * Math.PI * 2;
      // Bunch rocks toward the middle of the belt.
      const r = inner + (outer - inner) * (0.5 + (rand() - 0.5) * (rand() + 0.3));
      return {
        position: [Math.cos(angle) * r, (rand() - 0.5) * 0.6, Math.sin(angle) * r],
        rotation: [rand() * Math.PI, rand() * Math.PI, rand() * Math.PI],
        scale: [0.02 + rand() * rand() * 0.07, 0.02 + rand() * 0.035, 0.02 + rand() * 0.05],
      };
    });
  }, [inner, outer]);

  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    rocks.forEach((rock, i) => {
      m.position.set(...rock.position);
      m.rotation.set(...rock.rotation);
      m.scale.set(...rock.scale);
      m.updateMatrix();
      mesh.current.setMatrixAt(i, m.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [rocks]);

  // The belt turns slowly, between Mars's and Jupiter's speeds.
  useFrame((_, dt) => {
    group.current.rotation.y = sim.current.t * 0.06;
    const m = material.current;
    m.opacity += ((hidden ? 0 : 1) - m.opacity) * Math.min(1, dt * 3);
    group.current.visible = m.opacity > 0.01;
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]} raycast={() => null}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial ref={material} color={dimmed ? "#5a534b" : "#8f857a"} roughness={1} flatShading transparent />
      </instancedMesh>
    </group>
  );
}
