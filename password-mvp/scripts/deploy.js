const { ethers } = require("hardhat");

async function main() {
  const PasswordVault = await ethers.getContractFactory("PasswordVault");
  const passwordVault = await PasswordVault.deploy();

  await passwordVault.waitForDeployment();

  console.log("PasswordVault deployed to:", await passwordVault.getAddress());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });