import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../../shaders/toonOutline';
import { OutlinedMesh, SHARED_GEO, StorybookFace } from './CharacterParts';

export interface SiblingProps {
  /** 0 through 9 — assigns 1-to-1 hue from the 10 Relatives palette */
  index: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  animState?: 'hidden' | 'popup' | 'cheer' | 'idle';
  partyHat?: boolean;
}

const SIBLING_SPECS: Array<{
  height: number;
  skin: string;
  hairStyle: 'long' | 'bob' | 'short' | 'curly' | 'ponytail';
  pantsColor: string;
}> = [
  { height: 1.58, skin: PALETTE.skin.light, hairStyle: 'long', pantsColor: '#243C66' },
  { height: 1.78, skin: PALETTE.skin.medium, hairStyle: 'short', pantsColor: '#2B303B' },
  { height: 1.62, skin: PALETTE.skin.warm, hairStyle: 'bob', pantsColor: '#1E3F73' },
  { height: 1.82, skin: PALETTE.skin.medium, hairStyle: 'short', pantsColor: '#3B3530' },
  { height: 1.65, skin: PALETTE.skin.light, hairStyle: 'ponytail', pantsColor: '#274372' },
  { height: 1.56, skin: PALETTE.skin.warm, hairStyle: 'curly', pantsColor: '#2F3647' },
  { height: 1.72, skin: PALETTE.skin.medium, hairStyle: 'long', pantsColor: '#1E3A6B' },
  { height: 1.85, skin: PALETTE.skin.warm, hairStyle: 'short', pantsColor: '#2C313A' },
  { height: 1.60, skin: PALETTE.skin.light, hairStyle: 'bob', pantsColor: '#233D6B' },
  { height: 1.70, skin: PALETTE.skin.medium, hairStyle: 'ponytail', pantsColor: '#313742' },
];

/**
 * Chia's 10 Siblings (Relatives)
 * Heights: 1.56 m – 1.85 m, each wearing a 1-to-1 distinct hue from the 10 Relatives palette.
 */
export const Sibling: React.FC<SiblingProps> = ({
  index,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  animState = 'idle',
  partyHat = true,
}) => {
  const safeIndex = Math.abs(index) % 10;
  const spec = SIBLING_SPECS[safeIndex];
  const shirtColor = PALETTE.relatives[safeIndex];
  const hatColor = PALETTE.relatives[(safeIndex + 4) % 10];
  const scaleFactor = spec.height / 1.68;

  const bodyRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + safeIndex * 0.55;
    if (!bodyRef.current) return;

    if (animState === 'hidden') {
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, -1.18, 0.45);
    } else if (animState === 'popup' || animState === 'cheer') {
      const targetY = Math.abs(Math.sin(t * 7.2)) * 0.085;
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, targetY, 0.55);
    } else {
      bodyRef.current.position.y = Math.sin(t * 2.1) * 0.008;
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (animState === 'popup' || animState === 'cheer') {
        leftArmRef.current.rotation.x = -2.45 + Math.sin(t * 9) * 0.28;
        rightArmRef.current.rotation.x = -2.45 - Math.sin(t * 9) * 0.28;
        leftArmRef.current.rotation.z = 0.25;
        rightArmRef.current.rotation.z = -0.25;
      } else {
        leftArmRef.current.rotation.x = 0;
        rightArmRef.current.rotation.x = 0;
        leftArmRef.current.rotation.z = 0.08;
        rightArmRef.current.rotation.z = -0.08;
      }
    }
  });

  const hairColor = '#251D1A';

  return (
    <group position={position} rotation={rotation}>
      <group ref={bodyRef} scale={[scaleFactor, scaleFactor, scaleFactor]}>
        {/* LEGS */}
        {[-0.12, 0.12].map((x, idx) => (
          <group key={idx} position={[x, 0.62, 0]}>
            <OutlinedMesh
              geometry={SHARED_GEO.capsuleLong}
              color={spec.pantsColor}
              position={[0, -0.26, 0]}
              scale={[0.175, 0.2, 0.175]}
              outlineThickness={0.07}
            />
            <OutlinedMesh
              geometry={SHARED_GEO.capsuleShort}
              color="#F4F2EC"
              position={[0, -0.57, 0.035]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.17, 0.18, 0.105]}
              outlineThickness={0.08}
            />
          </group>
        ))}

        {/* TORSO — Distinct Relatives Palette Hue (rounded storybook shoulders) */}
        <OutlinedMesh
          geometry={SHARED_GEO.roundedTorso}
          color={shirtColor}
          position={[0, 0.92, 0]}
          scale={[0.25, 0.215, 0.185]}
          outlineThickness={0.055}
        />

        {/* ARMS */}
        <group ref={rightArmRef} position={[-0.22, 1.05, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleLong}
            color={shirtColor}
            position={[-0.02, -0.18, 0]}
            rotation={[0, 0, -0.07]}
            scale={[0.12, 0.155, 0.12]}
            outlineThickness={0.09}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={spec.skin}
            position={[-0.032, -0.41, 0.01]}
            scale={[0.068, 0.072, 0.058]}
            outlineThickness={0.14}
          />
        </group>
        <group ref={leftArmRef} position={[0.22, 1.05, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleLong}
            color={shirtColor}
            position={[0.02, -0.18, 0]}
            rotation={[0, 0, 0.07]}
            scale={[0.12, 0.155, 0.12]}
            outlineThickness={0.09}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={spec.skin}
            position={[0.032, -0.41, 0.01]}
            scale={[0.068, 0.072, 0.058]}
            outlineThickness={0.14}
          />
        </group>

        {/* HEAD */}
        <group position={[0, 1.4, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={spec.skin}
            scale={[0.225, 0.23, 0.21]}
            outlineThickness={0.048}
          />
          <StorybookFace
            headRadius={0.225}
            skinColor={spec.skin}
            mouthMode={animState === 'popup' || animState === 'cheer' ? 'cheer' : 'openSmile'}
          />

          {/* Hair Top Crown */}
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={hairColor}
            position={[0, 0.065, -0.025]}
            scale={[0.245, 0.21, 0.235]}
            outlineThickness={0.048}
          />

          {spec.hairStyle === 'long' && (
            <>
              <OutlinedMesh
                geometry={SHARED_GEO.capsuleLong}
                color={hairColor}
                position={[-0.22, -0.14, -0.03]}
                scale={[0.19, 0.17, 0.18]}
                outlineThickness={0.06}
              />
              <OutlinedMesh
                geometry={SHARED_GEO.capsuleLong}
                color={hairColor}
                position={[0.22, -0.14, -0.03]}
                scale={[0.19, 0.17, 0.18]}
                outlineThickness={0.06}
              />
              <OutlinedMesh
                geometry={SHARED_GEO.capsuleLong}
                color={hairColor}
                position={[0, -0.14, -0.14]}
                scale={[0.31, 0.18, 0.16]}
                outlineThickness={0.055}
              />
            </>
          )}

          {spec.hairStyle === 'bob' && (
            <>
              <OutlinedMesh
                geometry={SHARED_GEO.sphere}
                color={hairColor}
                position={[-0.21, -0.06, -0.02]}
                scale={[0.11, 0.16, 0.14]}
                outlineThickness={0.08}
              />
              <OutlinedMesh
                geometry={SHARED_GEO.sphere}
                color={hairColor}
                position={[0.21, -0.06, -0.02]}
                scale={[0.11, 0.16, 0.14]}
                outlineThickness={0.08}
              />
            </>
          )}

          {spec.hairStyle === 'curly' && (
            <>
              {[-0.22, 0.22, -0.14, 0.14, 0].map((x, idx) => (
                <OutlinedMesh
                  key={idx}
                  geometry={SHARED_GEO.sphere}
                  color={hairColor}
                  position={[x, idx < 2 ? 0.04 : 0.21, -0.03]}
                  scale={[0.125, 0.125, 0.125]}
                  outlineThickness={0.08}
                />
              ))}
            </>
          )}

          {spec.hairStyle === 'ponytail' && (
            <OutlinedMesh
              geometry={SHARED_GEO.capsuleShort}
              color={hairColor}
              position={[0, 0.02, -0.25]}
              rotation={[0.45, 0, 0]}
              scale={[0.14, 0.22, 0.14]}
              outlineThickness={0.07}
            />
          )}

          {/* Optional Party Hat */}
          {partyHat && (
            <group position={[0, 0.34, 0]} rotation={[0, 0, (safeIndex % 2 === 0 ? 1 : -1) * 0.12]}>
              <OutlinedMesh
                geometry={SHARED_GEO.cone}
                color={hatColor}
                scale={[0.115, 0.24, 0.115]}
                outlineThickness={0.08}
              />
              <OutlinedMesh
                geometry={SHARED_GEO.sphere}
                color="#FFE56B"
                position={[0, 0.13, 0]}
                scale={[0.04, 0.04, 0.04]}
                outlineThickness={0.18}
              />
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
