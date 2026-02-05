const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PasswordVault", function () {
  let PasswordVault;
  let passwordVault;
  let owner;
  let addr1;

  beforeEach(async function () {
    PasswordVault = await ethers.getContractFactory("PasswordVault");
    [owner, addr1] = await ethers.getSigners();
    passwordVault = await PasswordVault.deploy();
  });

  it("Should add a record", async function () {
    const dataHash = ethers.keccak256(ethers.toUtf8Bytes("test"));
    await passwordVault.addRecord(dataHash);
    const records = await passwordVault.getRecordsByUser(owner.address);
    expect(records.length).to.equal(1);
  });

  it("Should verify a record", async function () {
    const dataHash = ethers.keccak256(ethers.toUtf8Bytes("test"));
    await passwordVault.addRecord(dataHash);
    const isValid = await passwordVault.verifyRecord(1, dataHash);
    expect(isValid).to.be.true;
  });
});