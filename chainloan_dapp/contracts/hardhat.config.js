import "dotenv/config";
import "@nomicfoundation/hardhat-toolbox";

// Bypass SSL errors explicitly for certain macOS/Node setups having issuer cert issues 
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

/** @type import('hardhat/config').HardhatUserConfig */
export default {
  solidity: "0.8.20",
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "https://rpc.sepolia.org",
      accounts: [process.env.PRIVATE_KEY || "0x0000000000000000000000000000000000000000000000000000000000000000"]
    }
  }
};
