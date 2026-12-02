import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Chia, ChiaAnimState } from '../entities/characters/Chia';
import { Long, LongAnimState } from '../entities/characters/Long';
import { Owen } from '../entities/characters/Owen';
import { OutlinedMesh, SHARED_GEO } from '../entities/characters/CharacterParts';
import { StormPuff } from '../entities/enemies/StormPuff';
import { BossVisualState, CloudMonsterBoss } from '../entities/enemies/CloudMonsterBoss';
import { useGameStore } from '../store/gameStore';
import { soundManager } from '../audio/soundManager';

interface StormPuffEntity {
  id: string;
  x: number;
  z: number;
  baseX: number;
  baseZ: number;
  hp: number;
  hitTimer: number;
  alive: boolean;
}

interface RainRing {
  id: number;
  x: number;
  z: number;
  radius: number;
  maxRadius: number;
}

interface SparkleBurst {
  id: number;
  x: number;
  y: number;
  z: number;
  age: number;
  color: string;
}

interface CoffeePickup {
  id: number;
  x: number;
  z: number;
}

const BOSS_CENTER = new THREE.Vector3(0, 0, -21);
const INITIAL_PUFFS: StormPuffEntity[] = [
  { id: 'p1', x: -3.5, z: 3.5, baseX: -3.5, baseZ: 3.5, hp: 2, hitTimer: 0, alive: true },
  { id: 'p2', x: 4.0, z: -1.5, baseX: 4.0, baseZ: -1.5, hp: 2, hitTimer: 0, alive: true },
  { id: 'p3', x: -4.2, z: -6.5, baseX: -4.2, baseZ: -6.5, hp: 2, hitTimer: 0, alive: true },
  { id: 'p4', x: 3.6, z: -8.2, baseX: 3.6, baseZ: -8.2, hp: 2, hitTimer: 0, alive: true },
];

const ParkTree: React.FC<{ position: [number, number, number]; scale?: number; color?: string }> = ({
  position,
  scale = 1,
  color = '#3A8B46',
}) => (
  <group position={position} scale={scale}>
    <OutlinedMesh
      geometry={SHARED_GEO.cylinder}
      color="#785134"
      position={[0, 0.95, 0]}
      scale={[0.24, 1.9, 0.24]}
      outlineThickness={0.08}
    />
    <OutlinedMesh
      geometry={SHARED_GEO.sphere}
      color={color}
      position={[0, 2.35, 0]}
      scale={[1.15, 1.05, 1.1]}
      outlineThickness={0.035}
    />
    <OutlinedMesh
      geometry={SHARED_GEO.sphere}
      color={color}
      position={[0.62, 1.9, 0.22]}
      scale={[0.68, 0.62, 0.66]}
      outlineThickness={0.05}
    />
    <OutlinedMesh
      geometry={SHARED_GEO.sphere}
      color={color}
      position={[-0.6, 1.95, -0.2]}
      scale={[0.65, 0.6, 0.65]}
      outlineThickness={0.05}
    />
  </group>
);

export const BeaverLakeScene: React.FC = () => {
  const setScene = useGameStore((s) => s.setScene);
  const setBossState = useGameStore((s) => s.setBossState);
  const setHasKeys = useGameStore((s) => s.setHasKeys);
  const setAct1Objective = useGameStore((s) => s.setAct1Objective);
  const setStormPuffsDefeated = useGameStore((s) => s.setStormPuffsDefeated);
  const damageChia = useGameStore((s) => s.damageChia);
  const healChia = useGameStore((s) => s.healChia);
  const showToast = useGameStore((s) => s.showToast);

  // Input tracking
  const keysRef = useRef<Record<string, boolean>>({});

  // Player state refs (high-frequency physics)
  const chiaPosRef = useRef(new THREE.Vector3(0, 0, 12.2));
  const chiaVelYRef = useRef(0);
  const chiaRotYRef = useRef(Math.PI);
  const attackTimerRef = useRef(0);
  const attackCooldownRef = useRef(0);
  const invulnTimerRef = useRef(0);
  const giggleTimerRef = useRef(0);

  // Companions
  const longPosRef = useRef(new THREE.Vector3(2.2, 0, 13.4));
  const longRotYRef = useRef(Math.PI);
  const longDropCooldownRef = useRef(5.0);
  const owenPosRef = useRef(new THREE.Vector3(-2.0, 0, 7.0));
  const owenRotYRef = useRef(Math.PI);
  const owenBellTimerRef = useRef(3.5);

  // Boss AI refs
  const bossActiveRef = useRef(false);
  const bossDefeatedRef = useRef(false);
  const bossHpRef = useRef(12);
  const bossPhaseRef = useRef<1 | 2 | 3>(1);
  const bossPosRef = useRef(new THREE.Vector3(BOSS_CENTER.x, 0, BOSS_CENTER.z));
  const bossStateRef = useRef<BossVisualState>('hover');
  const bossStateTimerRef = useRef(0);
  const bossHitFlashRef = useRef(0);
  const bossMinionsSpawnedRef = useRef(false);
  const keysDropPosRef = useRef<THREE.Vector3 | null>(null);
  const keysCollectedRef = useRef(false);
  const nextIdRef = useRef(100);

  // Intro swoop & trail gate progression
  const introStartRef = useRef<number>(performance.now());
  const lightningPlayedRef = useRef(false);
  const trailGateOpenRef = useRef(false);
  const [trailGateOpen, setTrailGateOpen] = useState(false);
  const [lightningFlash, setLightningFlash] = useState(false);

  // Visual React state synced smoothly
  const [chiaAnim, setChiaAnim] = useState<ChiaAnimState>('idle');
  const [longAnim, setLongAnim] = useState<LongAnimState>('idle');
  const [invulnVis, setInvulnVis] = useState(false);
  const [giggleVis, setGiggleVis] = useState(false);
  const [waveActive, setWaveActive] = useState(false);
  const [puffs, setPuffs] = useState<StormPuffEntity[]>(() => INITIAL_PUFFS.map((p) => ({ ...p })));
  const puffsRef = useRef<StormPuffEntity[]>(INITIAL_PUFFS.map((p) => ({ ...p })));

  const [bossVisState, setBossVisState] = useState<BossVisualState>('hover');
  const [bossVisPhase, setBossVisPhase] = useState<1 | 2 | 3>(1);
  const [bossHitVis, setBossHitVis] = useState(false);
  const [bossPosVis, setBossPosVis] = useState<[number, number, number]>([0, 0, 9.5]);
  const [rainRings, setRainRings] = useState<RainRing[]>([]);
  const rainRingsRef = useRef<RainRing[]>([]);
  const [sparkles, setSparkles] = useState<SparkleBurst[]>([]);
  const [pickups, setPickups] = useState<CoffeePickup[]>([]);
  const pickupsRef = useRef<CoffeePickup[]>([]);
  const [keysDropVis, setKeysDropVis] = useState<[number, number, number] | null>(null);

  const chiaGroupRef = useRef<THREE.Group>(null);
  const longGroupRef = useRef<THREE.Group>(null);
  const owenGroupRef = useRef<THREE.Group>(null);
  const waveRingRef = useRef<THREE.Mesh>(null);
  const keyBeaconRef = useRef<THREE.Group>(null);

  const spawnSparkles = (x: number, y: number, z: number, color = '#FFE36E') => {
    const id = nextIdRef.current++;
    setSparkles((prev) => [...prev.slice(-10), { id, x, y, z, age: 0, color }]);
  };

  // Trigger Super Mom Wave attack
  const triggerAttack = () => {
    if (attackCooldownRef.current > 0) return;
    attackTimerRef.current = 0.34;
    attackCooldownRef.current = 0.44;
    setWaveActive(true);
    soundManager.playMomWave();

    const cx = chiaPosRef.current.x;
    const cz = chiaPosRef.current.z;
    const attackRange = 3.6;
    let landedHit = false;

    // Damage nearby Storm Puffs
    const nextPuffs = puffsRef.current.map((p) => {
      if (!p.alive) return p;
      const dist = Math.hypot(p.x - cx, p.z - cz);
      if (dist <= attackRange) {
        landedHit = true;
        const newHp = p.hp - 1;
        if (newHp <= 0) {
          soundManager.playPoof();
          spawnSparkles(p.x, 0.9, p.z, '#7CE6FF');
          return { ...p, hp: 0, alive: false, hitTimer: 0 };
        }
        soundManager.playHit();
        spawnSparkles(p.x, 0.9, p.z, '#FFF1A8');
        return { ...p, hp: newHp, hitTimer: 0.2 };
      }
      return p;
    });

    if (landedHit) {
      puffsRef.current = nextPuffs;
      setPuffs([...nextPuffs]);
      const defeated = nextPuffs.filter((p) => !p.alive).length;
      setStormPuffsDefeated(defeated);
      if (!trailGateOpenRef.current && defeated >= 4) {
        trailGateOpenRef.current = true;
        setTrailGateOpen(true);
        soundManager.playGateUnlock();
        setAct1Objective('The trail gate is open! Head into the Lakeside Clearing to face the Cloud Monster!');
        showToast('Trail Gate unlocked! Onward to the Cloud Monster!', 2800);
      }
    }

    // Damage Cloud Monster Boss if active & vulnerable/dizzy (or close enough during phase window)
    if (bossActiveRef.current && !bossDefeatedRef.current) {
      const bDist = Math.hypot(bossPosRef.current.x - cx, bossPosRef.current.z - cz);
      const canHitBoss =
        bossStateRef.current === 'vulnerable' ||
        bossStateRef.current === 'dizzy' ||
        bossStateRef.current === 'hover';

      if (bDist <= 4.6 && canHitBoss) {
        landedHit = true;
        bossHpRef.current = Math.max(0, bossHpRef.current - 1);
        bossHitFlashRef.current = 0.22;
        setBossHitVis(true);
        soundManager.playHit();
        spawnSparkles(bossPosRef.current.x, 1.5, bossPosRef.current.z, '#FFE46B');

        // Phase transitions
        if (bossHpRef.current <= 0) {
          bossDefeatedRef.current = true;
          bossStateRef.current = 'defeated';
          setBossVisState('defeated');
          setBossState(false, 3, 0);
          soundManager.playPoof();
          spawnSparkles(bossPosRef.current.x, 1.8, bossPosRef.current.z, '#FFEC78');
          keysDropPosRef.current = new THREE.Vector3(bossPosRef.current.x, 0, bossPosRef.current.z + 1.6);
          setKeysDropVis([bossPosRef.current.x, 0, bossPosRef.current.z + 1.6]);
          setAct1Objective('Collect Chia’s glowing Car Keys!');
          showToast('Cloud Monster defeated! Grab your car keys!', 3500);
        } else {
          const newPhase: 1 | 2 | 3 =
            bossHpRef.current <= 4 ? 3 : bossHpRef.current <= 8 ? 2 : 1;
          if (newPhase !== bossPhaseRef.current) {
            bossPhaseRef.current = newPhase;
            setBossVisPhase(newPhase);
            bossStateTimerRef.current = 0;
            if (newPhase === 2) {
              bossStateRef.current = 'gust';
              setBossVisState('gust');
              showToast('Phase 2: Gust Push! Watch out for Storm Puffs!', 2800);
            } else if (newPhase === 3) {
              bossStateRef.current = 'whirlwind';
              setBossVisState('whirlwind');
              showToast('Phase 3: Dizzy Whirlwind! Wait for the stars!', 2800);
            }
          }
          setBossState(true, bossPhaseRef.current, bossHpRef.current);
        }
      }
    }

    if (landedHit) {
      giggleTimerRef.current = 0.65;
      setGiggleVis(true);
    }
  };

  // Keyboard & mouse listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      if (e.code === 'Space') {
        if (chiaPosRef.current.y <= 0.05) {
          chiaVelYRef.current = 6.9;
          soundManager.playJump();
        }
      }
      if (e.code === 'KeyJ' || e.code === 'Enter') {
        triggerAttack();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, #dev-scene-switcher')) return;
      if (e.button === 0) triggerAttack();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const hurtChiaForgiving = (msg: string) => {
    if (invulnTimerRef.current > 0 || keysCollectedRef.current) return;
    invulnTimerRef.current = 1.6;
    setInvulnVis(true);
    damageChia(1);
    soundManager.playChiaHurt();

    // Forgiving family mechanic: if health reaches 0, Long immediately cheers Chia up!
    if (useGameStore.getState().chiaHealth <= 0) {
      healChia(3);
      soundManager.playHeal();
      showToast("Long: 'You got this, Chia!' (+3 Hearts)", 2600);
    } else {
      showToast(msg, 1800);
    }
  };

  const trees = useMemo(
    () => [
      { pos: [-11, 0, 8] as [number, number, number], s: 1.2, c: '#3A8B46' },
      { pos: [-13, 0, 1] as [number, number, number], s: 1.35, c: '#489C4B' },
      { pos: [-12, 0, -7] as [number, number, number], s: 1.15, c: '#D68934' },
      { pos: [-13, 0, -16] as [number, number, number], s: 1.25, c: '#347A3E' },
      { pos: [-11, 0, -26] as [number, number, number], s: 1.3, c: '#3E8F47' },
      { pos: [11, 0, 7] as [number, number, number], s: 1.1, c: '#489C4B' },
      { pos: [13, 0, -1] as [number, number, number], s: 1.25, c: '#CC7E32' },
      { pos: [12, 0, -10] as [number, number, number], s: 1.3, c: '#3A8B46' },
      { pos: [12, 0, -21] as [number, number, number], s: 1.2, c: '#347A3E' },
      { pos: [10, 0, -29] as [number, number, number], s: 1.35, c: '#489C4B' },
      { pos: [0, 0, -31] as [number, number, number], s: 1.4, c: '#3A8B46' },
      { pos: [-5.5, 0, -30] as [number, number, number], s: 1.2, c: '#D68934' },
      { pos: [5.5, 0, -30] as [number, number, number], s: 1.15, c: '#3E8F47' },
    ],
    []
  );

  useFrame(({ clock, camera }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();

    // 1. Player Movement (WASD / Arrow keys)
    const keys = keysRef.current;
    let dx = 0;
    let dz = 0;
    if (keys['KeyW'] || keys['ArrowUp']) dz -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) dz += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) dx += 1;

    const moving = dx !== 0 || dz !== 0;
    const speed = 6.2;
    if (moving) {
      const len = Math.hypot(dx, dz);
      dx /= len;
      dz /= len;
      chiaPosRef.current.x += dx * speed * delta;
      chiaPosRef.current.z += dz * speed * delta;
      const targetRot = Math.atan2(dx, dz);
      // Smooth angular interpolation
      let diff = targetRot - chiaRotYRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      chiaRotYRef.current += diff * Math.min(1, delta * 14);
    }

    // Opening Beat (0 - 2.6s): Cloud Monster swoops from the dock with lightning crackle to the boss clearing
    const introElapsed = (performance.now() - introStartRef.current) / 1000;
    if (!bossActiveRef.current && !bossDefeatedRef.current) {
      if (introElapsed < 0.7) {
        bossPosRef.current.set(Math.sin(introElapsed * 8) * 1.4, 0, 9.5);
        if (!lightningPlayedRef.current && introElapsed > 0.2) {
          lightningPlayedRef.current = true;
          setLightningFlash(true);
          soundManager.playLightningCrack();
          showToast('ZAP! The Cloud Monster snatched Chia’s car keys!', 2600);
          setTimeout(() => setLightningFlash(false), 260);
        }
      } else if (introElapsed < 2.6) {
        const p = (introElapsed - 0.7) / 1.9;
        bossPosRef.current.set(
          Math.sin(p * Math.PI * 2) * 2.5,
          0,
          THREE.MathUtils.lerp(9.5, BOSS_CENTER.z, p)
        );
      } else {
        bossPosRef.current.set(BOSS_CENTER.x, 0, BOSS_CENTER.z);
      }
      setBossPosVis([bossPosRef.current.x, 0, bossPosRef.current.z]);
    }

    // Clamp inside Beaver Lake park bounds (and behind trail gate until unlocked)
    chiaPosRef.current.x = THREE.MathUtils.clamp(chiaPosRef.current.x, -11.5, 11.5);
    const minZ = trailGateOpenRef.current ? -28.0 : -10.8;
    chiaPosRef.current.z = THREE.MathUtils.clamp(chiaPosRef.current.z, minZ, 15.5);

    // Jump & gravity
    if (chiaPosRef.current.y > 0 || chiaVelYRef.current > 0) {
      chiaPosRef.current.y += chiaVelYRef.current * delta;
      chiaVelYRef.current -= 19.5 * delta;
      if (chiaPosRef.current.y <= 0) {
        chiaPosRef.current.y = 0;
        chiaVelYRef.current = 0;
      }
    }

    // Attack & invuln timers
    if (attackCooldownRef.current > 0) attackCooldownRef.current -= delta;
    if (attackTimerRef.current > 0) {
      attackTimerRef.current -= delta;
      if (waveRingRef.current) {
        const progress = 1 - Math.max(0, attackTimerRef.current) / 0.34;
        const s = 0.6 + progress * 3.1;
        waveRingRef.current.scale.set(s, s, 1);
      }
      if (attackTimerRef.current <= 0) setWaveActive(false);
    }
    if (invulnTimerRef.current > 0) {
      invulnTimerRef.current -= delta;
      if (invulnTimerRef.current <= 0) setInvulnVis(false);
    }
    if (giggleTimerRef.current > 0) {
      giggleTimerRef.current -= delta;
      if (giggleTimerRef.current <= 0) setGiggleVis(false);
    }
    if (bossHitFlashRef.current > 0) {
      bossHitFlashRef.current -= delta;
      if (bossHitFlashRef.current <= 0) setBossHitVis(false);
    }

    // Update Chia anim & transform
    const nextAnim: ChiaAnimState = keysCollectedRef.current
      ? 'cheer'
      : attackTimerRef.current > 0
      ? 'attack'
      : chiaPosRef.current.y > 0.08
      ? 'jump'
      : moving
      ? 'walk'
      : 'idle';
    setChiaAnim((prev) => (prev === nextAnim ? prev : nextAnim));

    if (chiaGroupRef.current) {
      chiaGroupRef.current.position.copy(chiaPosRef.current);
      chiaGroupRef.current.rotation.y = chiaRotYRef.current;
    }

    // Smooth third-person follow camera
    const camTarget = new THREE.Vector3(
      chiaPosRef.current.x * 0.72,
      6.4,
      chiaPosRef.current.z + 9.2
    );
    camera.position.lerp(camTarget, Math.min(1, delta * 5.2));
    camera.lookAt(chiaPosRef.current.x * 0.82, 1.15, chiaPosRef.current.z - 2.4);

    // 2. Companion AI — Long follows & drops Heart/Coffee if Chia HP < 4
    const toChiaX = chiaPosRef.current.x - longPosRef.current.x;
    const toChiaZ = chiaPosRef.current.z - longPosRef.current.z;
    const longDist = Math.hypot(toChiaX, toChiaZ);
    if (longDist > 2.8) {
      const step = Math.min(longDist - 2.5, 4.9 * delta);
      longPosRef.current.x += (toChiaX / longDist) * step;
      longPosRef.current.z += (toChiaZ / longDist) * step;
      longRotYRef.current = Math.atan2(toChiaX, toChiaZ);
      setLongAnim((prev) => (prev === 'walk' ? prev : 'walk'));
    } else {
      setLongAnim((prev) =>
        keysCollectedRef.current ? 'cheer' : prev === 'idle' ? prev : 'idle'
      );
    }
    if (longGroupRef.current) {
      longGroupRef.current.position.copy(longPosRef.current);
      longGroupRef.current.rotation.y = longRotYRef.current;
    }

    longDropCooldownRef.current -= delta;
    if (
      longDropCooldownRef.current <= 0 &&
      useGameStore.getState().chiaHealth < 4 &&
      pickupsRef.current.length < 2
    ) {
      longDropCooldownRef.current = 7.0;
      const newPickup: CoffeePickup = {
        id: nextIdRef.current++,
        x: longPosRef.current.x + (Math.random() - 0.5) * 1.4,
        z: longPosRef.current.z - 1.0,
      };
      pickupsRef.current = [...pickupsRef.current, newPickup];
      setPickups([...pickupsRef.current]);
      showToast("Long tossed an iced coffee boost! Grab it for +1 Heart!", 2400);
    }

    // Check coffee/heart pickup collection
    if (pickupsRef.current.length > 0) {
      const remaining: CoffeePickup[] = [];
      let collected = false;
      for (const pk of pickupsRef.current) {
        if (Math.hypot(pk.x - chiaPosRef.current.x, pk.z - chiaPosRef.current.z) < 1.35) {
          collected = true;
          healChia(1);
          soundManager.playHeal();
          spawnSparkles(pk.x, 0.8, pk.z, '#FF7D85');
        } else {
          remaining.push(pk);
        }
      }
      if (collected) {
        pickupsRef.current = remaining;
        setPickups(remaining);
      }
    }

    // 3. Companion AI — Owen rides balance bike along trail ahead of Chia
    const owenTargetZ = bossActiveRef.current
      ? -12.5
      : Math.max(-13.5, chiaPosRef.current.z - 4.8);
    const owenTargetX = Math.sin(t * 1.1) * 2.2;
    const odx = owenTargetX - owenPosRef.current.x;
    const odz = owenTargetZ - owenPosRef.current.z;
    const odist = Math.hypot(odx, odz);
    if (odist > 0.35) {
      const ostep = Math.min(odist, 3.8 * delta);
      owenPosRef.current.x += (odx / odist) * ostep;
      owenPosRef.current.z += (odz / odist) * ostep;
      owenRotYRef.current = Math.atan2(odx, odz);
    }
    if (owenGroupRef.current) {
      owenGroupRef.current.position.copy(owenPosRef.current);
      owenGroupRef.current.rotation.y = owenRotYRef.current;
    }
    owenBellTimerRef.current -= delta;
    if (owenBellTimerRef.current <= 0 && !bossActiveRef.current) {
      owenBellTimerRef.current = 8.5;
      soundManager.playBikeBell();
    }

    // 4. Storm Puffs gentle patrol + contact check
    let puffsChanged = false;
    for (const p of puffsRef.current) {
      if (!p.alive) continue;
      p.x = p.baseX + Math.sin(t * 1.4 + p.baseZ) * 1.6;
      p.z = p.baseZ + Math.cos(t * 1.1 + p.baseX) * 1.1;
      if (p.hitTimer > 0) {
        p.hitTimer -= delta;
        puffsChanged = true;
      }
      const dist = Math.hypot(p.x - chiaPosRef.current.x, p.z - chiaPosRef.current.z);
      if (dist < 1.05 && chiaPosRef.current.y < 0.7) {
        hurtChiaForgiving('Puffed by a Storm Puff! Strike back with Super Mom Wave!');
      }
    }
    if (puffsChanged || Math.floor(t * 20) % 2 === 0) {
      setPuffs(puffsRef.current.map((p) => ({ ...p })));
    }

    // 5. Cloud Monster Boss Activation & 3-Phase State Machine
    if (!bossActiveRef.current && !bossDefeatedRef.current && chiaPosRef.current.z < -12.0) {
      bossActiveRef.current = true;
      bossStateRef.current = 'raindrop';
      bossStateTimerRef.current = 0;
      setBossVisState('raindrop');
      setBossState(true, 1, bossHpRef.current);
      setAct1Objective('Defeat the Cloud Monster! Jump over rings & strike when it lowers!');
      showToast('The Cloud Monster appeared! Phase 1: Raindrop Rings!', 2800);
    }

    if (bossActiveRef.current && !bossDefeatedRef.current) {
      bossStateTimerRef.current += delta;
      const phase = bossPhaseRef.current;

      if (phase === 1) {
        // Phase 1: Raindrop Rings (3.5s) -> Vulnerable low (3.6s)
        if (bossStateRef.current === 'raindrop') {
          bossPosRef.current.x = Math.sin(t * 1.1) * 3.2;
          bossPosRef.current.z = BOSS_CENTER.z + Math.cos(t * 0.9) * 1.5;
          if (Math.floor(bossStateTimerRef.current * 10) === 8 || Math.floor(bossStateTimerRef.current * 10) === 22) {
            if (rainRingsRef.current.length < 2) {
              rainRingsRef.current.push({
                id: nextIdRef.current++,
                x: bossPosRef.current.x,
                z: bossPosRef.current.z,
                radius: 0.7,
                maxRadius: 8.5,
              });
            }
          }
          if (bossStateTimerRef.current > 3.6) {
            bossStateRef.current = 'vulnerable';
            bossStateTimerRef.current = 0;
            setBossVisState('vulnerable');
          }
        } else if (bossStateRef.current === 'vulnerable') {
          if (bossStateTimerRef.current > 3.6) {
            bossStateRef.current = 'raindrop';
            bossStateTimerRef.current = 0;
            setBossVisState('raindrop');
          }
        }
      } else if (phase === 2) {
        // Phase 2: Gust Push + summons 2 Storm Puffs -> Vulnerable low
        if (!bossMinionsSpawnedRef.current) {
          bossMinionsSpawnedRef.current = true;
          const m1: StormPuffEntity = {
            id: `boss-m1-${nextIdRef.current++}`,
            x: -3.5,
            z: BOSS_CENTER.z + 3.5,
            baseX: -3.5,
            baseZ: BOSS_CENTER.z + 3.5,
            hp: 2,
            hitTimer: 0,
            alive: true,
          };
          const m2: StormPuffEntity = {
            id: `boss-m2-${nextIdRef.current++}`,
            x: 3.5,
            z: BOSS_CENTER.z + 3.5,
            baseX: 3.5,
            baseZ: BOSS_CENTER.z + 3.5,
            hp: 2,
            hitTimer: 0,
            alive: true,
          };
          puffsRef.current = [...puffsRef.current, m1, m2];
          setPuffs([...puffsRef.current]);
        }

        if (bossStateRef.current === 'gust') {
          // Gently push Chia backward (+Z) along the clearing
          if (chiaPosRef.current.z < -12.5) {
            chiaPosRef.current.z += 2.3 * delta;
          }
          bossPosRef.current.x = Math.sin(t * 1.6) * 2.5;
          if (bossStateTimerRef.current > 3.2) {
            bossStateRef.current = 'vulnerable';
            bossStateTimerRef.current = 0;
            setBossVisState('vulnerable');
          }
        } else {
          if (bossStateTimerRef.current > 3.8) {
            bossStateRef.current = 'gust';
            bossStateTimerRef.current = 0;
            setBossVisState('gust');
          }
        }
      } else {
        // Phase 3: Dizzy Whirlwind (3.2s spin) -> Dizzy for 4.0s!
        if (bossStateRef.current === 'whirlwind') {
          bossPosRef.current.x = Math.cos(t * 2.8) * 3.8;
          bossPosRef.current.z = BOSS_CENTER.z + Math.sin(t * 2.8) * 3.2;
          const dist = Math.hypot(
            bossPosRef.current.x - chiaPosRef.current.x,
            bossPosRef.current.z - chiaPosRef.current.z
          );
          if (dist < 1.6 && chiaPosRef.current.y < 0.7) {
            hurtChiaForgiving('Whoa, dizzy tornado! Jump clear and wait for it to get dizzy!');
          }
          if (bossStateTimerRef.current > 3.2) {
            bossStateRef.current = 'dizzy';
            bossStateTimerRef.current = 0;
            setBossVisState('dizzy');
            showToast('Cloud Monster is DIZZY! Land your Super Mom Wave!', 2600);
          }
        } else {
          if (bossStateTimerRef.current > 4.0) {
            bossStateRef.current = 'whirlwind';
            bossStateTimerRef.current = 0;
            setBossVisState('whirlwind');
          }
        }
      }

      setBossPosVis([bossPosRef.current.x, 0, bossPosRef.current.z]);
    }

    // Update expanding Raindrop Rings
    if (rainRingsRef.current.length > 0) {
      const nextRings: RainRing[] = [];
      for (const r of rainRingsRef.current) {
        r.radius += 4.3 * delta;
        const dist = Math.hypot(chiaPosRef.current.x - r.x, chiaPosRef.current.z - r.z);
        if (Math.abs(dist - r.radius) < 0.45 && chiaPosRef.current.y < 0.45) {
          hurtChiaForgiving('Splash! Press SPACE to jump over the glowing puddle rings!');
        }
        if (r.radius < r.maxRadius) nextRings.push(r);
      }
      rainRingsRef.current = nextRings;
      setRainRings([...nextRings]);
    }

    // 6. Glowing Car Keys Pickup -> Transition to CAR_CUTSCENE
    if (keysDropPosRef.current && !keysCollectedRef.current) {
      if (keyBeaconRef.current) {
        keyBeaconRef.current.rotation.y += delta * 2.4;
      }
      const dist = Math.hypot(
        keysDropPosRef.current.x - chiaPosRef.current.x,
        keysDropPosRef.current.z - chiaPosRef.current.z
      );
      if (dist < 1.6) {
        keysCollectedRef.current = true;
        setHasKeys(true);
        setKeysDropVis(null);
        soundManager.playKeysCollected();
        setAct1Objective('Keys recovered! Heading back to the family car!');
        showToast('Chia got her car keys back! Heading to the parking lot...', 2400);
        setTimeout(() => {
          if (useGameStore.getState().currentScene === 'BEAVER_LAKE') {
            setScene('CAR_CUTSCENE');
          }
        }, 2200);
      }
    }

    // Age sparkles
    setSparkles((prev) =>
      prev.length === 0
        ? prev
        : prev
            .map((s) => ({ ...s, age: s.age + delta }))
            .filter((s) => s.age < 0.55)
    );
  });

  return (
    <>
      <color attach="background" args={['#9FD9F8']} />
      <fog attach="fog" args={['#C6E9FA', 22, 58]} />

      <ambientLight intensity={0.82} color="#FFF9EB" />
      <directionalLight
        position={[12, 18, 10]}
        intensity={1.4}
        color="#FFF0CC"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <hemisphereLight args={['#BBE8FF', '#68A656', 0.5]} />

      {/* Main Grassy Park Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} receiveShadow>
        <planeGeometry args={[52, 64]} />
        <meshToonMaterial color="#6AB057" />
      </mesh>

      {/* Stylized Beaver Lake Water (south side behind wooden dock) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 20]} receiveShadow>
        <planeGeometry args={[56, 16]} />
        <meshToonMaterial color="#46A6D6" />
      </mesh>
      {/* Subtle shimmering water highlight bands */}
      {[-8, 0, 8].map((x, idx) => (
        <mesh key={`shimmer-${idx}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.04, 17.5 + (idx % 2) * 1.6]}>
          <planeGeometry args={[4.5, 0.22]} />
          <meshBasicMaterial color="#9AE1FF" transparent opacity={0.45} />
        </mesh>
      ))}
      {/* Shore Fishing Blocks (classic Beaver Lake shoreline blocks) */}
      {[-5.2, -3.6, 3.6, 5.2].map((x, i) => (
        <OutlinedMesh
          key={`block-${i}`}
          geometry={SHARED_GEO.box}
          color="#B7B3A8"
          position={[x, 0.22, 12.6]}
          scale={[1.1, 0.44, 0.8]}
          outlineThickness={0.04}
        />
      ))}
      {/* Lily Pads on Beaver Lake */}
      {[
        [-4.5, 16.5],
        [-3.2, 17.8],
        [4.2, 16.2],
        [5.5, 17.5],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.01, z]} rotation={[-Math.PI / 2, 0, i]}>
          <circleGeometry args={[0.55, 16]} />
          <meshToonMaterial color="#4BA348" />
        </mesh>
      ))}

      {/* Wooden Fishing Dock (Starting Landmark with plank detail) */}
      <group position={[0, 0, 13.8]}>
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#9A6B44"
          position={[0, 0.08, 0]}
          scale={[4.2, 0.16, 5.4]}
          outlineThickness={0.015}
        />
        {[-2.0, -1.2, -0.4, 0.4, 1.2, 2.0].map((pz, i) => (
          <mesh key={i} position={[0, 0.165, pz]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[4.1, 0.05]} />
            <meshBasicMaterial color="#754D31" />
          </mesh>
        ))}
        {[-1.95, 1.95].map((x) =>
          [-2.2, 0, 2.2].map((z) => (
            <OutlinedMesh
              key={`${x}-${z}`}
              geometry={SHARED_GEO.cylinder}
              color="#764C2C"
              position={[x, 0.42, z]}
              scale={[0.1, 0.85, 0.1]}
              outlineThickness={0.14}
            />
          ))
        )}
      </group>

      {/* Wooden Park Trailhead Sign beside the Dock */}
      <group position={[3.0, 0, 10.6]} rotation={[0, -0.3, 0]}>
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color="#6D472B"
          position={[-0.45, 0.65, 0]}
          scale={[0.07, 1.3, 0.07]}
          outlineThickness={0.16}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color="#6D472B"
          position={[0.45, 0.65, 0]}
          scale={[0.07, 1.3, 0.07]}
          outlineThickness={0.16}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#2D6A4F"
          position={[0, 1.12, 0]}
          scale={[1.3, 0.56, 0.1]}
          outlineThickness={0.05}
        />
        <mesh position={[0, 1.12, 0.06]}>
          <planeGeometry args={[1.05, 0.36]} />
          <meshBasicMaterial color="#F7EED7" />
        </mesh>
      </group>

      {/* Cheerful Trailside Wildflowers */}
      {[
        [-3.0, 8.2, '#FFE066'],
        [3.1, 5.4, '#FF8FB1'],
        [-3.2, -3.5, '#FFE066'],
        [3.0, -7.2, '#9AD4FF'],
        [-3.4, -14.8, '#FF8FB1'],
        [3.5, -16.0, '#FFE066'],
      ].map(([fx, fz, fc], idx) => (
        <group key={`flower-${idx}`} position={[fx as number, 0.12, fz as number]}>
          <mesh>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshToonMaterial color={fc as string} />
          </mesh>
          <mesh position={[0.2, -0.02, 0.16]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshToonMaterial color="#FFFFFF" />
          </mesh>
        </group>
      ))}

      {/* Paved Lakeside Walking Trail */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -3.5]} receiveShadow>
        <planeGeometry args={[4.4, 30]} />
        <meshToonMaterial color="#D8CFB8" />
      </mesh>

      {/* Rustic Beaver Lake Trail Gate (opens when trail Storm Puffs are cleared!) */}
      <group position={[0, 0, -11.6]}>
        {[-2.35, 2.35].map((x, i) => (
          <OutlinedMesh
            key={i}
            geometry={SHARED_GEO.cylinder}
            color="#754D31"
            position={[x, 1.3, 0]}
            scale={[0.16, 2.6, 0.16]}
            outlineThickness={0.12}
          />
        ))}
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#8C5D3C"
          position={[0, 2.55, 0]}
          scale={[5.2, 0.28, 0.28]}
          outlineThickness={0.04}
        />
        {/* Swinging Gate Bars (closed until Storm Puffs are cleared) */}
        {!trailGateOpen && (
          <OutlinedMesh
            geometry={SHARED_GEO.box}
            color="#D99B38"
            position={[0, 0.95, 0]}
            scale={[4.4, 0.22, 0.16]}
            outlineThickness={0.05}
          />
        )}
      </group>

      {/* Brief Golden Lightning Flash during Opening Key-Snatch Beat */}
      {lightningFlash && (
        <mesh position={[0, 3.2, 9.5]} rotation={[0, 0, 0.15]}>
          <coneGeometry args={[0.35, 4.2, 6]} />
          <meshBasicMaterial color="#FFF380" />
        </mesh>
      )}

      {/* Boss Clearing Circular Meadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[BOSS_CENTER.x, 0.02, BOSS_CENTER.z]} receiveShadow>
        <circleGeometry args={[7.8, 36]} />
        <meshToonMaterial color="#83C46C" />
      </mesh>

      {/* LANDMARK: Cozy Picnic Shelter (West side of trail) */}
      <group position={[-8.2, 0, 1.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[5.5, 5.5]} />
          <meshToonMaterial color="#C8C1B2" />
        </mesh>
        {[
          [-2.1, -2.1],
          [2.1, -2.1],
          [-2.1, 2.1],
          [2.1, 2.1],
        ].map(([x, z], idx) => (
          <OutlinedMesh
            key={idx}
            geometry={SHARED_GEO.cylinder}
            color="#7B5233"
            position={[x, 1.35, z]}
            scale={[0.13, 2.7, 0.13]}
            outlineThickness={0.12}
          />
        ))}
        <OutlinedMesh
          geometry={SHARED_GEO.cone}
          color="#9E4B3B"
          position={[0, 3.2, 0]}
          rotation={[0, Math.PI / 4, 0]}
          scale={[3.8, 1.35, 3.8]}
          outlineThickness={0.018}
        />
        {/* Picnic Table */}
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#A67449"
          position={[0, 0.72, 0]}
          scale={[1.8, 0.12, 1.0]}
          outlineThickness={0.03}
        />
      </group>

      {/* LANDMARK: Colorful Park Playground + Swing Set (East side of trail) */}
      <group position={[8.2, 0, -4.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[6.4, 6.2]} />
          <meshToonMaterial color="#E5CA8E" />
        </mesh>
        {/* Play Tower */}
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#3A86C8"
          position={[0, 1.1, 0]}
          scale={[1.4, 2.2, 1.4]}
          outlineThickness={0.025}
        />
        <OutlinedMesh
          geometry={SHARED_GEO.cone}
          color="#E05246"
          position={[0, 2.65, 0]}
          rotation={[0, Math.PI / 4, 0]}
          scale={[1.35, 1.0, 1.35]}
          outlineThickness={0.035}
        />
        {/* Yellow Slide */}
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#F2C335"
          position={[-1.4, 0.75, 0]}
          rotation={[0, 0, 0.58]}
          scale={[2.2, 0.12, 0.7]}
          outlineThickness={0.035}
        />
        {/* Mini Swing Set Frame */}
        <group position={[0.2, 0, 2.1]}>
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color="#2E8B57"
            position={[-1.0, 1.0, 0]}
            scale={[0.07, 2.0, 0.07]}
            outlineThickness={0.18}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color="#2E8B57"
            position={[1.0, 1.0, 0]}
            scale={[0.07, 2.0, 0.07]}
            outlineThickness={0.18}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color="#2E8B57"
            position={[0, 2.0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            scale={[0.07, 2.1, 0.07]}
            outlineThickness={0.18}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.box}
            color="#E05246"
            position={[-0.35, 0.65, 0]}
            scale={[0.42, 0.06, 0.24]}
            outlineThickness={0.08}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.box}
            color="#E05246"
            position={[0.35, 0.65, 0]}
            scale={[0.42, 0.06, 0.24]}
            outlineThickness={0.08}
          />
        </group>
      </group>

      {/* LANDMARK: Wetland Cattails (West side near boss clearing) */}
      <group position={[-8.5, 0, -11.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <circleGeometry args={[3.2, 22]} />
          <meshToonMaterial color="#4D96B8" />
        </mesh>
        {[-1.5, -0.4, 0.8, 1.6].map((ox, i) => (
          <group key={i} position={[ox, 0, (i % 2) * 1.2 - 0.6]}>
            <mesh position={[0, 0.6, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 1.2, 8]} />
              <meshToonMaterial color="#4D8A3E" />
            </mesh>
            <mesh position={[0, 1.1, 0]}>
              <capsuleGeometry args={[0.07, 0.22, 6, 10]} />
              <meshToonMaterial color="#6A4024" />
            </mesh>
          </group>
        ))}
      </group>

      {/* LANDMARK: Parking Lot & Family SUV parked on East-North edge */}
      <group position={[9.2, 0, 9.0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[6.2, 7.2]} />
          <meshToonMaterial color="#676D78" />
        </mesh>
        {/* Parked Family Crossover SUV */}
        <group position={[0, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.box}
            color="#36627A"
            position={[0, 0.68, 0]}
            scale={[1.85, 0.75, 3.8]}
            outlineThickness={0.02}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.box}
            color="#D9EEF8"
            position={[0, 1.24, -0.15]}
            scale={[1.6, 0.56, 2.0]}
            outlineThickness={0.022}
          />
        </group>
      </group>

      {/* Park Trees */}
      {trees.map((tr, i) => (
        <ParkTree key={i} position={tr.pos} scale={tr.s} color={tr.c} />
      ))}

      {/* Playable Chia carrying Luka */}
      <group ref={chiaGroupRef} position={[0, 0, 12.2]}>
        <Chia
          carryingLuka
          animState={chiaAnim}
          lukaGiggle={giggleVis}
          invulnerable={invulnVis}
        />
        {/* Super Mom Wave Double-Ring Golden & Emerald Aura */}
        {waveActive && (
          <group position={[0, 0.75, 0]}>
            <mesh ref={waveRingRef} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.72, 1.0, 32]} />
              <meshBasicMaterial color="#FFE56B" transparent opacity={0.88} side={THREE.DoubleSide} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[2.2, 2.2, 1]}>
              <ringGeometry args={[0.85, 0.96, 32]} />
              <meshBasicMaterial color="#52D681" transparent opacity={0.55} side={THREE.DoubleSide} />
            </mesh>
          </group>
        )}
      </group>

      {/* Phase 2 Visible Wind-Gust Streaks blowing south from Cloud Monster */}
      {bossVisState === 'gust' && (
        <group position={[bossPosVis[0], 1.1, bossPosVis[2] + 3.2]}>
          {[-1.8, -0.6, 0.6, 1.8].map((wx, i) => (
            <mesh key={i} position={[wx, (i % 2) * 0.45, i * 0.5]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.04, 0.08, 3.8, 8]} />
              <meshBasicMaterial color="#CFEFFF" transparent opacity={0.62} />
            </mesh>
          ))}
        </group>
      )}

      {/* Companions: Long & Owen (on Balance Bike) */}
      <group ref={longGroupRef} position={[2.2, 0, 13.4]}>
        <Long animState={longAnim} />
      </group>
      <group ref={owenGroupRef} position={[-2.0, 0, 7.0]}>
        <Owen onBalanceBike animState="bike" />
      </group>

      {/* Long's Floating Coffee / Heart Boost Pickups */}
      {pickups.map((pk) => (
        <group key={pk.id} position={[pk.x, 0.75, pk.z]}>
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color="#FFF7E6"
            scale={[0.2, 0.36, 0.2]}
            outlineThickness={0.12}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color="#217A36"
            position={[0, 0.02, 0]}
            scale={[0.215, 0.14, 0.215]}
            noOutline
          />
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color="#E04C4C"
            position={[0, 0.36, 0]}
            scale={[0.14, 0.14, 0.14]}
            outlineThickness={0.14}
          />
        </group>
      ))}

      {/* Storm Puffs */}
      {puffs
        .filter((p) => p.alive)
        .map((p) => (
          <StormPuff
            key={p.id}
            position={[p.x, 0, p.z]}
            hp={p.hp}
            hitFlash={p.hitTimer > 0}
          />
        ))}

      {/* 3-Phase Cloud Monster Boss */}
      <CloudMonsterBoss
        position={bossPosVis}
        visualState={bossVisState}
        phase={bossVisPhase}
        hitFlash={bossHitVis}
        holdingKeys={!bossDefeatedRef.current}
      />

      {/* Telegraphed Glowing Raindrop Rings (Boss Phase 1) */}
      {rainRings.map((r) => (
        <mesh key={r.id} position={[r.x, 0.05, r.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.max(0.1, r.radius - 0.36), r.radius, 36]} />
          <meshBasicMaterial color="#42D9FF" transparent opacity={0.82} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Dropped Glowing Golden Car Keys */}
      {keysDropVis && (
        <group position={keysDropVis}>
          <mesh position={[0, 2.5, 0]}>
            <cylinderGeometry args={[0.45, 0.7, 5.0, 16, 1, true]} />
            <meshBasicMaterial color="#FFE66D" transparent opacity={0.28} side={THREE.DoubleSide} />
          </mesh>
          <group ref={keyBeaconRef} position={[0, 0.95, 0]} scale={1.8}>
            <OutlinedMesh
              geometry={SHARED_GEO.box}
              color="#2A2F38"
              position={[0, -0.04, 0]}
              scale={[0.16, 0.24, 0.06]}
              outlineThickness={0.14}
            />
            <OutlinedMesh
              geometry={SHARED_GEO.torus}
              color="#FFD24C"
              position={[0, 0.12, 0]}
              scale={[0.09, 0.09, 0.09]}
              outlineThickness={0.16}
            />
            <OutlinedMesh
              geometry={SHARED_GEO.box}
              color="#FFD24C"
              position={[0.13, -0.06, 0]}
              rotation={[0, 0, -0.45]}
              scale={[0.055, 0.28, 0.03]}
              outlineThickness={0.18}
            />
          </group>
        </group>
      )}

      {/* Sparkle Pop VFX */}
      {sparkles.map((sp) => (
        <group key={sp.id} position={[sp.x, sp.y + sp.age * 1.5, sp.z]}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const ang = (i / 6) * Math.PI * 2;
            const dist = sp.age * 2.2;
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * dist, Math.sin(ang * 2) * 0.3, Math.sin(ang) * dist]}
                scale={Math.max(0.01, 0.18 * (1 - sp.age / 0.55))}
              >
                <octahedronGeometry args={[1, 0]} />
                <meshBasicMaterial color={sp.color} />
              </mesh>
            );
          })}
        </group>
      ))}
    </>
  );
};
