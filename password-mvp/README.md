# Blockchain-Based Password Manager MVP

A secure password manager that encrypts passwords locally using AES-256-GCM and stores integrity hashes on the blockchain.

## Features

- Master password authentication with PBKDF2 key derivation
- Local encryption using Web Crypto API
- IndexedDB storage for encrypted passwords
- Blockchain integration for hash storage (Ethereum + MetaMask)
- Copy to clipboard functionality

## Tech Stack

- Frontend: React + Vite
- Blockchain: Solidity + Hardhat
- Storage: IndexedDB
- Crypto: Web Crypto API (AES-256-GCM + PBKDF2)
- Wallet: MetaMask

## Setup Instructions

### Prerequisites

- Node.js (v16+)
- MetaMask browser extension
- Local Ethereum network (Hardhat)

### 1. Install Dependencies

```bash
# Root directory
npm install

# Frontend
cd frontend
npm install
cd ..
```

### 2. Compile Smart Contract

```bash
npx hardhat compile
```

### 3. Deploy Contract (Optional for local testing)

```bash
npx hardhat run scripts/deploy.js --network localhost
```

Update `CONTRACT_ADDRESS` in `frontend/src/blockchain.js` with the deployed address.

### 4. Run Frontend

```bash
cd frontend
npm run dev
```

Open http://localhost:5173 in your browser.

### 5. Connect MetaMask

- Install MetaMask extension
- Connect to local Hardhat network (http://127.0.0.1:8545)
- Import a test account

## Usage

1. Create a master password
2. Add password entries
3. View and copy passwords
4. Connect MetaMask to store hashes on chain

## Security Notes

- Passwords are never stored in plaintext
- Encryption happens client-side
- Master password is not saved
- Blockchain stores only SHA-256 hashes for integrity verification

## Project Structure

```
password-mvp/
├── contracts/
│   └── PasswordVault.sol
├── frontend/
│   ├── src/
│   │   ├── crypto.js
│   │   ├── db.js
│   │   ├── blockchain.js
│   │   ├── App.jsx
│   │   └── components/
├── hardhat.config.js
└── README.md
```