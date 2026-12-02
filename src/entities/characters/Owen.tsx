import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PALETTE } from '../../shaders/toonOutline';
import { BalanceBike, OutlinedMesh, SHARED_GEO, StorybookFace } from './CharacterParts';

export type OwenAnimState = 'idle' | 'walk' | 'bike' | 'cheer';

export interface OwenProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  animState?: OwenAnimState;
  /** Cap-off variant (used in Birthday Party Finale and toggleable in Lineup Test) */
  capOff?: boolean;
  /** Rides his pedal-free balance bike (Act I Beaver Lake) */
  onBalanceBike?: boolean;
}

/**
 * Owen (Son, 3 yrs)
 * Exact target height: 1.05 m (y = 0.00 sole to y = 1.05 crown of pushed-back cap)
 * Color spec: Charcoal hoodie & cap in #2E3038, teal pants, royal-blue/white sneakers.
 * Key detail: Cap pushed back so eyes are completely clear of the brim; supports capOff variant.
 */
export const Owen: React.FC<OwenProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  animState = 'idle',
  capOff = false,
  onBalanceBike = false,
}) => {
  const bodyRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const wheelSpinRef = useRef(0);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (!bodyRef.current) return;

    if (onBalanceBike) {
      wheelSpinRef.current += delta * (animState === 'bike' ? 6.5 : 0);
      bodyRef.current.position.y = 0.11 + (animState === 'bike' ? Math.abs(Math.sin(t * 7)) * 0.025 : 0);
    } else {
      bodyRef.current.position.y =
        animState === 'walk'
          ? Math.abs(Math.sin(t * 10)) * 0.025
          : animState === 'cheer'
          ? Math.abs(Math.sin(t * 8)) * 0.065
          : Math.sin(t * 2.5 + 1.4) * 0.006;
    }

    const swing = animState === 'walk' || animState === 'bike' ? Math.sin(t * 10) : 0;

    if (leftLegRef.current && rightLegRef.current) {
      if (onBalanceBike) {
        leftLegRef.current.rotation.x = -0.35 + swing * 0.35;
        rightLegRef.current.rotation.x = -0.35 - swing * 0.35;
        leftLegRef.current.rotation.z = 0.22;
        rightLegRef.current.rotation.z = -0.22;
      } else {
        leftLegRef.current.rotation.x = swing * 0.5;
        rightLegRef.current.rotation.x = -swing * 0.5;
        leftLegRef.current.rotation.z = 0;
        rightLegRef.current.rotation.z = 0;
      }
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (onBalanceBike) {
        leftArmRef.current.rotation.x = -0.88;
        rightArmRef.current.rotation.x = -0.88;
        leftArmRef.current.rotation.z = 0.14;
        rightArmRef.current.rotation.z = -0.14;
      } else if (animState === 'cheer') {
        leftArmRef.current.rotation.x = -2.35 + Math.sin(t * 9) * 0.3;
        rightArmRef.current.rotation.x = -2.35 - Math.sin(t * 9) * 0.3;
      } else {
        leftArmRef.current.rotation.x = -swing * 0.45;
        rightArmRef.current.rotation.x = swing * 0.45;
      }
    }
  });

  const skin = PALETTE.skin.medium;

  return (
    <group position={position} rotation={rotation}>
      {onBalanceBike && <BalanceBike wheelSpin={wheelSpinRef.current} position={[0, 0, 0.02]} />}

      <group ref={bodyRef}>
        {/* RIGHT LEG (-X) */}
        <group ref={rightLegRef} position={[-0.088, 0.36, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleShort}
            color={PALETTE.owen.pantsTeal}
            position={[0, -0.135, 0]}
            scale={[0.135, 0.16, 0.135]}
            outlineThickness={0.08}
          />
          {/* Blue & White Sneaker */}
          <group position={[0, -0.315, 0.032]}>
            <OutlinedMesh
              geometry={SHARED_GEO.capsuleShort}
              color={PALETTE.owen.shoesBlue}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.135, 0.145, 0.082]}
              outlineThickness={0.09}
            />
            <OutlinedMesh
              geometry={SHARED_GEO.sphere}
              color={PALETTE.owen.shoeWhite}
              position={[0, -0.008, 0.092]}
              scale={[0.06, 0.036, 0.045]}
              noOutline
            />
            <OutlinedMesh
              geometry={SHARED_GEO.box}
              color={PALETTE.owen.shoeWhite}
              position={[0, -0.032, 0]}
              scale={[0.125, 0.024, 0.195]}
              noOutline
            />
          </group>
        </group>

        {/* LEFT LEG (+X) */}
        <group ref={leftLegRef} position={[0.088, 0.36, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleShort}
            color={PALETTE.owen.pantsTeal}
            position={[0, -0.135, 0]}
            scale={[0.135, 0.16, 0.135]}
            outlineThickness={0.08}
          />
          <group position={[0, -0.315, 0.032]}>
            <OutlinedMesh
              geometry={SHARED_GEO.capsuleShort}
              color={PALETTE.owen.shoesBlue}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[0.135, 0.145, 0.082]}
              outlineThickness={0.09}
            />
            <OutlinedMesh
              geometry={SHARED_GEO.sphere}
              color={PALETTE.owen.shoeWhite}
              position={[0, -0.008, 0.092]}
              scale={[0.06, 0.036, 0.045]}
              noOutline
            />
            <OutlinedMesh
              geometry={SHARED_GEO.box}
              color={PALETTE.owen.shoeWhite}
              position={[0, -0.032, 0]}
              scale={[0.125, 0.024, 0.195]}
              noOutline
            />
          </group>
        </group>

        {/* TORSO — Charcoal Zip Hoodie (#2E3038 exact, rounded shoulders) */}
        <OutlinedMesh
          geometry={SHARED_GEO.roundedTorso}
          color={PALETTE.owen.charcoal}
          position={[0, 0.495, 0]}
          scale={[0.195, 0.145, 0.16]}
          outlineThickness={0.06}
        />
        {/* Hoodie Zipper Strip */}
        <OutlinedMesh
          geometry={SHARED_GEO.box}
          color="#7A808D"
          position={[0, 0.49, 0.16]}
          scale={[0.015, 0.25, 0.015]}
          noOutline
        />
        {/* Draped Hood Collar behind Neck */}
        <OutlinedMesh
          geometry={SHARED_GEO.torus}
          color={PALETTE.owen.charcoal}
          position={[0, 0.62, -0.02]}
          rotation={[Math.PI / 2 + 0.2, 0, 0]}
          scale={[0.115, 0.105, 0.095]}
          outlineThickness={0.09}
        />

        {/* RIGHT ARM (-X) */}
        <group ref={rightArmRef} position={[-0.17, 0.57, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleShort}
            color={PALETTE.owen.charcoal}
            position={[-0.015, -0.1, 0]}
            rotation={[0, 0, -0.08]}
            scale={[0.098, 0.128, 0.098]}
            outlineThickness={0.11}
          />
          {/* Warm Peach/Orange Cuff Trim */}
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color={PALETTE.owen.cuffAccent}
            position={[-0.025, -0.185, 0]}
            scale={[0.052, 0.032, 0.052]}
            noOutline
          />
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={skin}
            position={[-0.028, -0.225, 0.01]}
            scale={[0.052, 0.054, 0.046]}
            outlineThickness={0.16}
          />
        </group>

        {/* LEFT ARM (+X) */}
        <group ref={leftArmRef} position={[0.17, 0.57, 0]}>
          <OutlinedMesh
            geometry={SHARED_GEO.capsuleShort}
            color={PALETTE.owen.charcoal}
            position={[0.015, -0.1, 0]}
            rotation={[0, 0, 0.08]}
            scale={[0.098, 0.128, 0.098]}
            outlineThickness={0.11}
          />
          <OutlinedMesh
            geometry={SHARED_GEO.cylinder}
            color={PALETTE.owen.cuffAccent}
            position={[0.025, -0.185, 0]}
            scale={[0.052, 0.032, 0.052]}
            noOutline
          />
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={skin}
            position={[0.028, -0.225, 0.01]}
            scale={[0.052, 0.054, 0.046]}
            outlineThickness={0.16}
          />
        </group>

        {/* HEAD + HAIR / PUSHED-BACK CAP (Top reaches EXACTLY 1.05 m) */}
        <group position={[0, 0.815, 0]}>
          {/* Toddler Rounded Head */}
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={skin}
            scale={[0.195, 0.198, 0.185]}
            outlineThickness={0.055}
          />
          {/* Ears */}
          {[-0.192, 0.192].map((x, idx) => (
            <OutlinedMesh
              key={idx}
              geometry={SHARED_GEO.sphere}
              color={skin}
              position={[x, -0.01, -0.01]}
              scale={[0.045, 0.056, 0.04]}
              outlineThickness={0.17}
            />
          ))}

          {/* Face (STRICTLY NO INK OUTLINE) */}
          <StorybookFace
            headRadius={0.195}
            skinColor={skin}
            eyeScale={1.08}
            mouthMode={animState === 'cheer' ? 'cheer' : 'openSmile'}
          />

          {/* Messy Dark Front Bangs (clearly visible below cap brim or full in capOff) */}
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={PALETTE.owen.hair}
            position={[0, 0.14, 0.06]}
            scale={[0.17, 0.075, 0.12]}
            outlineThickness={0.08}
          />
          {[-0.12, -0.04, 0.05, 0.12].map((x, i) => (
            <OutlinedMesh
              key={i}
              geometry={SHARED_GEO.cone}
              color={PALETTE.owen.hair}
              position={[x, 0.16, 0.145]}
              rotation={[0.45, 0, x * 2.2]}
              scale={[0.048, 0.08, 0.042]}
              outlineThickness={0.14}
            />
          ))}
          {/* Back & Side Hair */}
          <OutlinedMesh
            geometry={SHARED_GEO.sphere}
            color={PALETTE.owen.hair}
            position={[0, 0.05, -0.08]}
            scale={[0.205, 0.17, 0.16]}
            outlineThickness={0.055}
          />

          {capOff ? (
            /* CAP-OFF VARIANT (Birthday Party / Lineup Inset) */
            <group>
              <OutlinedMesh
                geometry={SHARED_GEO.sphere}
                color={PALETTE.owen.hair}
                position={[0, 0.11, -0.01]}
                scale={[0.208, 0.135, 0.195]}
                outlineThickness={0.055}
              />
              {/* Cute spiky tufts on top */}
              {[-0.08, 0.0, 0.08].map((x, i) => (
                <OutlinedMesh
                  key={i}
                  geometry={SHARED_GEO.cone}
                  color={PALETTE.owen.hair}
                  position={[x, 0.23, -0.01 + (i === 1 ? 0.02 : -0.01)]}
                  rotation={[0.1, 0, -x * 2.4]}
                  scale={[0.055, 0.085, 0.05]}
                  outlineThickness={0.14}
                />
              ))}
            </group>
          ) : (
            /* PUSHED-BACK CHARCOAL CAP (#2E3038) — Eyes completely clear of brim, crown at 1.05 m EXACT */
            <group position={[0, 0.085, -0.032]} rotation={[-0.3, 0, 0]}>
              <OutlinedMesh
                geometry={SHARED_GEO.hemisphere}
                color={PALETTE.owen.charcoal}
                scale={[0.218, 0.195, 0.218]}
                outlineThickness={0.055}
              />
              {/* Pushed-back cap brim tilted clearly above forehead/eyes */}
              <OutlinedMesh
                geometry={SHARED_GEO.cylinder}
                color={PALETTE.owen.charcoalLight}
                position={[0, 0.02, -0.13]}
                rotation={[-0.25, 0, 0]}
                scale={[0.17, 0.025, 0.13]}
                outlineThickness={0.09}
              />
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
