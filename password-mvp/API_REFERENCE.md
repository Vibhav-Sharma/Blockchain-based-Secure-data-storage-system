# blockchain.js API Reference

Complete API documentation for MetaMask integration in the password manager.

---

## 🔍 Detection & Connection

### `detectMetaMask()`
Checks if MetaMask extension is installed.

**Returns:** `boolean`

**Example:**
```javascript
import { detectMetaMask } from './blockchain.js';

if (detectMetaMask()) {
  console.log('MetaMask is available');
} else {
  console.log('Please install MetaMask');
}
```

---

### `connectWallet()`
Initiates MetaMask connection flow. User must approve in MetaMask popup.

**Returns:** 
```typescript
{
  address: string;           // User's wallet address
  network: {
    chainId: string;         // "1", "5", "31337", etc.
    name: string;            // Network name from ethers
    displayName: string;     // User-friendly name
  };
  connected: boolean;        // Always true on success
}
```

**Throws:** `Error` with messages:
- "MetaMask not installed..."
- "Connection request rejected..."
- "No accounts found..."

**Example:**
```javascript
import { connectWallet } from './blockchain.js';

try {
  const result = await connectWallet();
  console.log('Connected to:', result.address);
  console.log('Network:', result.network.displayName);
} catch (error) {
  console.error(error.message);
}
```

---

### `disconnectWallet()`
Disconnects wallet, clears all state, and emits disconnect event.

**Returns:** `void`

**Example:**
```javascript
import { disconnectWallet } from './blockchain.js';

const handleLogout = () => {
  disconnectWallet();
  // State cleared, wallet badge removed
};
```

---

## 📊 State & Info

### `getWalletState()`
Gets current wallet connection state without re-connecting.

**Returns:**
```typescript
{
  isConnected: boolean;      // true if wallet connected
  address: string | null;    // Current address or null
  network: {                 // Current network or null
    chainId: string;
    name: string;
    displayName: string;
  } | null;
  provider: BrowserProvider | null;
}
```

**Example:**
```javascript
import { getWalletState } from './blockchain.js';

const state = getWalletState();
if (state.isConnected) {
  console.log('Address:', state.address);
  console.log('Network:', state.network.displayName);
}
```

---

### `getCurrentAddress()`
Gets the currently connected wallet address.

**Returns:** `string | null`

**Example:**
```javascript
import { getCurrentAddress } from './blockchain.js';

const address = getCurrentAddress();
console.log('Current address:', address); // "0x1234..."
```

---

### `getCurrentNetwork()`
Gets information about the currently connected network.

**Returns:**
```typescript
{
  chainId: string;
  name: string;
  displayName: string;
} | null
```

**Example:**
```javascript
import { getCurrentNetwork } from './blockchain.js';

const network = getCurrentNetwork();
console.log('Network:', network.displayName); // "Hardhat Localhost"
```

---

### `isConnected()`
Checks if wallet is currently connected.

**Returns:** `boolean`

**Example:**
```javascript
import { isConnected } from './blockchain.js';

if (isConnected()) {
  // Safe to call blockchain functions
}
```

---

## 🔗 Contract Interaction

### `setContractAddress(address)`
**REQUIRED!** Set the deployed contract address before using blockchain functions.

**Parameters:**
- `address: string` - Deployed contract address (0x...)

**Returns:** `void`

**Example:**
```javascript
import { setContractAddress } from './blockchain.js';

// After deploying contract
setContractAddress('0x5FbDB2315678afccb333f8a9c604662F7dEd23d2');
```

**⚠️ IMPORTANT:** Call this once during app initialization!

---

### `addHashToChain(dataHash)`
Sends a 32-byte hash to the blockchain for permanent storage.

**Parameters:**
- `dataHash: string` - Hex string starting with "0x" (66 characters total)
  - Format: "0x" + 64 hex characters (32 bytes)

**Returns:**
```typescript
{
  transactionHash: string;  // Transaction hash
  blockNumber: number;      // Block it was included in
  gasUsed: string;          // Gas units consumed
  confirmed: true;          // Always true on success
}
```

**Throws:** `Error` with messages:
- "Contract not initialized..."
- "Wallet not connected..."
- "Invalid hash format..."
- "Transaction rejected..."
- "Insufficient funds for gas..."

**Example:**
```javascript
import { addHashToChain } from './blockchain.js';

const hash = '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef';

try {
  const receipt = await addHashToChain(hash);
  console.log('Transaction confirmed:', receipt.transactionHash);
  console.log('Gas used:', receipt.gasUsed);
} catch (error) {
  console.error('Transaction failed:', error.message);
}
```

---

### `getUserRecords()`
Retrieves all password record IDs stored by the current user.

**Returns:** `string[]` - Array of record IDs

**Throws:** `Error` with messages:
- "Contract not initialized..."
- "Wallet not connected..."

**Example:**
```javascript
import { getUserRecords } from './blockchain.js';

try {
  const records = await getUserRecords();
  console.log('Your records:', records); // ['1', '2', '3']
} catch (error) {
  console.error('Failed to fetch records:', error.message);
}
```

---

### `verifyHash(recordId, expectedHash)`
Verifies if a hash matches the stored value on blockchain.

**Parameters:**
- `recordId: string` - The record ID (from getUserRecords)
- `expectedHash: string` - Hash to verify (0x... format, 66 chars)

**Returns:** `boolean` - true if hash matches

**Throws:** `Error` with messages:
- "Contract not initialized..."
- "Invalid hash format..."

**Example:**
```javascript
import { verifyHash } from './blockchain.js';

const hash = '0x1234567890abcdef...';

try {
  const isValid = await verifyHash('1', hash);
  if (isValid) {
    console.log('✓ Hash is correct');
  } else {
    console.log('✗ Hash does not match');
  }
} catch (error) {
  console.error('Verification failed:', error.message);
}
```

---

### `getSigner()`
Gets the ethers.js Signer object for advanced operations.

**Returns:** `ethers.Signer`

**Throws:** `Error` - "Wallet not connected..."

**Example:**
```javascript
import { getSigner } from './blockchain.js';

const signer = getSigner();
const address = await signer.getAddress();
const balance = await signer.provider.getBalance(address);
```

---

### `getContract()`
Gets the contract instance for direct interaction.

**Returns:** `ethers.Contract` - PasswordVault contract instance

**Throws:** `Error` - "Contract not initialized..."

**Example:**
```javascript
import { getContract } from './blockchain.js';

const contract = getContract();
const recordCount = await contract.recordCount();
console.log('Total records:', recordCount);
```

---

## 🎧 Event Listeners

The blockchain module emits custom events via `window.dispatchEvent()`.

### `accountChanged` Event
Fired when user switches accounts in MetaMask.

**Detail:**
```typescript
{
  detail: {
    address: string  // New wallet address
  }
}
```

**Example:**
```javascript
window.addEventListener('accountChanged', (event) => {
  console.log('Account switched to:', event.detail.address);
});
```

---

### `networkChanged` Event
Fired when user switches networks in MetaMask.

**Detail:**
```typescript
{
  detail: {
    network: {
      chainId: string;
      name: string;
      displayName: string;
    }
  }
}
```

**Example:**
```javascript
window.addEventListener('networkChanged', (event) => {
  console.log('Network changed to:', event.detail.network.displayName);
});
```

---

### `walletDisconnected` Event
Fired when wallet is disconnected (manually or by provider).

**Detail:** `{}`

**Example:**
```javascript
window.addEventListener('walletDisconnected', () => {
  console.log('Wallet disconnected');
});
```

---

## 🔧 Configuration

### Environment Variable
Set contract address via .env:
```
VITE_CONTRACT_ADDRESS=0x5FbDB2315678afccb333f8a9c604662F7dEd23d2
```

### Programmatic
Set during app initialization:
```javascript
import { setContractAddress } from './blockchain.js';

setContractAddress('0x5FbDB2315678afccb333f8a9c604662F7dEd23d2');
```

---

## 🚨 Error Handling

All functions with blockchain operations throw Error objects with descriptive messages.

**Common scenarios:**

```javascript
// MetaMask not installed
try {
  await connectWallet();
} catch (error) {
  if (error.message.includes('not installed')) {
    // Redirect to MetaMask install page
  }
}

// User rejected
if (error.message.includes('rejected')) {
  // Inform user to approve in MetaMask
}

// Insufficient gas
if (error.message.includes('Insufficient funds')) {
  // Show "top up wallet" message
}

// Wrong network
if (error.message.includes('wrong network')) {
  // Show "switch network" instructions
}
```

---

## 💾 App.jsx Integration Pattern

```javascript
import {
  detectMetaMask,
  connectWallet,
  addHashToChain,
  getWalletState,
  isConnected,
  disconnectWallet,
  getCurrentAddress,
  getCurrentNetwork
} from './blockchain.js';

function App() {
  const [connected, setConnected] = useState(false);
  const [account, setAccount] = useState(null);

  useEffect(() => {
    // Setup event listeners
    window.addEventListener('accountChanged', handleAccountChange);
    window.addEventListener('networkChanged', handleNetworkChange);
    
    return () => {
      window.removeEventListener('accountChanged', handleAccountChange);
      window.removeEventListener('networkChanged', handleNetworkChange);
    };
  }, []);

  const handleConnect = async () => {
    try {
      const result = await connectWallet();
      setAccount(result.address);
      setConnected(true);
    } catch (error) {
      showError(error.message);
    }
  };

  const handleAddPassword = async (password, hash) => {
    if (isConnected()) {
      try {
        const receipt = await addHashToChain(hashHex);
        showSuccess('Hash stored on blockchain');
      } catch (error) {
        showError(error.message);
      }
    }
  };

  return (
    <>
      {!connected ? (
        <button onClick={handleConnect}>Connect MetaMask</button>
      ) : (
        <div>
          <p>Connected: {account}</p>
          <p>Network: {getCurrentNetwork().displayName}</p>
        </div>
      )}
    </>
  );
}
```

---

## 📱 Network Support

**Supported Networks:**
- Ethereum Mainnet (chainId: 1)
- Goerli Testnet (chainId: 5)
- Sepolia Testnet (chainId: 11155111)
- Hardhat Localhost (chainId: 31337)
- Local Network (chainId: 1337)

**Add custom network:**
```javascript
// In MetaMask settings, manually add RPC URL
// Network name will display as "Unknown (31337)" until added
```

---

## 🔐 Security Best Practices

1. **Always validate hash format** before sending
2. **Check contract address** is set before calling functions
3. **Use try-catch** around all blockchain calls
4. **Never expose private keys** in frontend
5. **Validate returned data** from contract
6. **Handle network changes** gracefully
7. **Implement rate limiting** for transactions

---

## ✅ Checklist for Implementation

- [x] Set contract address (required!)
- [x] Check MetaMask installed
- [x] Setup event listeners
- [x] Handle all error cases
- [x] Show loading states during async ops
- [x] Validate input data
- [x] Provide user feedback via toast
- [x] Support wallet switching
- [x] Support network switching
