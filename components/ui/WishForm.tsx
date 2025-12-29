'use client';

import React, { useState } from 'react';

interface WishFormProps {
    onSendWish: (message: string) => void;
}

export function WishForm({ onSendWish }: WishFormProps) {
    const [wish, setWish] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (wish.trim()) {
            onSendWish(wish);
            setWish('');
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-xl"
        >
            <div className="flex flex-col gap-4">
                <input
                    type="text"
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    placeholder="Make a wish..."
                    className="bg-transparent border border-white/30 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all w-full"
                    style={{ color: 'white' }}
                />
                <button
                    type="submit"
                    disabled={!wish.trim()}
                    className="bg-amber-500 hover:bg-amber-400 text-black font-bold py-3 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(245,158,11,0.5)] hover:shadow-[0_0_25px_rgba(245,158,11,0.8)]"
                >
                    Release Lantern
                </button>
            </div>
        </form>
    );
}
