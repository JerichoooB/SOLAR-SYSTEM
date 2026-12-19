import { useTexture } from "@react-three/drei";
import * as THREE from "three";

// Loads an image from public/textures. Colour images are marked sRGB so they show their
// true colours; data images (like the cloud alpha map) are left linear.
export function useMap(file, { color = true } = {}) {
  const texture = useTexture(`${import.meta.env.BASE_URL}textures/${file}`);
  const space = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (texture.colorSpace !== space || texture.anisotropy !== 8) {
    texture.colorSpace = space;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
  }
  return texture;
}

// Every image the scene uses, so they can all start downloading at once.
export const ALL_TEXTURES = [
  "2k_sun.jpg", "2k_mercury.jpg", "2k_venus_atmosphere.jpg", "2k_earth_daymap.jpg",
  "2k_earth_nightmap.jpg", "2k_earth_clouds.jpg", "2k_mars.jpg", "2k_jupiter.jpg",
  "2k_saturn.jpg", "2k_saturn_ring_alpha.png", "2k_uranus.jpg", "2k_neptune.jpg",
  "2k_stars_milky_way.jpg", "2k_moon.jpg",
];
