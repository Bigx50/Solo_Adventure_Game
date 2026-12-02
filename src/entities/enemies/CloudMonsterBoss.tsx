import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { OutlinedMesh, SHARED_GEO } from '../characters/CharacterParts';

export type BossVisualState = 'hover' | 'raindrop' | 'gust' | 'whirlwind' | 'dizzy' | 'vulnerable' | 'defeated';

export interface CloudMonsterBossProps {
  position: [number, number, number];
  visualState: BossVisualState;
  phase: 1 | 2 | 3;
  hitFlash?: boolean;
  holdingKeys?: boolean;
}

/**
 * Mischievous Cloud Monster Boss (Act I — Beaver Lake Park)
 * 3 Phases:
 * - Phase 1: Raindrop Rings + lowered recovery window
 * - Phase 2: Gust Push + summons Storm Puffs
 * - Phase 3: Dizzy Whirlwind -> 4s dizzy window with orbiting golden stars!
 */
export const CloudMonsterBoss: React.FC<CloudMonsterBossProps> = ({
  position,
  visualState,
  phase,
  hitFlash = false,
  holdingKeys = true,
}) => {
  const bodyRef = useRef<THREE.Group>(null);
  const starsRef = useRef<THREE.Group>(null);
  const keysRef = useRef<THREE.Group>(null);

  const cloudColor =
    visualState === 'defeated'
      ? '#FFD9EC'
      : hitFlash
      ? '#FFF3B0'
      : phase === 3
      ? '#4A4366'
      : phase === 2
      ? '#49546E'
      : '#55627A';

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (bodyRef.current) {
      if (visualState === 'whirlwind') {
        bodyRef.current.rotation.y += delta * 14;
      } else if (visualState === 'dizzy') {
        bodyRef.current.rotation.y = Math.sin(t * 3) * 0.35;
        bodyRef.current.rotation.z = Math.sin(t * 7) * 0.16;
      } else {
        bodyRef.current.rotation.y = THREE.MathUtils.lerp(bodyRef.current.rotation.y, 0, 0.1);
        bodyRef.current.rotation.z = Math.sin(t * 2.4) * 0.06;
      }
      const targetHover =
        visualState === 'dizzy' || visualState === 'vulnerable'
          ? 1.15
          : visualState === 'defeated'
          ? 2.2
          : 2.35 + Math.sin(t * 3.1) * 0.22;
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, targetHover, 0.1);
    }

    if (starsRef.current) {
      starsRef.current.rotation.y += delta * 4.5;
    }

    if (keysRef.current) {
      keysRef.current.rotation.z = Math.sin(t * 5) * 0.25;
    }
  });

  return (
    <group position={[position[0], 0, position[2]]}>
      {/* Ground shadow */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.35, 28]} />
        <meshBasicMaterial
          color={visualState === 'dizzy' || visualState === 'vulnerable' ? '#E5A928' : '#2A1E19'}
          transparent
          opacity={visualState === 'dizzy' || visualState === 'vulnerable' ? 0.34 : 0.24}
        />
      </mesh>

      <group ref={bodyRef} position={[0, 2.3, 0]}>
        {/* Giant Multi-Lobe Cloud Body */}
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color={cloudColor}
          scale={[1.15, 0.88, 0.95]}
          outlineThickness={0.038}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color={cloudColor}
          position={[-0.85, -0.1, 0.08]}
          scale={[0.68, 0.58, 0.65]}
          outlineThickness={0.055}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color={cloudColor}
          position={[0.85, -0.1, 0.08]}
          scale={[0.68, 0.58, 0.65]}
          outlineThickness={0.055}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color={cloudColor}
          position={[0, 0.68, -0.05]}
          scale={[0.72, 0.58, 0.65]}
          outlineThickness={0.055}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color={cloudColor}
          position={[-0.52, 0.52, -0.08]}
          scale={[0.52, 0.45, 0.48]}
          outlineThickness={0.065}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color={cloudColor}
          position={[0.52, 0.52, -0.08]}
          scale={[0.52, 0.45, 0.48]}
          outlineThickness={0.065}
        />

        {/* Glowing Thunder-Bolt Crest */}
        {visualState !== 'defeated' && (
          <OutlinedMesh
            geometry={SHARED_GEO.cone}
            color="#FFD952"
            position={[0, 1.38, 0.1]}
            rotation={[0, 0, -0.18]}
            scale={[0.18, 0.52, 0.15]}
            outlineThickness={0.12}
          />
        )}

        {/* Expressive Cartoon Face (NO ink outlines!) */}
        {[-0.36, 0.36].map((x, idx) => (
          <group key={idx} position={[x, 0.14, 0.88]}>
            <mesh scale={[0.16, 0.19, 0.08]} geometry={SHARED_GEO.sphere}>
              <meshBasicMaterial color={visualState === 'dizzy' ? '#FFF5B8' : '#FFE869'} />
            </mesh>
            <mesh
              position={[visualState === 'dizzy' ? Math.sin(idx * 2) * 0.04 : 0, 0, 0.065]}
              scale={[0.075, 0.1, 0.05]}
              geometry={SHARED_GEO.sphere}
            >
              <meshBasicMaterial color="#1E1614" />
            </mesh>
            {visualState !== 'defeated' && (
              <mesh
                position={[0, 0.21, 0.04]}
                rotation={[0, 0, idx === 0 ? -0.35 : 0.35]}
                scale={[0.3, 0.07, 0.05]}
                geometry={SHARED_GEO.box}
              >
                <meshBasicMaterial color="#1E1614" />
              </mesh>
            )}
          </group>
        ))}

        {/* Mischievous Grin / Puff Mouth */}
        {visualState === 'gust' ? (
          <mesh position={[0, -0.22, 0.92]} scale={[0.16, 0.16, 0.08]} geometry={SHARED_GEO.sphere}>
            <meshBasicMaterial color="#1F2438" />
          </mesh>
        ) : (
          <mesh position={[0, -0.22, 0.88]} scale={[0.42, 0.16, 0.08]} geometry={SHARED_GEO.sphere}>
            <meshBasicMaterial color="#252334" />
          </mesh>
        )}

        {/* Dangling Stolen Golden Car Keys! */}
        {holdingKeys && visualState !== 'defeated' && (
          <group ref={keysRef} position={[0.72, -0.68, 0.52]}>
            {/* Key Fob */}
            <OutlinedMesh
              geometry={SHARED_GEO.box}
              color="#2A2F38"
              position={[0, -0.05, 0]}
              scale={[0.16, 0.24, 0.06]}
              outlineThickness={0.14}
            />
            {/* Key Ring */}
            <OutlinedMesh
              geometry={SHARED_GEO.torus}
              color="#FFD24C"
              position={[0, 0.12, 0]}
              scale={[0.08, 0.08, 0.08]}
              outlineThickness={0.16}
            />
            {/* Golden Key Blade */}
            <OutlinedMesh
              geometry={SHARED_GEO.box}
              color="#FFD24C"
              position={[0.12, -0.08, 0]}
              rotation={[0, 0, -0.45]}
              scale={[0.05, 0.26, 0.03]}
              outlineThickness={0.18}
            />
          </group>
        )}

        {/* Orbiting Golden Stars when Dizzy (Phase 3) */}
        {visualState === 'dizzy' && (
          <group ref={starsRef} position={[0, 1.35, 0]}>
            {[0, 1, 2, 3].map((i) => {
              const ang = (i / 4) * Math.PI * 2;
              return (
                <mesh
                  key={i}
                  position={[Math.cos(ang) * 0.95, 0, Math.sin(ang) * 0.95]}
                  scale={0.16}
                >
                  <octahedronGeometry args={[1, 0]} />
                  <meshBasicMaterial color="#FFE14D" />
                </mesh>
              );
            })}
          </group>
        )}

        {/* Whirlwind Swirl Rings */}
        {visualState === 'whirlwind' && (
          <group position={[0, -0.8, 0]}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[0, i * 0.45, 0]} rotation={[Math.PI / 2, 0, i]}>
                <torusGeometry args={[1.4 - i * 0.2, 0.06, 8, 24]} />
                <meshBasicMaterial color="#B5D8FF" transparent opacity={0.65} />
              </mesh>
            ))}
          </group>
        )}
      </group>
    </group>
  );
};
