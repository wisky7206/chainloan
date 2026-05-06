import hre from "hardhat";

async function main() {
  console.log("Deploying contracts to the local Hardhat network...");

  // Deploy Mock ERC20 Token (Collateral)
  const MockERC20 = await hre.ethers.getContractFactory("MockERC20");
  const collateralToken = await MockERC20.deploy();
  await collateralToken.waitForDeployment();
  const collateralAddress = await collateralToken.getAddress();
  console.log(`✅ MockERC20 deployed to: ${collateralAddress}`);

  // Deploy LendingPool
  const LendingPool = await hre.ethers.getContractFactory("LendingPool");
  const lendingPool = await LendingPool.deploy(collateralAddress);
  await lendingPool.waitForDeployment();
  const lendingPoolAddress = await lendingPool.getAddress();
  console.log(`✅ LendingPool deployed to: ${lendingPoolAddress}`);

  console.log("\n=======================================================");
  console.log("🎯 IMPORTANT: Update the CONTRACT_ADDRESS in frontend/src/context/Web3Context.jsx");
  console.log(`with this address: ${lendingPoolAddress}`);
  console.log("=======================================================\n");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
