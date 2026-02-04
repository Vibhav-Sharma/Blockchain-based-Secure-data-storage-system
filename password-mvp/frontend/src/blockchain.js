// blockchain.js - MetaMask integration and contract interaction

import { ethers } from 'ethers';

// Contract ABI (simplified)
const CONTRACT_ABI = [
  "function addRecord(bytes32 dataHash) public",
  "function getRecordsByUser(address user) public view returns (uint256[] memory)",
  "function verifyRecord(uint256 id, bytes32 hash) public view returns (bool)"
];

const CONTRACT_ADDRESS = '0xYourContractAddress'; // Replace with deployed contract address

let provider = null;
let signer = null;
let contract = null;

// Connect to MetaMask
export async function connectMetaMask() {
  if (!window.ethereum) {
    throw new Error('MetaMask not installed');
  }

  try {
    await window.ethereum.request({ method: 'eth_requestAccounts' });
    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
    return await signer.getAddress();
  } catch (error) {
    throw new Error('Failed to connect to MetaMask: ' + error.message);
  }
}

// Get connected account
export async function getAccount() {
  if (!signer) throw new Error('Not connected to MetaMask');
  return await signer.getAddress();
}

// Add record to blockchain
export async function addRecordToChain(dataHash) {
  if (!contract) throw new Error('Contract not initialized');

  try {
    const tx = await contract.addRecord(dataHash);
    await tx.wait();
    return tx.hash;
  } catch (error) {
    throw new Error('Failed to add record: ' + error.message);
  }
}

// Get records by user
export async function getRecordsByUser(userAddress) {
  if (!contract) throw new Error('Contract not initialized');

  try {
    return await contract.getRecordsByUser(userAddress);
  } catch (error) {
    throw new Error('Failed to get records: ' + error.message);
  }
}

// Verify record
export async function verifyRecord(id, hash) {
  if (!contract) throw new Error('Contract not initialized');

  try {
    return await contract.verifyRecord(id, hash);
  } catch (error) {
    throw new Error('Failed to verify record: ' + error.message);
  }
}