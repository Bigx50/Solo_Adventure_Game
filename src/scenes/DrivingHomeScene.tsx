import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { OutlinedMesh, SHARED_GEO } from '../entities/characters/CharacterParts';
import { useGameStore } from '../store/gameStore';
import { soundManager } from '../audio/soundManager';

type ObstacleKind = 'cone' | 'puddle' | 'branch' | 'geese' | 'sedan';

interface RoadObstacle {
  id: number;
  kind: ObstacleKind;
  lane: number; // -1, 0, 1
  x: number;
  z: number;
  hit: boolean;
  gooseDir: number;
}

const LANE_X = [-2.7, 0, 2.7];

const ObstacleMesh: React.FC<{ obs: RoadObstacle }> = ({ obs }) => {
  if (obs.kind === 'cone') {
    return (
      <group position={[obs.x, 0, obs.z]}>
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#EA6B24"
          position={[0, 0.06, 0]}
          scale={[0.68, 0.12, 0.68]}
          outlineThickness={0.05}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.cone}
          color="#F26E22"
          position={[0, 0.45, 0]}
          scale={[0.32, 0.78, 0.32]}
          outlineThickness={0.08}
        />
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.17, 0.22, 0.16, 14]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      </group>
    );
  }

  if (obs.kind === 'puddle') {
    return (
      <mesh position={[obs.x, 0.03, obs.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.05, 22]} />
        <meshToonMaterial color="#4CA9E0" transparent opacity={0.85} />
      </mesh>
    );
  }

  if (obs.kind === 'branch') {
    return (
      <group position={[obs.x, 0.14, obs.z]} rotation={[0, 0.35, 0]}>
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color="#6E4A2D"
          rotation={[0, 0, Math.PI / 2]}
          scale={[0.12, 1.85, 0.12]}
          outlineThickness={0.14}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color="#4C8F42"
          position={[0.65, 0.12, 0.12]}
          scale={[0.34, 0.24, 0.3]}
          outlineThickness={0.09}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color="#D18836"
          position={[-0.55, 0.1, -0.1]}
          scale={[0.28, 0.22, 0.28]}
          outlineThickness={0.09}
        />
      </group>
    );
  }

  if (obs.kind === 'geese') {
    // Waddling line of 3 Canada Geese crossing the road!
    return (
      <group position={[obs.x, 0, obs.z]} rotation={[0, obs.gooseDir > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
        {[-0.65, 0, 0.65].map((gz, i) => (
          <group key={i} position={[0, 0, gz]}>
            {/* Goose Body */}
            <OutlinedMesh
              geometry={SHARED_GEO.sphere}
              color="#8C7B6B"
              position={[0, 0.32, 0]}
              scale={[0.2, 0.18, 0.3]}
              outlineThickness={0.1}
            />
            {/* Black Neck & Head */}
            <OutlinedMesh
              geometry={SHARED_GEO.cylinder}
              color="#222226"
              position={[0, 0.56, 0.18]}
              rotation={[0.25, 0, 0]}
              scale={[0.055, 0.34, 0.055]}
              outlineThickness={0.2}
            />
            <OutlinedMesh
              geometry={SHARED_GEO.sphere}
              color="#222226"
              position={[0, 0.72, 0.24]}
              scale={[0.095, 0.085, 0.11]}
              outlineThickness={0.16}
            />
            {/* White Cheek Patch */}
            <mesh position={[0, 0.7, 0.24]} scale={[0.1, 0.04, 0.05]}>
              <sphereGeometry args={[1, 8, 8]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  // Slow neighborhood sedan
  return (
    <group position={[obs.x, 0, obs.z]}>
      <OutlinedMesh
        geometry={SHARED_GEO.box}
        color="#C96452"
        position={[0, 0.56, 0]}
        scale={[1.65, 0.62, 3.1]}
        outlineThickness={0.02}
      />
      <OutlinedMesh
        geometry={SHARED_GEO.box}
        color="#D8EAF5"
        position={[0, 1.05, -0.1]}
        scale={[1.42, 0.48, 1.65]}
        outlineThickness={0.025}
      />
      {/* Glowing Red Taillights */}
      {[-0.58, 0.58].map((x, i) => (
        <mesh key={i} position={[x, 0.6, 1.57]}>
          <boxGeometry args={[0.28, 0.16, 0.05]} />
          <meshBasicMaterial color="#FF4545" />
        </mesh>
      ))}
    </group>
  );
};

interface RoadCollectible {
  id: number;
  kind: 'star' | 'heart';
  x: number;
  z: number;
  collected: boolean;
}

export const DrivingHomeScene: React.FC = () => {
  const setScene = useGameStore((s) => s.setScene);
  const setDriveProgress = useGameStore((s) => s.setDriveProgress);
  const setDriveSlowdown = useGameStore((s) => s.setDriveSlowdown);
  const incrementDriveGiggles = useGameStore((s) => s.incrementDriveGiggles);
  const showToast = useGameStore((s) => s.showToast);

  const laneIndexRef = useRef(1); // 0=left, 1=center, 2=right
  const carXRef = useRef(0);
  const boostRef = useRef(false);
  const progressRef = useRef(0);
  const slowdownTimerRef = useRef(0);
  const wobbleTimerRef = useRef(0);
  const scrollOffsetRef = useRef(0);
  const spawnTimerRef = useRef(1.2);
  const starSpawnTimerRef = useRef(1.6);
  const nextIdRef = useRef(1);
  const arrivingRef = useRef(false);
  const arriveTimerRef = useRef(0);

  const carGroupRef = useRef<THREE.Group>(null);
  const roadSceneryRef = useRef<THREE.Group>(null);
  const initialObstacles: RoadObstacle[] = [
    { id: 1001, kind: 'cone', lane: 1, x: LANE_X[2], z: -18, hit: false, gooseDir: 1 },
    { id: 1002, kind: 'geese', lane: 0, x: LANE_X[1], z: -31, hit: false, gooseDir: 1 },
    { id: 1003, kind: 'puddle', lane: -1, x: LANE_X[0], z: -43, hit: false, gooseDir: 1 },
    { id: 1004, kind: 'sedan', lane: 1, x: LANE_X[2], z: -55, hit: false, gooseDir: 1 },
  ];
  const initialCollectibles: RoadCollectible[] = [
    { id: 2001, kind: 'star', x: LANE_X[0], z: -15, collected: false },
    { id: 2002, kind: 'heart', x: LANE_X[2], z: -27, collected: false },
    { id: 2003, kind: 'star', x: LANE_X[1], z: -39, collected: false },
  ];
  const obstaclesRef = useRef<RoadObstacle[]>(initialObstacles);
  const [obstaclesVis, setObstaclesVis] = useState<RoadObstacle[]>(initialObstacles);
  const collectiblesRef = useRef<RoadCollectible[]>(initialCollectibles);
  const [collectiblesVis, setCollectiblesVis] = useState<RoadCollectible[]>(initialCollectibles);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        laneIndexRef.current = Math.max(0, laneIndexRef.current - 1);
      } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        laneIndexRef.current = Math.min(2, laneIndexRef.current + 1);
      } else if (e.code === 'KeyW' || e.code === 'ArrowUp') {
        boostRef.current = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') {
        boostRef.current = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const sceneryRows = useMemo(() => {
    const rows: Array<{ z: number; houseColorL: string; houseColorR: string }> = [];
    const houseColors = ['#D9B99B', '#B8C9B5', '#D6C29C', '#B6C4D4', '#CFA79B'];
    for (let i = 0; i < 10; i++) {
      rows.push({
        z: -i * 10,
        houseColorL: houseColors[i % houseColors.length],
        houseColorR: houseColors[(i + 2) % houseColors.length],
      });
    }
    return rows;
  }, []);

  useFrame(({ camera }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);

    if (arrivingRef.current) {
      arriveTimerRef.current += delta;
      if (carGroupRef.current) {
        carGroupRef.current.position.x = THREE.MathUtils.lerp(carGroupRef.current.position.x, 4.5, delta * 1.8);
        carGroupRef.current.rotation.y = THREE.MathUtils.lerp(carGroupRef.current.rotation.y, -0.45, delta * 2);
      }
      if (arriveTimerRef.current > 1.7) {
        setScene('BIRTHDAY_PARTY');
      }
      return;
    }

    // Timers
    if (slowdownTimerRef.current > 0) {
      slowdownTimerRef.current -= delta;
      if (slowdownTimerRef.current <= 0) setDriveSlowdown(false);
    }
    if (wobbleTimerRef.current > 0) wobbleTimerRef.current -= delta;

    // Speed calculation (fail-safe: always moves forward toward home!)
    const baseSpeed = slowdownTimerRef.current > 0 ? 11.5 : boostRef.current ? 26.0 : 19.5;
    scrollOffsetRef.current = (scrollOffsetRef.current + baseSpeed * delta) % 10;

    progressRef.current = Math.min(100, progressRef.current + (baseSpeed / 4.8) * delta);
    setDriveProgress(progressRef.current);

    if (progressRef.current >= 100) {
      arrivingRef.current = true;
      showToast('Home sweet home! Pulling into the driveway...', 1800);
      return;
    }

    // Smooth lane switching
    const targetX = LANE_X[laneIndexRef.current];
    carXRef.current = THREE.MathUtils.lerp(carXRef.current, targetX, Math.min(1, delta * 11));

    if (carGroupRef.current) {
      carGroupRef.current.position.x = carXRef.current;
      const tilt = (carXRef.current - targetX) * 0.06;
      const wobble = wobbleTimerRef.current > 0 ? Math.sin(wobbleTimerRef.current * 28) * 0.14 : 0;
      carGroupRef.current.rotation.z = tilt + wobble;
      carGroupRef.current.rotation.y = (targetX - carXRef.current) * -0.05;
    }

    // Scroll neighborhood scenery smoothly
    if (roadSceneryRef.current) {
      roadSceneryRef.current.position.z = scrollOffsetRef.current;
    }

    // Chase camera showing full SUV and oncoming Maplewood road
    camera.position.lerp(new THREE.Vector3(carXRef.current * 0.38, 4.9, 9.2), Math.min(1, delta * 6));
    camera.lookAt(carXRef.current * 0.45, 1.0, -12);

    // Spawn obstacles ahead
    spawnTimerRef.current -= delta;
    if (spawnTimerRef.current <= 0 && progressRef.current < 93) {
      spawnTimerRef.current = 1.15 + Math.random() * 0.55;
      const kinds: ObstacleKind[] = ['cone', 'puddle', 'branch', 'geese', 'sedan'];
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      const laneIdx = Math.floor(Math.random() * 3);
      obstaclesRef.current.push({
        id: nextIdRef.current++,
        kind,
        lane: laneIdx - 1,
        x: LANE_X[laneIdx],
        z: -62,
        hit: false,
        gooseDir: Math.random() > 0.5 ? 1 : -1,
      });
    }

    // Move obstacles & check forgiving collisions (NO Game Over!)
    const nextObs: RoadObstacle[] = [];
    for (const o of obstaclesRef.current) {
      const obsSpeed = o.kind === 'sedan' ? baseSpeed * 0.62 : baseSpeed;
      o.z += obsSpeed * delta;
      if (o.kind === 'geese') {
        o.x += o.gooseDir * 1.9 * delta;
        if (Math.abs(o.x) > 3.5) o.gooseDir *= -1;
      }

      // Collision check against SUV at z = 0
      if (!o.hit && Math.abs(o.z) < 2.0 && Math.abs(o.x - carXRef.current) < 1.35) {
        o.hit = true;
        slowdownTimerRef.current = 1.5;
        wobbleTimerRef.current = 0.7;
        setDriveSlowdown(true);
        if (o.kind === 'puddle') {
          soundManager.playSplash();
          showToast('SPLASH! Puddle spray! (Slowed for 1.5s)', 1600);
        } else if (o.kind === 'geese') {
          soundManager.playHornHonk();
          showToast('HONK-HONK! Excuse us, Minnesota geese!', 1800);
        } else if (o.kind === 'cone') {
          soundManager.playHornHonk();
          showToast('BONK! Watch out for Maplewood road construction!', 1600);
        } else if (o.kind === 'branch') {
          soundManager.playHornHonk();
          showToast('BUMP! Fallen branch from the storm!', 1600);
        } else {
          soundManager.playHornHonk();
          showToast('HONK-HONK! Easy around the slow neighborhood traffic!', 1600);
        }
      }

      if (o.z < 10) nextObs.push(o);
    }
    obstaclesRef.current = nextObs;
    setObstaclesVis([...nextObs]);

    // Spawn & collect Gold Stars / Heart Bubbles for Owen & Luka giggles!
    starSpawnTimerRef.current -= delta;
    if (starSpawnTimerRef.current <= 0 && progressRef.current < 94) {
      starSpawnTimerRef.current = 1.45 + Math.random() * 0.65;
      const laneIdx = Math.floor(Math.random() * 3);
      collectiblesRef.current.push({
        id: 2000 + nextIdRef.current++,
        kind: Math.random() > 0.4 ? 'star' : 'heart',
        x: LANE_X[laneIdx],
        z: -60,
        collected: false,
      });
    }
    const nextCols: RoadCollectible[] = [];
    for (const c of collectiblesRef.current) {
      c.z += baseSpeed * delta;
      if (!c.collected && Math.abs(c.z) < 2.1 && Math.abs(c.x - carXRef.current) < 1.35) {
        c.collected = true;
        incrementDriveGiggles();
        soundManager.playStarCollect();
        if (Math.random() > 0.55) {
          showToast('Owen & Luka giggle in the backseat! ✨', 1400);
        }
      }
      if (!c.collected && c.z < 8) nextCols.push(c);
    }
    collectiblesRef.current = nextCols;
    setCollectiblesVis([...nextCols]);
  });

  return (
    <>
      {/* Twilight Maplewood / Saint Paul Sky */}
      <color attach="background" args={['#5E6494']} />
      <fog attach="fog" args={['#7A749E', 24, 68]} />

      <ambientLight intensity={0.62} color="#EED6FF" />
      <directionalLight position={[-8, 12, 6]} intensity={1.1} color="#FFB878" castShadow />
      <hemisphereLight args={['#9E8EC4', '#3F5243', 0.45]} />

      {/* Twilight Moon & Twinkling First Stars */}
      <mesh position={[14, 15, -52]}>
        <sphereGeometry args={[2.1, 18, 18]} />
        <meshBasicMaterial color="#FFF3B8" />
      </mesh>
      {[
        [-18, 16, -48],
        [-9, 19, -54],
        [3, 17, -50],
        [21, 13, -49],
        [-24, 12, -46],
      ].map(([sx, sy, sz], i) => (
        <mesh key={`star-${i}`} position={[sx, sy, sz]}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshBasicMaterial color="#FFF8D6" />
        </mesh>
      ))}

      {/* Ground & 3-Lane Neighborhood Road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -32]}>
        <planeGeometry args={[70, 110]} />
        <meshToonMaterial color="#4D784B" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -32]} receiveShadow>
        <planeGeometry args={[9.4, 110]} />
        <meshToonMaterial color="#454B57" />
      </mesh>

      {/* Scrolling Neighborhood Scenery: Lane Dashes, Street Lamps, Trees & Houses */}
      <group ref={roadSceneryRef}>
        {sceneryRows.map((row, idx) => (
          <group key={idx} position={[0, 0, row.z]}>
            {/* Dashed Lane Dividers */}
            {[-1.35, 1.35].map((x) => (
              <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.015, 0]}>
                <planeGeometry args={[0.16, 4.2]} />
                <meshBasicMaterial color="#F2D272" />
              </mesh>
            ))}

            {/* Warm Glowing Street Lamps */}
            {[-5.3, 5.3].map((x, side) => (
              <group key={side} position={[x, 0, 0]}>
                <mesh position={[0, 2.2, 0]}>
                  <cylinderGeometry args={[0.08, 0.1, 4.4, 8]} />
                  <meshToonMaterial color="#343842" />
                </mesh>
                <mesh position={[side === 0 ? 0.55 : -0.55, 4.25, 0]}>
                  <sphereGeometry args={[0.26, 12, 12]} />
                  <meshBasicMaterial color="#FFE58F" />
                </mesh>
              </group>
            ))}

            {/* Cozy Minnesota Sidewalk Trees */}
            {[-6.8, 6.8].map((tx, side) => (
              <group key={`tree-${side}`} position={[tx, 0, side === 0 ? 3.2 : -3.2]}>
                <OutlinedMesh
                  geometry={SHARED_GEO.cylinder}
                  color="#5E3E29"
                  position={[0, 0.8, 0]}
                  scale={[0.18, 1.6, 0.18]}
                  outlineThickness={0.1}
                />
                <OutlinedMesh
                  geometry={SHARED_GEO.sphere}
                  color={(idx + side) % 2 === 0 ? '#3E7A48' : '#B86E34'}
                  position={[0, 2.0, 0]}
                  scale={[0.92, 0.88, 0.92]}
                  outlineThickness={0.04}
                />
              </group>
            ))}

            {/* Cozy Minnesota Houses on Left & Right */}
            <group position={[-10.5, 0, -2]}>
              <OutlinedMesh
                geometry={SHARED_GEO.box}
                color={row.houseColorL}
                position={[0, 1.8, 0]}
                scale={[4.5, 3.6, 4.8]}
                outlineThickness={0.015}
              />
              <OutlinedMesh
                geometry={SHARED_GEO.cone}
                color="#5B443B"
                position={[0, 4.4, 0]}
                rotation={[0, Math.PI / 4, 0]}
                scale={[3.9, 1.8, 3.9]}
                outlineThickness={0.018}
              />
              {/* Warm lit window */}
              <mesh position={[2.28, 2.0, 0.6]}>
                <planeGeometry args={[1.0, 1.1]} />
                <meshBasicMaterial color="#FFE285" />
              </mesh>
            </group>

            <group position={[10.5, 0, 2]}>
              <OutlinedMesh
                geometry={SHARED_GEO.box}
                color={row.houseColorR}
                position={[0, 1.8, 0]}
                scale={[4.5, 3.6, 4.8]}
                outlineThickness={0.015}
              />
              <OutlinedMesh
                geometry={SHARED_GEO.cone}
                color="#54423C"
                position={[0, 4.4, 0]}
                rotation={[0, Math.PI / 4, 0]}
                scale={[3.9, 1.8, 3.9]}
                outlineThickness={0.018}
              />
              <mesh position={[-2.28, 2.0, -0.4]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[1.0, 1.1]} />
                <meshBasicMaterial color="#FFE285" />
              </mesh>
            </group>
          </group>
        ))}
      </group>

      {/* Road Obstacles */}
      {obstaclesVis.map((obs) => (
        <ObstacleMesh key={obs.id} obs={obs} />
      ))}

      {/* Floating Gold Stars & Heart Bubbles for Backseat Giggles */}
      {collectiblesVis.map((col) => (
        <group key={col.id} position={[col.x, 1.05, col.z]} rotation={[0, col.z * 0.2, 0]}>
          {col.kind === 'star' ? (
            <mesh scale={0.42}>
              <octahedronGeometry args={[1, 0]} />
              <meshStandardMaterial
                color="#FFE14D"
                emissive="#FFBE2E"
                emissiveIntensity={0.65}
                roughness={0.2}
              />
            </mesh>
          ) : (
            <mesh scale={0.38}>
              <sphereGeometry args={[1, 16, 16]} />
              <meshStandardMaterial
                color="#FF7BA9"
                emissive="#FF4F87"
                emissiveIntensity={0.45}
                transparent
                opacity={0.88}
              />
            </mesh>
          )}
        </group>
      ))}

      {/* Player's Family Crossover SUV (facing -Z down the road) */}
      <group ref={carGroupRef} position={[0, 0, 0]}>
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#2F5E78"
          position={[0, 0.7, 0]}
          scale={[1.9, 0.76, 3.9]}
          outlineThickness={0.018}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#3A718F"
          position={[0, 1.28, 0.2]}
          scale={[1.7, 0.56, 2.15]}
          outlineThickness={0.02}
        />
        {/* Silver Roof Rack Rails */}
        {[-0.68, 0.68].map((rx, i) => (
          <OutlinedMesh
            key={`srail-${i}`}
            geometry={SHARED_GEO.box}
            color="#DCE2E8"
            position={[rx, 1.6, 0.2]}
            scale={[0.08, 0.06, 1.85]}
            outlineThickness={0.08}
          />
        ))}
        {/* Side Mirrors */}
        {[-1.02, 1.02].map((mx, i) => (
          <OutlinedMesh
            key={`smirror-${i}`}
            geometry={SHARED_GEO.box}
            color="#295269"
            position={[mx, 1.14, -0.75]}
            scale={[0.22, 0.14, 0.16]}
            outlineThickness={0.12}
          />
        ))}
        {/* Rear Window */}
        <mesh position={[0, 1.28, 1.29]}>
          <planeGeometry args={[1.38, 0.42]} />
          <meshBasicMaterial color="#B5D9EE" />
        </mesh>
        {/* Minnesota License Plate */}
        <mesh position={[0, 0.62, 1.97]}>
          <planeGeometry args={[0.48, 0.22]} />
          <meshBasicMaterial color="#F2F6FA" />
        </mesh>
        {/* Glowing Taillights */}
        {[-0.68, 0.68].map((x, i) => (
          <mesh key={i} position={[x, 0.78, 1.97]}>
            <boxGeometry args={[0.32, 0.18, 0.06]} />
            <meshBasicMaterial color="#FF4545" />
          </mesh>
        ))}
        {/* Headlight Beams on Road */}
        {[-0.65, 0.65].map((x, i) => (
          <mesh key={i} position={[x, 0.04, -5.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.25, 7.2]} />
            <meshBasicMaterial color="#FFF4B0" transparent opacity={0.18} />
          </mesh>
        ))}
      </group>
    </>
  );
};
