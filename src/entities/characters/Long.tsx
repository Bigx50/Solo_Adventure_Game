import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../../shaders/toonOutline';
import { OutlinedMesh, SHARED_GEO, StorybookFace } from './CharacterParts';

export type LongAnimState = 'idle' | 'walk' | 'cheer' | 'toss' | 'lift';

export interface LongProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  animState?: LongAnimState;
}

/**
 * Long (Dad — Companion Character)
 * Exact target height: 1.85 m (y = 0.00 sole to y = 1.85 top of navy cap)
 * Proportions: ~3.45 heads tall (CFA v3 r2)
 * Details: Navy cap with tan brim, grey half-zip pullover with folded collar & white V-undershirt,
 *          dark blue jeans, dark grey sneakers.
 */
export const Long: React.FC<LongProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  animState = 'idle',
}) => {
  const bodyRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!bodyRef.current) return;

    const swing = animState === 'walk' ? Math.sin(t * 8.5) : 0;
    bodyRef.current.position.y =
      animState === 'walk'
        ? Math.abs(Math.sin(t * 8.5)) * 0.03
        : animState === 'cheer'
        ? Math.abs(Math.sin(t * 6.5)) * 0.055
        : Math.sin(t * 2.0 + 0.8) * 0.007;

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = swing * 0.5;
      rightLegRef.current.rotation.x = -swing * 0.5;
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (animState === 'cheer') {
        leftArmRef.current.rotation.x = -2.2 + Math.sin(t * 8) * 0.25;
        rightArmRef.current.rotation.x = -2.2 - Math.sin(t * 8) * 0.25;
      } else if (animState === 'toss') {
        rightArmRef.current.rotation.x = -1.35 + Math.sin(t * 10) * 0.3;
        leftArmRef.current.rotation.x = 0.2;
      } else if (animState === 'lift') {
        leftArmRef.current.rotation.x = -1.1;
        rightArmRef.current.rotation.x = -1.1;
      } else {
        leftArmRef.current.rotation.x = -swing * 0.45;
        rightArmRef.current.rotation.x = swing * 0.45;
      }
    }
  });

  const skin = PALETTE.skin.medium;

  return (
    <group position={position} rotation={rotation}>
      <group ref={bodyRef}>
        {/* RIGHT LEG (-X) */}
        <group ref={rightLegRef} position={[-0.135, 0.72, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleLong}
            color={PALETTE.long.jeans}
            position={[0, -0.31, 0]}
            scale={[0.195, 0.23, 0.195]}
            outlineThickness={0.06}
          />
          {/* Dark Grey Sneaker */}
          <group position={[0, -0.66, 0.045]}>
            <OutlinedMesh
              geometry={SHARED_GEO.capsuleShort}
              color={PALETTE.long.shoes}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.195, 0.22, 0.115]}
              outlineThickness={0.07}
            />
            <OutlinedMesh
              geometry={SHARED_GEO.box}
              color={PALETTE.long.shoeSole}
              position={[0, -0.042, 0]}
              scale={[0.18, 0.032, 0.29]}
              noOutline
            />
          </group>
        </group>

        {/* LEFT LEG (+X) */}
        <group ref={leftLegRef} position={[0.135, 0.72, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleLong}
            color={PALETTE.long.jeans}
            position={[0, -0.31, 0]}
            scale={[0.195, 0.23, 0.195]}
            outlineThickness={0.06}
          />
          <group position={[0, -0.66, 0.045]}>
            <OutlinedMesh
              geometry={SHARED_GEO.capsuleShort}
              color={PALETTE.long.shoes}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.195, 0.22, 0.115]}
              outlineThickness={0.07}
            />
            <OutlinedMesh
              geometry={SHARED_GEO.box}
              color={PALETTE.long.shoeSole}
              position={[0, -0.042, 0]}
              scale={[0.18, 0.032, 0.29]}
              noOutline
            />
          </group>
        </group>

        {/* HIPS */}
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color={PALETTE.long.jeans}
          position={[0, 0.76, 0]}
          scale={[0.255, 0.14, 0.19]}
          outlineThickness={0.05}
        />

        {/* TORSO — Heather-Grey Half-Zip Pullover */}
        <OutlinedMesh
          geometry={SHARED_GEO.taperedTorso}
          color={PALETTE.long.pullover}
          position={[0, 1.04, 0]}
          scale={[0.28, 0.5, 0.205]}
          outlineThickness={0.048}
        />
        {/* Ribbed Hem */}
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color={PALETTE.long.pulloverDark}
          position={[0, 0.8, 0]}
          scale={[0.275, 0.055, 0.2]}
          noOutline
        />
        {/* Folded Half-Zip Collar */}
        <OutlinedMesh
          geometry={SHARED_GEO.torus}
          color={PALETTE.long.pullover}
          position={[0, 1.29, 0.0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[0.145, 0.125, 0.14]}
          outlineThickness={0.07}
        />
        {/* White Undershirt V-Neck Peek */}
        <OutlinedMesh
          geometry={SHARED_GEO.cone}
          color={PALETTE.long.undershirt}
          position={[0, 1.24, 0.175]}
          rotation={[Math.PI, 0, 0]}
          scale={[0.075, 0.11, 0.03]}
          noOutline
        />
        {/* Half-Zip Line & Zipper Pull */}
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color={PALETTE.long.zipper}
          position={[0, 1.14, 0.195]}
          scale={[0.016, 0.16, 0.015]}
          noOutline
        />
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color={PALETTE.long.zipper}
          position={[0.01, 1.07, 0.205]}
          rotation={[0, 0, 0.25]}
          scale={[0.024, 0.045, 0.015]}
          noOutline
        />

        {/* RIGHT ARM (-X) */}
        <group ref={rightArmRef} position={[-0.275, 1.21, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={PALETTE.long.pullover}
            scale={[0.105, 0.1, 0.1]}
            noOutline
          />
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleLong}
            color={PALETTE.long.pullover}
            position={[-0.015, -0.21, 0]}
            rotation={[0, 0, -0.05]}
            scale={[0.14, 0.175, 0.14]}
            outlineThickness={0.08}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color={PALETTE.long.pulloverDark}
            position={[-0.025, -0.41, 0]}
            scale={[0.075, 0.045, 0.075]}
            noOutline
          />
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={skin}
            position={[-0.025, -0.48, 0.015]}
            scale={[0.08, 0.086, 0.07]}
            outlineThickness={0.13}
          />
        </group>

        {/* LEFT ARM (+X) */}
        <group ref={leftArmRef} position={[0.275, 1.21, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={PALETTE.long.pullover}
            scale={[0.105, 0.1, 0.1]}
            noOutline
          />
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleLong}
            color={PALETTE.long.pullover}
            position={[0.015, -0.21, 0]}
            rotation={[0, 0, 0.05]}
            scale={[0.14, 0.175, 0.14]}
            outlineThickness={0.08}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color={PALETTE.long.pulloverDark}
            position={[0.025, -0.41, 0]}
            scale={[0.075, 0.045, 0.075]}
            noOutline
          />
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={skin}
            position={[0.025, -0.48, 0.015]}
            scale={[0.08, 0.086, 0.07]}
            outlineThickness={0.13}
          />
        </group>

        {/* NECK */}
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color={skin}
          position={[0, 1.33, 0]}
          scale={[0.095, 0.11, 0.095]}
          noOutline
        />

        {/* HEAD + NAVY CAP WITH TAN BRIM (Top reaches EXACTLY 1.85 m) */}
        <group position={[0, 1.54, 0]}>
          {/* Rounded Head */}
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={skin}
            scale={[0.23, 0.245, 0.215]}
            outlineThickness={0.045}
          />
          {/* Ears */}
          {[-0.228, 0.228].map((x, idx) => (
            <OutlinedMesh
              key={idx}
              geometry={SHARED_GEO.sphere}
              color={skin}
              position={[x, -0.015, -0.01]}
              scale={[0.055, 0.072, 0.048]}
              outlineThickness={0.15}
            />
          ))}
          {/* Side Hair Tufts peeking under cap */}
          {[-0.195, 0.195].map((x, idx) => (
            <OutlinedMesh
              key={idx}
              geometry={SHARED_GEO.sphere}
              color={PALETTE.long.hair}
              position={[x, 0.07, -0.02]}
              scale={[0.068, 0.085, 0.11]}
              outlineThickness={0.13}
            />
          ))}
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={PALETTE.long.hair}
            position={[0, 0.04, -0.14]}
            scale={[0.195, 0.14, 0.1]}
            outlineThickness={0.07}
          />

          {/* Face (STRICTLY NO INK OUTLINE) */}
          <StorybookFace
            headRadius={0.23}
            skinColor={skin}
            eyebrowThickness={1.25}
            mouthMode={animState === 'cheer' ? 'cheer' : 'openSmile'}
          />

          {/* Navy Baseball Cap Crown — top at 1.54 + 0.09 + 0.22 = 1.85 m EXACT */}
          <OutlinedMesh
            geometry={SHARED_GEO.hemisphere}
            color={PALETTE.long.capNavy}
            position={[0, 0.09, -0.015]}
            rotation={[-0.14, 0, 0]}
            scale={[0.252, 0.21, 0.252]}
            outlineThickness={0.045}
          />
          {/* Cap Top Button (exact 1.85 m apex) */}
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={PALETTE.long.capNavy}
            position={[0, 0.295, -0.035]}
            scale={[0.032, 0.016, 0.032]}
            outlineThickness={0.2}
          />
          {/* Warm Tan/Brown Curved Brim */}
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color={PALETTE.long.capBrim}
            position={[0, 0.125, 0.145]}
            rotation={[0.14, 0, 0]}
            scale={[0.215, 0.028, 0.165]}
            outlineThickness={0.08}
          />
        </group>
      </group>
    </group>
  );
};
