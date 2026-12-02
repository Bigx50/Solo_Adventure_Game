import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Chia } from '../entities/characters/Chia';
import { Long } from '../entities/characters/Long';
import { Owen } from '../entities/characters/Owen';
import { CloudMonsterBoss } from '../entities/enemies/CloudMonsterBoss';
import { OutlinedMesh, SHARED_GEO } from '../entities/characters/CharacterParts';

const StylizedTree: React.FC<{ position: [number, number, number]; scale?: number; foliage?: string }> = ({
  position,
  scale = 1,
  foliage = '#3E8F47',
}) => (
  <group position={position} scale={scale}>
    <OutlinedMesh
      geometry={SHARED_GEO.cylinder}
      color="#785035"
      position={[0, 0.9, 0]}
      scale={[0.24, 1.8, 0.24]}
      outlineThickness={0.07}
    />
    <OutlinedMesh
      geometry={SHARED_GEO.sphere}
      color={foliage}
      position={[0, 2.3, 0]}
      scale={[1.15, 1.0, 1.1]}
      outlineThickness={0.035}
    />
    <OutlinedMesh
      geometry={SHARED_GEO.sphere}
      color={foliage}
      position={[-0.65, 1.85, 0.25]}
      scale={[0.72, 0.65, 0.7]}
      outlineThickness={0.045}
    />
    <OutlinedMesh
      geometry={SHARED_GEO.sphere}
      color={foliage}
      position={[0.68, 1.9, -0.15]}
      scale={[0.75, 0.68, 0.72]}
      outlineThickness={0.045}
    />
  </group>
);

export const TitleScene: React.FC = () => {
  const waterRef = useRef<THREE.Mesh>(null);
  const cloudOrbitRef = useRef<THREE.Group>(null);

  useFrame(({ clock, camera }) => {
    const t = clock.getElapsedTime();
    camera.position.x = Math.sin(t * 0.24) * 1.1 + 1.2;
    camera.position.y = 2.6 + Math.sin(t * 0.4) * 0.14;
    camera.position.z = 7.4;
    camera.lookAt(0.2, 1.1, -0.8);

    if (waterRef.current) {
      waterRef.current.position.y = -0.12 + Math.sin(t * 1.6) * 0.03;
    }
    if (cloudOrbitRef.current) {
      cloudOrbitRef.current.position.x = Math.sin(t * 0.7) * 0.9 + 0.6;
      cloudOrbitRef.current.position.y = 2.0 + Math.sin(t * 1.8) * 0.16;
    }
  });

  return (
    <>
      <color attach="background" args={['#9BD6F7']} />
      <fog attach="fog" args={['#BEE5FA', 16, 42]} />

      <ambientLight intensity={0.85} color="#FFF9EC" />
      <directionalLight
        position={[7, 11, 8]}
        intensity={1.45}
        color="#FFF1CC"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <hemisphereLight args={['#BBE6FF', '#6EA85C', 0.55]} />

      {/* Grassy Beaver Lake Shore */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
        <planeGeometry args={[50, 26]} />
        <meshToonMaterial color="#6DB35B" />
      </mesh>

      {/* Sparkling Beaver Lake Water */}
      <mesh ref={waterRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 11]} receiveShadow>
        <planeGeometry args={[50, 18]} />
        <meshToonMaterial color="#49A8D8" />
      </mesh>

      {/* Wooden Fishing Dock */}
      <group position={[0, 0, 2.4]}>
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#9A6B44"
          position={[0, 0.12, 0]}
          scale={[3.8, 0.18, 4.4]}
          outlineThickness={0.015}
        />
        {[-1.7, 1.7].map((x) =>
          [-1.8, 0, 1.8].map((z) => (
            <OutlinedMesh
              key={`${x}-${z}`}
              geometry={SHARED_GEO.cylinder}
              color="#784F30"
              position={[x, 0.45, z]}
              scale={[0.1, 0.9, 0.1]}
              outlineThickness={0.12}
            />
          ))
        )}
      </group>

      {/* Family on the Beaver Lake Fishing Dock */}
      <Chia position={[-0.25, 0.21, 1.7]} rotation={[0, 0.15, 0]} carryingLuka animState="idle" />
      <Long position={[0.95, 0.21, 1.2]} rotation={[0, -0.18, 0]} animState="idle" />
      <Owen position={[-1.35, 0.21, 2.1]} rotation={[0, 0.45, 0]} onBalanceBike animState="idle" />

      {/* Mischievous Cloud Monster floating in background dangling Chia's car keys */}
      <group ref={cloudOrbitRef} position={[1.5, 2.4, -4.5]} scale={0.78}>
        <CloudMonsterBoss position={[0, 0, 0]} visualState="hover" phase={1} holdingKeys />
      </group>

      {/* Minnesota Trees lining the park */}
      <StylizedTree position={[-5.2, 0, -2.5]} scale={1.15} foliage="#3B8C45" />
      <StylizedTree position={[-3.0, 0, -5.2]} scale={1.3} foliage="#4E9C48" />
      <StylizedTree position={[4.5, 0, -3.0]} scale={1.2} foliage="#347D3F" />
      <StylizedTree position={[6.5, 0, -5.8]} scale={1.0} foliage="#D98B38" />
      <StylizedTree position={[-6.8, 0, -6.0]} scale={1.1} foliage="#C97C32" />

      {/* Soft Fluffy White Sky Clouds */}
      {[
        [-5, 6.5, -10],
        [3.5, 7.2, -13],
        [9, 6.0, -11],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh scale={[1.8, 0.85, 0.9]} geometry={SHARED_GEO.sphere}>
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[-1.1, -0.15, 0]} scale={[1.1, 0.65, 0.7]} geometry={SHARED_GEO.sphere}>
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[1.1, -0.15, 0]} scale={[1.1, 0.65, 0.7]} geometry={SHARED_GEO.sphere}>
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
      ))}
    </>
  );
};
