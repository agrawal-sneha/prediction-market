const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PredictionMarket", function () {
    let predictionMarket;
    let owner;
    let addr1;
    let addr2;

    beforeEach(async function () {
        [owner, addr1, addr2] = await ethers.getSigners();
        const PredictionMarket = await ethers.getContractFactory("PredictionMarket");
        predictionMarket = await PredictionMarket.deploy();
    });

    it("Should create a market", async function () {
        await predictionMarket.createMarket("Will ETH hit 10k?", 3600, { value: ethers.parseEther("0.1") });
        const market = await predictionMarket.markets(0);
        expect(market.question).to.equal("Will ETH hit 10k?");
        expect(market.totalLiquidity).to.equal(ethers.parseEther("0.1"));
    });

    it("Should allow buying YES shares", async function () {
        await predictionMarket.createMarket("Will ETH hit 10k?", 3600, { value: ethers.parseEther("1") });

        // Buy 0.1 ETH worth of YES
        await predictionMarket.connect(addr1).buyShares(0, true, { value: ethers.parseEther("0.1") });

        const shares = await predictionMarket.shares(0, addr1.address);
        expect(shares.yesShares).to.be.gt(0);
    });

    it("Should allow resolving and claiming", async function () {
        await predictionMarket.createMarket("Will ETH hit 10k?", 3600, { value: ethers.parseEther("1") });

        const { time } = require("@nomicfoundation/hardhat-network-helpers");

        // Addr1 buys YES
        await predictionMarket.connect(addr1).buyShares(0, true, { value: ethers.parseEther("0.1") });

        // Advance time to allow resolution
        await time.increase(3601);

        // Resolve YES
        await predictionMarket.resolveMarket(0, true);

        // Claim
        const balanceBefore = await ethers.provider.getBalance(addr1.address);
        await predictionMarket.connect(addr1).claimWinnings(0);
        const balanceAfter = await ethers.provider.getBalance(addr1.address);

        expect(balanceAfter).to.be.gt(balanceBefore);
    });
});
