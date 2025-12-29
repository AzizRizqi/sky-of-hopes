'use client';

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { LanternsManager } from './LanternsManager';
import { LanternData } from '@/types';

import { Firework } from './Firework';

interface SceneContainerProps {
  lanterns: LanternData[];
  isExploding?: boolean;
}

export function SceneContainer({ lanterns, isExploding = false }: SceneContainerProps) {
  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas camera={{ position: [0, 0, 15], fov: 60 }}>
        <color attach="background" args={['#020617']} />
        <fog attach="fog" args={['#020617', 10, 50]} />

        <ambientLight intensity={0.1} />
        <directionalLight position={[10, 10, 5]} intensity={0.5} color="#4c1d95" />

        <LanternsManager lanterns={lanterns} />
        {isExploding && <Firework />}
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        <EffectComposer>
          <Bloom luminanceThreshold={0.5} luminanceSmoothing={0.9} intensity={2} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
