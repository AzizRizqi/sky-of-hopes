'use client';

import React, { useMemo } from 'react';
import { Lantern } from './Lantern';
import { LanternData } from '@/types';

export function FloatingLanterns() {
    const lanterns: LanternData[] = useMemo(() => {
        return Array.from({ length: 50 }).map((_, i) => ({
            id: `lantern-${i}`,
            position: [
                (Math.random() - 0.5) * 50, // x spread -25 to 25
                (Math.random() - 0.5) * 40, // y spread -20 to 20
                (Math.random() - 0.5) * 20 - 10, // z depth -20 to 0 (pushing back a bit)
            ],
            speed: 0.5 + Math.random() * 1.5, // speed 0.5 to 2.0
            color: Math.random() > 0.5 ? '#FFD700' : '#FFA500', // Gold or Orange
        }));
    }, []);

    return (
        <>
            {lanterns.map((data) => (
                <Lantern key={data.id} data={data} />
            ))}
        </>
    );
}
