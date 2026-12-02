import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../../shaders/toonOutline';
import { BrownBackpackCarrier, OutlinedMesh, SHARED_GEO, StorybookFace } from './CharacterParts';
import { Luka } from './Luka';

export type ChiaAnimState = 'idle' | 'walk' | 'jump' | 'attack' | 'cheer' | 'blow';

export interface ChiaProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  animState?: ChiaAnimState;
  /** Shows the brown backpack/carrier set down beside her (Lineup Test reference) */
  showBackpackBeside?: boolean;
  /** Carries Luka snugly in her front baby carrier (Act I Beaver Lake) */
  carryingLuka?: boolean;
  /** Visual giggle pulse when landing a combo */
  lukaGiggle?: boolean;
  /** Flash when invulnerable after taking a hit */
  invulnerable?: boolean;
}

/**
 * Chia (Mom — Player Character)
 * Exact target height: 1.60 m (y = 0.00 sole to y = 1.60 crown of hair)
 * Proportions: ~3.35 heads tall (CFA v3 r2)
 * Details: Long dark wavy hair, forest-green crewneck sweater, medium-blue jeans with rolled cuffs,
 *          white sneakers, and wedding ring on her LEFT ring finger (+X hand when facing +Z).
 */
export const Chia: React.FC<ChiaProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  animState = 'idle',
  showBackpackBeside = false,
  carryingLuka = false,
  lukaGiggle = false,
  invulnerable = false,
}) => {
  const bodyRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const lukaBounceRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!bodyRef.current) return;

    // Gentle blinking opacity/scale cue during invulnerability
    if (invulnerable) {
      bodyRef.current.visible = Math.floor(t * 14) % 2 === 0;
    } else {
      bodyRef.current.visible = true;
    }

    const walkSwing = animState === 'walk' ? Math.sin(t * 10) : 0;
    const bounce =
      animState === 'walk'
        ? Math.abs(Math.sin(t * 10)) * 0.035
        : animState === 'cheer'
        ? Math.abs(Math.sin(t * 7)) * 0.06
        : Math.sin(t * 2.2) * 0.008;

    bodyRef.current.position.y = bounce;

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = walkSwing * 0.55;
      rightLegRef.current.rotation.x = -walkSwing * 0.55;
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (animState === 'attack') {
        leftArmRef.current.rotation.x = -1.25;
        rightArmRef.current.rotation.x = -1.25;
        leftArmRef.current.rotation.z = 0.45;
        rightArmRef.current.rotation.z = -0.45;
      } else if (animState === 'cheer') {
        leftArmRef.current.rotation.x = -2.3 + Math.sin(t * 9) * 0.25;
        rightArmRef.current.rotation.x = -2.3 - Math.sin(t * 9) * 0.25;
        leftArmRef.current.rotation.z = 0.25;
        rightArmRef.current.rotation.z = -0.25;
      } else if (carryingLuka) {
        // Gentle supporting cradle arms around carrier
        leftArmRef.current.rotation.x = -0.52 + walkSwing * 0.14;
        rightArmRef.current.rotation.x = -0.52 - walkSwing * 0.14;
        leftArmRef.current.rotation.z = -0.18;
        rightArmRef.current.rotation.z = 0.18;
      } else {
        leftArmRef.current.rotation.x = -walkSwing * 0.48;
        rightArmRef.current.rotation.x = walkSwing * 0.48;
        leftArmRef.current.rotation.z = 0.08;
        rightArmRef.current.rotation.z = -0.08;
      }
    }

    if (headRef.current) {
      headRef.current.rotation.z = animState === 'cheer' ? Math.sin(t * 5) * 0.08 : Math.sin(t * 1.8) * 0.02;
      headRef.current.rotation.x = animState === 'blow' ? 0.14 : 0;
    }

    if (lukaBounceRef.current) {
      lukaBounceRef.current.position.y =
        0.54 + Math.abs(Math.sin(t * (animState === 'walk' ? 10 : 3))) * (lukaGiggle ? 0.06 : 0.02);
    }
  });

  const skin = PALETTE.skin.medium;

  return (
    <group position={position} rotation={rotation}>
      {/* Optional off-body brown backpack/carrier set down beside Chia (Lineup reference) */}
      {showBackpackBeside && (
        <BrownBackpackCarrier position={[-0.45, 0, 0.04]} rotation={[0, 0.22, 0]} scale={1.0} />
      )}

      <group ref={bodyRef}>
        {/* RIGHT LEG (-X in local facing +Z) */}
        <group ref={rightLegRef} position={[-0.115, 0.56, 0]}>
          {/* Upper & Lower Jean Leg */}
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleLong}
            color={PALETTE.chia.jeans}
            position={[0, -0.22, 0]}
            scale={[0.165, 0.175, 0.17]}
            outlineThickness={0.07}
          />
          {/* Rolled Jean Cuff */}
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color={PALETTE.chia.jeansCuff}
            position={[0, -0.43, 0]}
            scale={[0.095, 0.065, 0.095]}
            outlineThickness={0.12}
          />
          {/* White Chunky Sneaker */}
          <group position={[0, -0.51, 0.035]}>
            <OutlinedMesh
              geometry={SHARED_GEO.capsuleShort}
              color={PALETTE.chia.shoes}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.17, 0.18, 0.105]}
              outlineThickness={0.08}
            />
            <OutlinedMesh
              geometry={SHARED_GEO.box}
              color={PALETTE.chia.shoeSole}
              position={[0, -0.036, 0]}
              scale={[0.15, 0.028, 0.24]}
              noOutline
            />
          </group>
        </group>

        {/* LEFT LEG (+X in local facing +Z) */}
        <group ref={leftLegRef} position={[0.115, 0.56, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleLong}
            color={PALETTE.chia.jeans}
            position={[0, -0.22, 0]}
            scale={[0.165, 0.175, 0.17]}
            outlineThickness={0.07}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color={PALETTE.chia.jeansCuff}
            position={[0, -0.43, 0]}
            scale={[0.095, 0.065, 0.095]}
            outlineThickness={0.12}
          />
          <group position={[0, -0.51, 0.035]}>
            <OutlinedMesh
              geometry={SHARED_GEO.capsuleShort}
              color={PALETTE.chia.shoes}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.17, 0.18, 0.105]}
              outlineThickness={0.08}
            />
            <OutlinedMesh
              geometry={SHARED_GEO.box}
              color={PALETTE.chia.shoeSole}
              position={[0, -0.036, 0]}
              scale={[0.15, 0.028, 0.24]}
              noOutline
            />
          </group>
        </group>

        {/* HIPS / JEANS WAIST */}
        <OutlinedMesh
          geometry={SHARED_GEO.sphere}
          color={PALETTE.chia.jeans}
          position={[0, 0.61, 0]}
          scale={[0.215, 0.125, 0.165]}
          outlineThickness={0.055}
        />

        {/* TORSO — Forest-Green Crewneck Sweater (rounded storybook shoulders) */}
        <OutlinedMesh
          geometry={SHARED_GEO.roundedTorso}
          color={PALETTE.chia.sweater}
          position={[0, 0.86, 0]}
          scale={[0.235, 0.2, 0.175]}
          outlineThickness={0.055}
        />
        {/* Ribbed Sweater Hem */}
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color={PALETTE.chia.sweaterRib}
          position={[0, 0.65, 0]}
          scale={[0.215, 0.05, 0.168]}
          noOutline
        />
        {/* Crewneck Collar */}
        <OutlinedMesh
          geometry={SHARED_GEO.torus}
          color={PALETTE.chia.sweaterRib}
          position={[0, 1.055, 0.01]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[0.105, 0.09, 0.075]}
          outlineThickness={0.08}
        />

        {/* RIGHT ARM (-X) — Seamless natural shoulder flow */}
        <group ref={rightArmRef} position={[-0.21, 0.97, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleLong}
            color={PALETTE.chia.sweater}
            position={[-0.02, -0.17, 0]}
            rotation={[0, 0, -0.07]}
            scale={[0.115, 0.145, 0.115]}
            outlineThickness={0.09}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color={PALETTE.chia.sweaterRib}
            position={[-0.032, -0.32, 0]}
            scale={[0.062, 0.038, 0.062]}
            noOutline
          />
          {/* Right Hand */}
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={skin}
            position={[-0.035, -0.38, 0.015]}
            scale={[0.065, 0.07, 0.056]}
            outlineThickness={0.14}
          />
        </group>

        {/* LEFT ARM (+X) — WITH WEDDING RING ON LEFT RING FINGER */}
        <group ref={leftArmRef} position={[0.21, 0.97, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleLong}
            color={PALETTE.chia.sweater}
            position={[0.02, -0.17, 0]}
            rotation={[0, 0, 0.07]}
            scale={[0.115, 0.145, 0.115]}
            outlineThickness={0.09}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color={PALETTE.chia.sweaterRib}
            position={[0.032, -0.32, 0]}
            scale={[0.062, 0.038, 0.062]}
            noOutline
          />
          {/* Left Hand */}
          <group position={[0.035, -0.38, 0.015]}>
            <OutlinedMesh
              geometry={SHARED_GEO.sphere}
              color={skin}
              scale={[0.065, 0.07, 0.056]}
              outlineThickness={0.14}
            />
            {/* GOLD WEDDING RING WITH SPARKLING GEM (LEFT RING FINGER) */}
            <mesh position={[0.018, -0.024, 0.054]} rotation={[0.2, 0, 0]}>
              <torusGeometry args={[0.022, 0.007, 10, 18]} />
              <meshStandardMaterial color={PALETTE.chia.ringGold} metalness={0.65} roughness={0.22} />
            </mesh>
            <mesh position={[0.018, -0.024, 0.076]}>
              <octahedronGeometry args={[0.018, 0]} />
              <meshStandardMaterial
                color={PALETTE.chia.ringGem}
                emissive="#FFF8D6"
                emissiveIntensity={0.65}
                roughness={0.1}
              />
            </mesh>
          </group>
        </group>

        {/* NECK */}
        <OutlinedMesh
          geometry={SHARED_GEO.cylinder}
          color={skin}
          position={[0, 1.1, 0]}
          scale={[0.072, 0.1, 0.072]}
          noOutline
        />

        {/* HEAD + LONG DARK WAVY HAIR (Top reaches EXACTLY 1.60 m) */}
        <group ref={headRef} position={[0, 1.32, 0]}>
          {/* Main Rounded Head */}
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={skin}
            scale={[0.222, 0.23, 0.208]}
            outlineThickness={0.048}
          />
          {/* Ears */}
          {[-0.218, 0.218].map((x, idx) => (
            <OutlinedMesh
              key={idx}
              geometry={SHARED_GEO.sphere}
              color={skin}
              position={[x, -0.01, -0.01]}
              scale={[0.05, 0.062, 0.044]}
              outlineThickness={0.15}
            />
          ))}

          {/* Face (STRICTLY NO INK OUTLINE) */}
          <StorybookFace
            headRadius={0.222}
            skinColor={skin}
            mouthMode={animState === 'blow' ? 'blow' : animState === 'cheer' ? 'cheer' : 'openSmile'}
          />

          {/* Hair Top Crown — top sits at 1.32 + 0.28 = 1.60 m EXACT */}
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={PALETTE.chia.hair}
            position={[0.01, 0.075, -0.045]}
            scale={[0.255, 0.205, 0.235]}
            outlineThickness={0.045}
          />
          {/* Parted Sweeping Side Waves (high & open so forehead & eyebrows shine!) */}
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={PALETTE.chia.hair}
            position={[-0.175, 0.185, 0.06]}
            rotation={[0, 0, 0.45]}
            scale={[0.135, 0.08, 0.095]}
            outlineThickness={0.07}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={PALETTE.chia.hair}
            position={[0.165, 0.19, 0.06]}
            rotation={[0, 0, -0.4]}
            scale={[0.145, 0.085, 0.1]}
            outlineThickness={0.07}
          />
          {/* Sculpted Layered Wavy Curls framing left & right sides */}
          {[-1, 1].map((side) => (
            <group key={side}>
              <OutlinedMesh
                geometry={SHARED_GEO.sphere}
                color={PALETTE.chia.hair}
                position={[side * 0.245, 0.04, -0.02]}
                scale={[0.115, 0.14, 0.125]}
                outlineThickness={0.075}
              />
              <OutlinedMesh
                geometry={SHARED_GEO.sphere}
                color={PALETTE.chia.hair}
                position={[side * 0.275, -0.14, -0.01]}
                scale={[0.125, 0.15, 0.13]}
                outlineThickness={0.075}
              />
              <OutlinedMesh
                geometry={SHARED_GEO.sphere}
                color={PALETTE.chia.hair}
                position={[side * 0.255, -0.32, 0.01]}
                scale={[0.12, 0.135, 0.12]}
                outlineThickness={0.08}
              />
              <OutlinedMesh
                geometry={SHARED_GEO.sphere}
                color={PALETTE.chia.hair}
                position={[side * 0.285, -0.45, 0.02]}
                scale={[0.1, 0.11, 0.1]}
                outlineThickness={0.09}
              />
            </group>
          ))}
          {/* Lush Back Hair Mass */}
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleLong}
            color={PALETTE.chia.hair}
            position={[0, -0.18, -0.16]}
            scale={[0.36, 0.22, 0.17]}
            outlineThickness={0.05}
          />
        </group>

        {/* FRONT CARRIER + LUKA (Act I Beaver Lake) */}
        {carryingLuka && (
          <group>
            {/* Carrier Pouch on Chest */}
            <OutlinedMesh
              geometry={SHARED_GEO.box}
              color={PALETTE.chia.carrier}
              position={[0, 0.78, 0.24]}
              scale={[0.29, 0.28, 0.16]}
              outlineThickness={0.05}
            />
            {/* Carrier Shoulder Straps */}
            {[-0.14, 0.14].map((x, idx) => (
              <OutlinedMesh
                key={idx}
                geometry={SHARED_GEO.box}
                color={PALETTE.chia.carrierDark}
                position={[x, 0.94, 0.18]}
                rotation={[0.25, 0, 0]}
                scale={[0.055, 0.25, 0.04]}
                noOutline
              />
            ))}
            {/* Luka snugly seated inside with bounce physics */}
            <group ref={lukaBounceRef} position={[0, 0.54, 0.27]} scale={0.92}>
              <Luka animState={lukaGiggle ? 'cheer' : 'carried'} />
            </group>
          </group>
        )}
      </group>
    </group>
  );
};
