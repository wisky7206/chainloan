# Project Plan: ChainLoan - Decentralized Loan Marketplace

## Overview
[cite_start]ChainLoan is a Web3 Decentralized Application (DApp) facilitating peer-to-peer lending and borrowing on the Ethereum blockchain[cite: 23]. [cite_start]It removes intermediaries using smart contracts to automate loan agreements[cite: 13]. The frontend must feature a sleek, flat design with absolutely no gradients—focusing on solid colors, crisp typography, and high usability.

## Tech Stack
* **Smart Contracts:** Solidity
* **Development Framework:** Hardhat 
* [cite_start]**Testing:** Chai / Mocha [cite: 39]
* [cite_start]**Frontend Interface:** React.js [cite: 35]
* **Styling:** Tailwind CSS (configured for flat design)
* [cite_start]**Web3 Integration:** Ethers.js [cite: 47]
* [cite_start]**Wallet Provider:** MetaMask [cite: 47]
* **Testnet:** Ethereum Sepolia

---

## Phase 1: Project Setup & Architecture Configuration
[cite_start]**Goal:** Initialize the monorepo containing both the Hardhat backend and the React frontend[cite: 35].

### Task 1.1: Initialize Repository
* Create the root project folder `chainloan-dapp`.
* Initialize a Node.js project.

### Task 1.2: Setup Hardhat Environment
* Initialize a Hardhat project in a `contracts` directory.
* Install dependencies: `hardhat`, `ethers`, `chai`.
* Install OpenZeppelin contracts for secure math.

### Task 1.3: Setup React Frontend
* Initialize a React application using Vite in a `frontend` directory.
* Install Web3 dependencies: `ethers`.
* Install UI dependencies: `tailwindcss`, `lucide-react` (for sleek, minimalist icons).

### Task 1.4: Configure Sepolia Network
* Update `hardhat.config.js` with the Sepolia RPC URL and a deployer private key placeholder.

---

## Phase 2: Smart Contract Development (LendingPool.sol)
[cite_start]**Goal:** Write the core business logic using Algorithmic Solidity Contracts[cite: 28].

### Task 2.1: Contract Setup & Lender Deposit
* Create `LendingPool.sol`.
* [cite_start]Create a `deposit()` function that accepts ETH[cite: 31].
* [cite_start]Update the internal pool balance and issue a receipt token[cite: 31].

### Task 2.2: Implement Borrowing Logic
* Create a `borrow()` function.
* [cite_start]Verify 150% collateral via a mock price oracle[cite: 31].
* [cite_start]Lock the collateral and send the loan amount to the borrower[cite: 31].

### Task 2.3: Implement Repayment & Liquidation
* [cite_start]Create a `repay()` function to calculate total repayment and return collateral[cite: 31].
* [cite_start]Create a `liquidate()` function triggered when the collateral ratio drops[cite: 31].

---

## Phase 3: Smart Contract Testing & Deployment
**Goal:** Ensure financial logic is robust before deploying to Sepolia.

### Task 3.1: Unit Testing
* [cite_start]Write Chai/Mocha tests for `deposit`, `borrow`, `repay`, and `liquidate`[cite: 39].

### Task 3.2: Sepolia Deployment
* Deploy `LendingPool.sol` to the Sepolia testnet.
* [cite_start]Export the ABI and contract address to the React frontend folder[cite: 47].

---

## Phase 4: Frontend Development (React + Tailwind CSS)
**Goal:** Build a sleek, minimalist Web3 User Interface with a strict flat design system (no gradients, solid background colors, high-contrast text, sharp borders).

### Task 4.1: Design System & Tailwind Configuration
* Configure `tailwind.config.js` with a monochromatic primary palette (e.g., pure black `#000000`, white `#FFFFFF`, and a single flat accent color like a stark blue `#2563EB`).
* Disable all default gradient utilities in Tailwind to enforce the design rule.
* Set global typography to a clean sans-serif font (e.g., Inter or Roboto).

### Task 4.2: Global State & Web3 Context
* Create a `Web3Context.js` to manage the global state for the user's wallet address, network status (Sepolia), and live contract data.
* Implement Ethers.js logic to read contract state continuously.

### Task 4.3: Navbar & MetaMask Connection
* Build a stark, top-navigation bar featuring the ChainLoan logo text.
* [cite_start]Create a flat 'Connect Wallet' button[cite: 31]. 
* [cite_start]Display the user's truncated public address once connected (e.g., `0x1234...abcd`)[cite: 31].
* Add a flat badge indicating the current network (must flag red if not on Sepolia).

### Task 4.4: Loan Dashboard Layout
* Design the main dashboard with a grid layout utilizing flat, solid-colored cards with subtle 1px solid borders (no drop shadows).
* [cite_start]Build a "Portfolio Summary" card displaying active deposits, active loans, and accrued interest[cite: 31].
* [cite_start]Ensure all data points are dynamically fetched from the blockchain[cite: 31].

### Task 4.5: Lender Interface (Deposit)
* Create a dedicated section for lenders using a clean input field for ETH amounts.
* Build a stark "Deposit" action button.
* Implement form validation to prevent submitting empty or negative values.

### Task 4.6: Borrower Interface (Loan Request)
* Create the borrowing UI with two distinct inputs: Collateral Amount and Requested Loan.
* Build a dynamic "Health Factor" indicator (progress bar using flat solid colors: green for >150%, red for <150%) that updates as the user types.
* [cite_start]Wire up the "Request Loan" button to the smart contract[cite: 31].

### Task 4.7: Repayment & Management UI
* Build a list view of the user's active loans.
* [cite_start]Include a precise calculation of the total repayment required[cite: 31].
* [cite_start]Add a "Repay Loan" button to trigger the transaction and unlock collateral[cite: 31].

---

## Phase 5: Integration & Final Polish
**Goal:** Connect the flat UI components to the smart contract logic and ensure smooth UX.

### Task 5.1: Transaction Lifecycle UX
* Implement flat "Toast" notifications (solid colored rectangles at the bottom right) to show transaction states: "Pending in MetaMask", "Mining on Sepolia", and "Transaction Successful".

### Task 5.2: Error Handling
* [cite_start]Map smart contract revert messages (e.g., "Insufficient Collateral") to clean, user-friendly UI alerts[cite: 39].