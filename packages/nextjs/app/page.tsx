"use client";

import { useScaffoldReadContract } from "~~/hooks/scaffold-eth";
import { CreateMarket } from "~~/components/prediction-market/CreateMarket";
import { MarketCard } from "~~/components/prediction-market/MarketCard";

const Home = () => {
  const { data: nextMarketId } = useScaffoldReadContract({
    contractName: "PredictionMarket",
    functionName: "nextMarketId",
  });

  const marketIds = nextMarketId ? Array.from({ length: Number(nextMarketId) }, (_, i) => BigInt(i)).reverse() : [];

  return (
    <div className="flex flex-col min-h-screen bg-base-100">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-primary/10 to-transparent py-16 px-5 border-b border-base-300">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
          <div className="bg-primary/20 text-primary px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
            Beta Live on Base
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tight mb-6">
            The Future of <span className="text-primary">Prediction</span>
          </h1>
          <p className="text-xl text-base-content/60 max-w-2xl">
            Trade on world events, sports, and markets. Decentralized, transparent, and built on Base.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto w-full px-5 py-12">
        <div className="flex flex-col lg:flex-row gap-10">

          {/* Market Feed */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <span className="w-2 h-8 bg-primary rounded-full"></span>
                Active Markets
              </h2>
              <div className="flex gap-2">
                <span className="badge badge-outline opacity-50">Trending</span>
                <span className="badge badge-primary">Newest</span>
              </div>
            </div>

            {marketIds.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {marketIds.map((id) => (
                  <MarketCard key={id.toString()} marketId={id} />
                ))}
              </div>
            ) : (
              <div className="bg-secondary rounded-2xl p-12 text-center border border-dashed border-base-300">
                <p className="text-lg text-base-content/40 mb-4 font-medium">No markets found.</p>
                <p className="text-sm text-base-content/30">Be the first to create a prediction market!</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:w-96 flex flex-col gap-8">
            <CreateMarket />

            <div className="bg-secondary rounded-xl p-6 border border-base-300 shadow-lg">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4M12 8h.01" />
                </svg>
                How it works
              </h3>
              <ul className="text-sm space-y-4 text-base-content/70">
                <li className="flex gap-3">
                  <span className="bg-base-100 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20 shrink-0">1</span>
                  <span>Connect your wallet and get some ETH on Base Sepolia.</span>
                </li>
                <li className="flex gap-3">
                  <span className="bg-base-100 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20 shrink-0">2</span>
                  <span>Buy YES or NO shares in any active market.</span>
                </li>
                <li className="flex gap-3">
                  <span className="bg-base-100 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20 shrink-0">3</span>
                  <span>Wait for the event to resolve and claim your winnings!</span>
                </li>
              </ul>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Home;
