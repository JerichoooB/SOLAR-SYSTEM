import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMap } from "./useMap.js";

// Earth gets more than one texture: the day side is lit by the Sun, city lights glow
// on the night side, clouds drift over the top, and a thin blue atmosphere rims the edge.
// The Sun sits at the world origin, so light always comes from (0, 0, 0).

const surfaceVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldPos = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const surfaceFragment = /* glsl */ `
  uniform sampler2D dayMap;
  uniform sampler2D nightMap;
  uniform float dim;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main() {
    vec3 toSun = normalize(-vWorldPos);
    float light = dot(normalize(vNormal), toSun);
    vec3 day = texture2D(dayMap, vUv).rgb * (max(light, 0.0) * 1.1 + 0.04);
    // City lights fade in just past the line between day and night.
    vec3 night = texture2D(nightMap, vUv).rgb * smoothstep(0.05, -0.25, light) * 1.4;
    gl_FragColor = vec4((day + night) * dim, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const atmosphereVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldPos = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const atmosphereFragment = /* glsl */ `
  uniform float dim;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 toCamera = normalize(cameraPosition - vWorldPos);
    float rim = pow(1.0 - abs(dot(n, toCamera)), 3.0);
    // Only the sunlit side of the atmosphere glows.
    float lit = smoothstep(-0.3, 0.4, dot(n, normalize(-vWorldPos)));
    gl_FragColor = vec4(vec3(0.35, 0.6, 1.0) * rim * lit * 1.6 * dim, 1.0);
  }
`;

export default function Earth({ radius, spin, dimmed, onClick, hover, surfaceRef, sim }) {
  const day = useMap("2k_earth_daymap.jpg");
  const night = useMap("2k_earth_nightmap.jpg");
  const clouds = useMap("2k_earth_clouds.jpg", { color: false });
  const cloudLayer = useRef();

  const surface = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { dayMap: { value: day }, nightMap: { value: night }, dim: { value: 1 } },
        vertexShader: surfaceVertex,
        fragmentShader: surfaceFragment,
      }),
    [day, night]
  );
  const atmosphere = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { dim: { value: 1 } },
        vertexShader: atmosphereVertex,
        fragmentShader: atmosphereFragment,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  useFrame((_, dt) => {
    const target = dimmed ? 0.55 : 1;
    surface.uniforms.dim.value += (target - surface.uniforms.dim.value) * Math.min(1, dt * 4);
    atmosphere.uniforms.dim.value = surface.uniforms.dim.value;
    cloudLayer.current.rotation.y += sim.current.dt * spin * 0.15; // clouds drift slowly over the ground
  });

  return (
    <group ref={surfaceRef}>
      <mesh material={surface} onClick={onClick} {...hover}>
        <sphereGeometry args={[radius, 64, 64]} />
      </mesh>
      <mesh ref={cloudLayer} scale={1.012}>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshStandardMaterial
          color={dimmed ? "#8a8a8a" : "#ffffff"}
          alphaMap={clouds}
          transparent
          depthWrite={false}
          roughness={1}
        />
      </mesh>
      <mesh material={atmosphere} scale={1.07}>
        <sphereGeometry args={[radius, 64, 64]} />
      </mesh>
    </group>
  );
}
