'use client';

import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';

// --- Types & Constants ---
const IS_MOBILE = typeof window !== 'undefined' && window.innerWidth < 768;
const GRAVITY = 0.9; // Slightly reduced for smoother fall
const DRAG = 0.01;

// --- 1. Internal Helpers (MyMath) ---
const MyMath = {
    toRad: (deg: number) => deg * Math.PI / 180,
    pointDist: (x1: number, y1: number, x2: number, y2: number) => {
        const dist = Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
        return dist;
    },
    random: (min: number, max: number) => Math.random() * (max - min) + min,
    randomInt: (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min,
    randomChoice: <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)],
    clamp: (val: number, min: number, max: number) => Math.min(Math.max(val, min), max),
};

// --- 2. Stage Class (Canvas Manager) ---
class Stage {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    width: number = 0;
    height: number = 0;
    dpr: number = 1;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.dpr = window.devicePixelRatio || 1;
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width * this.dpr;
        this.canvas.height = this.height * this.dpr;
        this.ctx.scale(this.dpr, this.dpr);
        this.canvas.style.width = `${this.width}px`;
        this.canvas.style.height = `${this.height}px`;
    }

    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }
}

// --- 3. Physics Classes ---

// Spark (Trail)
class Spark {
    x: number;
    y: number;
    color: string;
    amount: number;

    constructor(x: number, y: number, color: string) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.amount = MyMath.random(5, 12); // How many previous frames to trail
    }

    // Draw functionality is embedded in Star/Shell to simplify access to "previous state"
    // But usually sparks are just 'trails'. 
    // For this port, we will simplify: Sparks are visual artifacts drawn by the parent entity.
}

// BurstFlash (Explosion Light)
class BurstFlash {
    x: number;
    y: number;
    radius: number;
    color: string;
    speed: number;
    life: number = 1;

    constructor(x: number, y: number, radius: number, color: string) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.speed = 0.15; // Fade speed
    }

    update() {
        this.life -= this.speed;
    }

    draw(ctx: CanvasRenderingContext2D) {
        if (this.life <= 0) return;
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }
}

// Star (Explosion Particle)
class Star {
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    size: number;
    life: number = 1;
    decay: number;

    // Trail history
    history: { x: number, y: number }[];

    constructor(x: number, y: number, color: string, speed: number) {
        this.x = x;
        this.y = y;
        this.color = color;

        // Random angle
        const angle = MyMath.random(0, Math.PI * 2);
        // Speed varies
        const velocity = MyMath.random(speed * 0.5, speed);

        this.vx = Math.cos(angle) * velocity;
        this.vy = Math.sin(angle) * velocity;

        this.size = MyMath.random(1.5, 3);
        this.decay = MyMath.random(0.015, 0.03); // How fast it fades

        this.history = [];
    }

    update() {
        // Save position for trail
        this.history.push({ x: this.x, y: this.y });
        if (this.history.length > 5) this.history.shift();

        // Physics
        this.x += this.vx;
        this.y += this.vy;

        this.vy += GRAVITY * 0.1; // Gravity affects stars
        this.vx *= (1 - DRAG * 2); // Drag affects stars
        this.vy *= (1 - DRAG * 2);

        this.life -= this.decay;
    }

    draw(ctx: CanvasRenderingContext2D) {
        if (this.life <= 0) return;

        ctx.save();
        ctx.globalAlpha = this.life;

        // Draw Trail
        ctx.beginPath();
        if (this.history.length > 0) {
            ctx.moveTo(this.history[0].x, this.history[0].y);
            for (let point of this.history) {
                ctx.lineTo(point.x, point.y);
            }
        }
        ctx.lineTo(this.x, this.y);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.size * 0.5;
        ctx.stroke();

        // Draw Head
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        ctx.restore();
    }
}

// Shell (The Rocket)
class Shell {
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    size: number = 2.5;

    isDead: boolean = false;

    // Explosion properties
    starCount: number;
    starSpeed: number;
    burstRadius: number;

    history: { x: number, y: number }[];

    constructor(stage: Stage) {
        this.x = stage.width / 2; // Start center
        this.y = stage.height;    // Start bottom

        // Color Palette
        const colors = ['#FFD700', '#FFFFFF', '#00FFFF', '#FF00FF', '#FF4500'];
        this.color = MyMath.randomChoice(colors);

        // Launch Physics
        const h = stage.height;
        // Aim for 30% to 60% from top (Lowering it so it stays in frame)
        const targetY = MyMath.random(h * 0.3, h * 0.6);
        // Approx launch speed needed to reach that height with gravity
        // v^2 = 2 * g * h
        const dist = h - targetY;
        const launchSpeed = Math.sqrt(2 * (GRAVITY * 0.2) * dist); // Removed 1.8x multiplier which caused overshoot

        this.vy = -launchSpeed;
        this.vx = MyMath.random(-2, 2); // Slight horizontal drift

        this.starCount = IS_MOBILE ? 40 : 80;
        this.starSpeed = IS_MOBILE ? 4 : 6;
        this.burstRadius = IS_MOBILE ? 50 : 80;

        this.history = [];
    }

    update() {
        this.history.push({ x: this.x, y: this.y });
        if (this.history.length > 8) this.history.shift();

        this.x += this.vx;
        this.y += this.vy;

        this.vy += GRAVITY * 0.2; // Regular gravity for shell

        // Explode when velocity slows down (apex)
        if (this.vy > -1) {
            this.isDead = true;
        }
    }

    draw(ctx: CanvasRenderingContext2D) {
        ctx.save();

        // Trail (Glitter)
        ctx.beginPath();
        if (this.history.length > 0) {
            ctx.moveTo(this.history[0].x, this.history[0].y);
            for (let point of this.history) {
                ctx.lineTo(point.x, point.y);
            }
        }
        ctx.lineTo(this.x, this.y);
        ctx.strokeStyle = `rgba(255, 255, 200, 0.4)`; // Pale yellow trail
        ctx.lineWidth = 2;
        ctx.stroke();

        // Head
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

// --- 4. Main Component ---

export interface FireworksRef {
    launchRocket: () => void;
}

export const FireworksOverlay = forwardRef<FireworksRef>((props, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const stageRef = useRef<Stage | null>(null);

    // State management for entities without causing re-renders
    const entities = useRef<{
        shells: Shell[];
        stars: Star[];
        flashes: BurstFlash[];
    }>({ shells: [], stars: [], flashes: [] });

    const rafId = useRef<number>(0);

    useImperativeHandle(ref, () => ({
        launchRocket: () => {
            if (stageRef.current) {
                const shell = new Shell(stageRef.current);
                entities.current.shells.push(shell);
            }
        }
    }));

    useEffect(() => {
        if (!canvasRef.current) return;

        const stage = new Stage(canvasRef.current);
        stageRef.current = stage;

        const loop = () => {
            const { ctx, width, height } = stage;

            // Clear usually cleans everything, but we can do a fade effect for trails
            // ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'; // Fade out trails
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillRect(0, 0, width, height);
            ctx.globalCompositeOperation = 'source-over'; // Reset

            // --- Update & Draw Shells ---
            for (let i = entities.current.shells.length - 1; i >= 0; i--) {
                const shell = entities.current.shells[i];
                shell.update();
                shell.draw(ctx);

                if (shell.isDead) {
                    // Explode!
                    entities.current.shells.splice(i, 1);

                    // Add Flash
                    entities.current.flashes.push(new BurstFlash(shell.x, shell.y, shell.burstRadius, shell.color));

                    // Add Stars
                    for (let s = 0; s < shell.starCount; s++) {
                        entities.current.stars.push(new Star(shell.x, shell.y, shell.color, shell.starSpeed));
                    }
                }
            }

            // --- Update & Draw Flashes ---
            for (let i = entities.current.flashes.length - 1; i >= 0; i--) {
                const flash = entities.current.flashes[i];
                flash.update();
                flash.draw(ctx);
                if (flash.life <= 0) entities.current.flashes.splice(i, 1);
            }

            // --- Update & Draw Stars ---
            for (let i = entities.current.stars.length - 1; i >= 0; i--) {
                const star = entities.current.stars[i];
                star.update();
                star.draw(ctx);
                if (star.life <= 0) entities.current.stars.splice(i, 1);
            }

            rafId.current = requestAnimationFrame(loop);
        };

        rafId.current = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(rafId.current);
            // Removing event listener handled loosely by Stage, but standard remove is safer
            // Ideally Stage should expose a cleanup method.
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="absolute inset-0 pointer-events-none z-0 bg-transparent"
        />
    );
});

FireworksOverlay.displayName = 'FireworksOverlay';
