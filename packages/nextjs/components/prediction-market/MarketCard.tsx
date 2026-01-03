"use client";

import { useState } from "react";
import { parseEther, formatEther } from "viem";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

export const MarketCard = ({ marketId }: { marketId: bigint }) => {
    const [buyAmount, setBuyAmount] = useState("0.01");

    const { data: market } = useScaffoldReadContract({
        contractName: "PredictionMarket",
        functionName: "markets",
        args: [marketId],
    });

    const { writeContractAsync: buyShares } = useScaffoldWriteContract("PredictionMarket");
    const { writeContractAsync: resolveMarket } = useScaffoldWriteContract("PredictionMarket");
    const { writeContractAsync: claimWinnings } = useScaffoldWriteContract("PredictionMarket");

    if (!market) return <div className="skeleton w-full h-48 rounded-xl"></div>;

    const [id, question, endTime, yesPool, noPool, totalLiquidity, resolved, outcome, creator] = market;

    const totalPool = yesPool + noPool;
    const yesProb = totalPool > 0n ? Number((yesPool * 100n) / totalPool) : 50;
    const noProb = 100 - yesProb;

    const handleBuy = async (isYes: boolean) => {
        try {
            await buyShares({
                functionName: "buyShares",
                args: [marketId, isYes],
                value: parseEther(buyAmount),
            });
        } catch (e) {
            console.error(e);
        }
    };

    const handleResolve = async (result: boolean) => {
        try {
            await resolveMarket({
                functionName: "resolveMarket",
                args: [marketId, result],
            });
        } catch (e) {
            console.error(e);
        }
    };

    const handleClaim = async () => {
        try {
            await claimWinnings({
                functionName: "claimWinnings",
                args: [marketId],
            });
        } catch (e) {
            console.error(e);
        }
    };

    const isEnded = Number(endTime) < Date.now() / 1000;

    return (
        <div className="bg-secondary rounded-xl p-6 border border-base-300 hover:border-primary transition-all shadow-lg flex flex-col gap-4">
            <div className="flex justify-between items-start gap-4">
                <h3 className="text-lg font-bold leading-tight flex-1">{question}</h3>
                <div className="bg-base-300 p-2 rounded-lg">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                        <path d="M12 20V10" />
                        <path d="M18 20V4" />
                        <path d="M6 20v-4" />
                    </svg>
                </div>
            </div>

            <div className="flex flex-col gap-1">
                <div className="flex justify-between text-sm font-medium mb-1">
                    <span className="text-success">Yes {yesProb}%</span>
                    <span className="text-error">No {noProb}%</span>
                </div>
                <div className="w-full h-3 bg-base-300 rounded-full overflow-hidden flex">
                    <div className="h-full bg-success transition-all duration-500" style={{ width: `${yesProb}%` }}></div>
                    <div className="h-full bg-error transition-all duration-500" style={{ width: `${noProb}%` }}></div>
                </div>
            </div>

            <div className="flex justify-between items-center text-xs text-base-content/60">
                <span>Vol: {formatEther(totalLiquidity)} ETH</span>
                <span>Ends: {new Date(Number(endTime) * 1000).toLocaleDateString()}</span>
            </div>

            {!resolved ? (
                <div className="flex flex-col gap-3 mt-2">
                    <div className="flex gap-2">
                        <button
                            className="flex-1 py-2 rounded-lg bg-success/10 hover:bg-success/20 text-success font-bold border border-success/20 transition-colors"
                            onClick={() => handleBuy(true)}
                        >
                            Buy Yes
                        </button>
                        <button
                            className="flex-1 py-2 rounded-lg bg-error/10 hover:bg-error/20 text-error font-bold border border-error/20 transition-colors"
                            onClick={() => handleBuy(false)}
                        >
                            Buy No
                        </button>
                    </div>

                    <div className="flex items-center gap-2 bg-base-100 p-1 rounded-lg border border-base-300">
                        <input
                            type="number"
                            className="bg-transparent outline-none px-2 py-1 text-sm w-full"
                            value={buyAmount}
                            onChange={e => setBuyAmount(e.target.value)}
                            placeholder="Amount"
                        />
                        <span className="text-[10px] font-bold pr-2 text-base-content/40">ETH</span>
                    </div>

                    {isEnded && (
                        <div className="flex flex-col gap-2 mt-2 border-t border-base-300 pt-4">
                            <span className="text-[10px] uppercase font-bold text-base-content/40 tracking-wider text-center">Resolve Market</span>
                            <div className="flex gap-2">
                                <button className="btn btn-xs btn-outline btn-success flex-1" onClick={() => handleResolve(true)}>Yes</button>
                                <button className="btn btn-xs btn-outline btn-error flex-1" onClick={() => handleResolve(false)}>No</button>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="mt-2 p-3 bg-primary/10 border border-primary/20 rounded-lg flex flex-col gap-2 items-center">
                    <span className="text-sm font-bold text-primary">Outcome: {outcome ? "YES" : "NO"}</span>
                    <button className="btn btn-primary btn-sm w-full" onClick={handleClaim}>Claim Winnings</button>
                </div>
            )}
        </div>
    );
};
