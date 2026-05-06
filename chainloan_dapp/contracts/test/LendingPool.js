import { expect } from "chai";
import hre from "hardhat";

describe("LendingPool", function () {
  let MockERC20;
  let LendingPool;
  let collateralToken;
  let lendingPool;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await hre.ethers.getSigners();

    MockERC20 = await hre.ethers.getContractFactory("MockERC20");
    collateralToken = await MockERC20.deploy();

    LendingPool = await hre.ethers.getContractFactory("LendingPool");
    lendingPool = await LendingPool.deploy(await collateralToken.getAddress());

    // Mint some collateral to addr1
    await collateralToken.mint(addr1.address, hre.ethers.parseEther("1000"));
    // Addr1 approves lending pool
    await collateralToken.connect(addr1).approve(await lendingPool.getAddress(), hre.ethers.parseEther("1000"));
  });

  it("Should allow deposit", async function () {
    await lendingPool.connect(owner).deposit({ value: hre.ethers.parseEther("10") });
    expect(await hre.ethers.provider.getBalance(await lendingPool.getAddress())).to.equal(hre.ethers.parseEther("10"));
  });

  it("Should allow borrowing", async function () {
    // Owner deposits liquidity
    await lendingPool.connect(owner).deposit({ value: hre.ethers.parseEther("10") });

    // Addr1 borrows 1 ETH by locking 2 collateral tokens 
    // mock price is 1:1, so 2 collateral = 2 ETH value. 
    // 150% of 1 ETH = 1.5 ETH. So 2 collateral is enough.
    const initialBal = await hre.ethers.provider.getBalance(addr1.address);
    const tx = await lendingPool.connect(addr1).borrow(hre.ethers.parseEther("1"), hre.ethers.parseEther("2"));
    const receipt = await tx.wait();
    const gasUsed = receipt.gasUsed * receipt.gasPrice;

    expect(await collateralToken.balanceOf(await lendingPool.getAddress())).to.equal(hre.ethers.parseEther("2"));
    
    // Check borrow state
    const loan = await lendingPool.loans(addr1.address);
    expect(loan.borrowedAmount).to.equal(hre.ethers.parseEther("1"));
    expect(loan.collateralAmount).to.equal(hre.ethers.parseEther("2"));
  });

  it("Should allow repayment", async function () {
    await lendingPool.connect(owner).deposit({ value: hre.ethers.parseEther("10") });
    await lendingPool.connect(addr1).borrow(hre.ethers.parseEther("1"), hre.ethers.parseEther("2"));

    const totalOwed = await lendingPool.getTotalRepayment(addr1.address);
    // Repay the exact borrowed amount + interest
    await lendingPool.connect(addr1).repay({ value: totalOwed });

    const loan = await lendingPool.loans(addr1.address);
    expect(loan.borrowedAmount).to.equal(0);
    expect(loan.collateralAmount).to.equal(0);
    expect(await collateralToken.balanceOf(addr1.address)).to.equal(hre.ethers.parseEther("1000"));
  });

  it("Should allow liquidation if collateral drops", async function () {
    await lendingPool.connect(owner).deposit({ value: hre.ethers.parseEther("10") });
    await lendingPool.connect(addr1).borrow(hre.ethers.parseEther("1"), hre.ethers.parseEther("2"));

    // Drop collateral price so 2 collateral < 1.5 ETH value (150% ratio required)
    // 1 collateral = 0.5 ETH value => 2 collateral = 1 ETH value < 1.5 ETH
    await lendingPool.setMockPrice(hre.ethers.parseEther("0.5"));

    const totalOwed = await lendingPool.getTotalRepayment(addr1.address);
    
    // Owner liquidates addr1
    await lendingPool.connect(owner).liquidate(addr1.address, { value: totalOwed });

    const loan = await lendingPool.loans(addr1.address);
    expect(loan.borrowedAmount).to.equal(0);
    expect(loan.collateralAmount).to.equal(0);

    // Owner should receive the collateral
    expect(await collateralToken.balanceOf(owner.address)).to.equal(hre.ethers.parseEther("1000002")); // 1000000 initial + 2 liquidated
  });
});
