// SPDX-License-Identifier: MIT
pragma solidity >=0.8.0 <0.9.0;

import "hardhat/console.sol";

contract PredictionMarket {
    
    struct Market {
        uint256 id;
        string question;
        uint256 endTime;
        uint256 yesPool;
        uint256 noPool;
        uint256 totalLiquidity;
        bool resolved;
        bool outcome; // true = YES, false = NO
        address creator;
    }

    struct Shares {
        uint256 yesShares;
        uint256 noShares;
    }

    uint256 public nextMarketId;
    mapping(uint256 => Market) public markets;
    mapping(uint256 => mapping(address => Shares)) public shares;

    event MarketCreated(uint256 indexed id, string question, address creator);
    event SharesPurchased(uint256 indexed marketId, address indexed buyer, bool isYes, uint256 amount, uint256 cost);
    event MarketResolved(uint256 indexed marketId, bool outcome);
    event WinningsClaimed(uint256 indexed marketId, address indexed user, uint256 amount);

    // Simple AMM Price: Cost = (Pool_Other / (Pool_Target + Amount)) * Amount ? 
    // Actually, let's use a simpler CPMM: k = yes * no.
    // To buy YES, you add ETH to the pool. 
    // Wait, standard CPMM for prediction markets is usually:
    // You put in DAI (or ETH), you get YES and NO tokens. You sell the NO tokens back to the pool for more YES tokens.
    // Let's implement that logic abstractly.
    
    // SIMPLIFIED LOGIC FOR MVP:
    // Price of YES = yesPool / (yesPool + noPool)
    // This is a "parimutuel" style or simple ratio, but let's try to make it feel like an AMM.
    // Let's stick to: Users buy "YES" shares. The price increases as more people buy YES.
    // We will use a Constant Product formula: yesPool * noPool = k
    // Initial Liquidity: 1000 YES, 1000 NO.
    
    function createMarket(string memory _question, uint256 _duration) public payable {
        require(msg.value > 0, "Must provide initial liquidity");
        
        uint256 initialShares = msg.value * 100; // 1 ETH = 100 Shares initial pricing roughly
        
        markets[nextMarketId] = Market({
            id: nextMarketId,
            question: _question,
            endTime: block.timestamp + _duration,
            yesPool: initialShares,
            noPool: initialShares,
            totalLiquidity: msg.value,
            resolved: false,
            outcome: false,
            creator: msg.sender
        });

        emit MarketCreated(nextMarketId, _question, msg.sender);
        nextMarketId++;
    }

    function getPrice(uint256 marketId, bool isYes) public view returns (uint256) {
        Market storage m = markets[marketId];
        if (m.yesPool == 0 || m.noPool == 0) return 0;
        
        // Price of 1 share = Pool_Other / Pool_Target (roughly)
        // Or simply: Probability = Pool_Other / (Pool_Yes + Pool_No)
        // If Yes Pool is small (scarce), Price is High? No, AMM works opposite usually for tokens.
        // If I buy YES, I take YES out of pool? No, prediction market is different.
        
        // Let's use the standard: Probability(Yes) = NoPool / (YesPool + NoPool)
        // If lots of people buy YES, YesPool decreases (scarcity)? 
        // OR: We mint YES/NO pairs. User keeps YES, returns NO.
        // So NO pool increases, YES pool stays same (user took it).
        // So Probability(Yes) = NoPool / (YesPool + NoPool) increases.
        
        uint256 numerator = isYes ? m.noPool : m.yesPool;
        return (numerator * 1e18) / (m.yesPool + m.noPool);
    }

    function buyShares(uint256 marketId, bool isYes) public payable {
        require(msg.value > 0, "Send ETH to buy shares");
        Market storage m = markets[marketId];
        require(!m.resolved, "Market already resolved");
        
        // 1. Mint YES+NO pairs equivalent to ETH value (simplified 1:1 for now)
        // In a real system, we'd use a collateral token. Here we use ETH.
        // Let's say 1 Wei = 1 Share Pair.
        uint256 sharesMinted = msg.value; 
        
        // 2. User wants 'isYes'. So they keep YES, and swap NO back to the pool for more YES.
        // This is complex for a 1-file MVP.
        
        // ALTERNATIVE SIMPLER MODEL: Parimutuel / Ratio
        // You just buy shares. Price is determined at the end? No, users want fixed odds.
        
        // LET'S GO WITH: Fixed Price based on current ratio, but slippage updates it.
        // We will simulate the "Swap NO for YES" logic.
        // k = yesPool * noPool
        // User puts in 'sharesMinted' of NO (which they don't want).
        // newNoPool = noPool + sharesMinted
        // newYesPool = k / newNoPool
        // yesSharesOut = yesPool - newYesPool
        // Total YES user gets = sharesMinted (from mint) + yesSharesOut (from swap)
        
        uint256 poolToSellTo = isYes ? m.noPool : m.yesPool; // We sell the unwanted side
        uint256 poolToBuyFrom = isYes ? m.yesPool : m.noPool; // We buy the wanted side
        
        uint256 k = poolToSellTo * poolToBuyFrom;
        uint256 newPoolToSellTo = poolToSellTo + sharesMinted;
        uint256 newPoolToBuyFrom = k / newPoolToSellTo;
        
        uint256 sharesOut = poolToBuyFrom - newPoolToBuyFrom;
        uint256 totalSharesUserReceives = sharesMinted + sharesOut;
        
        // Update Pools
        if (isYes) {
            m.noPool = newPoolToSellTo;
            m.yesPool = newPoolToBuyFrom;
            shares[marketId][msg.sender].yesShares += totalSharesUserReceives;
        } else {
            m.yesPool = newPoolToSellTo;
            m.noPool = newPoolToBuyFrom;
            shares[marketId][msg.sender].noShares += totalSharesUserReceives;
        }
        
        m.totalLiquidity += msg.value;
        
        emit SharesPurchased(marketId, msg.sender, isYes, totalSharesUserReceives, msg.value);
    }

    function resolveMarket(uint256 marketId, bool _outcome) public {
        Market storage m = markets[marketId];
        require(msg.sender == m.creator, "Only creator can resolve"); // Simplified oracle
        require(!m.resolved, "Already resolved");
        require(block.timestamp >= m.endTime, "Not ended yet"); // Optional constraint
        
        m.resolved = true;
        m.outcome = _outcome;
        
        emit MarketResolved(marketId, _outcome);
    }

    function claimWinnings(uint256 marketId) public {
        Market storage m = markets[marketId];
        require(m.resolved, "Market not resolved");
        
        uint256 userShares;
        if (m.outcome) {
            userShares = shares[marketId][msg.sender].yesShares;
            shares[marketId][msg.sender].yesShares = 0;
        } else {
            userShares = shares[marketId][msg.sender].noShares;
            shares[marketId][msg.sender].noShares = 0;
        }
        
        require(userShares > 0, "No winning shares");
        
        // Payout: In a full CPMM, each winning share is worth 1 unit of collateral (ETH).
        // Because we minted 1 Pair for 1 Unit of Collateral.
        // So payout is simply userShares * 1 (in wei).
        // Check if contract has enough ETH (it should, plus fees/slippage left over).
        
        uint256 payout = userShares;
        require(address(this).balance >= payout, "Contract insolvent");
        
        payable(msg.sender).transfer(payout);
        emit WinningsClaimed(marketId, msg.sender, payout);
    }
}
