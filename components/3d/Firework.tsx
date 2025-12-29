'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Firework() {
    const pointsRef = useRef<THREE.Points>(null);

    // Create particles
    const count = 100;
    const { positions, velocities, colors } = useMemo(() => {
        const positions = new Float32Array(count * 3);
        const velocities = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        const colorOptions = [
            new THREE.Color('#ff0000'), // Red
            new THREE.Color('#00ff00'), // Green
            new THREE.Color('#0000ff'), // Blue
            new THREE.Color('#ffff00'), // Yellow
            new THREE.Color('#ff00ff'), // Magenta
            new THREE.Color('#00ffff'), // Cyan
        ];

        for (let i = 0; i < count; i++) {
            // Start at bottom center
            positions[i * 3] = 0;
            positions[i * 3 + 1] = -5; // Raised to be visible
            positions[i * 3 + 2] = 0;

            // Explode outward
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const speed = 0.2 + Math.random() * 0.3;

            velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
            velocities[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed + 0.5; // Upward bias
            velocities[i * 3 + 2] = Math.cos(phi) * speed;

            // Random color
            const color = colorOptions[Math.floor(Math.random() * colorOptions.length)];
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }

        return { positions, velocities, colors };
    }, []);

    useFrame(() => {
        if (pointsRef.current) {
            const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;

            for (let i = 0; i < count; i++) {
                // Update position
                positions[i * 3] += velocities[i * 3];
                positions[i * 3 + 1] += velocities[i * 3 + 1];
                positions[i * 3 + 2] += velocities[i * 3 + 2];

                // Gravity
                velocities[i * 3 + 1] -= 0.01;
            }

            pointsRef.current.geometry.attributes.position.needsUpdate = true;

            // Fade out
            const material = pointsRef.current.material as THREE.PointsMaterial;
            material.opacity -= 0.01;
        }
    });

    return (
        <points ref={pointsRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={count}
                    array={positions}
                    itemSize={3}
                    args={[positions, 3]}
                />
                <bufferAttribute
                    attach="attributes-color"
                    count={count}
                    array={colors}
                    itemSize={3}
                    args={[colors, 3]}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.5}
                vertexColors
                transparent
                // Additive blending for glow effect
                blending={THREE.AdditiveBlending}
                depthWrite={false}
            />
        </points>
    );
}
