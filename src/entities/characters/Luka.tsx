import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getLukaOnesieMaterial, PALETTE } from '../../shaders/toonOutline';
import { OutlinedMesh, SHARED_GEO, StorybookFace } from './CharacterParts';

export type LukaAnimState = 'idle' | 'carried' | 'cheer' | 'clap';

export interface LukaProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  animState?: LukaAnimState;
}

/**
 * Luka (Son, 18 months)
 * Exact target height: 0.70 m (y = 0.00 sole to y = 0.70 top of spiky baby hair)
 * Details: Navy-and-white horizontal striped onesie, dark navy/teal baby shoes, cute spiky dark hair.
 */
export const Luka: React.FC<LukaProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  animState = 'idle',
}) => {
  const bodyRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const onesieMat = getLukaOnesieMaterial();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!bodyRef.current) return;

    if (animState === 'cheer' || animState === 'clap') {
      bodyRef.current.position.y = Math.abs(Math.sin(t * 9)) * 0.04;
    } else if (animState === 'idle') {
      bodyRef.current.position.y = Math.sin(t * 2.8 + 0.5) * 0.005;
    } else {
      bodyRef.current.position.y = 0;
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (animState === 'clap') {
        const clap = Math.sin(t * 14) * 0.28;
        leftArmRef.current.rotation.x = -1.2;
        rightArmRef.current.rotation.x = -1.2;
        leftArmRef.current.rotation.z = -0.35 + clap;
        rightArmRef.current.rotation.z = 0.35 - clap;
      } else if (animState === 'cheer') {
        leftArmRef.current.rotation.x = -2.2 + Math.sin(t * 12) * 0.3;
        rightArmRef.current.rotation.x = -2.2 - Math.sin(t * 12) * 0.3;
        leftArmRef.current.rotation.z = 0.25;
        rightArmRef.current.rotation.z = -0.25;
      } else if (animState === 'carried') {
        leftArmRef.current.rotation.x = -0.9 + Math.sin(t * 5) * 0.18;
        rightArmRef.current.rotation.x = -0.9 - Math.sin(t * 5) * 0.18;
        leftArmRef.current.rotation.z = 0.22;
        rightArmRef.current.rotation.z = -0.22;
      } else {
        leftArmRef.current.rotation.x = 0;
        rightArmRef.current.rotation.x = 0;
        leftArmRef.current.rotation.z = 0.14;
        rightArmRef.current.rotation.z = -0.14;
      }
    }
  });

  const skin = PALETTE.skin.light;

  return (
    <group position={position} rotation={rotation}>
      <group ref={bodyRef}>
        {/* LEGS — Striped Onesie */}
        {[-0.062, 0.062].map((x, idx) => (
          <group key={idx} position={[x, 0.19, 0]}>
            <OutlinedMesh
              geometry={SHARED_GEO.capsuleShort}
              material={onesieMat}
              position={[0, -0.07, 0]}
              scale={[0.105, 0.1, 0.105]}
              outlineThickness={0.11}
            />
            {/* Baby Shoes */}
            <OutlinedMesh
              geometry={SHARED_GEO.capsuleShort}
              color={PALETTE.luka.shoes}
              position={[0, -0.158, 0.024]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.095, 0.095, 0.062]}
              outlineThickness={0.12}
            />
          </group>
        ))}

        {/* CHUBBY TORSO — Striped Onesie */}
        <OutlinedMesh
          geometry={SHARED_GEO.capsuleShort}
          material={onesieMat}
          position={[0, 0.285, 0]}
          scale={[0.25, 0.165, 0.22]}
          outlineThickness={0.065}
        />

        {/* RIGHT ARM (-X) */}
        <group ref={rightArmRef} position={[-0.13, 0.35, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleShort}
            material={onesieMat}
            position={[0, -0.065, 0]}
            scale={[0.082, 0.088, 0.082]}
            outlineThickness={0.14}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={skin}
            position={[0, -0.135, 0.01]}
            scale={[0.042, 0.042, 0.038]}
            outlineThickness={0.2}
          />
        </group>

        {/* LEFT ARM (+X) */}
        <group ref={leftArmRef} position={[0.13, 0.35, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleShort}
            material={onesieMat}
            position={[0, -0.065, 0]}
            scale={[0.082, 0.088, 0.082]}
            outlineThickness={0.14}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={skin}
            position={[0, -0.135, 0.01]}
            scale={[0.042, 0.042, 0.038]}
            outlineThickness={0.2}
          />
        </group>

        {/* BABY HEAD + SPIKY DARK HAIR (Top reaches EXACTLY 0.70 m) */}
        <group position={[0, 0.535, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={skin}
            scale={[0.148, 0.145, 0.14]}
            outlineThickness={0.07}
          />
          {/* Tiny Ears */}
          {[-0.145, 0.145].map((x, idx) => (
            <OutlinedMesh
              key={idx}
              geometry={SHARED_GEO.sphere}
              color={skin}
              position={[x, -0.008, -0.005]}
              scale={[0.035, 0.042, 0.03]}
              outlineThickness={0.22}
            />
          ))}

          {/* Face (STRICTLY NO INK OUTLINE) */}
          <StorybookFace
            headRadius={0.148}
            skinColor={skin}
            eyeScale={1.15}
            mouthMode={animState === 'cheer' || animState === 'clap' ? 'cheer' : 'openSmile'}
          />

          {/* Spiky Baby Hair Cap */}
          <OutlinedMesh
            geometry={SHARED_GEO.hemisphere}
            color={PALETTE.luka.hair}
            position={[0, 0.035, -0.015]}
            rotation={[-0.25, 0, 0]}
            scale={[0.155, 0.125, 0.15]}
            outlineThickness={0.075}
          />
          {/* Cute Spiky Hair Tufts reaching 0.515 + 0.185 = 0.70 m EXACT */}
          {[
            [-0.07, 0.145, 0.02, 0.35],
            [-0.02, 0.165, 0.04, 0.12],
            [0.035, 0.168, 0.02, -0.15],
            [0.08, 0.14, 0.01, -0.4],
          ].map(([x, y, z, rz], idx) => (
            <OutlinedMesh
              key={idx}
              geometry={SHARED_GEO.cone}
              color={PALETTE.luka.hair}
              position={[x, y, z]}
              rotation={[0.15, 0, rz]}
              scale={[0.036, 0.065, 0.036]}
              outlineThickness={0.18}
            />
          ))}
        </group>
      </group>
    </group>
  );
};
