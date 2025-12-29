'use client';

import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { ref, push, onValue, off } from 'firebase/database';
import { database } from '@/lib/firebase';
import { SceneContainer } from '@/components/3d/SceneContainer';
import { WishForm } from '@/components/ui/WishForm';
import { LanternData } from '@/types';
import { FireworksOverlay, FireworksRef } from '@/components/3d/FireworksOverlay';

export default function Home() {
  const [lanterns, setLanterns] = useState<LanternData[]>([]);

  const fireworksRef = useRef<FireworksRef>(null);
  const isFirstLoad = useRef(true);
  const prevWishCount = useRef(0);

  useEffect(() => {
    // Determine spread based on screen width
    const isMobile = window.innerWidth < 768;
    const spreadX = isMobile ? 10 : 50;

    // Initial random lanterns
    const initialLanterns: LanternData[] = Array.from({ length: 50 }).map((_, i) => ({
      id: `initial-${i}`,
      position: [
        (Math.random() - 0.5) * spreadX,
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 20 - 10,
      ],
      speed: 0.5 + Math.random() * 1.5,
      color: Math.random() > 0.5 ? '#FFD700' : '#FFA500',
    }));
    setLanterns(initialLanterns);

    // Listen for new wishes from Firebase Realtime Database
    const wishesRef = ref(database, 'wishes');
    const unsubscribe = onValue(wishesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const newWishes = Object.values(data) as LanternData[];
        const count = newWishes.length;

        // Check for new incoming wishes to trigger fireworks
        if (!isFirstLoad.current && count > prevWishCount.current) {
          // Trigger 1 rocket for each new wish, up to max 5 at once to avoid lag
          const newCount = Math.min(count - prevWishCount.current, 5);
          for (let i = 0; i < newCount; i++) {
            // Slight delay between multiple rockets
            setTimeout(() => {
              fireworksRef.current?.launchRocket();
            }, i * 300);
          }
        }

        // Update trackers
        prevWishCount.current = count;
        if (isFirstLoad.current) isFirstLoad.current = false;

        // Combine initial lanterns with new wishes
        setLanterns((prev) => {
          return [...initialLanterns, ...newWishes];
        });
      }
    });

    return () => {
      off(wishesRef);
    };
  }, []); // Run once on mount

  const addWish = (message: string) => {
    console.log("Wish added:", message);

    // Determines spread based on screen width
    let spreadX = 50; // Default wide
    if (typeof window !== 'undefined') {
      spreadX = window.innerWidth < 768 ? 10 : 50;
    }

    const newLantern: LanternData = {
      id: uuidv4(),
      position: [(Math.random() - 0.5) * spreadX, -10, Math.random() * 5 - 10], // Spawn at bottom, responsive range
      speed: 0.5 + Math.random(),
      color: '#06b6d4', // Bright Cyan for user wishes
      message: message,
    };

    // Save to Firebase Realtime Database
    const wishesRef = ref(database, 'wishes');
    push(wishesRef, newLantern);
  };

  return (
    <main className="relative w-full h-screen overflow-hidden bg-[#020617]">
      {/* 2D Fireworks Overlay (Behind) */}
      <FireworksOverlay ref={fireworksRef} />

      {/* 3D Scene Background (Front, transparent) */}
      <div className="absolute inset-0 z-10 w-full h-full">
        <SceneContainer lanterns={lanterns} />
      </div>

      {/* UI Overlay */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
        {/* Title */}
        <h1 className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-100 to-amber-500 mb-8 drop-shadow-[0_0_15px_rgba(251,191,36,0.5)] text-center px-4">
          Sky of Hopes
        </h1>

        {/* Form Container (Re-enable pointer events for interaction) */}
        <div className="pointer-events-auto w-full max-w-md px-4">
          <WishForm onSendWish={addWish} />
        </div>
      </div>
    </main>
  );
}
