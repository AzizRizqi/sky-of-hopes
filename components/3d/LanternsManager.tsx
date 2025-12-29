'use client';

import React from 'react';
import { Lantern } from './Lantern';
import { LanternData } from '@/types';

interface LanternsManagerProps {
    lanterns: LanternData[];
}

export function LanternsManager({ lanterns }: LanternsManagerProps) {
    return (
        <>
            {lanterns.map((data) => (
                <Lantern key={data.id} data={data} />
            ))}
        </>
    );
}
