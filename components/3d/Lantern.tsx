'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text as DreiText } from '@react-three/drei';
import { Mesh } from 'three';
import { LanternData } from '@/types';

interface LanternProps {
  data: LanternData;
}

export function Lantern({ data }: LanternProps) {
  const meshRef = useRef<Mesh>(null);
  const { position, speed } = data;

  useFrame((state, delta) => {
    if (meshRef.current && meshRef.current.visible) {
      meshRef.current.position.y += speed * delta;

      // Hide if it goes too high (off-screen)
      if (meshRef.current.position.y > 25) {
        meshRef.current.visible = false;
      }
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <cylinderGeometry args={[0.5, 0.3, 1.5, 32]} />
      <meshStandardMaterial
        color={data.color || "#ff9900"}
        emissive="#ff5500"
        emissiveIntensity={2}
        toneMapped={false}
        transparent
        opacity={0.9}
      />
      {data.message && (
        <DreiText
          position={[0, -1.2, 0]}
          fontSize={0.3}
          color="white"
          anchorX="center"
          anchorY="middle"
          maxWidth={3}
          textAlign="center"
        >
          {data.message}
        </DreiText>
      )}
    </mesh>
  );
}
