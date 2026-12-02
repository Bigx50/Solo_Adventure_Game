import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getOutlineMaterial, getToonMaterial, PALETTE } from '../../shaders/toonOutline';

export interface OutlinedMeshProps {
  geometry: THREE.BufferGeometry;
  color?: string;
  material?: THREE.Material;
  outlineThickness?: number;
  outlineColor?: string;
  noOutline?: boolean;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number] | number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

/**
 * Renders a toon-shaded mesh with an inverted-hull BackSide ink silhouette outline.
 * Set `noOutline` ONLY for interior details or facial features.
 */
export const OutlinedMesh: React.FC<OutlinedMeshProps> = ({
  geometry,
  color = '#ffffff',
  material,
  outlineThickness = 0.013,
  outlineColor = PALETTE.ink,
  noOutline = false,
  position,
  rotation,
  scale,
  castShadow = true,
  receiveShadow = true,
}) => {
  const mainMat = useMemo(
    () => material ?? getToonMaterial(color),
    [material, color]
  );
  const outlineMat = useMemo(
    () => (noOutline ? null : getOutlineMaterial(outlineThickness, outlineColor)),
    [noOutline, outlineThickness, outlineColor]
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh
        geometry={geometry}
        material={mainMat}
        castShadow={castShadow}
        receiveShadow={receiveShadow}
      />
      {outlineMat && (
        <mesh geometry={geometry} material={outlineMat} />
      )}
    </group>
  );
};

/**
 * Shared reusable primitive geometries so characters have smooth, rounded storybook shapes
 * without recreating BufferGeometries on every render.
 */
export const SHARED_GEO = {
  sphere: new THREE.SphereGeometry(1, 24, 20),
  capsuleShort: new THREE.CapsuleGeometry(0.5, 0.7, 10, 18),
  capsuleMed: new THREE.CapsuleGeometry(0.5, 1.2, 10, 18),
  capsuleLong: new THREE.CapsuleGeometry(0.5, 1.9, 10, 18),
  cylinder: new THREE.CylinderGeometry(1, 1, 1, 20),
  taperedTorso: new THREE.CylinderGeometry(0.86, 1.0, 1, 22),
  box: new THREE.BoxGeometry(1, 1, 1),
  torus: new THREE.TorusGeometry(1, 0.22, 12, 24),
  cone: new THREE.ConeGeometry(1, 1, 18),
  hemisphere: new THREE.SphereGeometry(1, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
};

export interface StorybookFaceProps {
  /** Radius of the head sphere in local units */
  headRadius: number;
  skinColor: string;
  eyebrowColor?: string;
  eyebrowThickness?: number;
  eyeScale?: number;
  mouthMode?: 'smile' | 'openSmile' | 'blow' | 'cheer';
  cheeks?: boolean;
}

/**
 * STRICT OUTLINE RULE: Facial features have ZERO ink outlines.
 * Warm dark eyes with crisp catchlights, curved eyebrows, gentle nose, happy smile.
 */
export const StorybookFace: React.FC<StorybookFaceProps> = ({
  headRadius,
  skinColor,
  eyebrowColor = '#241B18',
  eyebrowThickness = 1,
  eyeScale = 1,
  mouthMode = 'openSmile',
  cheeks = true,
}) => {
  const eyeMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#1F1613' }), []);
  const whiteMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), []);
  const browMat = useMemo(() => new THREE.MeshBasicMaterial({ color: eyebrowColor }), [eyebrowColor]);
  const mouthBgMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#9E3737' }), []);
  const tongueMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#E36B6B' }), []);
  const blushMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#F08578', transparent: true, opacity: 0.34 }),
    []
  );
  const noseMat = useMemo(() => {
    const c = new THREE.Color(skinColor).offsetHSL(0, 0.04, -0.05);
    return getToonMaterial(`#${c.getHexString()}`);
  }, [skinColor]);

  const z = headRadius * 0.94;
  const eyeX = headRadius * 0.32;
  const eyeY = headRadius * 0.08;
  const es = headRadius * 0.135 * eyeScale;

  return (
    <group>
      {/* Left & Right Eyes (NO outline) */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * eyeX, eyeY, z * 0.99]}>
          <mesh
            geometry={SHARED_GEO.sphere}
            material={eyeMat}
            scale={[es * 0.85, es * 1.15, es * 0.45]}
          />
          {/* Main specular catchlight */}
          <mesh
            geometry={SHARED_GEO.sphere}
            material={whiteMat}
            position={[side * es * 0.24, es * 0.36, es * 0.42]}
            scale={[es * 0.3, es * 0.32, es * 0.2]}
          />
          {/* Tiny secondary catchlight */}
          <mesh
            geometry={SHARED_GEO.sphere}
            material={whiteMat}
            position={[-side * es * 0.22, -es * 0.28, es * 0.4]}
            scale={[es * 0.14, es * 0.14, es * 0.14]}
          />
          {/* Eyebrow (curved pill, NO outline) */}
          <mesh
            geometry={SHARED_GEO.capsuleShort}
            material={browMat}
            position={[0, es * 1.85, -es * 0.15]}
            rotation={[0, 0, Math.PI / 2 - side * 0.12]}
            scale={[es * 0.44 * eyebrowThickness, es * 1.15, es * 0.32]}
          />
          {/* Soft warm cheek blush */}
          {cheeks && (
            <mesh
              geometry={SHARED_GEO.sphere}
              material={blushMat}
              position={[side * es * 0.85, -es * 1.15, -es * 0.45]}
              scale={[es * 0.95, es * 0.55, es * 0.2]}
            />
          )}
        </group>
      ))}

      {/* Soft rounded nose (NO outline) */}
      <mesh
        geometry={SHARED_GEO.sphere}
        material={noseMat}
        position={[0, -headRadius * 0.08, z * 1.04]}
        scale={[headRadius * 0.11, headRadius * 0.085, headRadius * 0.095]}
      />

      {/* Mouth (NO outline) */}
      {mouthMode === 'blow' ? (
        <mesh
          geometry={SHARED_GEO.sphere}
          material={mouthBgMat}
          position={[0, -headRadius * 0.34, z * 0.97]}
          scale={[headRadius * 0.12, headRadius * 0.12, headRadius * 0.08]}
        />
      ) : (
        <group position={[0, -headRadius * 0.33, z * 0.96]}>
          {/* Inner warm mouth */}
          <mesh
            geometry={SHARED_GEO.sphere}
            material={mouthBgMat}
            scale={[
              headRadius * (mouthMode === 'cheer' ? 0.28 : 0.24),
              headRadius * (mouthMode === 'cheer' ? 0.18 : 0.135),
              headRadius * 0.08,
            ]}
          />
          {/* Upper white teeth smile strip */}
          <mesh
            geometry={SHARED_GEO.box}
            material={whiteMat}
            position={[0, headRadius * 0.055, headRadius * 0.055]}
            scale={[headRadius * 0.36, headRadius * 0.06, headRadius * 0.04]}
          />
          {/* Warm tongue hint */}
          <mesh
            geometry={SHARED_GEO.sphere}
            material={tongueMat}
            position={[0, -headRadius * 0.06, headRadius * 0.04]}
            scale={[headRadius * 0.14, headRadius * 0.055, headRadius * 0.05]}
          />
        </group>
      )}
    </group>
  );
};

/**
 * Chia's brown backpack / baby carrier (shown beside her in Lineup Test, or worn on chest in Act I).
 */
export const BrownBackpackCarrier: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main backpack body */}
      <OutlinedMesh
        geometry={SHARED_GEO.capsuleShort}
        color={PALETTE.chia.carrier}
        position={[0, 0.27, 0]}
        scale={[0.26, 0.34, 0.2]}
        outlineThickness={0.025}
      />
      {/* Open cream inner lining */}
      <OutlinedMesh
        geometry={SHARED_GEO.cylinder}
        color={PALETTE.chia.carrierInner}
        position={[0, 0.45, 0.02]}
        scale={[0.14, 0.08, 0.11]}
        noOutline
      />
      {/* Front pocket */}
      <OutlinedMesh
        geometry={SHARED_GEO.box}
        color={PALETTE.chia.carrierDark}
        position={[0, 0.17, 0.13]}
        scale={[0.24, 0.19, 0.09]}
        outlineThickness={0.02}
      />
      {/* Side strap pouches */}
      <OutlinedMesh
        geometry={SHARED_GEO.capsuleShort}
        color={PALETTE.chia.carrierDark}
        position={[-0.17, 0.18, 0.02]}
        scale={[0.09, 0.14, 0.1]}
        outlineThickness={0.03}
      />
      <OutlinedMesh
        geometry={SHARED_GEO.capsuleShort}
        color={PALETTE.chia.carrierDark}
        position={[0.17, 0.18, 0.02]}
        scale={[0.09, 0.14, 0.1]}
        outlineThickness={0.03}
      />
      {/* Shoulder straps curving over top */}
      {[-0.11, 0.11].map((x, idx) => (
        <OutlinedMesh
          key={idx}
          geometry={SHARED_GEO.torus}
          color={PALETTE.chia.carrier}
          position={[x, 0.43, -0.02]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[0.13, 0.16, 0.11]}
          outlineThickness={0.04}
        />
      ))}
    </group>
  );
};

/**
 * Owen's stylized pedal-free balance bike with silver handlebar bell.
 */
export const BalanceBike: React.FC<{
  wheelSpin?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}> = ({ wheelSpin = 0, position = [0, 0, 0], rotation = [0, 0, 0] }) => {
  const frameColor = '#D94645';
  const tireColor = '#2E3038';
  const rimColor = '#E6E9EF';
  const seatColor = '#2A1E19';

  return (
    <group position={position} rotation={rotation}>
      {/* Rear Wheel */}
      <group position={[0, 0.17, -0.34]} rotation={[wheelSpin, 0, 0]}>
        <OutlinedMesh
          geometry={SHARED_GEO.torus}
          color={tireColor}
          rotation={[0, Math.PI / 2, 0]}
          scale={[0.14, 0.14, 0.14]}
          outlineThickness={0.05}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color={rimColor}
          rotation={[0, 0, Math.PI / 2]}
          scale={[0.09, 0.04, 0.09]}
          noOutline
        />
      </group>

      {/* Front Wheel */}
      <group position={[0, 0.17, 0.34]} rotation={[wheelSpin, 0, 0]}>
        <OutlinedMesh
          geometry={SHARED_GEO.torus}
          color={tireColor}
          rotation={[0, Math.PI / 2, 0]}
          scale={[0.14, 0.14, 0.14]}
          outlineThickness={0.05}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color={rimColor}
          rotation={[0, 0, Math.PI / 2]}
          scale={[0.09, 0.04, 0.09]}
          noOutline
        />
      </group>

      {/* Main Frame Bar */}
      <OutlinedMesh
        geometry={SHARED_GEO.cylinder}
        color={frameColor}
        position={[0, 0.31, 0.0]}
        rotation={[Math.PI / 2 - 0.18, 0, 0]}
        scale={[0.028, 0.62, 0.028]}
        outlineThickness={0.14}
      />
      {/* Rear Fork */}
      <OutlinedMesh
        geometry={SHARED_GEO.cylinder}
        color={frameColor}
        position={[0, 0.25, -0.22]}
        rotation={[-0.7, 0, 0]}
        scale={[0.022, 0.32, 0.022]}
        outlineThickness={0.14}
      />
      {/* Front Stem / Fork */}
      <OutlinedMesh
        geometry={SHARED_GEO.cylinder}
        color={frameColor}
        position={[0, 0.36, 0.28]}
        rotation={[-0.25, 0, 0]}
        scale={[0.025, 0.44, 0.025]}
        outlineThickness={0.14}
      />
      {/* Seat Post & Saddle */}
      <OutlinedMesh
        geometry={SHARED_GEO.cylinder}
        color={rimColor}
        position={[0, 0.36, -0.11]}
        scale={[0.018, 0.15, 0.018]}
        noOutline
      />
      <OutlinedMesh
        geometry={SHARED_GEO.capsuleShort}
        color={seatColor}
        position={[0, 0.43, -0.12]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[0.09, 0.12, 0.05]}
        outlineThickness={0.08}
      />
      {/* Handlebars */}
      <OutlinedMesh
        geometry={SHARED_GEO.cylinder}
        color={rimColor}
        position={[0, 0.56, 0.23]}
        rotation={[0, 0, Math.PI / 2]}
        scale={[0.018, 0.42, 0.018]}
        outlineThickness={0.16}
      />
      {/* Rubber Grips */}
      {[-0.2, 0.2].map((x, i) => (
        <OutlinedMesh
          key={i}
          geometry={SHARED_GEO.cylinder}
          color={PALETTE.owen.pantsTeal}
          position={[x, 0.56, 0.23]}
          rotation={[0, 0, Math.PI / 2]}
          scale={[0.026, 0.09, 0.026]}
          outlineThickness={0.12}
        />
      ))}
      {/* Shiny Silver Bell on Right Handlebar */}
      <OutlinedMesh
        geometry={SHARED_GEO.sphere}
        color="#F2C84B"
        position={[0.11, 0.59, 0.24]}
        scale={[0.032, 0.026, 0.032]}
        outlineThickness={0.12}
      />
    </group>
  );
};
