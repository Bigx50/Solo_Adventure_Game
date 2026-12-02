import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { OutlinedMesh, SHARED_GEO } from '../characters/CharacterParts';

export interface StormPuffProps {
  position: [number, number, number];
  hp: number;
  hitFlash?: boolean;
}

/**
 * Storm Puff — small mischievous floating dark-grey storm cloud enemy.
 * Hops and puffs wind; defeated in 2 hits, poofing into sparkles.
 */
export const StormPuff: React.FC<StormPuffProps> = ({ position, hp, hitFlash = false }) => {
  const groupRef = useRef<THREE.Group>(null);
  const bodyColor = hitFlash ? '#FFF2B2' : hp === 1 ? '#6A7185' : '#4A5164';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!groupRef.current) return;
    groupRef.current.position.y = Math.abs(Math.sin(t * 4.5 + position[0])) * 0.25 + 0.55;
    groupRef.current.rotation.z = Math.sin(t * 3 + position[2]) * 0.08;
  });

  return (
    <group position={[position[0], 0, position[2]]}>
      {/* Ground shadow disc */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.38, 18]} />
        <meshBasicMaterial color="#2A1E19" transparent opacity={0.22} />
      </mesh>

      <group ref={groupRef}>
        {/* Fluffy multi-lobe cloud silhouette */}
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color={bodyColor}
          scale={[0.42, 0.34, 0.36]}
          outlineThickness={0.055}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color={bodyColor}
          position={[-0.28, -0.04, 0.02]}
          scale={[0.25, 0.22, 0.24]}
          outlineThickness={0.08}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color={bodyColor}
          position={[0.28, -0.04, 0.02]}
          scale={[0.25, 0.22, 0.24]}
          outlineThickness={0.08}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color={bodyColor}
          position={[0, 0.22, -0.04]}
          scale={[0.26, 0.22, 0.24]}
          outlineThickness={0.08}
        />

        {/* Mischievous cartoon face (NO outline on face!) */}
        {[-0.13, 0.13].map((x, idx) => (
          <group key={idx} position={[x, 0.03, 0.33]}>
            <mesh scale={[0.055, 0.07, 0.03]} geometry={SHARED_GEO.sphere}>
              <meshBasicMaterial color="#FFE97D" />
            </mesh>
            <mesh position={[0, 0, 0.025]} scale={[0.026, 0.038, 0.02]} geometry={SHARED_GEO.sphere}>
              <meshBasicMaterial color="#1F1613" />
            </mesh>
            {/* Slanted mischievous eyebrow */}
            <mesh
              position={[0, 0.075, 0.015]}
              rotation={[0, 0, idx === 0 ? -0.35 : 0.35]}
              scale={[0.11, 0.025, 0.02]}
              geometry={SHARED_GEO.box}
            >
              <meshBasicMaterial color="#1F1613" />
            </mesh>
          </group>
        ))}

        {/* Puffing O-mouth */}
        <mesh position={[0, -0.09, 0.34]} scale={[0.055, 0.055, 0.03]} geometry={SHARED_GEO.sphere}>
          <meshBasicMaterial color="#252836" />
        </mesh>
      </group>
    </group>
  );
};
