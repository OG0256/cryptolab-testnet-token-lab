// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title CryptoLab Test Token (TESTNET ONLY — ZERO REAL VALUE)
/// @notice Compatible with Ethereum Sepolia (11155111), Polygon Amoy (80002), and BSC Testnet (97).
contract CryptoLabTestToken is ERC20, Ownable {
    uint8 private constant DECIMALS = 6;
    uint256 public constant MAX_DRIP = 100 * 10 ** DECIMALS;
    uint256 public constant COOLDOWN = 24 hours;

    mapping(address => uint256) public lastClaimAt;

    event FaucetClaimed(address indexed recipient, uint256 amount, uint256 timestamp);

    constructor(address initialOwner)
        ERC20("CryptoLab Test Token", "CLAB-TEST")
        Ownable(initialOwner)
    {
        _mint(initialOwner, 10_000 * 10 ** DECIMALS);
    }

    function decimals() public pure override returns (uint8) {
        return DECIMALS;
    }

    /// @notice Owner-gated testnet faucet mint with on-chain 24h cooldown
    function faucetMint(address to, uint256 amount) external onlyOwner {
        require(to != address(0), "Invalid zero address");
        require(amount > 0 && amount <= MAX_DRIP, "Amount exceeds MAX_DRIP");
        require(
            block.timestamp >= lastClaimAt[to] + COOLDOWN,
            "Cooldown active: wait 24h"
        );
        lastClaimAt[to] = block.timestamp;
        _mint(to, amount);
        emit FaucetClaimed(to, amount, block.timestamp);
    }
}
