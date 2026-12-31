require("dotenv").config();
const express = require("express");
const { ethers } = require("ethers");

const app = express();
app.use(express.json());

// Strictly allowlist Sepolia (11155111), Polygon Amoy (80002), BSC Testnet (97)
const ALLOWED_CHAINS = new Set([11155111n, 80002n, 97n]);
const ABI = ["function faucetMint(address to, uint256 amount) external"];

const provider = new ethers.JsonRpcProvider(process.env.TESTNET_RPC_URL);
const wallet = new ethers.Wallet(process.env.TESTNET_PRIVATE_KEY, provider);
const token = new ethers.Contract(process.env.CONTRACT_ADDRESS, ABI, wallet);

const lastIpRequest = new Map();
const IP_COOLDOWN_MS = 60_000;

app.post("/api/faucet", async (req, res) => {
  try {
    const { recipient, amount } = req.body;
    if (!ethers.isAddress(recipient)) {
      return res.status(400).json({ error: "Invalid EVM address." });
    }
    const cleanAmt = String(amount).trim();
    const numeric = Number(cleanAmt);
    if (!Number.isFinite(numeric) || numeric <= 0 || numeric > 100) {
      return res.status(400).json({ error: "Amount must be between 1 and 100 CLAB-TEST." });
    }

    const net = await provider.getNetwork();
    if (!ALLOWED_CHAINS.has(net.chainId)) {
      return res.status(500).json({ error: "Server blocked non-testnet network." });
    }

    const ip = req.ip || "unknown";
    const now = Date.now();
    if (now - (lastIpRequest.get(ip) || 0) < IP_COOLDOWN_MS) {
      return res.status(429).json({ error: "Rate limit active. Wait 60 seconds." });
    }
    lastIpRequest.set(ip, now);

    const units = ethers.parseUnits(cleanAmt, 6);
    const tx = await token.faucetMint(recipient, units);
    const receipt = await tx.wait();

    return res.json({ chainId: net.chainId.toString(), txHash: tx.hash, blockNumber: receipt.blockNumber });
  } catch (err) {
    return res.status(500).json({ error: err.shortMessage || err.message });
  }
});

app.listen(3001, () => console.log("Testnet faucet API listening on port 3001"));
