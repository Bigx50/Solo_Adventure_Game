import React, { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import { Chia } from '../entities/characters/Chia';
import { Long } from '../entities/characters/Long';
import { Owen } from '../entities/characters/Owen';
import { Luka } from '../entities/characters/Luka';
import { Sibling } from '../entities/characters/Sibling';
import { PALETTE } from '../shaders/toonOutline';
import { useGameStore } from '../store/gameStore';

const HEIGHT_TICKS = [0.0, 0.5, 1.0, 1.5, 2.0];

const TARGET_LINES: Array<{ x: number; height: number; name: string; sub: string; width: number }> = [
  { x: -1.75, height: 1.6, name: 'Chia', sub: '1.60 m', width: 0.75 },
  { x: -0.45, height: 1.85, name: 'Long (Dad)', sub: '1.85 m', width: 0.78 },
  { x: 0.85, height: 1.05, name: 'Owen', sub: '1.05 m', width: 0.6 },
  { x: 1.9, height: 0.7, name: 'Luka', sub: '0.70 m', width: 0.48 },
];

export const LineupTestScene: React.FC = () => {
  const owenCapOff = useGameStore((s) => s.owenCapOffPreview);
  const showSiblings = useGameStore((s) => s.showSiblingsPreview);
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(0.1, 1.4, 5.2);
    camera.lookAt(0.1, 0.95, 0);
  }, [camera]);

  return (
    <>
      <color attach="background" args={[PALETTE.creamBg]} />

      {/* Soft warm storybook lighting */}
      <ambientLight intensity={0.95} color="#FFF8EB" />
      <directionalLight
        position={[4, 7, 6]}
        intensity={1.35}
        color="#FFF3D6"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 3, -3]} intensity={0.4} color="#C8DDF5" />

      <OrbitControls
        target={[0.1, 0.95, 0]}
        minDistance={2.0}
        maxDistance={11}
        maxPolarAngle={Math.PI / 2 - 0.02}
      />

      {/* Floor plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[20, 16]} />
        <meshStandardMaterial color="#F7EED7" />
      </mesh>

      {/* 0.5m Floor Grid */}
      <gridHelper args={[12, 24, '#C8B99B', '#E5DAC0']} position={[0, 0.001, 0]} />

      {/* 0.5m Vertical Height Reference Backdrop Lines (matching Solo Adventure.jpg) */}
      <group position={[0, 0, -0.55]}>
        {HEIGHT_TICKS.map((h) => (
          <group key={h}>
            <Line
              points={[
                [-3.2, h, 0],
                [3.1, h, 0],
              ]}
              color={h === 0 ? '#7A6855' : '#D5C7A9'}
              lineWidth={h === 0 ? 2 : 1.2}
            />
            <Html position={[-3.38, h, 0]} center distanceFactor={6}>
              <div
                style={{
                  fontFamily: 'Nunito, sans-serif',
                  fontSize: 12,
                  fontWeight: 800,
                  color: '#5A4636',
                  whiteSpace: 'nowrap',
                }}
              >
                {h.toFixed(1)} m
              </div>
            </Html>
          </group>
        ))}

        {/* Vertical 0.5m reference ticks */}
        {[-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5, 3].map((x) => (
          <Line
            key={x}
            points={[
              [x, 0, 0],
              [x, 2.0, 0],
            ]}
            color="#EBE1C8"
            lineWidth={1}
          />
        ))}
      </group>

      {/* Individual Target Height Markers & Labels */}
      {TARGET_LINES.map((t) => (
        <group key={t.name}>
          <Line
            points={[
              [t.x - t.width / 2, t.height, -0.2],
              [t.x + t.width / 2, t.height, -0.2],
            ]}
            color="#C9644A"
            lineWidth={2}
          />
          <Html position={[t.x, -0.18, 0.25]} center distanceFactor={5.5}>
            <div style={{ textAlign: 'center', whiteSpace: 'nowrap', pointerEvents: 'none' }}>
              <div style={{ fontFamily: 'Fredoka, sans-serif', fontWeight: 700, fontSize: 16, color: '#2A1E19' }}>
                {t.name}
              </div>
              <div style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 700, fontSize: 13, color: '#6A5442' }}>
                {t.sub}
              </div>
            </div>
          </Html>
        </group>
      ))}

      {/* Core Family Front Lineup (exact CFA v3 r2 heights & order) */}
      <Chia position={[-1.75, 0, 0]} showBackpackBeside animState="idle" />
      <Long position={[-0.45, 0, 0]} animState="idle" />
      <Owen position={[0.85, 0, 0]} capOff={owenCapOff} animState="idle" />
      <Luka position={[1.9, 0, 0]} animState="idle" />

      {/* Optional 10 Siblings Row (10 distinct Relatives palette hues) */}
      {showSiblings && (
        <group position={[0, 0, -2.1]}>
          {PALETTE.relatives.map((_, i) => (
            <Sibling
              key={i}
              index={i}
              position={[(i - 4.5) * 0.78, 0, 0]}
              animState="idle"
              partyHat
            />
          ))}
        </group>
      )}
    </>
  );
};
