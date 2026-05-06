# ChainLoan — Architecture & sequence diagrams (Mermaid / draw.io)

Import into **draw.io / diagrams.net**: **Arrange → Insert → Advanced → Mermaid** (or **File → Import** depending on version). Paste each fenced `mermaid` block separately.

---

## 1. System architecture

**What it shows:** Layers from the user down to Sepolia: the React app (routes, tab UIs, contexts), how ABIs bind to deployed contracts, and how `LendingPool` owns `ReceiptToken` and pulls collateral from `MockERC20`. Arrows are logical dependencies and data flow, not every import.

**How to read it:** `Web3Context` is the bridge: it exposes the ethers `Contract` for `LendingPool` and the signer talks to MetaMask. `ToastContext` is separate; it links successful txs to Sepolia Etherscan. RPC (e.g. Alchemy in `.env`) backs read calls; writes go through the wallet.

```mermaid
flowchart TB
    subgraph User["User (Browser + MetaMask)"]
        UI["Web Interface"]
        Wallet["MetaMask Wallet"]
    end

    subgraph Frontend["Frontend Layer (React 19 + Vite)"]
        subgraph Routing["React Router"]
            Landing["LandingPage.jsx"]
            Dashboard["DashboardPage.jsx"]
        end

        subgraph Components["UI Components"]
            LendUI["LenderInterface.jsx"]
            BorrowUI["BorrowerInterface.jsx"]
            RepayUI["RepaymentInterface.jsx"]
            Navbar["Navbar.jsx"]
        end

        subgraph Contexts["State Management"]
            Web3Ctx["Web3Context.jsx"]
            ToastCtx["ToastContext.jsx"]
        end

        subgraph Assets["Contract ABIs"]
            LendingABI["LendingPool.json"]
            ERC20ABI["ERC20.json"]
        end
    end

    subgraph Blockchain["Blockchain Layer (Sepolia Testnet)"]
        subgraph SmartContracts["Smart Contracts (Solidity)"]
            LendingPool["LendingPool.sol"]
            ReceiptToken["ReceiptToken (ERC20)"]
            MockToken["MockERC20.sol"]
        end
    end

    subgraph External["External Services"]
        Alchemy["Alchemy RPC"]
        Etherscan["Sepolia Etherscan"]
    end

    UI --> Landing
    UI --> Dashboard
    Dashboard --> LendUI
    Dashboard --> BorrowUI
    Dashboard --> RepayUI

    LendUI --> Web3Ctx
    BorrowUI --> Web3Ctx
    RepayUI --> Web3Ctx
    Navbar --> Web3Ctx

    Web3Ctx --> Wallet
    Web3Ctx --> LendingABI
    Web3Ctx --> ERC20ABI

    LendingABI --> LendingPool
    ERC20ABI --> MockToken

    LendingPool --> ReceiptToken
    LendingPool --> MockToken

    Web3Ctx --> Alchemy
    ToastCtx --> Etherscan
```

**App shell** (not drawn): `ToastProvider` → `Web3Provider` → `Router` → `AppLayout` ([`frontend/src/App.jsx`](../frontend/src/App.jsx)).

---

## 2. Sequence — loan borrowing flow

**What it shows:** End-to-end path for a borrower: wallet connect, then **two transactions**—first ERC-20 `approve` so the pool can pull MOCK, then `LendingPool.borrow` which checks the 150% ratio, pulls collateral, and sends ETH.

**Why it differs from a single “borrow” call:** The UI implements Step 1 / Step 2 (`BorrowerInterface.jsx`); `approve` is on the MOCK token contract, not on `Web3Context` as a named method.

```mermaid
sequenceDiagram
    actor User
    participant UI as BorrowerInterface.jsx
    participant Web3 as Web3Context
    participant Wallet as MetaMask
    participant Mock as MockERC20.sol
    participant Pool as LendingPool.sol

    User->>UI: Connect wallet (via Navbar)
    UI->>Web3: connectWallet()
    Web3->>Wallet: eth_requestAccounts
    Wallet-->>Web3: BrowserProvider + Signer
    Web3-->>UI: Account + LendingPool contract

    User->>UI: Enter borrow + collateral amounts
    User->>UI: Step 1 — Approve MOCK
    UI->>Mock: approve(pool, collateralAmount)
    Mock-->>UI: Approval mined

    User->>UI: Step 2 — Request Loan
    UI->>Pool: borrow(borrowAmount, collateralAmount)
    Pool->>Pool: Enforce 150% collateral ratio
    Pool->>Mock: transferFrom(borrower, pool, collateral)
    Mock-->>Pool: Collateral locked
    Pool->>User: ETH sent to borrower
    Pool-->>UI: Transaction receipt
    UI-->>User: Toast success (ToastContext)
```

---

## 3. Sequence — lender deposit flow

**What it shows:** Lender supplies ETH with `deposit()` payable on `LendingPool`. The pool mints clETH (`ReceiptToken`) 1:1 with ETH deposited. MetaMask signs the tx; the UI waits for confirmation and shows a toast with the tx hash.

**Note:** The frontend calls `contract.deposit({ value: ethers.parseEther(amount) })`—there is no separate `depositETH` helper on context.

```mermaid
sequenceDiagram
    actor Lender
    participant UI as LenderInterface.jsx
    participant Web3 as Web3Context
    participant Wallet as MetaMask
    participant Pool as LendingPool.sol
    participant Receipt as ReceiptToken

    Lender->>UI: Enter ETH amount + submit
    UI->>Pool: deposit() with msg.value
    Wallet->>Pool: Route signed tx (ETH)
    Pool->>Pool: Update pool accounting
    Pool->>Receipt: mint(lender, shares)
    Receipt-->>Pool: clETH minted
    Pool-->>Wallet: Tx receipt
    Wallet-->>UI: wait() resolves
    UI->>UI: updateToast success + Etherscan link
    UI-->>Lender: Success notification
```

---

## 4. Sequence — loan repayment flow

**What it shows:** Read path: `loans(account)` for struct fields, `getTotalRepayment(account)` for principal + 5% APR interest. Write path: single `repay()` with `msg.value` equal to the total due; when fully paid, the pool returns MOCK collateral via `IERC20.transfer`.

**Note:** There is no `loanId`—the mapping is `loans[msg.sender]` in the contract.

```mermaid
sequenceDiagram
    actor Borrower
    participant UI as RepaymentInterface.jsx
    participant Web3 as Web3Context
    participant Wallet as MetaMask
    participant Pool as LendingPool.sol
    participant Mock as MockERC20.sol

    Borrower->>UI: Open dashboard / repay tab
    UI->>Pool: loans(account)
    Pool-->>UI: borrowedAmount, collateralAmount
    UI->>Pool: getTotalRepayment(account)
    Pool-->>UI: Principal + accrued interest (wei)
    UI-->>Borrower: Display total due

    Borrower->>UI: Repay full amount
    UI->>Pool: repay() with msg.value = totalOwed
    Wallet->>Pool: Signed tx
    Pool->>Pool: Verify payment + close loan
    Pool->>Mock: transfer(borrower, collateral)
    Mock-->>Pool: Collateral returned
    Pool-->>Wallet: Tx receipt
    Wallet-->>UI: wait() resolves
    UI-->>Borrower: Toast success
```

---

## Source files

| Area | Path |
|------|------|
| Lending pool + receipt token | [`contracts/contracts/LendingPool.sol`](../contracts/contracts/LendingPool.sol) |
| Collateral token | [`contracts/contracts/MockERC20.sol`](../contracts/contracts/MockERC20.sol) |
| Wallet + contract binding | [`frontend/src/context/Web3Context.jsx`](../frontend/src/context/Web3Context.jsx) |
| ABIs | [`frontend/src/abis/`](../frontend/src/abis/) |
