# CryptoLab Testnet Token Lab

Academic testnet-only workbench for cryptography and blockchain app development.

**Supported testnets (zero real-world value):**
- Ethereum Sepolia (`chainId: 11155111`, gas: `ETH`)
- Polygon Amoy (`chainId: 80002`, gas: `POL`)
- BNB Smart Chain Testnet (`chainId: 97`, gas: `tBNB`)
- TRON Nile (`TRC-20`, gas: `Test TRX`, via TronLink)

## Quick Start
1. Open `index.html` directly in a browser to use the **Send & Faucet** workbench, exact `BigInt` unit converter, and local SHA-256 simulation ledger.
2. To deploy `contracts/CryptoLabTestToken.sol` to an EVM testnet:
   ```bash
   npm init -y
   npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox dotenv
   npm install @openzeppelin/contracts
   npx hardhat run scripts/deploy.js --network sepolia
   ```
3. To run the faucet backend:
   ```bash
   cd faucet-server
   npm init -y && npm install express ethers dotenv
   cp .env.example .env
   node server.js
   ```
