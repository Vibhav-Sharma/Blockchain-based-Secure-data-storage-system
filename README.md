<![CDATA[<div align="center">

# 🔐 Blockchain-Based Secure Data Storage System

### A decentralized, tamper-proof vault powered by custom cryptography and blockchain integrity verification

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react&logoColor=white)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Solidity](https://img.shields.io/badge/Solidity-^0.8.0-363636?logo=solidity&logoColor=white)](https://soliditylang.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-2.22-FFF100?logo=hardhat&logoColor=black)](https://hardhat.org/)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Custom Cryptographic System](#custom-cryptographic-system)
- [Blockchain Ledger](#blockchain-ledger)
- [Smart Contract](#smart-contract)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Usage Guide](#usage-guide)
- [Security Model](#security-model)
- [License](#license)
- [Author](#author)

---

## Overview

**Crypto Vault** is a blockchain-based secure data storage system that uses an entirely custom-built cryptographic engine — no AES, RSA, SHA, or Web Crypto API. It securely stores passwords, notes, and images using 3-layer encryption with tamper detection powered by an append-only blockchain ledger.

Every piece of data stored in the vault is:

1. **Encrypted** with a custom 3-layer encryption algorithm
2. **Hashed** using a polynomial rolling hash function
3. **Logged** to an immutable blockchain ledger for integrity verification

If any stored data is modified outside the system, the blockchain detects the tampering immediately.

---

## Key Features

| Feature | Description |
|---|---|
| 🔑 **Custom 3-Layer Encryption** | Dynamic character shifting → XOR with key → Fisher-Yates position shuffling |
| 🧮 **Polynomial Rolling Hash** | Dual prime-based hash producing 16-char hex digests for collision resistance |
| 🔐 **Custom Key Derivation** | 1000-iteration stretching from master password — no PBKDF2 or bcrypt |
| ⛓️ **Blockchain Ledger** | Append-only chain with genesis block, hash linking, and full integrity verification |
| 📜 **Solidity Smart Contract** | On-chain `PasswordVault` contract for decentralized hash storage and verification |
| 🖼️ **Multi-Type Storage** | Store passwords, secure notes, and encrypted images (up to 5MB) |
| 🔍 **Tamper Detection** | Real-time hash comparison between stored data and ledger records |
| 🌙 **Premium Dark UI** | Glassmorphism design with smooth animations and responsive layout |
| 💾 **Local-First Storage** | IndexedDB for encrypted entries, localStorage for blockchain ledger |

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    FRONTEND (React + Vite)           │
│  ┌───────────┐  ┌───────────┐  ┌─────────────────┐ │
│  │  App.jsx   │  │  UI Layer │  │  App.css        │ │
│  │ (Dashboard │  │ Background│  │  (Glassmorphism │ │
│  │  + Auth)   │  │ Card/Btn  │  │   Dark Theme)   │ │
│  └─────┬──┬──┘  └───────────┘  └─────────────────┘ │
│        │  │                                         │
│   ┌────┘  └────────┐                                │
│   ▼                ▼                                │
│ ┌──────────┐  ┌──────────┐  ┌────────────────────┐ │
│ │crypto.js │  │storage.js│  │    ledger.js        │ │
│ │          │  │          │  │                     │ │
│ │• deriveKey│  │• initDB  │  │• addRecord         │ │
│ │• encrypt  │  │• store   │  │• verifyIntegrity   │ │
│ │• decrypt  │  │• getAll  │  │• findRecord        │ │
│ │• hash     │  │• delete  │  │• getChainStats     │ │
│ └──────────┘  └────┬─────┘  └────────┬───────────┘ │
│                    │                 │              │
│                    ▼                 ▼              │
│              ┌──────────┐    ┌──────────────┐      │
│              │ IndexedDB │    │ localStorage │      │
│              │(Encrypted │    │ (Blockchain  │      │
│              │ Entries)  │    │   Ledger)    │      │
│              └──────────┘    └──────────────┘      │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│           SMART CONTRACT (Solidity + Hardhat)        │
│  ┌─────────────────────────────────────────────┐    │
│  │          PasswordVault.sol                   │    │
│  │  • addRecord(bytes32 dataHash)               │    │
│  │  • getRecordsByUser(address)                 │    │
│  │  • verifyRecord(uint id, bytes32 hash)       │    │
│  └─────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

---

## Custom Cryptographic System

### 🧮 Polynomial Rolling Hash

A dual-prime polynomial hash that produces a **16-character hex digest**:

```
Hash₁ = Σ (char × (i+1)) × 31ⁱ   mod 1,000,000,007
Hash₂ = Σ (char × (i+3)) × 37ⁱ   mod 1,000,000,009

Output = hex(Hash₁) + hex(Hash₂)   → 16-char hex string
```

- Two independent hash streams for **collision resistance**
- Index-based weighting ensures position-dependent hashing
- Used for data integrity checks and blockchain block linkage

### 🔐 Key Derivation (1000-Iteration Stretching)

```
seed = masterPassword

for round in 0..999:
    h = polynomial_hash(seed, round_salt)
    seed = hex(h) + "|r" + round + "|" + seed[:32]

key = extendedHash(seed)  →  256-byte key array
```

- **1000 iterations** of re-hashing with round salting for computational cost
- Final expansion into a **256-byte key** via block-salted hashing
- No reliance on PBKDF2, Argon2, or any standard KDF

### 🔒 3-Layer Encryption

| Layer | Operation | Formula |
|-------|-----------|---------|
| **Layer 1** | Dynamic Character Shifting | `byte[i] = (byte[i] + key[i % 256] + i) % 256` |
| **Layer 2** | XOR with Key | `byte[i] = byte[i] ⊕ key[i % 256]` |
| **Layer 3** | Position Shuffling | Fisher-Yates shuffle with key-seeded PRNG |

Decryption reverses all three layers in reverse order. Output is hex-encoded for safe storage.

---

## Blockchain Ledger

An **append-only chain** stored in localStorage with full integrity verification:

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│ Block #0 │───▷│ Block #1 │───▷│ Block #2 │───▷│ Block #3 │
│ GENESIS  │    │ 🔑 Gmail │    │ 📝 Notes │    │ 🖼️ ID   │
│          │    │          │    │          │    │          │
│ hash: 00 │    │ prevHash │    │ prevHash │    │ prevHash │
│ prev: 00 │    │ = H(B0)  │    │ = H(B1)  │    │ = H(B2)  │
└──────────┘    └──────────┘    └──────────┘    └──────────┘
```

**Each block contains:**
- `index` — Sequential block number
- `hash` — Data integrity hash (from `customHash`)
- `prevHash` — Hash of the previous block (chain linkage)
- `timestamp` — Block creation time
- `dataLabel` — Human-readable description

**Integrity verification** walks the entire chain and recomputes each `prevHash` to detect tampering.

---

## Smart Contract

The `PasswordVault.sol` Solidity contract provides on-chain integrity:

```solidity
contract PasswordVault {
    function addRecord(bytes32 dataHash) public;
    function getRecordsByUser(address user) public view returns (uint[] memory);
    function verifyRecord(uint id, bytes32 hash) public view returns (bool);
}
```

- **addRecord** — Stores a `bytes32` hash on-chain, linked to the caller's address
- **getRecordsByUser** — Returns all record IDs belonging to a user
- **verifyRecord** — Compares a given hash against the stored record for tamper verification

Deployed and tested via **Hardhat** on a local Ethereum development network.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite 5, Vanilla CSS |
| **Cryptography** | Fully custom (no external crypto libs) |
| **Client Storage** | IndexedDB (encrypted data), localStorage (blockchain) |
| **Smart Contract** | Solidity ^0.8.0 |
| **Dev Framework** | Hardhat 2.22 |
| **UI Design** | Glassmorphism, dark mode, micro-animations |

---

## Project Structure

```
Blockchain-based-Secure-data-storage-system/
├── password-mvp/
│   ├── contracts/
│   │   └── PasswordVault.sol          # Solidity smart contract
│   ├── frontend/
│   │   ├── src/
│   │   │   ├── App.jsx                # Main application (auth + dashboard)
│   │   │   ├── App.css                # Premium dark glassmorphism styles
│   │   │   ├── crypto.js              # Custom 3-layer encryption engine
│   │   │   ├── ledger.js              # Blockchain ledger (append-only)
│   │   │   ├── storage.js             # IndexedDB wrapper for vault entries
│   │   │   ├── main.jsx               # React entry point
│   │   │   ├── ui/                    # Reusable UI components
│   │   │   │   ├── Background.jsx
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Card.jsx
│   │   │   │   ├── Input.jsx
│   │   │   │   ├── Textarea.jsx
│   │   │   │   └── Toast.jsx
│   │   │   ├── components/            # Feature components
│   │   │   └── styles/                # Additional stylesheets
│   │   ├── index.html                 # HTML entry point
│   │   ├── vite.config.js             # Vite configuration
│   │   └── package.json               # Frontend dependencies
│   ├── scripts/                       # Deployment scripts
│   ├── test/                          # Smart contract tests
│   ├── hardhat.config.js              # Hardhat configuration
│   └── package.json                   # Backend dependencies
├── make_report.py                     # Report generation script
├── LICENSE                            # MIT License
└── README.md                          # This file
```

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x

### 1. Clone the Repository

```bash
git clone https://github.com/Vibhav-Sharma/Blockchain-based-Secure-data-storage-system.git
cd Blockchain-based-Secure-data-storage-system
```

### 2. Install Smart Contract Dependencies

```bash
cd password-mvp
npm install
```

### 3. Compile & Test the Smart Contract

```bash
npx hardhat compile
npx hardhat test
```

### 4. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 5. Run the Frontend

```bash
npm run dev
```

The app will be available at **http://localhost:5173**.

---

## Usage Guide

### 🔐 Creating a Vault

1. Open the app in your browser
2. Enter a **master password** (minimum 8 characters)
3. Click **"Create Vault"** — this derives your 256-byte encryption key

### 🔑 Storing a Password

1. Click **"+ Add Entry"** → select the **Password** tab
2. Enter a label (e.g., "Gmail"), username, and password
3. Click **"Save Password"** — the data is encrypted and logged to the blockchain

### 📝 Storing a Secure Note

1. Click **"+ Add Entry"** → select the **Note** tab
2. Enter a label and your note content
3. Click **"Save Note"**

### 🖼️ Storing an Encrypted Image

1. Click **"+ Add Entry"** → select the **Image** tab
2. Enter a label and select an image file (max 5MB)
3. Click **"Save Image"** — the entire image is encrypted as base64

### 🔍 Verifying Data Integrity

- Click any entry to open the **detail view**
- The system re-hashes the decrypted data and compares it against the blockchain
- **✓ Verified** — data matches the ledger
- **⚠ Tampered** — hash mismatch detected

### ⛓️ Viewing the Blockchain

- Click **"⛓ Ledger"** in the dashboard header
- Browse all blocks with their hashes, timestamps, and chain linkage
- The status badge shows **"✓ Chain Intact"** or **"⚠ Chain Broken"**

---

## Security Model

| Aspect | Implementation |
|--------|---------------|
| **Encryption** | Custom 3-layer (shift + XOR + permutation) — 256-byte key space |
| **Key Derivation** | 1000-iteration polynomial hash stretching |
| **Hashing** | Dual-prime polynomial rolling hash (16-char hex output) |
| **Integrity** | Blockchain ledger with linked block hashes |
| **Storage** | All data encrypted before writing to IndexedDB |
| **Master Password** | Never stored — only the derived verification token is kept |
| **Session** | Key exists only in React state; lost on page refresh or lock |

> ⚠️ **Note:** This project uses a custom cryptographic system built from scratch for educational purposes. It is **not** intended for production use where battle-tested algorithms (AES-256, SHA-256, etc.) should be used instead.

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## Author

**Vibhav Sharma**
Registration No: 23BPS1158

---

<div align="center">

*Built with ❤️ using custom cryptography and blockchain technology*

</div>
]]>
