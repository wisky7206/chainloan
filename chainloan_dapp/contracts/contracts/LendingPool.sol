// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract ReceiptToken is ERC20 {
    address public pool;

    modifier onlyPool() {
        require(msg.sender == pool, "Only pool can mint/burn");
        _;
    }

    constructor() ERC20("ChainLoan Receipt ETH", "clETH") {
        pool = msg.sender;
    }

    function mint(address to, uint256 amount) external onlyPool {
        _mint(to, amount);
    }

    function burn(address from, uint256 amount) external onlyPool {
        _burn(from, amount);
    }
}

contract LendingPool {
    ReceiptToken public receiptToken;
    IERC20 public collateralToken;

    uint256 public constant COLLATERAL_RATIO = 150; // 150%
    uint256 public constant PRICE_PRECISION = 1e18;
    
    uint256 public mockCollateralPrice = 1e18; // 1 Collateral = 1 ETH by default

    struct Loan {
        uint256 collateralAmount;
        uint256 borrowedAmount;
        uint256 timestamp;
    }

    mapping(address => Loan) public loans;

    constructor(address _collateralToken) {
        receiptToken = new ReceiptToken();
        collateralToken = IERC20(_collateralToken);
    }

    function setMockPrice(uint256 newPrice) external {
        mockCollateralPrice = newPrice;
    }

    function getCollateralPrice() public view returns (uint256) {
        return mockCollateralPrice;
    }

    // Task 2.1: Lender Deposit
    function deposit() external payable {
        require(msg.value > 0, "Amount must be > 0");
        receiptToken.mint(msg.sender, msg.value);
    }

    function withdraw(uint256 amount) external {
        require(amount > 0, "Amount must be > 0");
        receiptToken.burn(msg.sender, amount);
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");
    }

    // Calculates simple 5% APR interest
    function calculateInterest(address borrower) public view returns (uint256) {
        Loan memory loan = loans[borrower];
        if (loan.borrowedAmount == 0) return 0;
        uint256 timeElapsed = block.timestamp - loan.timestamp;
        
        // 5% per year 
        // interest = borrowedAmount * 5 * timeElapsed / (100 * 365 days)
        return (loan.borrowedAmount * 5 * timeElapsed) / (100 * 365 days);
    }

    function getTotalRepayment(address borrower) public view returns (uint256) {
        return loans[borrower].borrowedAmount + calculateInterest(borrower);
    }

    // Task 2.2: Borrowing Logic
    function borrow(uint256 borrowAmount, uint256 collateralAmount) external {
        require(borrowAmount > 0, "Borrow amount must be > 0");
        require(collateralAmount > 0, "Collateral must be > 0");

        // Apply interest if there's an existing loan
        uint256 pendingInterest = calculateInterest(msg.sender);
        
        Loan storage loan = loans[msg.sender];
        loan.borrowedAmount += pendingInterest; // Capitalize interest
        
        uint256 newBorrowedAmount = loan.borrowedAmount + borrowAmount;
        uint256 newCollateralAmount = loan.collateralAmount + collateralAmount;

        uint256 collateralValue = (newCollateralAmount * getCollateralPrice()) / PRICE_PRECISION;
        uint256 requiredCollateralValue = (newBorrowedAmount * COLLATERAL_RATIO) / 100;
        
        require(collateralValue >= requiredCollateralValue, "Insufficient Collateral");
        require(collateralToken.transferFrom(msg.sender, address(this), collateralAmount), "Collateral transfer failed");

        loan.collateralAmount = newCollateralAmount;
        loan.borrowedAmount = newBorrowedAmount;
        loan.timestamp = block.timestamp;

        (bool success, ) = msg.sender.call{value: borrowAmount}("");
        require(success, "ETH transfer failed");
    }

    // Task 2.3: Repayment & Liquidation
    function repay() external payable {
        uint256 totalOwed = getTotalRepayment(msg.sender);
        require(totalOwed > 0, "No active loan");
        require(msg.value <= totalOwed, "Overpaying loan");

        Loan storage loan = loans[msg.sender];
        loan.borrowedAmount = totalOwed - msg.value;
        loan.timestamp = block.timestamp;

        if (loan.borrowedAmount == 0) {
            uint256 collatToReturn = loan.collateralAmount;
            loan.collateralAmount = 0;
            require(collateralToken.transfer(msg.sender, collatToReturn), "Collateral return failed");
        }
    }

    function liquidate(address borrower) external payable {
        uint256 totalOwed = getTotalRepayment(borrower);
        require(totalOwed > 0, "No active loan");

        Loan storage loan = loans[borrower];
        uint256 collateralValue = (loan.collateralAmount * getCollateralPrice()) / PRICE_PRECISION;
        uint256 requiredCollateralValue = (totalOwed * COLLATERAL_RATIO) / 100;

        require(collateralValue < requiredCollateralValue, "Collateral ratio is sufficient");
        require(msg.value >= totalOwed, "Insufficient repayment for liquidation");

        uint256 collatToReturn = loan.collateralAmount;

        if (msg.value > totalOwed) {
            (bool success, ) = msg.sender.call{value: msg.value - totalOwed}("");
            require(success, "Excess return failed");
        }

        loan.borrowedAmount = 0;
        loan.collateralAmount = 0;
        loan.timestamp = block.timestamp;

        require(collateralToken.transfer(msg.sender, collatToReturn), "Collateral transfer failed");
    }
}
