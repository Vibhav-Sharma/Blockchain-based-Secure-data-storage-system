# MetaMask Integration Guide

Complete MetaMask integration for the Password Manager with blockchain transaction support.

## 🔗 Features Implemented

### 1. **Wallet Connection**
- Full MetaMask detection and connection flow
- Account and network information display
- Real-time wallet state tracking
- Disconnect functionality

### 2. **Blockchain Transaction Flow**
```
User adds password
    ↓
Encrypt password (crypto.js - untouched)
    ↓
Save to IndexedDB (db.js - untouched)
    ↓
Generate hash (crypto.js - untouched)
    ↓
[IF MetaMask connected]
    Send hash to PasswordVault contract
    Wait for confirmation
    Show success toast
[ELSE]
    Show info: "Connect MetaMask to store hash"
```

### 3. **Error Handling**
- MetaMask not installed
- User rejected connection
- Insufficient gas funds
- Wrong network selected
- Transaction rejected
- Invalid hash format
- Contract not initialized

### 4. **UI/UX Enhancements**
- Toast notifications for all actions
- Network display (Ethereum, Goerli, Localhost, etc.)
- Wallet address display (shortened)
- Loading states during connection/transaction
- Disable buttons during async operations

---

## 🚀 Setup Instructions

### Step 1: Deploy PasswordVault Contract

```bash
cd password-mvp
npx hardhat run scripts/deploy.js --network localhost
```

Example output:
```
PasswordVault deployed to: 0x5FbDB2315678afccb333f8a9c604662F7dEd23d2
```

### Step 2: Set Contract Address in Frontend

Option A: Environment Variable
```bash
# Create .env file in frontend/
echo "VITE_CONTRACT_ADDRESS=0x5FbDB2315678afccb333f8a9c604662F7dEd23d2" > frontend/.env
```

Option B: Programmatically (in App.jsx or initialization)
```javascript
import { setContractAddress } from './blockchain.js';
setContractAddress('0x5FbDB2315678afccb333f8a9c604662F7dEd23d2');
```

### Step 3: Start Hardhat Node

```bash
# Terminal 1
npx hardhat node
```

This creates a local blockchain with default accounts ready to use.

### Step 4: Configure MetaMask

1. Open MetaMask extension
2. Click Network Selector (top left)
3. Click "Add custom RPC" or "Add Network"
4. Fill in:
   - Network Name: `Hardhat Localhost`
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `31337`
   - Currency Symbol: `ETH`
5. Save and switch to Hardhat Localhost network

### Step 5: Import Test Accounts

The hardhat node outputs test accounts (with 10000 ETH each):
```
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffb92266
Private Key: 0x...
```

Import into MetaMask:
1. Click Account Icon (top right)
2. "Import Account"
3. Paste private key
4. Confirm

### Step 6: Run Frontend

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173/` in your browser.

---

## 📝 Implementation Details

### blockchain.js Functions

#### `detectMetaMask()`
Checks if MetaMask is installed.
```javascript
if (detectMetaMask()) {
  // MetaMask available
}
```

#### `connectWallet()`
Initiates MetaMask connection flow.
```javascript
const result = await connectWallet();
console.log(result.address);      // User's wallet address
console.log(result.network);      // Network info
console.log(result.connected);    // boolean
```

#### `getWalletState()`
Gets current wallet connection state.
```javascript
const state = getWalletState();
// {
//   isConnected: boolean,
//   address: string,
//   network: { chainId, name, displayName },
//   provider: ethers.BrowserProvider
// }
```

#### `addHashToChain(dataHash)`
Adds password hash to blockchain.
```javascript
const receipt = await addHashToChain('0x1234...');
// {
//   transactionHash: string,
//   blockNumber: number,
//   gasUsed: string,
//   confirmed: true
// }
```

#### `getUserRecords()`
Gets all password records for connected account.
```javascript
const recordIds = await getUserRecords();
// ['1', '2', '3']
```

#### `verifyHash(recordId, expectedHash)`
Verifies if hash matches on-chain record.
```javascript
const isValid = await verifyHash(1, '0x1234...');
```

#### `disconnectWallet()`
Disconnects wallet and clears state.
```javascript
disconnectWallet();
```

#### `setContractAddress(address)`
Sets contract address (required after deployment).
```javascript
setContractAddress('0x5FbDB2315678afccb333f8a9c604662F7dEd23d2');
```

---

## 🎯 App.jsx Integration

### State Management
```javascript
const [metaMaskConnected, setMetaMaskConnected] = useState(false);
const [account, setAccount] = useState('');
const [network, setNetwork] = useState(null);
const [isConnecting, setIsConnecting] = useState(false);
const [toasts, setToasts] = useState([]);
```

### Toast Notifications
```javascript
showToast(message, type);
// type: 'success' | 'error' | 'warning' | 'info'
```

Examples:
```javascript
showToast('✓ Connected successfully!', 'success');
showToast('MetaMask not found', 'error');
showToast('Please approve transaction', 'warning');
showToast('Network: Hardhat Localhost', 'info');
```

### Handle Add Password
The function automatically:
1. Encrypts password (unchanged)
2. Saves to IndexedDB (unchanged)
3. Generates hash (unchanged)
4. IF connected: Sends to blockchain
5. Shows appropriate toast notification

---

## 🔐 Smart Contract

**File**: `contracts/PasswordVault.sol`

### Functions

#### `addRecord(bytes32 dataHash)`
Stores password hash on-chain.
- Requires: Connected wallet (msg.sender)
- Returns: Updates userRecords mapping for caller
- Gas: ~50,000 wei

#### `getRecordsByUser(address user)`
Retrieves all record IDs for a user.
- Returns: Array of record IDs
- Gas: Free (view function)

#### `verifyRecord(uint256 id, bytes32 hash)`
Verifies if hash matches recorded value.
- Returns: Boolean
- Gas: Free (view function)

---

## ⚠️ Error Handling

### MetaMask Not Installed
```
"MetaMask not detected. Please install MetaMask extension."
```
**Solution**: Navigate to https://metamask.io/ and install

### Connection Rejected
```
"Connection request was rejected. Please try again."
```
**Solution**: User must approve connection in MetaMask popup

### Wrong Network
```
"Wrong network selected. Please switch to the correct network in MetaMask."
```
**Solution**: Switch to Hardhat Localhost (or configured network) in MetaMask

### Insufficient Gas
```
"Insufficient funds for gas. Please add more ETH to your wallet."
```
**Solution**: Check wallet balance or use test account from hardhat node

### Transaction Rejected
```
"Transaction rejected. Please approve the transaction in MetaMask."
```
**Solution**: User must approve transaction in MetaMask popup

---

## 🧪 Testing

### Test Scenario 1: Add Password (Local Only)
1. Create master password (no MetaMask needed)
2. Unlock vault
3. Add new password
4. Toast should show: "Password saved locally"

### Test Scenario 2: Add Password (With Blockchain)
1. Connect MetaMask
2. Add new password
3. Approve transaction in MetaMask
4. Toast should show: "Password hash stored on blockchain"

### Test Scenario 3: Network Switching
1. Connected to Hardhat Localhost
2. Switch network in MetaMask
3. Toast should show: "Network changed to [Network Name]"

### Test Scenario 4: Wallet Switching
1. Connected with Account #1
2. Switch account in MetaMask
3. Toast should show: "Account switched to 0x..."

---

## 📊 Transaction Monitoring

View transactions on-chain:

```bash
# Connect to hardhat node console
npx hardhat attach http://127.0.0.1:8545

# Get record count
const vault = await ethers.getContractAt('PasswordVault', contractAddress);
await vault.recordCount();

# Get user records
const records = await vault.getRecordsByUser(userAddress);
console.log(records);
```

---

## 🔄 Web3 Provider Details

**Provider**: ethers.js v6 BrowserProvider
**RPC Network**: Hardhat local node (http://127.0.0.1:8545)
**Gas Price**: Auto-calculated by network
**Chain ID**: 31337 (Hardhat)

---

## 📱 Mobile Support

The UI is fully responsive. On mobile:
- Network badge wraps below wallet address
- Disconnect button accessible
- Toast notifications positioned top-right
- Buttons adjust sizing for touch

---

## 🔒 Security Notes

1. **Private Keys**: Never expose in frontend code
2. **Contract Address**: Can be safely stored in frontend
3. **Network**: Only send hashes, never full passwords
4. **Encryption**: Passwords encrypted locally before blockchain
5. **Hash**: Use keccak256(password + metadata) for blockchain

---

## 📚 Additional Resources

- [ethers.js v6 Documentation](https://docs.ethers.org/v6/)
- [MetaMask Developer Docs](https://docs.metamask.io/)
- [Hardhat Documentation](https://hardhat.org/)
- [Solidity Docs](https://docs.soliditylang.org/)

---

## ✅ Checklist

- [x] MetaMask detection
- [x] Wallet connection/disconnection
- [x] Network information display
- [x] Account switching detection
- [x] Network switching detection
- [x] Transaction flow integration
- [x] Hash validation
- [x] Error handling (all scenarios)
- [x] Toast notifications (all types)
- [x] Responsive UI
- [x] Backwards compatibility (legacy functions)
- [x] No changes to crypto/DB logic
