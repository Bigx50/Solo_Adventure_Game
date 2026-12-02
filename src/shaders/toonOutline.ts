import * as THREE from 'three';

/**
 * Color palettes strictly matched to docs/references/Solo Adventure.jpg
 * (CFA v3 r2 | Direction A: Refined)
 */
export const PALETTE = {
  ink: '#2A1E19',
  creamBg: '#FDF7E7',

  // Skin (3 warm harmonious tones from model sheet)
  skin: {
    light: '#F5C9A2',
    medium: '#EEA56C',
    warm: '#DE965E',
  },

  // Family Core
  chia: {
    hair: '#241B18',
    sweater: '#217A36',
    sweaterRib: '#195E29',
    jeans: '#22539E',
    jeansCuff: '#2E68BD',
    shoes: '#F7F4EE',
    shoeSole: '#DDD8CE',
    carrier: '#8C5C38',
    carrierDark: '#6C4527',
    carrierInner: '#D8B288',
    ringGold: '#F4C542',
    ringGem: '#FFFFFF',
  },

  long: {
    hair: '#241E1B',
    capNavy: '#1C345E',
    capBrim: '#A36B3B',
    pullover: '#878D94',
    pulloverDark: '#6E747B',
    zipper: '#2A2F36',
    undershirt: '#F5F6F8',
    jeans: '#173A73',
    shoes: '#757B82',
    shoeSole: '#E8E6E1',
  },

  owen: {
    hair: '#221D1A',
    charcoal: '#2E3038', // Exact hex from CFA v3 r2 spec
    charcoalLight: '#434652',
    cuffAccent: '#E38A4F',
    pantsTeal: '#156E66',
    shoesBlue: '#1D5CB8',
    shoeWhite: '#F7F6F2',
  },

  luka: {
    hair: '#231D1A',
    stripeNavy: '#1D3E78',
    stripeWhite: '#F6F7F9',
    shoes: '#1A3B63',
    shoeSole: '#EFECE6',
  },

  // Relatives (10 distinct hues, 1-to-1 across Chia's 10 siblings)
  relatives: [
    '#8B52B8', // 1. Purple
    '#9E355A', // 2. Berry Maroon
    '#D94645', // 3. Coral-Red
    '#289E8B', // 4. Mint-Teal
    '#E5B231', // 5. Goldenrod
    '#A95EC9', // 6. Lavender
    '#E05E9C', // 7. Rose-Pink
    '#3E98D4', // 8. Sky Blue
    '#4F6791', // 9. Slate Blue
    '#E68432', // 10. Warm Orange
  ] as const,
};

let cachedGradientMap: THREE.DataTexture | null = null;

/**
 * Creates a soft 3-band cel-shading gradient map for MeshToonMaterial.
 */
export function getToonGradientMap(): THREE.DataTexture {
  if (cachedGradientMap) return cachedGradientMap;
  // 3-band storybook toon ramp: warm shadow, midtone, bright lit highlight
  const colors = new Uint8Array([
    158, 158, 158, 255,
    218, 218, 218, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedGradientMap = tex;
  return tex;
}

const toonMatCache = new Map<string, THREE.MeshToonMaterial>();

export function getToonMaterial(color: string, opts?: { emissive?: string; emissiveIntensity?: number }): THREE.MeshToonMaterial {
  const key = `${color}|${opts?.emissive ?? ''}|${opts?.emissiveIntensity ?? 0}`;
  const existing = toonMatCache.get(key);
  if (existing) return existing;

  const mat = new THREE.MeshToonMaterial({
    color: new THREE.Color(color),
    gradientMap: getToonGradientMap(),
    emissive: opts?.emissive ? new THREE.Color(opts.emissive) : new THREE.Color('#000000'),
    emissiveIntensity: opts?.emissiveIntensity ?? 0,
  });
  toonMatCache.set(key, mat);
  return mat;
}

const outlineMatCache = new Map<string, THREE.ShaderMaterial>();

/**
 * Inverted-hull back-face outline ShaderMaterial.
 * Extrudes vertices cleanly along vertex normals in world/local space so rounded
 * limbs, hair, and bodies get crisp uniform silhouette ink outlines.
 * STRICT RULE: Never apply to facial feature meshes (eyes, brows, nose, mouth).
 */
export function getOutlineMaterial(thickness = 0.014, color = PALETTE.ink): THREE.ShaderMaterial {
  const key = `${thickness.toFixed(4)}|${color}`;
  const existing = outlineMatCache.get(key);
  if (existing) return existing;

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uThickness: { value: thickness },
      uColor: { value: new THREE.Color(color) },
    },
    vertexShader: /* glsl */ `
      uniform float uThickness;
      void main() {
        vec3 extruded = position + normalize(normal) * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: true,
  });

  outlineMatCache.set(key, mat);
  return mat;
}

let cachedLukaStripeTex: THREE.CanvasTexture | null = null;

/**
 * Procedural crisp navy-and-white horizontal stripe texture for Luka's onesie.
 */
export function getLukaStripeTexture(): THREE.CanvasTexture {
  if (cachedLukaStripeTex) return cachedLukaStripeTex;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const stripeCount = 10;
    const h = canvas.height / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? PALETTE.luka.stripeNavy : PALETTE.luka.stripeWhite;
      ctx.fillRect(0, i * h, canvas.width, Math.ceil(h));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedLukaStripeTex = tex;
  return tex;
}

let cachedLukaStripeMat: THREE.MeshToonMaterial | null = null;

export function getLukaOnesieMaterial(): THREE.MeshToonMaterial {
  if (cachedLukaStripeMat) return cachedLukaStripeMat;
  cachedLukaStripeMat = new THREE.MeshToonMaterial({
    map: getLukaStripeTexture(),
    gradientMap: getToonGradientMap(),
  });
  return cachedLukaStripeMat;
}
