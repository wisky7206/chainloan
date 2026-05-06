import React, { createContext, useState, useEffect, useRef } from "react";
import { ethers } from "ethers";
import LendingPoolABI from "../abis/LendingPool.json";

export const Web3Context = createContext();

// When multiple wallet extensions are installed (Rabby, Coinbase, Brave Wallet, etc.),
// window.ethereum gets hijacked by a wallet aggregator (evmAsk).
// This helper finds the actual MetaMask provider from the providers array.
function getMetaMaskProvider() {
  if (!window.ethereum) return null;

  // If window.ethereum.providers exists, it means multiple wallets are installed.
  // Find the one that is MetaMask.
  if (window.ethereum.providers?.length) {
    const metamaskProvider = window.ethereum.providers.find((p) => p.isMetaMask && !p.isRabby);
    if (metamaskProvider) return metamaskProvider;
  }

  // Fallback: if window.ethereum itself is MetaMask
  if (window.ethereum.isMetaMask) return window.ethereum;

  // Last resort: return whatever is there
  return window.ethereum;
}

export const Web3Provider = ({ children }) => {
  const [account, setAccount] = useState("");
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [network, setNetwork] = useState(null);
  const ethProviderRef = useRef(null);
  
  // Sepolia Chain ID (Hex)
  const SEPOLIA_CHAIN_ID = "0xaa36a7";

  // Using the actual deployed address from contact.md
  const CONTRACT_ADDRESS = "0xa1387b253d8a070A111b31CB966Bc4C34d3899A0"; 

  // Get the correct provider once
  const getProvider = () => {
    if (!ethProviderRef.current) {
      ethProviderRef.current = getMetaMaskProvider();
    }
    return ethProviderRef.current;
  };

  const switchToSepolia = async () => {
    const eth = getProvider();
    if (!eth) return false;
    try {
      await eth.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_CHAIN_ID }],
      });
      return true;
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await eth.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: SEPOLIA_CHAIN_ID,
                chainName: 'Sepolia',
                rpcUrls: ['https://rpc.sepolia.org'],
                nativeCurrency: {
                  name: 'Sepolia ETH',
                  symbol: 'SEP',
                  decimals: 18,
                },
                blockExplorerUrls: ['https://sepolia.etherscan.io'],
              },
            ],
          });
          return true;
        } catch (addError) {
          console.error("Failed to add Sepolia network", addError);
          return false;
        }
      }
      console.error("Failed to switch to Sepolia network", switchError);
      return false;
    }
  };

  const setupEthers = async (accountAddress) => {
    const eth = getProvider();
    if (!eth) return;
    const web3Provider = new ethers.BrowserProvider(eth);
    setProvider(web3Provider);
    const web3Signer = await web3Provider.getSigner();
    setSigner(web3Signer);

    const net = await web3Provider.getNetwork();
    
    const currentChainIdHex = "0x" + net.chainId.toString(16);
    setNetwork(net.chainId.toString());

    if (currentChainIdHex !== SEPOLIA_CHAIN_ID && currentChainIdHex !== "0x7a69") { 
      const switched = await switchToSepolia();
      if (!switched) {
        alert("Please switch your network to Sepolia to use this DApp.");
        return;
      }
    }

    const lendingContract = new ethers.Contract(CONTRACT_ADDRESS, LendingPoolABI, web3Signer);
    setContract(lendingContract);
    setAccount(accountAddress);
  };

  const connectWallet = async () => {
    const eth = getProvider();
    if (eth) {
      try {
        const accounts = await eth.request({ method: "eth_requestAccounts" });
        if (accounts.length > 0) {
           await setupEthers(accounts[0]);
        }
      } catch (err) {
        console.error("Wallet connection failed", err);
        if (err.code === 4001) {
          alert("Please connect to MetaMask.");
        } else if (err.code === -32002) {
          alert("A connection request is already pending. Please open MetaMask to approve it.");
        } else {
          alert(err.message || "Something went wrong connecting to MetaMask.");
        }
      }
    } else {
      alert("Please install MetaMask via your browser extension store!");
    }
  };

  // Check for existing connection on mount
  useEffect(() => {
    const checkIfConnected = async () => {
      const eth = getProvider();
      if (eth) {
        try {
          const accounts = await eth.request({ method: "eth_accounts" });
          if (accounts.length > 0) {
            setupEthers(accounts[0]);
          }
        } catch (e) {
          console.error("Failed to check existing session", e);
        }
      }
    };
    checkIfConnected();
  }, []);

  useEffect(() => {
    const eth = getProvider();
    if (eth) {
      eth.on("accountsChanged", (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        } else {
          setAccount("");
          setSigner(null);
          setContract(null);
        }
      });
      eth.on("chainChanged", (chainId) => {
        setNetwork(BigInt(chainId).toString());
      });
    }
  }, []);

  return (
    <Web3Context.Provider value={{ account, provider, signer, contract, network, connectWallet }}>
      {children}
    </Web3Context.Provider>
  );
};
