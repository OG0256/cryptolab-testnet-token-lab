const hre = require("hardhat");

// Allowlist ONLY official EVM testnets: Sepolia, Amoy, BSC Testnet
const ALLOWED_TESTNETS = new Set([11155111n, 80002n, 97n]);

async function main() {
  const network = await hre.ethers.provider.getNetwork();
  if (!ALLOWED_TESTNETS.has(network.chainId)) {
    throw new Error(`Blocked deploy on non-testnet chainId: ${network.chainId}`);
  }

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address, "on chainId:", network.chainId.toString());

  const Token = await hre.ethers.getContractFactory("CryptoLabTestToken");
  const token = await Token.deploy(deployer.address);
  await token.waitForDeployment();

  console.log("CLAB-TEST deployed to:", await token.getAddress());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
