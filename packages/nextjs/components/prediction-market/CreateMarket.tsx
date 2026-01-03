"use client";

import { useState } from "react";
import { parseEther } from "viem";
import { useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

export const CreateMarket = () => {
    const [question, setQuestion] = useState("");
    const [duration, setDuration] = useState("3600"); // Default 1 hour
    const [initialLiquidity, setInitialLiquidity] = useState("0.1");

    const { writeContractAsync: createMarket } = useScaffoldWriteContract("PredictionMarket");

    const handleCreate = async () => {
        try {
            await createMarket({
                functionName: "createMarket",
                args: [question, BigInt(duration)],
                value: parseEther(initialLiquidity),
            });
            setQuestion("");
        } catch (e) {
            console.error("Error creating market:", e);
        }
    };

    return (
        <div className="bg-secondary rounded-xl p-6 border border-base-300 shadow-lg w-full max-w-md">
            <div className="flex items-center gap-2 mb-6">
                <div className="bg-primary/20 p-2 rounded-lg">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                </div>
                <h2 className="text-xl font-bold">Create Market</h2>
            </div>

            <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold uppercase text-base-content/40 tracking-wider">Question</label>
                    <input
                        type="text"
                        placeholder="e.g. Will ETH hit $10k in 2026?"
                        className="bg-base-100 border border-base-300 rounded-lg px-4 py-3 outline-none focus:border-primary transition-colors text-sm"
                        value={question}
                        onChange={e => setQuestion(e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold uppercase text-base-content/40 tracking-wider">Duration (s)</label>
                        <input
                            type="number"
                            className="bg-base-100 border border-base-300 rounded-lg px-4 py-3 outline-none focus:border-primary transition-colors text-sm"
                            value={duration}
                            onChange={e => setDuration(e.target.value)}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold uppercase text-base-content/40 tracking-wider">Liquidity (ETH)</label>
                        <input
                            type="number"
                            step="0.01"
                            className="bg-base-100 border border-base-300 rounded-lg px-4 py-3 outline-none focus:border-primary transition-colors text-sm"
                            value={initialLiquidity}
                            onChange={e => setInitialLiquidity(e.target.value)}
                        />
                    </div>
                </div>

                <button
                    className="w-full py-3 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/20 transition-all mt-2 active:scale-[0.98]"
                    onClick={handleCreate}
                >
                    Launch Market
                </button>
            </div>
        </div>
    );
};
