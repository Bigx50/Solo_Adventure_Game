import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Chia } from '../entities/characters/Chia';
import { Long } from '../entities/characters/Long';
import { Owen } from '../entities/characters/Owen';
import { Luka } from '../entities/characters/Luka';
import { Sibling } from '../entities/characters/Sibling';
import { OutlinedMesh, SHARED_GEO } from '../entities/characters/CharacterParts';
import { PALETTE } from '../shaders/toonOutline';
import { useGameStore } from '../store/gameStore';
import { soundManager } from '../audio/soundManager';

interface ConfettiPiece {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rot: number;
  color: string;
}

const ConfettiBurst: React.FC<{ burstKey: number }> = ({ burstKey }) => {
  const groupRef = useRef<THREE.Group>(null);
  const pieces = useMemo<ConfettiPiece[]>(() => {
    if (burstKey === 0) return [];
    const arr: ConfettiPiece[] = [];
    for (let i = 0; i < 85; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 3.8;
      arr.push({
        x: (Math.random() - 0.5) * 4.5,
        y: 2.2 + Math.random() * 1.4,
        z: (Math.random() - 0.5) * 3.2,
        vx: Math.cos(ang) * spd,
        vy: 1.8 + Math.random() * 3.4,
        vz: Math.sin(ang) * spd,
        rot: Math.random() * Math.PI * 2,
        color: PALETTE.relatives[i % PALETTE.relatives.length],
      });
    }
    return arr;
  }, [burstKey]);

  const ageRef = useRef(0);
  useEffect(() => {
    ageRef.current = 0;
  }, [burstKey]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    ageRef.current += delta;
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, idx) => {
      const p = pieces[idx];
      if (!p) return;
      const t = ageRef.current;
      child.position.set(
        p.x + p.vx * t * 0.65,
        Math.max(0.05, p.y + p.vy * t - 2.3 * t * t),
        p.z + p.vz * t * 0.65
      );
      child.rotation.set(p.rot + t * 5, p.rot + t * 4, p.rot + t * 3);
    });
  });

  if (burstKey === 0) return null;

  return (
    <group ref={groupRef}>
      {pieces.map((p, i) => (
        <mesh key={`${burstKey}-${i}`} position={[p.x, p.y, p.z]}>
          <planeGeometry args={[0.14, 0.14]} />
          <meshBasicMaterial color={p.color} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};

export const BirthdayPartyScene: React.FC = () => {
  const partyPhase = useGameStore((s) => s.partyPhase);
  const candleLit = useGameStore((s) => s.candleLit);
  const isBlowing = useGameStore((s) => s.isBlowing);
  const blowProgress = useGameStore((s) => s.blowProgress);
  const setPartyPhase = useGameStore((s) => s.setPartyPhase);
  const setCandleLit = useGameStore((s) => s.setCandleLit);
  const setBlowProgress = useGameStore((s) => s.setBlowProgress);
  const setIsBlowing = useGameStore((s) => s.setIsBlowing);

  const startTimeRef = useRef<number>(performance.now());
  const lastFrameRef = useRef<number>(performance.now());
  const blowRef = useRef(0);
  const blowSoundCooldownRef = useRef(0);
  const [lightsOn, setLightsOn] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [smokeAge, setSmokeAge] = useState(0);

  const flameRef = useRef<THREE.Group>(null);
  const smokeRef = useRef<THREE.Group>(null);

  // Keyboard Space + framerate-independent 50ms blow-out timer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setIsBlowing(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsBlowing(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const interval = window.setInterval(() => {
      const state = useGameStore.getState();
      if (state.partyPhase !== 'CAKE' || !state.candleLit) return;
      if (state.isBlowing) {
        blowRef.current = Math.min(1, blowRef.current + 0.05 / 1.5);
        state.setBlowProgress(blowRef.current);
        blowSoundCooldownRef.current -= 0.05;
        if (blowSoundCooldownRef.current <= 0) {
          blowSoundCooldownRef.current = 0.25;
          soundManager.playBlowAir();
        }
        if (blowRef.current >= 1) {
          state.setCandleLit(false);
          state.setIsBlowing(false);
          state.setPartyPhase('CELEBRATE');
          setConfettiKey((k) => k + 1);
          soundManager.playHappyBirthdayFanfare();
        }
      } else if (blowRef.current > 0) {
        blowRef.current = Math.max(0, blowRef.current - 0.03);
        state.setBlowProgress(blowRef.current);
      }
    }, 50);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.clearInterval(interval);
    };
  }, [setIsBlowing]);

  // 10 Sibling positions: hidden behind sofa, dining table, and kitchen island, then gathered around cake!
  const siblingSpots = useMemo<Array<{ pos: [number, number, number]; rotY: number }>>(
    () => [
      // Behind Sofa (left-back)
      { pos: [-3.4, 0, -2.5], rotY: 0.45 },
      { pos: [-2.4, 0, -2.9], rotY: 0.3 },
      { pos: [-1.4, 0, -3.1], rotY: 0.15 },
      // Behind Dining Area (center-back)
      { pos: [-0.4, 0, -3.2], rotY: 0.05 },
      { pos: [0.55, 0, -3.2], rotY: -0.05 },
      { pos: [1.5, 0, -3.0], rotY: -0.2 },
      // Behind Kitchen Island (right-back)
      { pos: [2.5, 0, -2.6], rotY: -0.4 },
      { pos: [3.4, 0, -1.9], rotY: -0.65 },
      // Side accents
      { pos: [-3.8, 0, -1.2], rotY: 0.8 },
      { pos: [3.8, 0, -0.7], rotY: -0.9 },
    ],
    []
  );

  useFrame(({ clock, camera }) => {
    const now = performance.now();
    const rawWallDelta = Math.max(0.001, (now - lastFrameRef.current) / 1000);
    const realDelta = Math.min(0.25, rawWallDelta);
    lastFrameRef.current = now;
    const elapsed = (now - startTimeRef.current) / 1000;
    const t = clock.getElapsedTime();

    // Choreographed Opening Cutscene -> Interactive Candle Climax (wall-clock paced)
    if (partyPhase === 'APPROACH') {
      camera.position.lerp(new THREE.Vector3(0, 2.3, 8.2), Math.min(1, realDelta * 2.8));
      camera.lookAt(0, 1.3, 0);
      if (elapsed > 1.4) {
        setPartyPhase('DARK_ROOM');
      }
    } else if (partyPhase === 'DARK_ROOM') {
      camera.position.lerp(new THREE.Vector3(0, 2.25, 6.2), Math.min(1, realDelta * 2.8));
      camera.lookAt(0, 1.3, -1.2);
      if (elapsed > 3.4) {
        setLightsOn(true);
        setPartyPhase('SURPRISE');
        setConfettiKey((k) => k + 1);
        soundManager.playLightSwitch();
        soundManager.playSurpriseCheer();
      }
    } else if (partyPhase === 'SURPRISE') {
      camera.position.lerp(new THREE.Vector3(0, 2.55, 6.0), Math.min(1, realDelta * 2.6));
      camera.lookAt(0, 1.35, -1.5);
      if (elapsed > 6.4) {
        setPartyPhase('CAKE');
      }
    } else if (partyPhase === 'CAKE') {
      // Dolly in cleanly on dining table & glowing birthday cake with family surrounding it
      camera.position.lerp(new THREE.Vector3(0, 2.15, 4.35), Math.min(1, realDelta * 3.0));
      camera.lookAt(0, 1.12, -0.35);
    } else if (partyPhase === 'CELEBRATE') {
      const orbitX = Math.sin(t * 0.45) * 1.9;
      camera.position.lerp(new THREE.Vector3(orbitX, 2.45, 5.6), Math.min(1, realDelta * 2.2));
      camera.lookAt(0, 1.3, -0.8);
      setSmokeAge((prev) => Math.min(4, prev + realDelta));
    }

    // Flicker & bend candle flames while blowing
    if (flameRef.current && candleLit) {
      const flicker = 0.92 + Math.sin(t * 24) * 0.12;
      flameRef.current.scale.set(1, flicker * (1 - blowProgress * 0.35), 1);
      flameRef.current.rotation.x = -blowProgress * 0.85;
    }

    if (smokeRef.current && !candleLit) {
      smokeRef.current.position.y = 0.35 + smokeAge * 0.4;
      smokeRef.current.rotation.y = t * 1.5;
    }
  });

  const siblingsHidden = partyPhase === 'APPROACH' || partyPhase === 'DARK_ROOM';

  return (
    <>
      <color attach="background" args={[lightsOn ? '#FCEFD4' : '#1E2233']} />

      {/* Dramatic Light Snap-On */}
      <ambientLight intensity={lightsOn ? 0.92 : 0.16} color={lightsOn ? '#FFF6E5' : '#6A7AA8'} />
      {lightsOn && (
        <>
          <directionalLight position={[4, 8, 5]} intensity={1.25} color="#FFF0CC" castShadow />
          <pointLight position={[0, 3.6, 0]} intensity={1.8} color="#FFE4A8" distance={16} />
        </>
      )}
      {candleLit && (
        <pointLight
          position={[0, 1.45, 0.35]}
          intensity={lightsOn ? 1.1 : 0.85}
          color="#FFB647"
          distance={5}
        />
      )}

      {/* Living / Dining Room Floor & Walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 12]} />
        <meshToonMaterial color="#C89B6E" />
      </mesh>
      {/* Cozy Rug under Dining Table */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -0.2]}>
        <circleGeometry args={[3.2, 32]} />
        <meshToonMaterial color="#E6D2B5" />
      </mesh>
      {/* Back Wall */}
      <mesh position={[0, 2.8, -4.6]} receiveShadow>
        <planeGeometry args={[14, 6]} />
        <meshToonMaterial color="#F6E6C6" />
      </mesh>
      {/* Side Walls */}
      <mesh position={[-6.8, 2.8, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[12, 6]} />
        <meshToonMaterial color="#EFE0BF" />
      </mesh>
      <mesh position={[6.8, 2.8, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[12, 6]} />
        <meshToonMaterial color="#EFE0BF" />
      </mesh>

      {/* Festive Wall Pennant Garland + Colorful Balloons (bright when lights snap on!) */}
      {lightsOn && (
        <group>
          {PALETTE.relatives.map((col, idx) => (
            <OutlinedMesh
              key={`pennant-${idx}`}
              geometry={SHARED_GEO.cone}
              color={col}
              position={[(idx - 4.5) * 0.95, 3.85 - Math.abs(idx - 4.5) * 0.07, -4.45]}
              rotation={[0, 0, Math.PI]}
              scale={[0.32, 0.45, 0.08]}
              outlineThickness={0.07}
            />
          ))}
          {[
            [-4.6, 2.9, -3.6, '#E05E9C'],
            [-4.1, 3.25, -3.5, '#3E98D4'],
            [4.2, 3.1, -3.5, '#E5B231'],
            [4.7, 2.8, -3.4, '#289E8B'],
          ].map(([x, y, z, col], i) => (
            <OutlinedMesh
              key={`balloon-${i}`}
              geometry={SHARED_GEO.sphere}
              color={col as string}
              position={[x as number, y as number, z as number]}
              scale={[0.34, 0.42, 0.34]}
              outlineThickness={0.06}
            />
          ))}
        </group>
      )}

      {/* Living Room Sofa (Left-Back) */}
      <group position={[-2.9, 0, -1.7]} rotation={[0, 0.28, 0]}>
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#4A6B82"
          position={[0, 0.42, 0]}
          scale={[2.4, 0.72, 0.95]}
          outlineThickness={0.025}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#3E5C70"
          position={[0, 0.82, -0.35]}
          scale={[2.4, 0.65, 0.28]}
          outlineThickness={0.03}
        />
      </group>

      {/* Kitchen Island (Right-Back) */}
      <group position={[3.0, 0, -1.7]} rotation={[0, -0.25, 0]}>
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#EDE5D5"
          position={[0, 0.48, 0]}
          scale={[2.2, 0.96, 0.9]}
          outlineThickness={0.022}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#A67C52"
          position={[0, 0.98, 0]}
          scale={[2.32, 0.1, 1.02]}
          outlineThickness={0.03}
        />
      </group>

      {/* Dining Table with Glowing Birthday Cake (slightly forward & lower so Chia's smile is clearly visible!) */}
      <group position={[0, -0.1, 0.38]}>
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color="#8C5D3C"
          position={[0, 0.78, 0]}
          scale={[0.95, 0.1, 0.95]}
          outlineThickness={0.03}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color="#6E472C"
          position={[0, 0.38, 0]}
          scale={[0.16, 0.76, 0.16]}
          outlineThickness={0.09}
        />
        {/* Cake Plate */}
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color="#FFFFFF"
          position={[0, 0.85, 0]}
          scale={[0.46, 0.04, 0.46]}
          outlineThickness={0.04}
        />
        {/* Multi-Tier Frosted Birthday Cake */}
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color="#FFF3DB"
          position={[0, 0.98, 0]}
          scale={[0.36, 0.24, 0.36]}
          outlineThickness={0.05}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color="#F27999"
          position={[0, 1.11, 0]}
          scale={[0.37, 0.06, 0.37]}
          noOutline
        />
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color="#FFF7E8"
          position={[0, 1.22, 0]}
          scale={[0.24, 0.18, 0.24]}
          outlineThickness={0.06}
        />
        {/* Candles */}
        {[-0.08, 0, 0.08].map((cx, i) => (
          <group key={i} position={[cx, 1.38, i === 1 ? 0.04 : -0.02]}>
            <OutlinedMesh
              geometry={SHARED_GEO.cylinder}
              color={PALETTE.relatives[(i * 3) % 10]}
              scale={[0.022, 0.18, 0.022]}
              outlineThickness={0.22}
            />
          </group>
        ))}

        {/* Glowing Flickering Flames (bend smoothly while blowing!) */}
        {candleLit && (
          <group ref={flameRef} position={[0, 1.5, 0.01]}>
            {[-0.08, 0, 0.08].map((cx, i) => (
              <mesh key={i} position={[cx, 0.04, i === 1 ? 0.03 : -0.02]}>
                <coneGeometry args={[0.032, 0.11, 10]} />
                <meshBasicMaterial color="#FFCA3A" />
              </mesh>
            ))}
          </group>
        )}

        {/* Gentle Rising Smoke Curl after extinguishing */}
        {!candleLit && smokeAge < 3.6 && (
          <group ref={smokeRef} position={[0, 1.5, 0]}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[Math.sin(i * 2) * 0.06, i * 0.12, 0]}>
                <sphereGeometry args={[0.055 + i * 0.015, 10, 10]} />
                <meshBasicMaterial color="#E6E6EB" transparent opacity={Math.max(0, 0.55 - smokeAge * 0.15)} />
              </mesh>
            ))}
          </group>
        )}

        {/* Visible Breath Wind Stream while Chia blows out the candles */}
        {candleLit && isBlowing && (
          <group position={[0, 1.52, -0.45]}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[(i - 1) * 0.08, 0, i * 0.16]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.015, 0.04, 0.35, 8]} />
                <meshBasicMaterial color="#E6F7FF" transparent opacity={0.65} />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* Cozy Wrapped Birthday Gift Boxes with Gold Ribbons */}
      {lightsOn && (
        <group position={[-1.95, 0, 0.65]}>
          <OutlinedMesh
            geometry={SHARED_GEO.box}
            color="#E05E9C"
            position={[0, 0.24, 0]}
            scale={[0.52, 0.48, 0.52]}
            outlineThickness={0.04}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.box}
            color="#FFE066"
            position={[0, 0.25, 0]}
            scale={[0.55, 0.5, 0.1]}
            noOutline
          />
          <OutlinedMesh
            geometry={SHARED_GEO.box}
            color="#3E98D4"
            position={[0.52, 0.18, 0.22]}
            rotation={[0, 0.35, 0]}
            scale={[0.38, 0.36, 0.38]}
            outlineThickness={0.05}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.box}
            color="#FFE066"
            position={[0.52, 0.19, 0.22]}
            rotation={[0, 0.35, 0]}
            scale={[0.4, 0.38, 0.08]}
            noOutline
          />
        </group>
      )}

      {/* Core Family Gathered Around the Birthday Cake (Owen CAP-OFF + Luka clearly visible clapping!) */}
      <Chia
        position={[0, 0, -1.05]}
        rotation={[0, 0, 0]}
        animState={
          partyPhase === 'CELEBRATE'
            ? 'cheer'
            : isBlowing
            ? 'blow'
            : 'idle'
        }
      />
      <Long
        position={[-1.12, 0, -0.58]}
        rotation={[0, 0.45, 0]}
        animState={partyPhase === 'CELEBRATE' || partyPhase === 'SURPRISE' ? 'cheer' : 'idle'}
      />
      <Owen
        position={[1.08, 0, -0.35]}
        rotation={[0, -0.52, 0]}
        capOff
        animState={partyPhase === 'CELEBRATE' || partyPhase === 'SURPRISE' ? 'cheer' : 'idle'}
      />
      {/* Luka clearly visible in front-left beside Long & birthday gifts, clapping joyfully */}
      <Luka
        position={[-1.25, 0, 0.72]}
        rotation={[0, 0.55, 0]}
        animState={partyPhase === 'CELEBRATE' || partyPhase === 'SURPRISE' || partyPhase === 'CAKE' ? 'clap' : 'idle'}
      />

      {/* ALL 10 SIBLINGS in their 10 distinct Relatives palette hues! */}
      {siblingSpots.map((spot, idx) => (
        <Sibling
          key={idx}
          index={idx}
          position={spot.pos}
          rotation={[0, spot.rotY, 0]}
          animState={siblingsHidden ? 'hidden' : 'cheer'}
          partyHat
        />
      ))}

      {/* 3D Confetti Cannons (fires on Surprise AND on Candle Blow-Out!) */}
      <ConfettiBurst burstKey={confettiKey} />
    </>
  );
};
