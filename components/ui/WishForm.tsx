'use client';

import React, { useState } from 'react';

interface WishFormProps {
    onSendWish: (message: string) => void;
}

export function WishForm({ onSendWish }: WishFormProps) {
    const [wish, setWish] = useState('');
    const [hasSent, setHasSent] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (wish.trim()) {
            onSendWish(wish);
            setWish('');
            setHasSent(true);
        }
    };

    const handleShareTwitter = () => {
        const text = "I just released a lantern of hope in Sky of Hopes 2026! 🏮✨ Write your new year wish here:";
        const url = window.location.href;
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
    };

    const handleShareWhatsApp = () => {
        const text = "I just released a lantern of hope in Sky of Hopes 2026! 🏮✨ Write your new year wish here: " + window.location.href;
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    };

    if (hasSent) {
        return (
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-xl text-center animate-fade-in">
                <h3 className="text-xl font-bold text-amber-100 mb-4">Wish Released! 🏮</h3>
                <p className="text-white/80 mb-6">Your hope is now floating in the digital sky.</p>

                <div className="flex gap-3 justify-center mb-6">
                    <button
                        onClick={handleShareTwitter}
                        className="bg-black text-white p-3 rounded-full hover:bg-gray-800 transition-colors"
                        title="Share on X"
                    >
                        𝕏
                    </button>
                    <button
                        onClick={handleShareWhatsApp}
                        className="bg-[#25D366] text-white p-3 rounded-full hover:bg-[#128C7E] transition-colors"
                        title="Share on WhatsApp"
                    >
                        WA
                    </button>
                </div>

                <button
                    onClick={() => setHasSent(false)}
                    className="text-amber-300 hover:text-amber-200 text-sm underline underline-offset-4"
                >
                    Make another wish
                </button>
            </div>
        );
    }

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
