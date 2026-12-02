import React, { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Chia } from '../entities/characters/Chia';
import { Long } from '../entities/characters/Long';
import { Owen } from '../entities/characters/Owen';
import { BalanceBike, OutlinedMesh, SHARED_GEO } from '../entities/characters/CharacterParts';
import { useGameStore } from '../store/gameStore';
import { soundManager } from '../audio/soundManager';

export const CarBoardingCutscene: React.FC = () => {
  const setScene = useGameStore((s) => s.setScene);
  const setCutsceneCaption = useGameStore((s) => s.setCutsceneCaption);

  const startTimeRef = useRef<number>(performance.now());
  const beatTriggeredRef = useRef<Record<number, boolean>>({});
  const carGroupRef = useRef<THREE.Group>(null);
  const trunkRef = useRef<THREE.Group>(null);
  const rearDoorRef = useRef<THREE.Group>(null);
  const bikeGroupRef = useRef<THREE.Group>(null);
  const chiaRef = useRef<THREE.Group>(null);
  const longRef = useRef<THREE.Group>(null);
  const owenRef = useRef<THREE.Group>(null);

  const [headlightsFlash, setHeadlightsFlash] = useState(false);
  const [boarded, setBoarded] = useState(false);
  const [bikeDetached, setBikeDetached] = useState(false);
  const [longAnim, setLongAnim] = useState<'walk' | 'idle' | 'lift'>('walk');
  const [chiaAnim, setChiaAnim] = useState<'walk' | 'idle' | 'cheer'>('walk');

  // Skip with Esc or Space
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'Space') {
        setScene('DRIVING_HOME');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setScene]);

  useFrame(({ camera }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.12);
    const t = (performance.now() - startTimeRef.current) / 1000;

    // Beat 1 (0 - 3s): Family walks into Beaver Lake parking lot toward the SUV
    if (t < 3.0) {
      if (!beatTriggeredRef.current[1]) {
        beatTriggeredRef.current[1] = true;
        setCutsceneCaption('Returning to the Beaver Lake parking lot with the keys!');
      }
      const p = t / 3.0;
      if (chiaRef.current) chiaRef.current.position.set(THREE.MathUtils.lerp(-5.5, -1.6, p), 0, 1.5);
      if (longRef.current) longRef.current.position.set(THREE.MathUtils.lerp(-6.6, -2.5, p), 0, -0.4);
      if (owenRef.current) owenRef.current.position.set(THREE.MathUtils.lerp(-4.6, -1.8, p), 0, 0.5);

      camera.position.set(THREE.MathUtils.lerp(-5.5, -2.5, p), 3.4, 8.8);
      camera.lookAt(0, 1.1, 0);
    }
    // Beat 2 (3 - 5s): Chia clicks key fob (chirp-chirp! headlights flash)
    else if (t < 5.0) {
      if (!beatTriggeredRef.current[2]) {
        beatTriggeredRef.current[2] = true;
        setChiaAnim('cheer');
        setLongAnim('idle');
        setCutsceneCaption('Chia clicks the key fob — Chirp-chirp! Headlights flash!');
        soundManager.playKeyFobChirp();
      }
      const flash = Math.floor((t - 3.0) * 6) % 2 === 0 && t < 4.1;
      setHeadlightsFlash(flash);
      camera.position.lerp(new THREE.Vector3(2.8, 2.4, 6.4), Math.min(1, delta * 3));
      camera.lookAt(0.5, 1.0, 0);
    }
    // Beat 3 (5 - 8s): Trunk opens; Long lifts Owen's balance bike into the trunk
    else if (t < 8.0) {
      if (!beatTriggeredRef.current[3]) {
        beatTriggeredRef.current[3] = true;
        setHeadlightsFlash(false);
        setBikeDetached(true);
        setLongAnim('lift');
        setChiaAnim('idle');
        setCutsceneCaption("Long lifts Owen's balance bike into the open trunk.");
      }
      const p = (t - 5.0) / 3.0;
      if (trunkRef.current) {
        const openAmt = p < 0.75 ? Math.min(1, p * 3) : Math.max(0, (1 - p) * 4);
        trunkRef.current.rotation.z = openAmt * 1.15;
      }
      if (longRef.current) {
        longRef.current.position.set(THREE.MathUtils.lerp(-2.5, -2.35, p), 0, 0);
      }
      if (bikeGroupRef.current) {
        const lift = Math.sin(Math.min(1, p * 1.4) * Math.PI);
        bikeGroupRef.current.position.set(
          THREE.MathUtils.lerp(-2.1, -1.25, Math.min(1, p * 1.35)),
          0.1 + lift * 0.95,
          0
        );
        bikeGroupRef.current.visible = p < 0.8;
      }
      camera.position.lerp(new THREE.Vector3(-4.8, 2.5, 5.2), Math.min(1, delta * 3));
      camera.lookAt(-1.2, 1.0, 0);
    }
    // Beat 4 (8 - 10.8s): Buckling Owen & Luka into back seats; doors close
    else if (t < 10.8) {
      if (!beatTriggeredRef.current[4]) {
        beatTriggeredRef.current[4] = true;
        setLongAnim('idle');
        setCutsceneCaption('Chia and Long buckle Owen and Luka safely into their car seats!');
      }
      const p = (t - 8.0) / 2.8;
      if (rearDoorRef.current) {
        rearDoorRef.current.rotation.y = p < 0.72 ? -0.95 : THREE.MathUtils.lerp(-0.95, 0, (p - 0.72) / 0.28);
      }
      if (p > 0.65 && !boarded) {
        setBoarded(true);
        soundManager.playDoorClose();
      }
      camera.position.lerp(new THREE.Vector3(0.4, 2.3, 5.8), Math.min(1, delta * 3));
      camera.lookAt(0.2, 1.0, 0);
    }
    // Beat 5 (10.8 - 13.8s): Camera sweeps behind car; engine starts; car pulls out onto road
    else if (t < 13.8) {
      if (!beatTriggeredRef.current[5]) {
        beatTriggeredRef.current[5] = true;
        setBoarded(true);
        setCutsceneCaption('All buckled up! Pulling out onto the road home...');
        soundManager.playEngineStart();
      }
      const p = (t - 10.8) / 3.0;
      if (carGroupRef.current) {
        carGroupRef.current.position.x = p * p * 14.0;
      }
      camera.position.lerp(new THREE.Vector3(-5.5, 2.6, 2.4), Math.min(1, delta * 3.5));
      camera.lookAt(carGroupRef.current ? carGroupRef.current.position.x + 1.2 : 1, 1.0, 0);
    } else {
      setScene('DRIVING_HOME');
    }
  });

  return (
    <>
      <color attach="background" args={['#F2C894']} />
      <fog attach="fog" args={['#F4D3A6', 18, 48]} />

      <ambientLight intensity={0.8} color="#FFF3E0" />
      <directionalLight position={[8, 12, 8]} intensity={1.4} color="#FFDCA8" castShadow />
      <hemisphereLight args={['#FFDDB5', '#688F5A', 0.45]} />

      {/* Beaver Lake Parking Lot Asphalt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 22]} />
        <meshToonMaterial color="#5E6570" />
      </mesh>
      {/* Parking Space Lines */}
      {[-3.5, 3.5].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.015, 0]}>
          <planeGeometry args={[0.16, 4.4]} />
          <meshBasicMaterial color="#EAE6D9" />
        </mesh>
      ))}
      {/* Park Grass, Trees & Golden-Hour Beaver Lake Backdrop */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -14]}>
        <planeGeometry args={[56, 16]} />
        <meshToonMaterial color="#67A857" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, -24]}>
        <planeGeometry args={[64, 14]} />
        <meshToonMaterial color="#5AA8CF" />
      </mesh>
      {[
        [-8.5, -10.5, '#3E8F47'],
        [-3.5, -12.0, '#D48A37'],
        [3.2, -11.5, '#387D41'],
        [8.5, -10.0, '#4A994C'],
      ].map(([x, z, col], i) => (
        <group key={i} position={[x as number, 0, z as number]} scale={1.15}>
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color="#754D31"
            position={[0, 0.9, 0]}
            scale={[0.24, 1.8, 0.24]}
            outlineThickness={0.08}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={col as string}
            position={[0, 2.3, 0]}
            scale={[1.15, 1.0, 1.1]}
            outlineThickness={0.04}
          />
        </group>
      ))}

      {/* Family Crossover SUV (facing +X) */}
      <group ref={carGroupRef} position={[0.4, 0, 0]}>
        {/* Lower Chassis */}
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#2F5E78"
          position={[0, 0.72, 0]}
          scale={[4.1, 0.78, 1.95]}
          outlineThickness={0.016}
        />
        {/* Cabin Roof */}
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#3A718F"
          position={[-0.2, 1.32, 0]}
          scale={[2.25, 0.56, 1.78]}
          outlineThickness={0.018}
        />
        {/* Tinted Cabin Windows */}
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#C9E7F7"
          position={[-0.2, 1.32, 0]}
          scale={[2.0, 0.44, 1.82]}
          noOutline
        />
        {/* Silver Roof Rack Rails */}
        {[-0.72, 0.72].map((rz, idx) => (
          <OutlinedMesh
            key={`rail-${idx}`}
            geometry={SHARED_GEO.box}
            color="#DCE2E8"
            position={[-0.2, 1.63, rz]}
            scale={[1.85, 0.06, 0.08]}
            outlineThickness={0.08}
          />
        ))}
        {/* Side Mirrors */}
        {[-1.02, 1.02].map((mz, idx) => (
          <OutlinedMesh
            key={`mirror-${idx}`}
            geometry={SHARED_GEO.box}
            color="#295269"
            position={[0.75, 1.15, mz]}
            scale={[0.16, 0.14, 0.22]}
            outlineThickness={0.12}
          />
        ))}
        {/* Animated Tailgate / Trunk Door (at -X rear) */}
        <group ref={trunkRef} position={[-2.0, 1.48, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.box}
            color="#295269"
            position={[-0.04, -0.45, 0]}
            scale={[0.12, 0.88, 1.65]}
            outlineThickness={0.04}
          />
        </group>
        {/* Animated Rear Passenger Door (facing +Z camera) */}
        <group ref={rearDoorRef} position={[0.1, 0.82, 0.98]}>
          <OutlinedMesh
            geometry={SHARED_GEO.box}
            color="#2B566E"
            position={[-0.55, 0, 0]}
            scale={[1.05, 0.72, 0.08]}
            outlineThickness={0.04}
          />
        </group>
        {/* 4 Wheels with Alloy Hubcaps */}
        {[
          [-1.3, 0.34, 0.96],
          [1.3, 0.34, 0.96],
          [-1.3, 0.34, -0.96],
          [1.3, 0.34, -0.96],
        ].map(([x, y, z], i) => (
          <group key={i} position={[x, y, z]}>
            <OutlinedMesh
              geometry={SHARED_GEO.cylinder}
              color="#282A30"
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.35, 0.24, 0.35]}
              outlineThickness={0.08}
            />
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, z > 0 ? 0.13 : -0.13]}>
              <cylinderGeometry args={[0.18, 0.18, 0.03, 14]} />
              <meshToonMaterial color="#D6DCE3" />
            </mesh>
          </group>
        ))}
        {/* Headlights (flash + golden glow halo on key fob chirp!) */}
        {[-0.65, 0.65].map((z, i) => (
          <group key={i} position={[2.07, 0.78, z]}>
            <mesh>
              <boxGeometry args={[0.08, 0.22, 0.32]} />
              <meshBasicMaterial color={headlightsFlash ? '#FFF7A6' : '#E8E3C8'} />
            </mesh>
            {headlightsFlash && (
              <mesh position={[0.18, 0, 0]}>
                <sphereGeometry args={[0.42, 12, 12]} />
                <meshBasicMaterial color="#FFF49E" transparent opacity={0.55} />
              </mesh>
            )}
          </group>
        ))}
        {/* Taillights */}
        {[-0.68, 0.68].map((z, i) => (
          <mesh key={i} position={[-2.07, 0.82, z]}>
            <boxGeometry args={[0.08, 0.2, 0.28]} />
            <meshBasicMaterial color={boarded ? '#FF4444' : '#A62D2D'} />
          </mesh>
        ))}
      </group>

      {/* Family Members Boarding */}
      {!boarded && (
        <>
          <group ref={chiaRef} position={[-5.5, 0, 1.5]} rotation={[0, Math.PI / 2, 0]}>
            <Chia carryingLuka animState={chiaAnim} />
          </group>
          <group ref={longRef} position={[-6.6, 0, -0.4]} rotation={[0, Math.PI / 2, 0]}>
            <Long animState={longAnim} />
          </group>
          <group ref={owenRef} position={[-4.6, 0, 0.5]} rotation={[0, Math.PI / 2, 0]}>
            <Owen onBalanceBike={!bikeDetached} animState={bikeDetached ? 'idle' : 'bike'} />
          </group>
        </>
      )}

      {/* Detached Balance Bike being lifted into the trunk by Long */}
      {bikeDetached && (
        <group ref={bikeGroupRef} position={[-2.1, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
          <BalanceBike />
        </group>
      )}
    </>
  );
};
